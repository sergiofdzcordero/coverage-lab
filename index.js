let area = 0,
  mode = 2,
  R = 2,
  cap = 5,
  target = 3,
  budget = 6,
  alpha = 5,
  risk = true,
  locked = -1,
  map,
  base,
  points,
  sites,
  manual = null;
let districts = Object.keys(sections);
select("District", districts, (i) => {
  area = i;
  locked = -1;
  init();
});
let modeSel = select(
  "Objective",
  ["I · Fewest devices", "II · Minimum distance", "III · Goal programming"],
  (i) => {
    mode = i;
    solve();
  },
);
modeSel.selectedIndex = 2;
range("Distance limit · km", 0.5, 4, 2, 0.1, (v) => {
  R = v;
  solve();
});
range("Model II · device cap", 1, 10, 5, 1, (v) => {
  cap = v;
  mode = 1;
  solve();
});
range("III · device target", 1, 10, 3, 1, (v) => {
  target = v;
  mode = 2;
  solve();
});
range("III · total km target", 1, 16, 6, 0.5, (v) => {
  budget = v;
  mode = 2;
  solve();
});
range("III · count penalty α", 0, 50, 5, 1, (v) => {
  alpha = v;
  mode = 2;
  solve();
});
let toggle = btn("Age adjustment · on", () => {
  risk = !risk;
  toggle.textContent = "Age adjustment · " + (risk ? "on" : "off");
  solve();
});
btn("Clear fixed site", () => {
  locked = -1;
  solve();
});
btn("Optimise", solve, true);
notes(
  '<p>Each district sample uses ten dispersed census sections. The centre of each section is the mean of its mapped address coordinates inside the graph bounds. A dot is both a demand point and a candidate site. Click one to require an existing AED there. Each section is assigned to its closest active site by Manhattan distance, with longitude scaled for Madrid.</p><p>We enumerate all 1,023 nonempty subsets. Each assignment must satisfy d ≤ R × w. Here w = 1 − share aged 65+ is an illustrative demographic proxy. Model I minimises the count. II minimises summed distance under a cap. III minimises α × max(0, count / target − 1) + max(0, total km / target km − 1), breaking ties by distance. Sliders use targets scaled for this sample.</p><h3>Madrid study · reported results</h3><table><tr><th>Objective</th><th>AEDs</th><th>Mean km</th><th>Max km</th></tr><tr><td>I · Count</td><td>267</td><td>0.36</td><td>1.53</td></tr><tr><td>II · Distance</td><td>440</td><td>0.24</td><td>1.62</td></tr><tr><td>III · Goals</td><td>302</td><td>0.30</td><td>2.54</td></tr></table><p>The 2025–26 team report used batches of ten, a 2 km nominal radius and final goal parameters 10 devices, 2 km, α = 50 and β = 1. Its reported Model III maximum exceeds the nominal radius. The live sample enforces the limit strictly. Educational model only. No patient records or clinical recommendations. <a href="https://github.com/Elcazar/DEA">Team project and municipal data</a>.</p><div id="compare"></div>' +
    credit,
);
function init() {
  sites = sections[districts[area]].map(([x, y, a, id]) => [
    (x + 3.7395) * 85,
    (40.479 - y) * 111,
    a,
    id,
  ]);
  let pr = project(sites, 68);
  points = sites.map(pr);
  bg();
  if (map) streets(map, pr);
  base = cache();
  solve();
}
function solve() {
  modeSel.selectedIndex = mode;
  let results = [null, null, null],
    D = sites.map(([x, y]) =>
      sites.map(([u, v]) => Math.abs(x - u) + Math.abs(y - v)),
    );
  for (let mask = 1; mask < 1024; mask++) {
    if (locked >= 0 && !((mask >> locked) & 1)) continue;
    let ids = sites.map((_, i) => i).filter((i) => (mask >> i) & 1),
      n = ids.length;
    let near = D.map((row) => ids.reduce((a, b) => (row[a] <= row[b] ? a : b))),
      ds = D.map((row, i) => row[near[i]]);
    if (ds.some((d, i) => d > R * (risk ? 1 - sites[i][2] : 1))) continue;
    let km = sum(ds),
      costs = [
        n,
        n <= cap ? km : Infinity,
        alpha * Math.max(0, n / target - 1) + Math.max(0, km / budget - 1),
      ];
    costs.forEach((v, i) => {
      let b = results[i];
      if (isFinite(v) && (!b || v < b.v || (v === b.v && km < b.km)))
        results[i] = { v, n, km, ds, near, ids };
    });
  }
  let out = results[mode];
  base();
  if (out)
    points.forEach(([x, y], i) => {
      let [u, v] = points[out.near[i]];
      line(
        [
          [x, y],
          [u, y],
          [u, v],
        ],
        accent,
        3,
      );
    });
  points.forEach(([x, y], i) => {
    let on = out?.ids.includes(i),
      c = locked === i ? gold : on ? accent : white;
    dot(x, y, 24 + sites[i][2] * 60, c + "1c");
    dot(x, y, 19, "#101928");
    dot(x, y, 16, c);
    txt(
      on ? "+" : String.fromCharCode(65 + i),
      x,
      y + 7,
      "#0b1720",
      21,
      "center",
    );
    box(x - 33, y + 21, 66, 23, "#0a111fec", 6);
    txt(Math.round(sites[i][2] * 100) + "%", x, y + 38, white, 15, "center");
  });
  box(686, 570, 274, 30, "#091120ee", 5);
  txt("© OpenStreetMap contributors", 946, 591, white, 16, "right");
  stamp(
    districts[area].toUpperCase() + "  /  MADRID",
    out
      ? out.n + " AEDs     ·     " + (out.km / 10).toFixed(2) + " km mean"
      : "INFEASIBLE",
  );
  metrics(
    ["Active AEDs", out?.n ?? "—"],
    ["Mean km", out ? (out.km / 10).toFixed(2) : "—"],
    ["Maximum km", out ? Math.max(...out.ds).toFixed(2) : "—"],
    ["Assigned", out ? "10 / 10" : "—"],
  );
  legend(
    out
      ? "Click a centroid to fix an AED. +  Active site   ·   Gold  Fixed site   ·   %  Residents aged 65+"
      : "No feasible assignment. Increase the device cap or distance limit.",
  );
  $("compare").innerHTML =
    "<h3>Current sample · " +
    districts[area] +
    "</h3><table><tr><th>Model</th><th>AEDs</th><th>Total km</th><th>Max km</th></tr>" +
    results
      .map(
        (b, i) =>
          "<tr><td>" +
          ["I", "II", "III"][i] +
          "</td>" +
          (b
            ? "<td>" +
              b.n +
              "</td><td>" +
              b.km.toFixed(2) +
              "</td><td>" +
              Math.max(...b.ds).toFixed(2) +
              "</td>"
            : '<td colspan="3">Infeasible</td>') +
          "</tr>",
      )
      .join("") +
    "</table>";
}
cv.onclick = (e) => {
  let i = points.findIndex((p) => dist(p, point(e)) < 35);
  if (i >= 0) {
    locked = i === locked ? -1 : i;
    solve();
  }
};
init();
madrid().then((m) => {
  map = m;
  init();
});
