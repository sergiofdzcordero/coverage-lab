// Coordinates are in 100 m city blocks. Every demand point is also a candidate.
const original = [
  [1, 1],
  [4, 2],
  [6, 1],
  [10, 1],
  [13, 2],
  [16, 1],
  [2, 4],
  [5, 5],
  [9, 4],
  [14, 5],
  [1, 8],
  [6, 8],
  [11, 7],
  [16, 8],
];
let sites = original,
  seed = 5,
  plans,
  mode = 0,
  radius = 5,
  k = 5,
  chosen,
  valid;
const names = ["I · Minimum AEDs", "II · Minimum distance", "III · Combined"],
  xy = ([x, y]) => [55 + x * 50, 100 + y * 50];
function prepare() {
  const D = sites.map(([x, y]) =>
    sites.map(([a, b]) => Math.abs(a - x) + Math.abs(b - y)),
  );
  plans = [];
  for (let mask = 1; mask < 1 << sites.length; mask++) {
    let ids = sites.map((_, i) => i).filter((i) => (mask >> i) & 1);
    let near = D.map((row) => ids.reduce((a, b) => (row[a] <= row[b] ? a : b))),
      ds = D.map((row, i) => row[near[i]]);
    plans.push({
      ids,
      near,
      ds,
      n: ids.length,
      max: Math.max(...ds),
      total: sum(ds),
    });
  }
}
function best(test, cmp) {
  let b = null;
  for (let p of plans) if (test(p) && (!b || cmp(p, b) < 0)) b = p;
  return b;
}
function solve() {
  let min = best(
    (p) => p.max <= radius,
    (a, b) => a.n - b.n || a.total - b.total,
  );
  let short = best(
    (p) => p.n === k,
    (a, b) => a.total - b.total || a.max - b.max,
  );
  let joint = best(
    (p) => p.n === k && p.max <= radius,
    (a, b) => a.total - b.total || a.max - b.max,
  );
  let tight = best(
    (p) => p.n === k,
    (a, b) => a.max - b.max || a.total - b.total,
  );
  valid = mode !== 2 || !!joint;
  chosen = [min, short, joint || tight][mode];
  R.parentElement.hidden = mode === 1;
  K.parentElement.hidden = mode === 0;
  let n = chosen.ds.filter((d) => mode === 1 || d <= radius).length;
  metrics(
    ["AEDs", chosen.n],
    ["Mean distance", Math.round((chosen.total * 100) / sites.length) + " m"],
    ["Farthest", chosen.max * 100 + " m"],
    [
      mode === 1 ? "Total distance" : "Within limit",
      mode === 1 ? chosen.total * 100 + " m" : n + " / 14",
    ],
  );
  message.textContent = valid
    ? [
        "Smallest feasible set. Ties favour shorter total distance.",
        "Exactly " + k + " devices. No coverage radius imposed.",
        "Shortest total distance with " +
          k +
          " devices and all sites within " +
          radius * 100 +
          " m.",
      ][mode]
    : "Infeasible. Add " +
      (min.n - k) +
      " AED(s) or increase the limit to " +
      tight.max * 100 +
      " m. Showing the smallest achievable maximum distance.";
  message.style.color = valid ? accent : red;
  fix.hidden = valid;
  fix.textContent = "Use " + min.n + " AEDs";
  fix.onclick = () => {
    k = min.n;
    sync();
  };
  legend(
    "Each block is 100 m. Crosses are AEDs. Lines show the nearest assignment." +
      (mode === 1
        ? ""
        : " Diamonds show the distance limit. Red points exceed it."),
  );
  draw();
}
function draw() {
  bg();
  let pts = sites.map(xy);
  g.save();
  g.beginPath();
  g.rect(30, 75, 900, 450);
  g.clip();
  for (let i = 0; i < 18; i++)
    for (let j = 0; j < 9; j++)
      box(
        59 + i * 50,
        104 + j * 50,
        42,
        42,
        (i * 7 + j) % 5 === 0 ? "#1e3741" : "#213046",
        5,
      );
  if (mode !== 1)
    for (let i of chosen.ids) {
      let [x, y] = pts[i],
        d = 50 * radius;
      line(
        [
          [x + d, y],
          [x, y + d],
          [x - d, y],
          [x, y - d],
          [x + d, y],
        ],
        "#72f8b575",
        2,
      );
      g.fillStyle = "#72f8b513";
      g.fill();
    }
  g.restore();
  pts.forEach(([x, y], i) => {
    let [a, b] = pts[chosen.near[i]];
    let c = mode !== 1 && chosen.ds[i] > radius ? red : accent;
    line(
      [
        [x, y],
        [a, y],
        [a, b],
      ],
      "#0c1a28",
      8,
    );
    line(
      [
        [x, y],
        [a, y],
        [a, b],
      ],
      c,
      3,
    );
  });
  pts.forEach(([x, y], i) => {
    let on = chosen.ids.includes(i),
      bad = mode !== 1 && chosen.ds[i] > radius;
    dot(x, y, on ? 23 : 14, "#0a111f");
    dot(x, y, on ? 19 : 10, on ? accent : bad ? red : white);
    if (on) {
      box(x - 11, y - 3, 22, 6, "#0a1720", 2);
      box(x - 3, y - 11, 6, 22, "#0a1720", 2);
    } else {
      box(x - 29, y + 14, 58, 24, "#0a111f", 5);
      txt(
        chosen.ds[i] * 100 + " m",
        x,
        y + 32,
        bad ? red : white,
        15,
        "center",
      );
    }
  });
  stamp(
    names[mode].toUpperCase(),
    valid ? "EXACT SOLUTION" : "INFEASIBLE  /  BEST RADIUS",
  );
  txt("MOCK DISTRICT   /   14 SITES", 45, 574, dim, 18);
  txt(
    "Total travel   " + (chosen.total / 10).toFixed(1) + " km",
    913,
    574,
    accent,
    20,
    "right",
  );
}
const S = select("Optimisation model", names, (i) => {
  mode = i;
  solve();
});
const R = range("Maximum distance · m", 100, 1800, 500, 100, (v) => {
  radius = v / 100;
  solve();
});
const K = range("Number of AEDs", 1, 14, 5, 1, (v) => {
  k = v;
  solve();
});
const message = add("p");
message.style.cssText = "font-size:14px;margin:12px 0";
const fix = btn("Use minimum", null, true);
function sync() {
  S.selectedIndex = mode;
  R.previousSibling.value = R.value = radius * 100;
  K.previousSibling.value = K.value = k;
  solve();
}
btn("New sample", () => {
  let r = rng(++seed);
  sites = [];
  while (sites.length < 14) {
    let p = [1 + Math.floor(r() * 17), Math.floor(r() * 9)];
    if (sites.every((q) => dist(p, q) >= 2)) sites.push(p);
  }
  prepare();
  solve();
});
btn("Reset", () => {
  sites = original;
  seed = 5;
  radius = 5;
  k = 5;
  mode = 0;
  prepare();
  sync();
});
notes(
  "<p><b>Facility location on a rectilinear grid.</b> Each demand node i is assigned to exactly one open site j. Binary variables yⱼ indicate open sites and xᵢⱼ indicate assignments, with Σⱼ xᵢⱼ = 1 and xᵢⱼ ≤ yⱼ. The cost dᵢⱼ = |xᵢ − xⱼ| + |yᵢ − yⱼ| measures Manhattan distance.</p><p><b>I · Set covering.</b> Minimise Σⱼ yⱼ, excluding assignments with dᵢⱼ > R. <b>II · p-median.</b> Minimise Σᵢⱼ dᵢⱼ xᵢⱼ subject to Σⱼ yⱼ = k. <b>III · Constrained p-median.</b> Impose both k and R. When infeasible, the p-centre solution gives the lowest radius possible with k devices.</p><p>Uncapacitated assignments decouple once a subset is fixed. Exact enumeration evaluates 2¹⁴ − 1 subsets. The original Madrid project also studied goal programming with penalties for exceeding targets. All displayed locations are synthetic.</p>",
);
prepare();
solve();
