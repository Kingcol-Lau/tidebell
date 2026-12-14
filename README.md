# tidebell-tactics

[![make.fun](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600)
[![rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/Kingcol-Lau/tidebell/rank.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600)
[![reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/Kingcol-Lau/tidebell/reward.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600)

Entry for the make.fun bounty: https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600

**TIDEBELL: the sea takes one elevation band every round, and the bell
rings the drowned back — kill from ▲3 to silence them forever.
6 heroes, 18 skills, 10 foe kinds × 3 tide ranks + 30 wraith forms,
12 arenas, 6 terrains, 15 hero-pair combos, 12 weather fronts,
9 harbour orders, 24 relics, 36 harbour events, 6 formations,
5-map campaign ending at THE LAST BELL (boss in 3 phases).**

Prepared 2026-12-14 for make.fun `best-turn-based-tactics-game-20261213-1600`
($100, 50 paid places, no entry fee on the bounty page, closes
2026-12-14 16:00 UTC = 17:00 Europe/Rome). v2 (2026-12-14): class-silhouette sprites replace letter tokens,
shockwave/splash effects, big damage floaters, differentiated skills,
four distinct screenshot arenas. v3: cliff-face elevation rendering, bigger sprites, relic draft + harbour events + 3-phase boss systems. v4: 12 rotating weather fronts bend hit/damage in the forecast, all 15 hero-pair combos grant named adjacency bonuses, 9 harbour orders deal a score objective per map; screenshots re-rendered with the new HUD numbers. v5: bell-tolls system (low kills rise as wraiths at the toll, high kills silenced, Bellcharge, 6 formations), giant wave-wall crest on the flood boundary, bigger sprites, wraith on the cover. The next tactics round
(`best-turn-based-tactics-game-20261214-1600`, opens 2026-12-14 16:00 UTC)
charges a $0.50 entry fee and is skipped under the zero-spend rule.

Every tile has an elevation (▲0–▲4). Each round the tide rises one band:
flooded tiles drown whoever stands there (-6 HP, slow movement), and the
next band is painted orange a round ahead, so positioning is a countdown.
Blue tiles show true move range (terrain + flood costs), red rings mark
targets in range, and hovering a foe shows the full damage forecast —
high ground, cover, backstab, flood bonus, hit chance and why it can miss.
Turn-order ribbon, battle log, floating damage, 18 differentiated skills (taunt wall,
hook rain, whirlpool pull, mend, vanish, charge-shove) and tide tricks
(push the sea back, sanctuary heal, anchor throw), enemy AI that
flees the flood and hunts your weakest hero, score wall at the end.

## Run it

```sh
node serve.ts   # then open http://localhost:8080
# or just open game/index.html in a browser
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # writes out/dossier.json
```

Mouse + keys 1/2/3, Space ends turn, `?seed=N` reproducible arena,
`?shot=cover|skill|tide|victory` screenshot poses. Zero network, zero build.
MIT license. Screenshots are real headless-Chrome renders (`shots.json`).
