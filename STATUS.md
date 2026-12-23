# Status

23 December 2026: published and playable at https://zach-shirley.github.io/run-the-agents/

- Rules are in `src/rules`, the page in `src/ui`. Raise `RULES` in `src/rules/game.js` whenever a rule change could break a saved run.
- After any rule or balance change run `npm test`, then `node tests/browser.mjs chromium`. All balance numbers sit in `T` at the top of `game.js`; `tools/sweep.mjs` compares settings.
- `tools/tester.mjs` lets a slow tester play with a hand-cranked clock.
- Not in the Arcade or on the portfolio: both wait for Zach.
- Not done: a person playing it, a real phone, real Safari, sound by ear.
