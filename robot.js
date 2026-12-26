// Grid units are 0.4 m. Retraced segments are interior walls.
const wall = [
  [0, 6],
  [1, 6],
  [1, 4],
  [2, 4],
  [2, 6],
  [5, 6],
  [5, 4],
  [3, 4],
  [3, 5],
  [4, 5],
  [3, 5],
  [3, 4],
  [5, 4],
  [5, 6],
  [6, 6],
  [6, 3],
  [4, 3],
  [4, 2],
  [6, 2],
  [6, 0],
  [5, 0],
  [5, 1],
  [4, 1],
  [4, 0],
  [1, 0],
  [1, 1],
  [3, 1],
  [3, 3],
  [2, 3],
  [2, 1],
  [0, 1],
  [0, 2],
  [1, 2],
  [1, 3],
  [0, 3],
  [0, 6],
];
const walls = wall.slice(1).map((b, i) => [wall[i], b]),
  P = ([x, y]) => [245 + x * 79, 89 + y * 79],
  mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
function free([x, y], r = 0.25) {
  let yes = false;
  for (let [[a, b], [c, d]] of walls) {
    if (b > y != d > y && a > x) yes = !yes;
    if (
      Math.hypot(
        x - clamp(x, Math.min(a, c), Math.max(a, c)),
        y - clamp(y, Math.min(b, d), Math.max(b, d)),
      ) < r
    )
      return false;
  }
  return yes;
}
function clear(a, b, r = 0.25) {
  let n = Math.ceil(dist(a, b) / 0.06);
  for (let i = 0; i <= n; i++)
    if (!free(mix(a, b, i / (n || 1)), r)) return false;
  return true;
}
function laser([x, y], t) {
  let u = Math.cos(t) || 1e-8,
    v = Math.sin(t) || 1e-8,
    l = 7;
  for (let [[a, b], [c, d]] of walls) {
    let h = a === c ? (a - x) / u : (b - y) / v;
    if (
      h > 0 &&
      h < l &&
      x + h * u >= Math.min(a, c) - 1e-6 &&
      x + h * u <= Math.max(a, c) + 1e-6 &&
      y + h * v >= Math.min(b, d) - 1e-6 &&
      y + h * v <= Math.max(b, d) + 1e-6
    )
      l = h;
  }
  return l;
}
let seed = 79,
  rand,
  goal = [5.55, 0.45],
  start = [0.5, 5.5],
  nodes,
  edges,
  path,
  pos,
  theta,
  trace,
  parts,
  look = 0.43,
  noise = 0.03,
  running = false,
  show = true,
  tick = 0,
  status = "Ready";
function plan() {
  rand = rng(seed);
  nodes = [start, goal];
  edges = [];
  running = false;
  trace = [];
  pos = start;
  tick = 0;
  while (nodes.length < 245) {
    let p = [6 * rand(), 6 * rand()];
    if (free(p, 0.29)) nodes.push(p);
  }
  let adj = nodes.map(() => []);
  nodes.forEach((a, i) =>
    nodes.slice(0, i).forEach((b, j) => {
      if (dist(a, b) < 1.12 && clear(a, b, 0.28)) {
        edges.push([a, b]);
        adj[i].push(j);
        adj[j].push(i);
      }
    }),
  );
  let cost = nodes.map(() => Infinity),
    prev = [],
    q = [0];
  cost[0] = 0;
  while (q.length) {
    q.sort((a, b) => cost[b] - cost[a]);
    let i = q.pop();
    for (let j of adj[i]) {
      let c = cost[i] + dist(nodes[i], nodes[j]);
      if (c < cost[j]) {
        cost[j] = c;
        prev[j] = i;
        q.push(j);
      }
    }
  }
  path = [];
  if (isFinite(cost[1]))
    for (let i = 1; i !== undefined; i = prev[i]) path.unshift(nodes[i]);
  theta = path.length
    ? Math.atan2(path[1][1] - pos[1], path[1][0] - pos[0])
    : 0;
  parts = arr(95, () => [
    pos[0] + (rand() - 0.5) * 0.49,
    pos[1] + (rand() - 0.5) * 0.49,
  ]);
  status = path.length ? "Ready" : "No path";
  draw();
}
function update(dx, dy) {
  let scan = arr(8, (i) => laser(pos, theta + (i * tau) / 8)),
    total = 0;
  let cloud = parts.map(([x, y]) => [
    x + dx + noise * (rand() - 0.5),
    y + dy + noise * (rand() - 0.5),
  ]);
  let cum = cloud.map(
    (p) =>
      (total += free(p, 0.05)
        ? Math.exp(
            -sum(
              scan.map((v, i) =>
                Math.min(0.2, (v - laser(p, theta + (i * tau) / 8)) ** 2),
              ),
            ) / 0.05,
          )
        : 0),
  );
  parts = cloud.map((p, i) => {
    let r = (total * (i + rand())) / cloud.length;
    return total ? cloud[cum.findIndex((c) => c >= r)] : p;
  });
}
function step() {
  if (!path.length || dist(pos, goal) < 0.075) {
    running = false;
    status = path.length ? "Arrived" : "No path";
    draw();
    return;
  }
  let target = path[1];
  for (let i = path.length - 1; i > 0; i--)
    if (clear(pos, path[i], 0.234)) {
      target = path[i];
      break;
    }
  let d = dist(target, pos),
    aim = mix(pos, target, Math.min(1, look / d)),
    a = Math.atan2(aim[1] - pos[1], aim[0] - pos[0]) - theta;
  a = Math.atan2(Math.sin(a), Math.cos(a));
  let v = Math.min(0.045, d) * Math.max(0, Math.cos(a));
  theta +=
    Math.abs(a) > 0.28
      ? Math.sign(a) * 0.14
      : (2 * v * Math.sin(a)) / Math.min(look, d);
  let dx = v * Math.cos(theta),
    dy = v * Math.sin(theta),
    p = [pos[0] + dx, pos[1] + dy];
  if (!free(p, 0.21)) {
    running = false;
    status = "Safety stop";
    draw();
    return;
  }
  trace.push(pos);
  pos = p;
  tick++;
  update(dx, dy);
  status = "Tracking";
  draw();
}
function draw() {
  bg();
  stamp("TERMINATOR  /  TURTLEBOT3", status.toUpperCase());
  if (show) {
    for (let e of edges) line(e.map(P), "#2b4662", 1);
    nodes.forEach((p) => dot(...P(p), 2, blue));
  }
  line(wall.map(P), "#bccde3", 6);
  line(path.map(P), "#ffc36b", 4);
  line(trace.map(P), green, 4);
  let [x, y] = P(pos);
  for (let i = 0; i < 60; i++) {
    let t = theta + (i * tau) / 60,
      l = laser(pos, t) * 79;
    line(
      [
        [x, y],
        [x + l * Math.cos(t), y + l * Math.sin(t)],
      ],
      "#65c9ff80",
      1.4,
    );
  }
  for (let p of parts) dot(...P(p), 2.6, violet);
  dot(...P(goal), 14, gold);
  dot(...P(goal), 7, "#162030");
  dot(x, y, 13, accent);
  line(
    [
      [x, y],
      [x + 19 * Math.cos(theta), y + 19 * Math.sin(theta)],
    ],
    white,
    4,
  );
  ["Roadmap", "Plan", "Travelled", "Particles"].forEach((s, i) => {
    dot(45, 180 + i * 48, 6, [blue, gold, green, violet][i]);
    txt(s, 62, 187 + i * 48, white, 17);
  });
  txt("LiDAR", 790, 208, dim);
  txt((laser(pos, theta) * 0.4).toFixed(2) + " m", 790, 245, accent, 28);
  txt("HEADING", 790, 325, dim);
  txt((Math.round((-theta * 360) / tau) % 360) + "°", 790, 363, white, 28);
  let estimate = [0, 1].map((k) => sum(parts.map((p) => p[k])) / parts.length);
  metrics(
    ["To goal", (dist(pos, goal) * 0.4).toFixed(2) + " m"],
    ["Pose error", (dist(estimate, pos) * 40).toFixed(1) + " cm"],
    ["PRM nodes", nodes.length],
    ["Filter particles", parts.length],
  );
  legend(
    "Click inside a corridor to replan from the start. The gold ring is the goal. " +
      status +
      ".",
  );
}
btn(
  "Run / pause",
  () => {
    running = !running;
  },
  true,
);
btn("Step", () => {
  running = false;
  step();
});
btn("Reset", plan);
btn("Resample PRM", () => {
  seed++;
  plan();
});
btn("Toggle graph", () => {
  show = !show;
  draw();
});
range("Lookahead · cm", 8, 40, 17, 1, (v) => (look = v / 40));
range("Motion noise · cm", 0, 8, 1.2, 0.2, (v) => (noise = v / 40));
cv.onclick = (e) => {
  let [x, y] = point(e),
    p = [(x - 245) / 79, (y - 89) / 79];
  if (free(p, 0.3) && dist(start, p) > 0.4) {
    goal = p;
    plan();
  } else legend("Choose an open point farther from the walls and start.");
};
notes(
  '<p><b>ROS 2 architecture.</b> Sensor nodes publish LaserScan and Odometry on /scan and /odometry. The localisation node estimates /pose, the planner publishes /path, and the Pure Pursuit controller converts pose and path into linear and angular velocities on /cmd_vel. Separate nodes allow the same control loop to work with simulation and TurtleBot3 sensor interfaces.</p><p><b>Localisation and SLAM.</b> A particle filter propagates candidate poses through a motion model, weights them against predicted laser ranges and resamples. SLAM jointly estimates the map and trajectory. This project’s navigation stage uses a known metric map, so the filter estimates pose against fixed geometry.</p><p><b>Planning and tracking.</b> A probabilistic roadmap (PRM) joins collision-free samples with valid segments. A shortest-path search selects the route. Pure Pursuit uses curvature κ = 2 sin(α) / L, where α is the bearing error to a lookahead target at distance L. The angular command is ω = vκ.</p><p>Simulated sensor readings and motion. <a href="https://github.com/Elcazar/RMA-Terminator">ROS 2 control</a> · <a href="https://github.com/Elcazar/Terminator">Navigation</a></p>',
);
plan();
setInterval(() => {
  if (running) step();
}, 38);
