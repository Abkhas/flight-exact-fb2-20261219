# LAST LANTERN AIRLIFT

**LAST LANTERN AIRLIFT: 9 sorties, 18 stages, 3 storm fronts, 18 refits, 20 feats - fly a rescue flying boat through Ha Long Bay before Typhoon No. 9, lifting crews off lit piers as the bay goes dark**

A rescue flying boat, nine sorties and one typhoon. Ha Long Bay, the last light of day.

![make.fun](https://make.fun/badge/best-flight-game-20261219-1200.svg)
![rank](https://make.fun/badge/best-flight-game-20261219-1200/Abkhas/flight-exact-fb2-20261219/rank.svg)
![reward](https://make.fun/badge/best-flight-game-20261219-1200/Abkhas/flight-exact-fb2-20261219/reward.svg)

[make.fun competition](https://make.fun/c/best-flight-game-20261219-1200)

You fly Linh Hai Au 07, a twin-engine rescue flying boat, against Typhoon No. 9. Nine
people wait on the lit piers of the bay. The wall makes landfall in under two hours and
the clock on the HUD is the one the weather keeps.

## Play

`node serve.ts`, then open <http://localhost:8080>. Desktop Chrome, keyboard only.

| Key | Does |
| --- | --- |
| W / S | throttle up and down |
| A / D | turn |
| R / F | trim up and down |
| SPACE | flaps |
| G | gear |
| 1 / 2 | chase or cockpit view |
| C | chart |
| B | BINGO: turn for the ramp now, at a price |
| L | ladder |
| M | radio |
| P | pause |
| ENTER | confirm |
| R | restart (on the debrief) |
| S | save (on the ramp and the debrief) |
| ESC | back |

## What is in it

Nine sorties, eighteen stages, three storm fronts, eighteen refits and twenty feats. A
sortie is two stages: fly the lane and lift the crew off its pier, then touch down on the
water and take the grade. Rings thread on the ladder: STEADY x1, SMOOTH x2, GROOVE x4,
ON RAILS x8. BINGO and GO AROUND are priced before they are taken. The ramp gives you 52
minutes and one card: refuel, repair or refit.

The bay is alive: junks sail and anchor, lanterns bob, crews wave from the piers, a
stretcher goes up the float, the lighthouse sweeps, the village lights come on, the sun
sinks a little with every sortie, and by the ninth it is the last light. Rain, spray, prop
wash and the lightning wall are drawn in the same canvas; the engine, rain, radio and
chimes are made with WebAudio, so the game loads no sound file and makes no network
request.

## Hand in

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and writes
`dossier.json` with `vendor/makefun-game.ts`. The game is plain static files: `game/index.html`
and its ES modules, no build step, no library.

`shots.json` lists the four screenshots and the query that stages each one
(`?shot=cover&seed=9`, `?shot=cockpit&seed=9`, `?shot=turnaround&seed=9`,
`?shot=debrief&seed=9`); `src/shotDirector.js` builds a real world for each and `src/shots.js`
draws it with the same renderer the flight uses.

## Layout

`game/src/` holds one file per job: the airframe (`flightModel`), throttle
(`throttleDiscipline`), turning (`turnCoordinator`), stall (`stallAndBuffet`), speed gates,
rings (`ringThreading`), the ladder, fuel, BINGO, damage, floats, engines, the fronts, gusts,
downdraughts, sea state, the landing grader, the touchdown recorder, the crash investigator,
goals, the sortie board and its decisions, the ramp economy, refits, the crew, feats, score,
radio, chart, the cast, the camera, the sea and karst renderers, rain and spray, the dials,
the instrument panel, the cockpit, the HUD, the world, the shots, sound, input and save
slots.

MIT.
