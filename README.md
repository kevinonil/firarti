# Firarti — Self-driving AI Lab

A mobile-friendly, offline 2D traffic simulator where a small agent learns lane choices using tabular Q-learning.

## Run it
Open [the live GitHub Pages site](https://kevinonil.github.io/firarti/) after Pages is enabled, or open `index.html` in any modern browser. No build tools, server, dependencies, or network access are required.

## Controls
- **Train AI**: learn through repeated episodes.
- **Watch AI**: use the current learned policy without exploration.
- **Pause / Reset**: control the simulation.
- **Save brain**: store the Q-table in this browser's local storage.
- **Clear brain**: erase saved learning.

## Learning model
The agent observes its current lane and coarse traffic-gap measurements, then chooses stay / move left / move right. Q-values are updated with the standard temporal-difference rule:

`Q(s,a) ← Q(s,a) + α [r + γ max Q(s',a') − Q(s,a)]`

The reward design encourages survival and passing traffic while strongly discouraging collisions. This is a compact educational demo, not a production autonomous-driving system.

## Notes
Learning is performed locally in the browser. Saved progress belongs to the browser/device where it was trained.
