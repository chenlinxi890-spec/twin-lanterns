# Twin Lanterns

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/chenlinxi890-spec/twin-lanterns/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/chenlinxi890-spec/twin-lanterns/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

A spot-the-difference game set in one small harbour town, painted six
times: dawn, market morning, blossom lane, lantern dusk, festival night
and snowfall. Each scene's twin picture hides 7 to 12 quiet changes — a
lighthouse beam, a vanished cat, a clock telling another time. Click
either picture where they disagree; found differences ring in green on
both panels while a big counter tracks how many remain. The clock always
ticks, wrong clicks cost 8 seconds, hints pulse a ring for 40 points, a
magnifier (Z) zooms the sneakiest corners, and streaks pay bonus points.

## Play

```sh
node serve.ts
# open http://localhost:8080
```

Mouse clicks mark differences. Keyboard: arrows aim the crosshair, Enter
marks, Tab switches picture, H hint, Z magnifier, P pause, R restart,
1–6 jump to a scene, M mute.

The game is static files under `game/` with no build step and no network
requests; all art is canvas-drawn and all sound is synthesized WebAudio.
`main.ts` hands the game in by copying `game/` and `screenshots/` to
`/output` and writing the dossier with the vendored make.fun library.
