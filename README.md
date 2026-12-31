# Run the Agents

You run a round office at night. The staff are small machines: fast, eager and sometimes confidently wrong. You decide who gets which job, what to underline, what to check and when to step in.

**Play it: https://zach-shirley.github.io/run-the-agents/** (desktop or phone, no install, no account)

**Status:** complete and playable from start to finish.

## How to play

- Tap a client's slip, read what they want and give it to a worker. On a computer you can also drag the slip.
- A finished worker holds up its page. **Open** it to check, or **Send** it unread. Pages sent while still hot earn a tip.
- In an open page, tap whatever doesn't match the request. If you're right it's fixed. If you're wrong, the worker explains itself and you lose four seconds.
- The marks under each worker are its last few results that you know about: green for right, red for the kind of mistake it made. An open page shows the running count, and each evening ends with a short report on everyone.
- Hearts show what a mistake would cost you in trust. Rent is due every night. Trust at zero ends the run, and so does missing the rent twice.
- Underline one line of a request and it won't go wrong. Tap a worker that's drifting to pull it back. From night three, workers can check each other, but no worker can see a mistake in its own blind spot.

Keys: 1 to 4 pick a slip, Q W E R T pick a worker, 1 to 9 pick a line, S sends, Shift with a worker's key sends its page unread, Esc closes, P pauses, M mutes.

## What it's about

Checking costs time. Not checking costs trust. Every mistake can be found by comparing the page with the request, and some work that looks strange is exactly what was ordered. Workers' habits stay the same from run to run, but their blind spots and best kinds of job are dealt fresh, so you have to watch them again.

There is no AI in it. Requests, pages and mistakes are generated in the browser from written parts. Nothing is collected and nothing is sent anywhere; progress stays in your browser.

## Does judgement win?

Scripted players with human reading speeds and imperfect eyes played 120 runs in each setting. In the main office at normal speed:

| Player | Wins | Usually loses on |
|---|---|---|
| Reads by risk | 85% | |
| Reads everything | 7% | rent |
| Reads everything, but assigns and underlines well | 8% | rent |
| Reads nothing | 0% | trust |
| Reads nothing, but assigns and underlines well | 8% | trust |
| Reads at random | 6% | trust |

All offices and reading speeds are in [`reports/players.md`](reports/players.md). The office clock fits itself to how fast you read, so slow readers aren't punished. Your very first run has lower rent and is easier than these figures.

## Run it yourself

Any static file server works; there's no build step and nothing to install. With Node 20 or later:

```
npm start       # http://localhost:8412
npm test        # fairness, rules and scripted players, about 20 seconds
node tests/browser.mjs chromium|firefox|webkit    # needs Playwright installed globally
```

- `src/rules`: the whole game, with no page code. `src/ui`: the page, art and sound. `tools/players.mjs`: the scripted players.
- [`DESIGN.md`](DESIGN.md): the design on one page.

## What was tested

- **Fairness:** a separate judge that sees only the request and the page agreed with the game on about 124,000 generated pages. No mistake is invisible, and no right page is called wrong.
- **Rules:** underlining, every checker's blind spot, saves and all five offices.
- **The page:** a script plays to an ending with real clicks and taps in Chromium, Firefox and WebKit, at desktop, phone and sideways phone sizes.

- **A newcomer:** an AI tester who had not seen the design played two and a half nights. It found pages showing things nobody asked for; that and its other complaints were fixed.

**Not tested:** a physical phone, real Safari (WebKit on Windows isn't the same thing and has no sound), screen readers, how it sounds to a person, and how hard it feels to people.

## Credits

Directed by Zach Shirley. Design, writing, code, art and testing were done with AI (Claude). Fonts: Unbounded and Inter, both under the SIL Open Font License.

All rights reserved; source is public to read.
