# Changelog

## Unreleased
- **Online connection fixes:** clear progress while connecting (server → room → direct connection), understandable errors with a retry button instead of an endless "Connecting …", a timeout if the host does not answer, more STUN servers, one automatic retry when the matchmaking server is flaky, and the host stays reachable if its server link drops
- **Relay for school, company and mobile networks:** when browsers cannot reach each other directly, the game now sends the traffic through the free public Open Relay TURN server (UDP/TCP on ports 80 and 443, TLS on 443); an own relay can be set with the build secret `TURN_CREDENTIALS_URL`, `?relay` forces the relay for testing
- New browser test runs the real PeerJS/WebRTC code against a local PeerJS server

## v1.0.0 – Release
- **Trailer:** a 37-second trailer recorded from real gameplay (MP4) and a trailer GIF at the top of the README
- New README with screenshots of night, rain, jungle, volcano, phone controls and settings
- `?capture` mode: the game advances only on request, so a headless browser can record smooth frames on any machine
- APEX RUSH is complete: 8 tracks, 12 cars, online races for up to 10 players, APEX-AI in every race, Grand Prix, chaos mode, time trial, drift challenge, replays, rivals, spectators, sound, music, gamepad, touch and accessibility options

## v0.12.0 – Sound & polish
- **Accessibility:** colour-blind mode, captions for important sounds, free key bindings – all in the new Settings menu
- Menu animations (switched off when the system asks for reduced motion)
- **Sound:** engine with gear shifts and a voice per car class, tyre squeal, nitro hiss, boost, countdown, lap and finish jingles, item sounds – all synthesised in the browser, no downloads
- Volume slider and mute switch on the title screen (M mutes anywhere)
- **Music:** a synthwave soundtrack generated live – calm in the menu, driving in the race, faster with a lead line on the final lap; own music slider
- You now hear the engines of the cars right around you
- **Phones:** on-screen thumb stick and buttons (gas, brake, drift, nitro, item), optional tilt steering, compact layout for landscape screens
- **Gamepad in menus:** move with the d-pad or stick, A to press, B to go back
- **Faster start:** the physics engine loads only when you start driving – the first download is about 8× smaller
- Fewer draw calls: static scenery and car bodies are merged per material (up to 60 % fewer on Skyline Loop); `?fps` shows frame statistics

## v0.11.0 – Extra features
- **Spectator mode:** join a room while a race is running to watch it (switch drivers with Q/E) and race in the next one
- **Rivals:** the driver who overtakes you most becomes your rival, marked above their car – beat them for +1 Grand Prix point and bonus XP (offline and online)
- **Horn & emotes in the race:** press H to honk (every car model has its own horn) and 1–6 for emotes above your car – everyone online sees and hears them; bots sometimes honk when they pass you
- **Replay & photo mode:** watch the whole race again with chase, orbit or free camera, slow motion and a timeline – and save PNG photos without the UI
- **Highlight clip:** closest overtake, longest drift and biggest jump in up to 15 seconds, right after the race
- **Time trial:** race alone against the see-through ghost of your best lap, stored per track in the browser
- **Drift challenge:** score points for drift angle and speed, build a combo up to ×3 – a wall hit mid-drift loses the points
- **Chaos mode:** item boxes with EMP pulse, sticky mine, homing drone, shield and turbo cell; the back of the field gets stronger items; works online (host decides, clients feel the hits); switch on the title screen or in the lobby
- **Weather & night:** rain (less grip for everyone, rain streaks, wet road), fog and night with headlights – choose on the title screen or in the lobby, or let chance decide

## v0.10.0 – Graphics
- README gallery with all 8 tracks
- Procedural surface detail (asphalt grain, rock, cracked ice, sand dunes), bloom and colour grade per track
- Loading screen that shows instantly; libraries split into cacheable chunks
- Track-specific reflections from CC0 environment maps (Poly Haven, via @pmndrs/assets), loaded on demand
- Own scenery for Sunset Canyon (desert with layered mesas and cacti), Skyline Loop (neon skyscrapers with lit windows) and Grand Circuit (grandstands with crowds, pit building, flags)

## v0.9.0 – All tracks
- **Track vote** in the online lobby: three random tracks, everyone votes, a wheel decides ties
- New track **Glacier Rift**: ice patches with less grip, an ice cave and northern lights – the Neon Cup now has four tracks
- Tracks can define surfaces (grip) and their own environment (sky, fog, scenery)
- Track selection on the title screen and for the host in the online lobby
- New track **Orbital Station** (Turbo Cup): low gravity for long jumps, a glass tube shortcut and a space station around the track
- **Grand Prix for both cups**: the Grand Prix plays the cup of the track selected on the title screen
- New track **Volcano Rush** (Turbo Cup): a spiral around a smoking volcano; lava flows cover one half of the road and switch sides every lap; lava tube shortcut
- New track **Jungle Ruins** (Turbo Cup): drive through a waterfall, cross a rope bridge high above the jungle floor, and take the temple shortcut once the ruin collapses in lap 2
- **Rockfall** on Sunset Canyon: a rock barrier blocks a canyon shortcut; from lap 2 boulders crash down and open it
- **Drawbridge** on Neon Harbor: from lap 2 the bridge leaves rise and turn into a jump, with blinking warning lights and a banner
- **Shortcut** through a warehouse on Neon Harbor – laps through it count only when you really drive through; shown dashed on the minimap

## v0.8.0 – Submission release
- German/English UI toggle (remembered in the browser, `?lang=de|en`)
- Architecture documentation with module, data-flow and pipeline diagrams (`docs/architecture.md`)
- README section "How the AI was built (CRISP-DM)", English screenshots
- `CONTRIBUTING.md` and issue templates; all public documentation in English
- More robust online end-to-end test on slow CI runners

## v0.7.0 – AI driver, part 2
- Stage 2 training: evolution strategy (`pnpm ai:evolve`) on top of behavior cloning
- APEX-AI v2 is 5.5 % faster than the rule-based bots on an unseen track
- APEX-AI joins every race, offline and online, with its own livery and AI markers on the minimap and results
- Report: v1 vs v2 vs rule-based bot, evolution curve; CRISP-DM phases 5–6 documented

## v0.6.0 – AI driver, part 1
- Headless simulation package (`packages/sim`) shared by the game and AI training
- New tracks: Sunset Canyon, Skyline Loop, Grand Circuit
- APEX-AI pipeline (`packages/ai`): telemetry recording, own MLP, behavior cloning with early stopping, evaluation and data analysis report
- Documentation of the AI development along CRISP-DM (`docs/ai-driver.md`, `docs/ai/report.md`)

## v0.5.0 – Garage
- 12 cars in 4 classes, each with its own body shape
- XP, levels and credits; cars unlock by level or by winning a Grand Prix
- Performance and visual tuning, performance index, local save game

## v0.4.0 – Podium & Grand Prix
- 3D podium with trophy, confetti, fireworks and a camera orbit
- Awards: fastest lap, drift king, most overtakes, comeback of the race
- Grand Prix mode with 4 races, overall standings and a cup ceremony

## v0.3.0 – Online multiplayer
- Online races for up to 10 players via room code or link, peer-to-peer without a server
- Lobby with names, ready status, lap count and bot fill
- Rejoin after a disconnect; a bot drives the car in the meantime

## v0.2.0 – First race
- Neon Harbor track with a jump and harbor scenery
- 9 bots, 3 laps, countdown with perfect start, minimap, positions
- Slow-motion finish and results table with points

## v0.1.0 – Driving feel
- Test drive on a neon test ground with physics, jumps and cones
- Drift with three boost stages, nitro, reset
- Chase camera, HUD with speedometer and nitro bar

## v0.0.1 – Foundation
- Project structure, build, tests and automatic deployment to GitHub Pages
- Animated neon title screen
