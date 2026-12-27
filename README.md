# Interactive projects · Sergio Fernández Cordero

[Open the gallery](https://sergiofdzcordero.github.io/coverage-lab/gallery.html) · [Explore AED placement](https://sergiofdzcordero.github.io/coverage-lab/)

Eight interactive projects and a playable Unity game.

| Demo | Try it |
| --- | --- |
| [AED placement](https://sergiofdzcordero.github.io/coverage-lab/) | Compare set covering, p-median and constrained p-median on a synthetic grid. |
| [Dijkstra](https://sergiofdzcordero.github.io/coverage-lab/madrid.html) | Choose endpoints and replay a directed shortest-path search. |
| [Terminator](https://sergiofdzcordero.github.io/coverage-lab/robot.html) | Sample a roadmap, localise and drive a virtual TurtleBot3. |
| [Jump to the Goal](https://sergiofdzcordero.github.io/coverage-lab/learning.html) | Compare on-policy and off-policy TD learning. |
| [ADAQuant](https://sergiofdzcordero.github.io/coverage-lab/ada.html) | Trigger RSI and crossover rules with a synthetic feed. |
| [Hologram](https://sergiofdzcordero.github.io/coverage-lab/vision.html) | Unlock a projection and test PCA under noise. |
| [One perceptron](https://sergiofdzcordero.github.io/coverage-lab/neuron.html) | Train a linear classifier on logic gates. |
| [DassIt](https://sergiofdzcordero.github.io/coverage-lab/chat.html) | Explore guest chats, history and profile management. |
| [La abadía del eclipse](https://sergiofdzcordero.github.io/coverage-lab/abbey.html) | Survive five waves in a first-person Unity WebGL game. |

## Run locally

Serve the repository over HTTP with `python -m http.server 8000` and open `http://localhost:8000/gallery.html`. No keys or build tools are required.

## Data

Street network © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). The [Madrid graph](madrid.json) prepared for the shared GraphNav project is available under the [Open Database License](https://opendatacommons.org/licenses/odbl/1-0/). The AED demo uses only synthetic coordinates and distances.

The robot map follows the Terminator project geometry. Other visualisations use generated examples or local rules. No AWS infrastructure, live model, camera or ROS installation is accessed.

