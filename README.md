# Interactive projects · Sergio Fernández Cordero

[Open the gallery](https://sergiofdzcordero.github.io/coverage-lab/gallery.html) · [Explore AED placement](https://sergiofdzcordero.github.io/coverage-lab/)

Eight independent browser adaptations of university projects. The Windows game is represented only by its cover. The team projects are credited as collaborative work, and these demonstrations implement reduced, interactive versions.

| Demo | Try it |
| --- | --- |
| [AED placement](https://sergiofdzcordero.github.io/coverage-lab/) | Compare minimum facilities, minimum distance and goal programming across five sampled districts. |
| [Dijkstra](https://sergiofdzcordero.github.io/coverage-lab/madrid.html) | Choose endpoints and replay a directed shortest-path search. |
| [Terminator](https://sergiofdzcordero.github.io/coverage-lab/robot.html) | Sample a roadmap, localise and drive a virtual TurtleBot3. |
| [Jump to the Goal](https://sergiofdzcordero.github.io/coverage-lab/learning.html) | Compare on-policy and off-policy TD learning. |
| [ADAQuant](https://sergiofdzcordero.github.io/coverage-lab/ada.html) | Trigger RSI and crossover rules with a synthetic feed. |
| [Hologram](https://sergiofdzcordero.github.io/coverage-lab/vision.html) | Unlock a projection and test PCA under noise. |
| [One perceptron](https://sergiofdzcordero.github.io/coverage-lab/neuron.html) | Train a linear classifier on logic gates. |
| [DassIt](https://sergiofdzcordero.github.io/coverage-lab/chat.html) | Inspect a simulated request, response and service failure. |

## Run locally

Serve the repository over HTTP with `python -m http.server 8000` and open `http://localhost:8000/gallery.html`. No keys or build tools are required.

## Data

Street network © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). The [Madrid graph](madrid.json) prepared for the shared GraphNav project is available under the [Open Database License](https://opendatacommons.org/licenses/odbl/1-0/). The AED demo uses aggregate samples derived from Madrid municipal street and census tables (October 2025, via the [DEA project](https://github.com/Elcazar/DEA)). Each district uses ten dispersed sections within the graph bounds. The samples are for teaching and do not establish clinical coverage.

The robot map follows the P4 laboratory geometry. Other visualisations use generated examples or local rules. No AWS infrastructure, live model, camera or ROS installation is accessed.
