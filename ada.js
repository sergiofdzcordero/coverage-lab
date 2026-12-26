let t = 354,
  feed = 0,
  playing = false,
  windowSize = 30,
  rows = [],
  r = rng(14),
  price = 0.67;
function build() {
  rows = [];
  r = rng(14);
  price = 0.67;
  let up = 0,
    down = 0,
    ema = 0;
  for (let i = 0; i < 720; i++) {
    let open = price,
      d =
        (r() - 0.5) * 0.009 +
        0.0014 * Math.cos(i / 18) +
        0.00035 * Math.sin(i / 6) +
        (feed && i >= 340 && i < 365 ? (feed === 1 ? 0.006 : -0.006) : 0);
    price += d;
    let vol = Math.round(5000 + r() * 65000);
    if (i > 0) {
      up = (i <= 14 ? up : (up * 13) / 14) + Math.max(0, d) / 14;
      down = (i <= 14 ? down : (down * 13) / 14) + Math.max(0, -d) / 14;
    }
    rows.push({
      open,
      price,
      vol,
      high: Math.max(open, price) + 0.003 * r(),
      low: Math.min(open, price) - 0.003 * r(),
    });
    if (i < 50) ema += price / 50;
    else ema += ((price - ema) * 2) / 51;
    let sma = sum(rows.slice(-200).map((a) => a.price)) / 200,
      w = rows.slice(-windowSize);
    Object.assign(rows[i], {
      ema,
      sma,
      vwap: sum(w.map((a) => a.price * a.vol)) / sum(w.map((a) => a.vol)),
      rsi: (100 * up) / (up + down || 1),
    });
  }
  draw();
}
function draw() {
  let a = rows[t],
    b = rows[t - 1],
    s = rows.slice(t - 110, t + 1),
    lo = Math.min(...s.flatMap((o) => [o.low, o.sma, o.ema, o.vwap])) - 0.005,
    hi = Math.max(...s.flatMap((o) => [o.high, o.sma, o.ema, o.vwap])) + 0.005;
  let Y = (v) => 365 - ((v - lo) * 265) / (hi - lo),
    X = (i) => 42 + i * 7.26,
    events = [];
  if (a.rsi > 70) events.push("RSI > 70");
  if (a.rsi < 30) events.push("RSI < 30");
  if (a.ema > a.sma && b.ema <= b.sma) events.push("Golden cross");
  if (a.ema < a.sma && b.ema >= b.sma) events.push("Death cross");
  bg();
  stamp("ADA / USDT   ·   REPLAY", "T + " + t + " min   /   SYNTHETIC");
  for (let i = 0; i < 5; i++) {
    let p = lo + ((hi - lo) * i) / 4;
    line(
      [
        [32, Y(p)],
        [850, Y(p)],
      ],
      "#35455d",
      1,
    );
    txt(p.toFixed(4), 860, Y(p) + 6, dim, 16);
  }
  s.forEach(({ open, price, high, low, vol }, i) => {
    let x = X(i),
      c = price > open ? green : red;
    line(
      [
        [x, Y(high)],
        [x, Y(low)],
      ],
      c,
      1,
    );
    box(
      x - 2.5,
      Math.min(Y(open), Y(price)),
      5,
      Math.max(1, Math.abs(Y(open) - Y(price))),
      c,
    );
    box(x - 2, 441 - vol / 1300, 4, vol / 1300, c + "88");
  });
  ["ema", "sma", "vwap"].forEach((k, i) => {
    let c = [gold, violet, accent][i];
    line(
      s.map((o, j) => [X(j), Y(o[k])]),
      c,
      2.7,
    );
    txt(
      ["EMA 50", "SMA 200", "VWAP " + windowSize][i],
      43 + 150 * i,
      480,
      c,
      18,
    );
  });
  txt(
    events.join(" · ") || "No alert",
    915,
    480,
    events.length ? gold : dim,
    19,
    "right",
  );
  ["Kafka", "Glue / Spark", "Timestream", "SNS"].forEach((n, i) => {
    let x = 35 + 231 * i;
    box(x, 508, 190, 57, "#203349", 13);
    txt(n, x + 95, 544, i === 3 && events.length ? gold : white, 19, "center");
    if (i < 3) txt("→", x + 200, 544, accent);
  });
  metrics(
    ["Close · USDT", a.price.toFixed(4)],
    ["RSI 14", a.rsi.toFixed(1)],
    ["VWAP", a.vwap.toFixed(4)],
    ["Volume · ADA", a.vol.toLocaleString("en")],
  );
  legend(
    "Minute " +
      t +
      " · " +
      (events.length
        ? "Simulated SNS notification: " + events.join(", ")
        : "No rule triggered.") +
      " No messages are sent.",
  );
  scrub.value = t;
  scrub.previousSibling.value = t;
}
let scrub = range("Minute", 310, 719, t, 1, (v) => {
  playing = false;
  t = v;
  draw();
});
select("Market scenario", ["Normal", "Demand spike", "Sell-off"], (i) => {
  feed = i;
  t = 354;
  build();
});
range("VWAP window · min", 5, 90, 30, 5, (v) => {
  windowSize = v;
  build();
});
function next() {
  t = t === 719 ? 310 : t + 1;
  draw();
}
btn("Play / pause", () => (playing = !playing), true);
btn("+1 minute", next);
btn("Next alert", () => {
  playing = false;
  for (let i = 0; i < 410; i++) {
    t = t === 719 ? 310 : t + 1;
    let a = rows[t],
      b = rows[t - 1];
    if (a.rsi > 70 || a.rsi < 30 || (a.sma - a.ema) * (b.sma - b.ema) < 0)
      break;
  }
  draw();
});
notes(
  "<p><b>Batch and streaming.</b> Historical quotes pass through S3 Bronze, Silver and Gold layers. The streaming pipeline ingests ADA/USDT records via Kafka. AWS Glue runs Spark transformations, publishes volume-weighted prices and feeds time-series records to Timestream. The rolling VWAP is Σ(price × volume) / Σ volume.</p><p><b>Signal detection.</b> Wilder RSI uses recursively smoothed gains and losses over 14 periods. A change in sign of EMA₅₀ − SMA₂₀₀ identifies a crossover, whereas RSI outside 30–70 measures a persistent condition. An alert service queries Timestream and routes notifications through Amazon SNS.</p><p>Prices, volumes and notifications are simulated.</p>",
);
build();
setInterval(() => {
  if (playing) next();
}, 310);
