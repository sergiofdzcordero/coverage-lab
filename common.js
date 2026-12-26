const $ = (id) => document.getElementById(id),
  cv = $("cv"),
  g = cv.getContext("2d"),
  accent = document.body.style.getPropertyValue("--a"),
  white = "#edf5ff",
  dim = "#98aecb",
  red = "#ff818e",
  blue = "#6daeff",
  green = "#72f8b5",
  gold = "#ffd080",
  violet = "#c5a1ff",
  tau = 2 * Math.PI,
  arr = (n, f) => Array.from({ length: n }, (_, i) => f(i)),
  sum = (a) => a.reduce((x, y) => x + y, 0),
  dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]),
  clamp = (v, l, h) => Math.max(l, Math.min(v, h)),
  rng = (s) => () =>
    (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
g.scale(1.5, 1.5);
g.lineCap = "round";
g.lineJoin = "round";
function box(x, y, w, h, c, r = 0) {
  g.fillStyle = c;
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.fill();
}
function dot(x, y, r, c) {
  g.fillStyle = c;
  g.beginPath();
  g.arc(x, y, r, 0, tau);
  g.fill();
}
function line(ps, c, w = 2) {
  if (!ps.length) return;
  g.beginPath();
  for (let [x, y] of ps) g.lineTo(x, y);
  g.strokeStyle = c;
  g.lineWidth = w;
  g.stroke();
}
function txt(s, x, y, c = white, n = 19, align = "left") {
  g.font = "600 " + n + "px system-ui";
  g.fillStyle = c;
  g.textAlign = align;
  g.fillText(s, x, y);
}
function bg() {
  box(0, 0, 960, 600, "#101928");
  for (let i = 0; i < 960; i += 40) {
    line(
      [
        [i, 0],
        [i, 600],
      ],
      "#19263a",
      1,
    );
    line(
      [
        [0, i],
        [960, i],
      ],
      "#19263a",
      1,
    );
  }
}
function stamp(s, t) {
  box(18, 16, 924, 50, "#0a111fee", 12);
  txt(s, 38, 49, accent, 20);
  txt(t, 920, 49, white, 18, "right");
}
function metrics(...a) {
  $("metrics").innerHTML = a
    .map(([k, v]) => "<div>" + k + "<strong>" + v + "</strong></div>")
    .join("");
}
function legend(s) {
  $("legend").textContent = s;
}
function notes(s) {
  $("notes").innerHTML = s;
}
function add(t) {
  let e = document.createElement(t);
  $("controls").append(e);
  return e;
}
function btn(s, f, primary = false) {
  let b = add("button");
  b.textContent = s;
  b.onclick = f;
  if (primary) b.className = "primary";
  return b;
}
function range(k, l, h, v, step, f) {
  let a = add("label");
  a.innerHTML =
    k +
    '<output></output><input type="range" min="' +
    l +
    '" max="' +
    h +
    '" step="' +
    step +
    '" value="' +
    v +
    '">';
  let b = a.lastChild;
  b.oninput = () => {
    a.firstElementChild.value = b.value;
    f(+b.value);
  };
  a.firstElementChild.value = v;
  return b;
}
function select(k, opts, f) {
  let l = add("label");
  l.textContent = k;
  let s = document.createElement("select");
  l.append(s);
  opts.forEach((o) => s.add(new Option(o, o)));
  s.onchange = () => f(s.selectedIndex);
  return s;
}
function point(e) {
  let b = cv.getBoundingClientRect();
  return [
    ((e.clientX - b.left) * 960) / b.width,
    ((e.clientY - b.top) * 600) / b.height,
  ];
}
const credit =
  '<p>Street data © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a> · <a href="madrid.json">Madrid graph</a> under ODbL, prepared for the shared GraphNav project. Street geometry is simplified for display.</p>';
async function madrid() {
  let d = await (await fetch("madrid.json")).json();
  let pts = arr(d.nodes.length / 2, (i) => [
    d.nodes[2 * i] * 0.00085,
    (9400 - d.nodes[2 * i + 1]) * 0.00111,
  ]);
  let edges = arr(d.edges.length / 8, (i) => d.edges.slice(i * 8, i * 8 + 8));
  return { pts, edges, names: d.names };
}
function project(pts, pad = 54) {
  let x = pts.map((p) => p[0]),
    y = pts.map((p) => p[1]),
    l = Math.min(...x),
    t = Math.min(...y),
    w = Math.max(...x) - l,
    h = Math.max(...y) - t,
    s = Math.min((960 - pad * 2) / w, (540 - pad * 2) / h);
  return ([a, b]) => [480 + s * (a - l - w / 2), 330 + s * (b - t - h / 2)];
}
function streets(m, pr) {
  let pts = m.pts.map(pr);
  for (let [a, b, , speed] of m.edges) {
    let [x, y] = pts[a];
    if (x < -100 || x > 1060 || y < -100 || y > 700) continue;
    line(
      [pts[a], pts[b]],
      speed >= 50 ? "#3a4b64" : "#28374c",
      speed >= 50 ? 1.8 : 1,
    );
  }
}
function cache() {
  let c = document.createElement("canvas");
  c.width = cv.width;
  c.height = cv.height;
  c.getContext("2d").drawImage(cv, 0, 0);
  return () => g.drawImage(c, 0, 0, 960, 600);
}
