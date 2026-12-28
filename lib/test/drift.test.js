"use strict";
// Drift guards: HFProfile TIMING and HFMotionBlur PROFILE_PRESETS must say what the profile markdown says.
// When a profile value changes, change lib/ in the same commit — these tests name the value that drifted.
var test = require("node:test");
var assert = require("node:assert/strict");
var fs = require("node:fs");
var path = require("node:path");
var P = require("../profile.js");
var MB = require("../motion-blur.js");

var ROOT = path.resolve(__dirname, "..", "..");
var FILES = {
  "shorts.md": path.join(ROOT, "standards", "formats", "shorts.md")
};
var cache = {};
function text(file) { return cache[file] || (cache[file] = fs.readFileSync(FILES[file], "utf8")); }

// The numbers captured by `re` in `file`; fails naming the pattern when the markdown no longer matches.
function nums(file, re) {
  var m = re.exec(text(file));
  assert.ok(m, file + " no longer matches " + re + " — update the profile and lib/ together");
  return m.slice(1).map(parseFloat);
}
function num(file, re) { return nums(file, re)[0]; }
function close(lib, md, what) { assert.ok(Math.abs(lib - md) < 1e-9, what + ": lib " + lib + " vs markdown " + md); }

test("Shorts TIMING matches shorts.md", function () {
  var T = P.timing("shorts");
  close(T.typeOnMsPerChar, num("shorts.md", /≈ (\d+) ms\/char/), "typeOnMsPerChar");
  close(T.swap, num("shorts.md", /(\d+) ms — a hard global swap/) / 1000, "swap");
  close(T.words.stagger, num("shorts.md", /~(\d+) ms per word/) / 1000, "words.stagger");
  close(T.chip.expand, num("shorts.md", /expands horizontally ~(\d+) ms/) / 1000, "chip.expand");
  close(T.wipe.inDur, num("shorts.md", /\| duration in \| \*\*([\d.]+)s\*\*/), "wipe.inDur");
  close(T.wipe.outDur, num("shorts.md", /\| duration out \| \*\*([\d.]+)s\*\*/), "wipe.outDur");
  var blur = nums("shorts.md", /\| blur \| `(\d+)px` in \/ `(\d+)px` out/);
  close(T.wipe.blurIn, blur[0], "wipe.blurIn");
  close(T.wipe.blurOut, blur[1], "wipe.blurOut");
  var fe = nums("shorts.md", /\| mask feather \| `(\d+) \+ (\d+) · 4q\(1-q\)`/);
  close(T.wipe.featherMin, fe[0], "wipe.featherMin");
  close(T.wipe.featherGain, fe[1], "wipe.featherGain");
  close(T.wipe.handoff, num("shorts.md", /\| phase handoff \| \*\*([\d.]+)s\*\*/), "wipe.handoff");
});

test("motion-blur shutters match the Shorts profile (and Shorts has no whip)", function () {
  function angle(format, kind) { return MB.profilePreset(format, kind).angle; }
  close(angle("shorts", "leg"), num("shorts.md", /camera legs (\d+)°/), "shorts leg");
  close(angle("shorts", "roll"), num("shorts.md", /odometer digit roll (\d+)°/), "shorts roll");
  assert.match(text("shorts.md"), /Shorts have no whips/);
  assert.deepEqual(Object.keys(MB.PROFILE_PRESETS.shorts).sort(), ["leg", "roll"]);
  assert.deepEqual(Object.keys(MB.PROFILE_PRESETS["long-form"]).sort(), ["leg", "roll", "whip"]);
});
