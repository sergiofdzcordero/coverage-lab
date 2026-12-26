const grid = ["XXXXX", "FFXFF", "FFXFF", "FFFFG", "FXFFF", "FXFFF", "XXXXX"],
  kind = (s) => grid[Math.floor(s / 5)][s % 5],
  starts = [5, 10, 15, 20];
let epsilon = 0.18,
  p = 0.8,
  alpha = 0.16,
  seed = 8,
  count = 0,
  agents,
  random,
  origin = 15;
function move(s, a) {
  return s % 5 === 4 ? s + 5 : s + 1 + (a ? 5 : -5);
}
function greedy(q) {
  return +(q[1] > q[0]);
}
function episode(agent, off, r) {
  let q = agent.q,
    s = starts[Math.floor(r() * 4)],
    policy = (u) => (r() < epsilon ? +(r() < 0.5) : greedy(q[u])),
    a = policy(s);
  for (let i = 0; i < 10; i++) {
    let t = move(s, r() < p ? a : 1 - a),
      val = kind(t),
      reward = val === "X" ? -5 : val === "G" ? 5 : -1;
    let b = val === "F" ? policy(t) : 0,
      target = reward + (val === "F" ? 0.95 * q[t][off ? greedy(q[t]) : b] : 0);
    q[s][a] += alpha * (target - q[s][a]);
    if (val !== "F") {
      agent.wins.push(+(val === "G"));
      break;
    }
    s = t;
    a = b;
  }
}
function train(n) {
  for (let i = 0; i < n; i++)
    agents.forEach((a, j) => episode(a, j, random[j]));
  count += n;
  draw();
}
function reset() {
  agents = arr(2, () => ({ q: arr(35, () => [0, 0]), wins: [] }));
  random = [rng(seed), rng(seed)];
  count = 0;
  train(0);
}
function draw() {
  bg();
  stamp("TEMPORAL DIFFERENCE", count + " episodes per agent");
  agents.forEach(({ q, wins }, j) => {
    let col = j ? green : violet,
      ox = 66 + j * 470,
      C = (s) => [ox + 68 * (s % 5) + 32, 122 + Math.floor(s / 5) * 58 + 27];
    txt(j ? "Q-LEARNING" : "SARSA", ox, 104, col, 23);
    for (let s = 0; s < 35; s++) {
      let [x, y] = C(s),
        v = kind(s);
      box(
        x - 32,
        y - 26,
        64,
        52,
        v === "X" ? "#392c40" : v === "G" ? "#206f58" : "#223750",
        8,
      );
      txt(
        v === "X"
          ? "×"
          : v === "G"
            ? "★"
            : s % 5 === 4
              ? "↓"
              : greedy(q[s])
                ? "↘"
                : "↗",
        x,
        y + 8,
        v === "X" ? red : white,
        24,
        "center",
      );
    }
    let s = origin,
      path = [C(s)];
    while (kind(s) === "F") {
      s = move(s, greedy(q[s]));
      path.push(C(s));
    }
    line(path, col + "b0", 5);
    dot(...path[0], 8, col);
    dot(...C(s), 9, col);
    let series = wins.slice(-500);
    line(
      series.map((_, i) => [
        ox + (i * 338) / series.length,
        579 -
          (45 * sum(series.slice(Math.max(0, i - 49), i + 1))) /
            Math.min(i + 1, 50),
      ]),
      col,
      2,
    );
  });
  metrics(
    ...agents.map((a, i) => [
      i ? "Q · success" : "SARSA · success",
      count
        ? Math.round((100 * sum(a.wins.slice(-200))) / Math.min(count, 200)) +
          "%"
        : "—",
    ]),
    ...agents.map((a, i) => [
      i ? "Q · start value" : "SARSA · start value",
      Math.max(...a.q[origin]).toFixed(2),
    ]),
  );
  legend(
    "Lines show greedy actions without slips. Curves show training success over a rolling 50 episodes.",
  );
}
btn("+500 episodes", () => train(500), true);
btn("+10,000", () => train(10000));
btn("Reset", reset);
select("Trace from row", ["3", "1", "2", "4"], (i) => {
  origin = [15, 5, 10, 20][i];
  draw();
});
range("Exploration ε", 0, 0.8, 0.18, 0.01, (v) => {
  epsilon = v;
  reset();
  train(3000);
});
range("Action reliability", 0.5, 1, 0.8, 0.05, (v) => {
  p = v;
  reset();
  train(3000);
});
range("Learning rate", 0.01, 0.8, 0.16, 0.01, (v) => {
  alpha = v;
  reset();
  train(3000);
});
notes(
  "<p><b>Temporal-difference control.</b> In the 7 × 5 Markov decision process, actions advance diagonally with a configurable probability of reversal. The right edge forces a downward transition. Rewards are −1 per move, −5 on collision and +5 at the goal.</p><p>Both agents update Q(s,a) ← Q(s,a) + α[target − Q(s,a)]. SARSA uses r + γQ(s′,a′), with a′ sampled from the ε-greedy behaviour policy. Q-learning uses r + γ maxₐ Q(s′,a). For terminal transitions the target is r. The difference matters near obstacles because SARSA accounts for subsequent exploratory actions.</p><p>γ = 0.95. Success rates use up to 200 recent simulated episodes per agent.</p>",
);
reset();
train(3000);
