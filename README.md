<div align="center">

<img src="docs/media/title.jpg" width="100%" alt="still, you: title screen with a man in a dark coat beside an empty chair, a red scarf blowing away">

# still, you

### You wake in a white kitchen with no memory of falling asleep. Only the red things remember.

**A hand-drawn visual novel about memory, grief and the traces we leave behind**

![License: MIT](https://img.shields.io/badge/license-MIT-green)
![React 19](https://img.shields.io/badge/React-19-61dafb)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6)
![Status: in active development](https://img.shields.io/badge/status-in%20active%20development-b91c22)

</div>

---

Everything in the house looks sketched in charcoal and left unfinished: pale walls, long shadows, no traffic, no
hum from the fridge. Except a strip of red on the table, so sharp it almost hurts to look at. Search each room for
what feels strangely familiar, pull on the red threads, and piece together what you painted white.

<p align="center">
  <img src="docs/media/exploring.gif" width="100%" alt="Searching the white kitchen: the camera moves in on two mugs, a red ribbon and a calendar, and the room flushes red as a memory surfaces">
</p>

## Play

<table>
<tr>
<td width="50%"><img src="docs/media/explore.jpg" alt="The kitchen in exploration mode, with a counter of traces found"></td>
<td width="50%"><img src="docs/media/clue.jpg" alt="The camera has moved in on two mugs, one tied with a red ribbon, and the narrator describes them"></td>
</tr>
<tr>
<td valign="top"><strong>Search the room.</strong> Each scene hides traces of the life that happened here. Find enough of them and the
way forward opens.</td>
<td valign="top"><strong>Look closer.</strong> The camera moves in on what you inspect, and what you notice becomes part of the
memory archive.</td>
</tr>
<tr>
<td width="50%"><img src="docs/media/choice.jpg" alt="An emotional choice with three options about what to do with the second mug"></td>
<td width="50%"><img src="docs/media/greenhouse.jpg" alt="A rain-streaked greenhouse with a single red poppy and an open book on the bench"></td>
</tr>
<tr>
<td valign="top"><strong>Choose how to grieve.</strong> Small decisions, like what to do with a second mug, shape which of three
endings you reach.</td>
<td valign="top"><strong>Five acts.</strong> From the white kitchen to a hallway of blank frames, a greenhouse in the rain, a porch
light and a hospital ward.</td>
</tr>
</table>

<p align="center">
  <img src="docs/media/reconstruct.jpg" width="80%" alt="The memory reconstruction screen: three cards, The Second Chair, The Porch Light at 6:12 and The Name Behind the Glass">
  <br><sub>Near the end, the threads you pulled come together. (No spoilers here.)</sub>
</p>

<sub>Every image on this page is a real capture of the game running in a browser, made by
[`tools/capture-demo.mjs`](tools/capture-demo.mjs), which plays it from the title screen to an ending.</sub>

### At a glance

| | |
|---|---|
| **Genre** | Narrative visual novel · light exploration |
| **Length** | Short enough for one sitting · 3 endings · 11 clues to find |
| **Controls** | Click or Space to advance · 1–3 to choose · Backspace to step back from a clue · L for the transcript · M for sound · Esc to pause |
| **Saves** | Automatic, in your browser. The memory archive keeps clues and endings across playthroughs |
| **Themes** | Grief, bereavement, memory and denial |

## Why it matters

Grief rarely looks like the films. It looks like setting the table for two out of habit, or repainting a room so
you don't have to see it. *still, you* is about that quieter kind of loss, and about how remembering, painful as it
is, is how we keep people. Games are good at letting you sit inside a feeling instead of being told about it, and
this one asks for nothing but a little quiet and some attention.

## Why open source

Small narrative games are a great way to learn how stories become software, and this one is built to be read: the
whole story lives in plain TypeScript data (`src/story/acts/`), driven by a small engine with tests. Writers can
fork it to tell their own story with the same engine. And the pause menu can export the entire narrative graph,
clues and endings as a Godot 4 story pack, so the story isn't locked into this one front end.

## Run it

Needs Node.js 22 or newer.

```bash
npm install
npm run dev        # http://localhost:3000
```

| Command | What it does |
|---|---|
| `npm run build` | production build in `dist/`, playable from any static host |
| `npm test` | engine tests: no dead links in the story graph, a full playthrough to all 3 endings, clue focus, camera, saves and the Godot export |
| `npm run lint` | type-check |

## How it is built

React 19, TypeScript and Tailwind CSS 4 on Vite, with Motion for the camera and transitions and Web Audio for the
ambient sound.

```
src/story/acts/     the script: every line, choice, clue and ending, as typed data
src/story/engine.ts the state machine: advancing, choices, exploration, saves, the archive, Godot export
src/story/camera.ts camera framing for scenes and clue close-ups
src/components/     title, stage, dialogue box, HUD, reconstruction, endings, modals
src/audio/          ambient sound and effects
```

## What's next

*still, you* is being reworked. On the way:

- **A new visual design**, with more scenes and more camera angles in each room.
- **Interactable objects you can pick up and rotate**, so a clue is something you turn over in your hands, not
  only something you read about.
- **An expanded plot**, with more of the life in the house and more to discover in each act.
- And more to come as the rework takes shape.

This project is actively developed and will be regularly updated. Feedback and issues are welcome.

## License

[MIT](LICENSE) for the code and the story. The scene illustrations were made with AI image generation while the
game was prototyped in Google AI Studio.
