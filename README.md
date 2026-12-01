# Firarti — Horizontal AI Traffic Lab

A browser-based, offline, horizontal 2D traffic simulator. A tabular Q-learning agent learns to select lanes and adjust speed using traffic observations, rewards, and collision penalties.

## Project structure
- `index.html`: app structure and controls
- `styles.css`: responsive landscape presentation
- `js/config.js`: world dimensions and simulation constants
- `js/traffic.js`: traffic generation, lane following, spacing and collision checks
- `js/agent.js`: Q-learning, persistence and exploration
- `js/renderer.js`: horizontal 2D drawing
- `js/main.js`: game loop, controls, reward and episode management

## Run
Open the GitHub Pages site in a modern browser. No server, backend, libraries or network access are required after loading the files.

## AI
The agent observes its lane, nearby traffic gaps in all lanes and current speed. It chooses to stay, change one lane, accelerate or brake. The Q-table is stored locally in the browser as `firarti-brain-v2`.

This is an educational reinforcement-learning simulation, not a real-world autonomous-driving system.
