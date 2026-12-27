let yaw = 325,
  pitch = 0,
  noise = 8,
  auto = false,
  phase = 4,
  notice = "",
  centre = 480;
const rad = (x) => (x * tau) / 360,
  sequence = ["●", "▲", "■", "▬"],
  labels = ["Circle", "Triangle", "Square", "Rectangle"];
function draw() {
  bg();
  let r = rng(317),
    a = rad(yaw),
    c = Math.cos(a),
    s = Math.sin(a);
  let pixels = arr(460, () => {
    let u = (r() - 0.5) * 425,
      v = (r() - 0.5) * 29 + (r() + r() - 1) * noise * 2;
    return [u * c - v * s, u * s + v * c];
  });
  let mean = [0, 1].map((j) => sum(pixels.map((p) => p[j])) / pixels.length),
    xx = 0,
    yy = 0,
    xy = 0;
  for (let [x, y] of pixels) {
    x -= mean[0];
    y -= mean[1];
    xx += x * x;
    yy += y * y;
    xy += x * y;
  }
  let h = 0.5 * Math.atan2(2 * xy, xx - yy);
  if (Math.cos(h - a) < 0) h += Math.PI;
  let C = Math.cos(h),
    S = Math.sin(h),
    v = rad(pitch),
    cp = Math.cos(v),
    sp = Math.sin(v);
  // Orthographic camera. Rotate around the local lateral axis before world yaw.
  function proj([x, y, z]) {
    return [centre + x, 430 + 0.43 * y - 0.903 * z];
  }
  function model([u, w, b]) {
    let f = u * cp - b * sp;
    return proj([f * C - w * S, f * S + w * C, 198 + u * sp + b * cp]);
  }
  for (let j = 1; j <= 4; j++) {
    let ring = arr(97, (i) =>
      proj([
        j * 64 * Math.cos((i * tau) / 96),
        j * 64 * Math.sin((i * tau) / 96),
        0,
      ]),
    );
    line(ring, "#344e5f", 1.3);
  }
  for (let [x, y] of pixels) dot(...proj([x, y, 0]), 2, accent + "99");
  let at = (u, w = 0) => proj([u * C - w * S, u * S + w * C, 0]);
  line([at(-225), at(240)], accent, 5);
  line([at(205, -24), at(242), at(205, 24)], accent, 5);
  txt("TIP", ...at(271), accent, 17, "center");
  if (phase === 4) {
    for (let i = -2; i <= 2; i++)
      line([at(i * 22), model([0, i * 40, 0])], "#58caff40", 2);
    let nose = [155, 0, 0],
      tail = [-112, 0, 0],
      keel = [-36, 0, -29],
      ridge = [-26, 0, 41];
    function facet(ps, col, fill) {
      let q = ps.map(model);
      line([...q, q[0]], col, 2.1);
      g.fillStyle = fill;
      g.fill();
    }
    g.save();
    g.shadowBlur = 10;
    g.shadowColor = "#36aaff";
    for (let side of [-1, 1]) {
      let wing = [-98, side * 122, -6],
        rear = [-76, side * 33, 0],
        fin = [-136, side * 29, 44];
      facet([nose, wing, rear, tail], blue, "#268cf52d");
      facet([nose, rear, keel], violet, "#7c62ff38");
      facet([tail, fin, rear], accent, "#56eeb333");
      facet([nose, rear, ridge], "#8aefff", "#46d9ff30");
      for (let i = 1; i <= 7; i++) {
        let p = wing.map((b, j) => b + ((nose[j] - b) * i) / 8);
        line(
          [p.map((b, j) => b + (rear[j] - b) * 0.62), p].map(model),
          "#73cbff99",
          1.2,
        );
      }
    }
    line([tail, ridge, nose, keel, tail].map(model), white, 2);
    dot(...model(nose), 7, accent);
    g.restore();
  } else txt("LOCKED  /  " + phase + " of 4", centre, 250, white, 30, "center");
  stamp(
    "HOLOGRAM  /  PCA TRACKING",
    phase === 4 ? "PROJECTION ACTIVE" : "AUTHENTICATION",
  );
  txt("HEADING   " + Math.round(yaw) + "°", 30, 570, accent, 18);
  txt("PITCH   " + Math.round(pitch) + "°", 930, 570, white, 18, "right");
  metrics(
    ["Measured yaw", (((h * 360) / tau + 360) % 360).toFixed(1) + "°"],
    ["Vertical rotation", pitch + "°"],
  );
  legend(
    notice ||
      (phase === 4
        ? "The green tip marks the forward direction. Select any shape to start a new challenge."
        : "Enter circle → triangle → square → rectangle."),
  );
  buttons.forEach((b, i) => {
    b.style.color = i < phase && phase < 4 ? accent : white;
    b.setAttribute("aria-pressed", String(i < phase && phase < 4));
  });
  spin.textContent = auto ? "Pause rotation" : "Auto rotate horizontally";
  spin.disabled = phase !== 4;
  lock.textContent = phase === 4 ? "Lock" : "Show hologram";
}
function reset() {
  yaw = 325;
  pitch = 0;
  noise = 8;
  auto = false;
  phase = 4;
  centre = 480;
  notice = "";
  sync();
}
function sync() {
  [Y, P, N].forEach((el, i) => {
    el.previousSibling.value = el.value = [yaw, pitch, noise][i];
  });
  draw();
}
function orient() {
  phase = 4;
  notice = "";
  auto = false;
  draw();
}
const Y = range("Marker direction · 0–360°", 0, 360, yaw, 1, (v) => {
    yaw = v;
    orient();
  }),
  P = range("Vertical rotation · 0–360°", 0, 360, pitch, 1, (v) => {
    pitch = v;
    orient();
  }),
  N = range("Marker noise", 0, 90, 8, 1, (v) => {
    noise = v;
    draw();
  });
const spin = btn(
  "Auto rotate horizontally",
  () => {
    auto = !auto;
    draw();
  },
  true,
);
btn("Reset", reset);
add("label").textContent = "Pattern · ● → ▲ → ■ → ▬";
const buttons = sequence.map((shape, i) => {
  let b = btn(shape, () => {
    auto = false;
    if (phase === 4) phase = 0;
    if (i === phase) {
      phase++;
      notice =
        phase === 4
          ? "Correct sequence. Projection restored."
          : "Accepted " + phase + " / 4 · Next: " + labels[phase];
    } else {
      notice = "Incorrect shape. Start again with the circle.";
      phase = 0;
    }
    draw();
  });
  b.setAttribute("aria-label", labels[i]);
  b.title = labels[i];
  return b;
});
add("div");
const lock = btn("Lock", () => {
  phase = phase === 4 ? 0 : 4;
  auto = false;
  notice = "";
  draw();
});
cv.onclick = (e) => {
  centre = clamp(point(e)[0], 310, 650);
  draw();
};
notes(
  "<p><b>Calibration and segmentation.</b> Zhang calibration estimates camera intrinsics and lens distortion from planar chessboard views. The OpenCV pipeline classifies contours by circularity, polygon vertices and aspect ratio. A finite-state machine accepts the ordered four-symbol pattern.</p><p><b>Pose estimation.</b> For centred marker pixels, the dominant eigenvector of the 2 × 2 covariance matrix gives θ = ½ atan2(2σxy, σxx − σyy). PCA alone cannot distinguish opposite headings. A labelled tip resolves the sign for a full turn. The mesh rotates about its local lateral axis before the global heading is applied, then projects through an orthographic camera.</p><p>Marker pixels and shape events are synthetic.</p>",
);
draw();
setInterval(() => {
  if (auto) {
    yaw = (yaw + 2) % 360;
    sync();
  }
}, 36);
