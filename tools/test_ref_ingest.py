import io
import json
import tempfile
import unittest
from contextlib import redirect_stdout
from pathlib import Path

import ref_ingest
import synth

META = {"slug": "clip", "title": "Clip", "url": "", "format": "long-form", "ground": "dark",
        "made_by": "test", "brand": "Test"}


class SpanTests(unittest.TestCase):
    def test_spans_tile_the_video_and_drop_flash_cuts(self):
        self.assertEqual(ref_ingest.shot_spans([1.0, 1.1, 2.0], 3.0), [(0.0, 1.0), (1.0, 2.0), (2.0, 3.0)])

    def test_no_cuts_is_one_shot(self):
        self.assertEqual(ref_ingest.shot_spans([], 42.0), [(0.0, 42.0)])

    def test_still_times_short_normal_long(self):
        self.assertEqual(ref_ingest.still_times(0.0, 0.6), [0.3])
        self.assertEqual(ref_ingest.still_times(10.0, 14.0), [10.25, 12.0, 13.7])
        long = ref_ingest.still_times(0.0, 120.0)
        self.assertEqual(len(long), 8)
        self.assertEqual((long[0], long[-1]), (0.25, 119.7))


@unittest.skipUnless(synth.HAVE_FFMPEG, "ffmpeg/ffprobe not installed")
class IngestTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name)
        self.video = synth.segments(self.root / "clip.mp4", [("red", 1.5), ("blue", 2.0), ("white", 1.5)], size=(320, 180))

    def test_ingest_writes_a_valid_draft(self):
        with redirect_stdout(io.StringIO()):
            d = ref_ingest.ingest(self.video, META, self.root)
        data = json.loads((d / "shots.json").read_text())
        self.assertEqual([(s["t_in"], s["t_out"]) for s in data["shots"]], [(0.0, 1.5), (1.5, 3.5), (3.5, 5.0)])
        self.assertTrue(all(s["status"] == "draft" and s["stills"] for s in data["shots"]))
        self.assertEqual(json.loads((d / "source.json").read_text())["source_file"], "clip.mp4")
        self.assertTrue(list((d / "work").glob("contact-*.jpg")))
        self.assertTrue(all((d / rel).is_file() for s in data["shots"] for rel in s["stills"]))

    def test_timeline_sheets_written(self):
        with redirect_stdout(io.StringIO()):
            d = ref_ingest.ingest(self.video, META, self.root)
        self.assertTrue((d / "work" / "timeline-01.jpg").is_file())
        self.assertFalse((d / "work" / "timeline-02.jpg").exists())
        txt = (d / "work" / "timeline.txt").read_text()
        self.assertTrue("0–5" in txt or "0.0–5.0" in txt, txt)

    def test_timeline_index_lists_only_existing_sheets(self):
        from unittest import mock
        d = self.root / "refvid"
        d.mkdir()
        with mock.patch.object(ref_ingest.media, "run", return_value=""):    # ffmpeg writes nothing
            self.assertEqual(ref_ingest.timeline_sheets(self.video, d, 5.0), [])
        self.assertEqual((d / "work" / "timeline.txt").read_text().strip(), "")

    def test_existing_slug_is_refused(self):
        with redirect_stdout(io.StringIO()):
            ref_ingest.ingest(self.video, META, self.root)
        (self.root / "references/videos/clip/shots.json").write_text('{"version": 1, "shots": ["analysed"]}')
        with self.assertRaisesRegex(ref_ingest.IngestError, "already ingested"):
            ref_ingest.ingest(self.video, META, self.root)
        self.assertIn("analysed", (self.root / "references/videos/clip/shots.json").read_text())

    def test_cli_usage_without_arguments(self):
        out = io.StringIO()
        with redirect_stdout(out):
            code = ref_ingest.main(["ref_ingest.py"], self.root)
        self.assertEqual(code, 2)
        self.assertIn("usage: python3 tools/ref_ingest.py", out.getvalue())


if __name__ == "__main__":
    unittest.main()
