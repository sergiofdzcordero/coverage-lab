let angle = -18,
  noise = 11,
  height = 196,
  phase = 0,
  unlocked = true,
  rotation = false,
  sequence = ["●", "▲", "■", "▬"],
  cx = 470,
  cy = 385,
  spin = 0;
function draw() {
  let r = rng(37),
    a = (angle * tau) / 360,
    C = Math.cos(a),
    S = Math.sin(a);
  let samples = arr(380, () => {
    let x = (r() - 0.5) * 430,
      y = (r() - 0.5) * 50 + noise * (r() + r() - 1) * 2;
    return [cx + x * C - y * S, cy + x * S + y * C];
  });
  let [x, y] = [0, 1].map(
    (j) => sum(samples.map((p) => p[j])) / samples.length,
  );
  let xx = 0,
    yy = 0,
    xy = 0;
  for (let [u, v] of samples) {
    xx += (u - x) ** 2;
    yy += (v - y) ** 2;
    xy += (u - x) * (v - y);
  }
  let theta = 0.5 * Math.atan2(2 * xy, xx - yy),
    t = Math.cos(theta),
    s = Math.sin(theta);
  bg();
  stamp(
    "PCA   /   MARKER TRACKING",
    unlocked ? "ACCESS GRANTED" : "LOCKED  ·  " + phase + "/4",
  );
  for (let [u, v] of samples) dot(u, v, 2.6, "#a5f773aa");
  line(
    [
      [x - 258 * t, y - 258 * s],
      [x + 258 * t, y + 258 * s],
    ],
    accent,
    3,
  );
  if (unlocked) {
    g.save();
    g.translate(x, y);
    g.rotate(theta * 0.38);
    let ring = (z, r) =>
      arr(9, (i) => [
        Math.cos((tau * i) / 8 + spin) * r,
        -z + Math.sin((tau * i) / 8 + spin) * r * 0.32,
      ]);
    let top = ring(height, 67),
      mid = ring(height * 0.66, 139),
      base = ring(5, 70);
    g.shadowBlur = 14;
    g.shadowColor = "#65d9ff";
    for (let i = 0; i < 8; i++) {
      line([top[i], mid[i], base[i]], "#75dfff", 2.4);
      line([mid[i], top[i + 1]], "#7aaaff99", 2);
    }
    for (let i = 0; i <= 12; i++)
      line(
        ring(5 + (i * (height * 0.66 - 5)) / 12, 70 + (i * 69) / 12),
        "#5fbbff66",
        1.3,
      );
    for (let pts of [top, mid, base]) line(pts, "#99f7ff", 3);
    g.restore();
  }
  sequence.forEach((v, i) => {
    box(
      26 + 62 * i,
      518,
      52,
      54,
      i < phase || unlocked ? "#324d37" : "#213046",
      12,
    );
    txt(v, 52 + 62 * i, 554, i < phase || unlocked ? green : dim, 25, "center");
  });
  txt(
    "θ   " + ((theta * 360) / tau).toFixed(1) + "°",
    918,
    554,
    accent,
    23,
    "right",
  );
  metrics(
    ["PCA axis", ((theta * 360) / tau).toFixed(1) + "°"],
    ["Marker pixels", samples.length],
    ["Centre x", x.toFixed(0)],
    ["Centre y", y.toFixed(0)],
  );
  legend(
    unlocked
      ? "Click the image to move the base. Lock to try the shape sequence."
      : "Enter circle → triangle → square → rectangle. A wrong shape resets the sequence.",
  );
}
btn(
  "Lock / retry",
  () => {
    unlocked = false;
    phase = 0;
    draw();
  },
  true,
);
btn("Spin / stop", () => (rotation = !rotation));
add("div");
sequence.forEach((v, i) =>
  btn(v, () => {
    if (unlocked) return;
    phase = phase === i ? phase + 1 : 0;
    unlocked = phase === 4;
    draw();
  }),
);
range("Base rotation · degrees", -60, 60, angle, 1, (v) => {
  angle = v;
  draw();
});
range("Pixel noise", 0, 120, noise, 1, (v) => {
  noise = v;
  draw();
});
range("Projection height", 60, 245, height, 1, (v) => {
  height = v;
  draw();
});
cv.onclick = (e) => {
  let [x, y] = point(e);
  cx = clamp(x, 280, 680);
  cy = clamp(y, 320, 405);
  draw();
};
notes(
  "<p>The original OpenCV system uses Zhang calibration, geometric pattern detection and a green base. Here shape buttons stand in for detections. Synthetic green pixels feed the covariance matrix. The leading eigenvector sets the projected axis, with the usual 180° ambiguity.</p><p>No camera access is required. Increase noise to see when the estimated angle begins to drift.</p>",
);
draw();
setInterval(() => {
  if (rotation && unlocked) {
    spin += 0.025;
    draw();
  }
}, 40);
