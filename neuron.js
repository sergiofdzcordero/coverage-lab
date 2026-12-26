let X = [
    [0, 0],
    [1, 0],
    [0, 1],
    [1, 1],
  ],
  gate = 0,
  rate = 0.2,
  threshold = 0,
  w,
  epoch,
  hist,
  loop,
  sliders = [];
function y(i) {
  return [
    [0, 0, 0, 1],
    [0, 1, 1, 1],
    [0, 1, 1, 0],
  ][gate][i];
}
function value([x, z]) {
  return x * w[0] + z * w[1] + w[2] - threshold;
}
function err() {
  return X.filter((x, i) => +(value(x) >= 0) !== y(i)).length;
}
function draw() {
  bg();
  for (let i = 0; i < 54; i++)
    for (let j = 0; j < 54; j++) {
      let v = value([(i - 9) / 36, (45 - j) / 36]);
      box(50 + 9 * i, 86 + 9 * j, 9, 9, v >= 0 ? "#472c41" : "#193857");
    }
  for (let i = 0; i <= 6; i++) {
    line(
      [
        [50, 86 + 81 * i],
        [536, 86 + 81 * i],
      ],
      "#ffffff22",
    );
    line(
      [
        [50 + i * 81, 86],
        [50 + i * 81, 572],
      ],
      "#ffffff22",
    );
  }
  g.save();
  g.beginPath();
  g.rect(50, 86, 486, 486);
  g.clip();
  if (w[1])
    line(
      [-1, 2].map((x) => [
        131 + x * 324,
        491 - (324 * (threshold - w[2] - x * w[0])) / w[1],
      ]),
      white,
      4,
    );
  else if (w[0]) {
    let x = 131 + (324 * (threshold - w[2])) / w[0];
    line(
      [
        [x, 86],
        [x, 572],
      ],
      white,
      4,
    );
  }
  g.restore();
  X.forEach(([x, z], i) => {
    let a = 131 + 324 * x,
      b = 491 - 324 * z;
    dot(a, b, 32, +(value([x, z]) >= 0) === y(i) ? white : gold);
    dot(a, b, 27, y(i) ? accent : blue);
    txt(y(i), a, b + 8, "#11192b", 25, "center");
    txt(x + " , " + z, a, b + 58, white, 18, "center");
  });
  txt("TRUTH TABLE", 594, 119, dim);
  txt("x₁     x₂       target    output", 594, 159, white, 20);
  X.forEach((v, i) => {
    let h = +(value(v) >= 0);
    txt(
      v[0] + "       " + v[1] + "           " + y(i) + "             " + h,
      595,
      199 + i * 42,
      h === y(i) ? green : gold,
      21,
    );
  });
  txt("ERRORS PER EPOCH", 594, 405, dim);
  let last = hist.slice(-60);
  line(
    last.map((v, i) => [
      594 + (i * 325) / Math.max(1, last.length - 1),
      546 - 30 * v,
    ]),
    accent,
    4,
  );
  dot(919, 546 - err() * 30, 5, accent);
  stamp(
    "LINEAR CLASSIFIER  /  " + ["AND", "OR", "XOR"][gate],
    "EPOCH " + epoch,
  );
  metrics(["Accuracy", (4 - err()) * 25 + "%"], ["Errors", err() + " / 4"]);
  legend(
    !err()
      ? "All samples classified correctly."
      : gate === 2
        ? "XOR cannot be separated by one straight line."
        : "Gold rings mark mistakes. Pink predicts 1. Blue predicts 0.",
  );
  sliders.forEach((s, i) => {
    s.value = w[i];
    s.previousSibling.value = w[i].toFixed(2);
  });
}
function reset() {
  clearInterval(loop);
  w = [0.8, -0.4, -0.23];
  epoch = 0;
  hist = [err()];
  draw();
}
function step() {
  X.forEach((v, i) => {
    let delta = rate * (y(i) - Number(value(v) >= 0));
    w = w.map((a, j) => a + delta * (v[j] ?? 1));
  });
  epoch++;
  hist.push(err());
  draw();
}
select("Logic gate", ["AND", "OR", "XOR"], (i) => {
  gate = i;
  reset();
});
btn(
  "Train",
  () => {
    clearInterval(loop);
    let count = 0;
    loop = setInterval(() => {
      step();
      if (!err() || ++count >= 60) clearInterval(loop);
    }, 130);
  },
  true,
);
btn("+1 epoch", step);
btn("Reset", reset);
range("Learning rate", 0.01, 0.8, 0.2, 0.01, (v) => (rate = v));
range("Threshold τ", -1, 1, 0, 0.05, (v) => {
  threshold = v;
  reset();
});
sliders = ["Weight w₁", "Weight w₂", "Bias b"].map((s, i) =>
  range(s, -4, 4, 0, 0.01, (v) => {
    clearInterval(loop);
    w[i] = v;
    hist = [err()];
    epoch = 0;
    draw();
  }),
);
notes(
  "<p><b>Linear threshold unit.</b> The classifier predicts 1 when wᵀx + b ≥ τ. The separating hyperplane has normal vector w and signed offset (b − τ) / ‖w‖ for nonzero w. Each online update adds η(y − ŷ)x to w and η(y − ŷ) to b.</p><p><b>Separability.</b> The perceptron convergence theorem guarantees a finite number of mistakes for a strictly separable finite dataset with a positive learning rate. AND and OR satisfy the condition. For XOR the convex hulls of the two classes intersect, so a single threshold cannot separate them.</p>",
);
reset();
