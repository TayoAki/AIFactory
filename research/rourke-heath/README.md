# Research: Rourke (@RourkeHeath), how AI films get made

Transcripts of the YouTube channel [@RourkeHeath](https://www.youtube.com/@RourkeHeath) ("Learn to make cinematic films, ads and content with the latest AI tools"), fetched with [Supadata](https://supadata.ai) on 17 December 2026 and read for the process of making AI films.

| File | What it is |
|---|---|
| [AI_FILM_PROCESS.md](AI_FILM_PROCESS.md) | **Start here.** The process, step by step, with model notes, costs, failures and fixes, and what it suggests for Scene Grid |
| [notes/](notes/) | Detailed notes per video, in 7 themed groups, with every prompt that was read out |
| `videos.json` | Every video on the channel (41 long, 336 Shorts) with its title and whether its transcript is saved |
| `transcripts/` | The raw transcripts, one text file per video. **Not in git** (see below) |

## What was fetched

- **34 of 41 long videos.** The free Supadata plan had 34 credits left for the month (one credit per transcript), so the videos were ranked by relevance to the filmmaking process and fetched in that order.
- **The 7 long videos not fetched** are the least relevant to film:
  - [Claude Opus 5.5: How To Make Motion Graphics](https://www.youtube.com/watch?v=cDb-wPq0Iyk)
  - [How to Edit Instagram Videos With AI (Claude Code)](https://www.youtube.com/watch?v=M59zhPRXg1I)
  - [How to Make Motion Graphics With AI in After Effects](https://www.youtube.com/watch?v=mcpAbTHFIRE)
  - [From Freelancer to AI Agency: How to Get Clients, Price Work & Scale](https://www.youtube.com/watch?v=Uuvlqe2R06M)
  - [How To Make Realistic AI UGC (Tutorial)](https://www.youtube.com/watch?v=Sej-1olOCBc)
  - [How To Use Nano Banana Inside Photoshop](https://www.youtube.com/watch?v=2jDgEAsOJx4)
  - [How To Create Micro Worlds In Photoshop](https://www.youtube.com/watch?v=wAjAKJu4Y9Q)
- **None of the 336 Shorts.** Most are sponsored tool demos. These look worth a credit each for the film process:
  `iUxW84gZDOo` 34 Shot Types Every AI Filmmaker Should Know ·
  `bt2HQllzpzE` Lighting is what separates a flat AI generation from a cinematic one ·
  `4-lG3dI-fDA` How To Create a Continuous Story with Freepik Spaces ·
  `w7OMcK_DrSQ` How to create consistent AI outputs with Freepik Spaces ·
  `OGKk5D9scWg` How to Create Consistent Character Voices with Magnific ·
  `X4z8ykI_Z5k` How to Make Cinematic AI Videos with Magnific ·
  `9vBOYyGAOrE` How To Create a Netflix Trailer With Your Phone Using Magnific ·
  `RBim1HtuSnE` How to Use Multi Shot with Kling 3.0 ·
  `3jcvzgbOWfY` How To Create Multi-Angle Scenes with Higgsfield MCP ·
  `YKGhX9Dxycg` How to automate sound design on every video using Artlist ·
  `9gJMXPm56yw` How to Color Match with AI ·
  `5p22dVQpwmo` How to Make Seamless Transitions Between Videos With AI

YouTube blocks transcript requests from cloud servers, so a paid service like Supadata is needed from here.

## Fetching the rest

`tools/channel-transcripts.js` (no dependencies, Node 18+) lists the channel, skips videos already saved, and stops when credits run out. It only uses a video's own captions, never paid AI transcription. Put `SUPADATA_API_KEY=...` in `.env`, then:

```bash
node tools/channel-transcripts.js @RourkeHeath research/rourke-heath
```

Just the Shorts listed above:

```bash
node tools/channel-transcripts.js @RourkeHeath research/rourke-heath --only iUxW84gZDOo,bt2HQllzpzE,4-lG3dI-fDA,w7OMcK_DrSQ,OGKk5D9scWg,X4z8ykI_Z5k,9vBOYyGAOrE,RBim1HtuSnE,3jcvzgbOWfY,YKGhX9Dxycg,9gJMXPm56yw,5p22dVQpwmo
```

## Why the transcripts aren't committed

This repository is public, and the transcripts are the creator's words in full. They are kept locally in `transcripts/` (ignored by git). The process document and notes summarise them and quote only what's needed, with a link to every video.
