# Life

*Until January 2, 2027 it was called Garden of Two, and the repository still carries that name.*

An 8-bit simulation of life. Two couples begin with nothing, in a garden that feeds them. When something bothers them for long enough, they get an idea. When they have the parts, they make it. They fall in love, have children, grow old, found towns, laws, faiths and countries, and climb from the first stone knife to about today. It only runs while it is open.

## Playing it

- **The app:** "Life" in Claude, installed on the desktop. When it is opened with internet, it is always the newest version.
- **Without the app:** on this page choose *Code*, then *Download ZIP*, unpack it, and double-click `index.html`. Everything works that way except the connection to Claude, which only the app has. A world lives where it was started. To take it along, use *Save a copy* and *Open a copy* in the menu.

## What is where

| Folder | What it holds |
| --- | --- |
| `index.html`, `css`, `js`, `fonts` | the game itself, and nothing else belongs to it |
| `design` | the plans: how each part is meant to work |
| `research` | how the things people invent were really made, and when |
| `tests` | the checks, with twelve saved worlds to try them on in `tests/worlds` |
| `tools` | small helpers: the offline copy, checks for the catalog and the conversations, long histories, and politics over centuries (`tools/centuries.js`) |

## Never losing anything

- `main` is always the version that is in the app.
- Every update of the app is a version of its own, with the day in its title. All of them are listed under *Commits*, and each can be brought back.
- New parts are built on the side and only come into `main` once every check has passed: `bash tests/all.sh`

The lettering is Pixelify Sans, under the SIL Open Font License (`fonts/OFL.txt`).
