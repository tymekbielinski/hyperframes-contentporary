// Everything the review page needs to know about a project. To start: copy this folder into the project and fill this in.
const PROJECT = {
  name: "Project name",
  version: "v1",                    // raise it every round, then the answers start fresh
  what: "storyboard",               // what is reviewed: "storyboard", "video", ...
  part: "frame",                    // what one piece is called: "frame", "animation", ...
  video: "footage/intro.mp4",       // in this folder or below it
  // videoBefore: "footage/v1.mp4", // the version before, to switch between the two

  parts: [
    {
      name: "Name of the frame",
      from: 1, to: 6,                 // seconds in the video
      picture: "frames/01.jpg",       // lies over the video. Leave it out when the animation is already in the video
      about: "How it moves, in one or two short sentences.",
      // card: "frames/01-card.jpg",  // another picture for the card, when "picture" is see-through or left out
      // thumb: "frames/01-small.jpg",
      // before: "frames/v1/01.jpg",  // the picture from the round before, when this one was changed
    },
    { name: "Second frame", from: 8, to: 12, picture: "frames/02.jpg", about: "How it moves." },
  ],

  // what you still need to know. Leave it empty when there is nothing
  questions: [
    // { id: "music", short: "Music", q: "Which music do you want?", text: "Why it matters, in one sentence.", options: [["calm", "Calm", "I recommend this"], ["fast", "Fast"]] },
    // { id: "number", short: "Number in frame 2", q: "Which number should I show?", text: "", write: "Write it here" },
  ],
};
