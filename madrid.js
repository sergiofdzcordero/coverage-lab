async function start() {
  let m = await madrid(),
    adj = m.pts.map(() => []),
    view = ([x, y]) => [480 + (x - 3.5) * 138, 330 + (y - 6.55) * 138],
    pts = m.pts.map(view),
    fast = false,
    anim,
    from,
    to,
    first = true;
  for (let [u, v, d, s, k] of m.edges)
    adj[u].push([v, d / 10, ((d / 10) * 3.6) / (s || 30), k]);
  function nearest(p) {
    return pts.reduce(
      (best, q, i) =>
        adj[i].length && dist(p, q) < dist(p, pts[best]) ? i : best,
      0,
    );
  }
  bg();
  streets(m, view);
  let base = cache();
  function solve(play = false) {
    clearInterval(anim);
    let costs = pts.map(() => Infinity),
      prev = [],
      seen = [],
      order = [],
      queue = [[0, from]];
    costs[from] = 0;
    while (queue.length) {
      queue.sort((a, b) => b[0] - a[0]);
      let [d, u] = queue.pop();
      if (seen[u]) continue;
      seen[u] = true;
      order.push(u);
      if (u === to) break;
      for (let [v, l, t, k] of adj[u]) {
        let next = d + (fast ? t : l);
        if (next < costs[v]) {
          costs[v] = next;
          prev[v] = [u, l, t, k];
          queue.push([next, v]);
        }
      }
    }
    let route = [],
      km = 0,
      time = 0,
      names = [];
    if (seen[to])
      for (let u = to; ; ) {
        route.unshift(pts[u]);
        if (u === from) break;
        let [v, l, t, k] = prev[u];
        km += l / 1000;
        time += t;
        let name = m.names[k];
        if (name && names[0] !== name) names.unshift(name);
        u = v;
      }
    function paint(n) {
      base();
      for (let i = 0; i < n; i++) dot(...pts[order[i]], 2.6, "#64ceff9b");
      if (n >= order.length) {
        line(route, "#101722", 10);
        line(route, accent, 5);
      }
      for (let [u, t] of [
        [from, "A"],
        [to, "B"],
      ]) {
        let [x, y] = pts[u];
        dot(x, y, 21, "#111a27");
        dot(x, y, 17, accent);
        txt(t, x, y + 7, "#101622", 20, "center");
      }
      box(686, 570, 274, 30, "#091120ee", 5);
      txt("© OpenStreetMap contributors", 946, 591, white, 16, "right");
      stamp(
        "MADRID   /   " + (fast ? "TRAVEL TIME" : "DISTANCE"),
        n.toLocaleString("en") + " settled",
      );
      metrics(
        ["Distance", route.length ? km.toFixed(2) + " km" : "—"],
        ["Estimate", route.length ? (time / 60).toFixed(1) + " min" : "—"],
        ["Settled nodes", n],
        ["Road segments", Math.max(0, route.length - 1)],
      );
    }
    legend(
      !route.length
        ? "No directed path between these nodes. Choose another intersection."
        : "Next click sets " +
            (first ? "A" : "B") +
            "  ·  " +
            names.slice(0, 5).join(" → ") +
            (names.length > 5 ? " …" : ""),
    );
    if (play) {
      let n = 0;
      anim = setInterval(() => {
        n = Math.min(n + Math.ceil(order.length / 75), order.length);
        paint(n);
        if (n === order.length) clearInterval(anim);
      }, 30);
    } else paint(order.length);
  }
  function preset(i) {
    let [a, b] = [
      [
        [285, 463],
        [678, 194],
      ],
      [
        [189, 271],
        [732, 483],
      ],
      [
        [443, 509],
        [527, 134],
      ],
    ][i];
    from = nearest(a);
    to = nearest(b);
    first = true;
    solve();
  }
  select(
    "Cross-city examples",
    ["Southwest → Northeast", "West → Southeast", "South → North"],
    preset,
  );
  select("Edge cost", ["Length · metres", "Estimated time · seconds"], (i) => {
    fast = !!i;
    solve();
  });
  btn("Replay search", () => solve(true), true);
  btn("Swap A / B", () => {
    [from, to] = [to, from];
    solve();
  });
  cv.onclick = (e) => {
    let p = point(e);
    if (p[1] < 67) return;
    if (first) from = nearest(p);
    else to = nearest(p);
    first = !first;
    solve();
  };
  notes(
    "<p><b>Directed shortest paths.</b> An intersection is a vertex and each permitted direction of travel defines an edge. With non-negative costs, the unsettled vertex of smallest tentative distance can be finalised. Each outgoing edge updates d(v) to min(d(v), d(u) + w(u,v)). A predecessor chain recovers the optimal route.</p><p><b>Cost model.</b> The distance objective sums road lengths. For travel time, each edge contributes 3.6 × length in metres / speed in km/h. The time optimum may take a longer route. Speed estimates exclude live traffic, junction delays and turn penalties.</p>" +
      credit,
  );
  preset(0);
}
start();
