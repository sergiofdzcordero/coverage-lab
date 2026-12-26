const $ = (s) => document.getElementById(s);
let threads = [
  {
    title: "Planning a robot route",
    messages: [
      ["You", "How does a TurtleBot find its way through a maze?"],
      [
        "DassIt",
        "A laser scan helps estimate the robot’s pose. A probabilistic roadmap connects clear locations, then a shortest-path search selects a route.",
      ],
      ["You", "What controls the steering?"],
      [
        "DassIt",
        "Pure Pursuit picks a point ahead on the path. A shorter lookahead turns more sharply, while a longer one smooths the trajectory.",
      ],
    ],
  },
  {
    title: "Exploring Madrid",
    messages: [
      ["You", "What is Manhattan distance?"],
      [
        "DassIt",
        "It is the sum of absolute coordinate differences. Three blocks east and four north means seven blocks total.",
      ],
    ],
  },
  {
    title: "Learning with SARSA",
    messages: [
      ["You", "Compare SARSA and Q-learning."],
      [
        "DassIt",
        "SARSA learns the value of the next action actually sampled. Q-learning instead uses the largest estimated value in the next state.",
      ],
    ],
  },
];
let current = threads[0],
  name = "Guest",
  away = false,
  profile = false;
function button(parent, label, fn, title = label) {
  let b = document.createElement("button");
  b.textContent = label;
  b.onclick = fn;
  b.title = title;
  b.setAttribute("aria-label", title);
  parent.append(b);
  return b;
}
function choose(t) {
  current = t;
  profile = false;
  render();
}
function fresh() {
  threads.unshift({ title: "New Chat", messages: [] });
  choose(threads[0]);
}
function render() {
  $("entry").hidden = !away;
  $("workspace").hidden = away;
  $("history").replaceChildren();
  for (let t of threads) {
    let row = document.createElement("div");
    row.className = "thread" + (current === t && !profile ? " selected" : "");
    button(row, t.title, () => choose(t));
    button(
      row,
      "×",
      () => {
        threads.splice(threads.indexOf(t), 1);
        if (!threads.length) fresh();
        else if (t === current) choose(threads[0]);
        else render();
      },
      "Delete " + t.title,
    );
    $("history").append(row);
  }
  $("profileView").hidden = !profile;
  $("room").hidden = profile;
  $("user").textContent = name;
  $("displayName").value = name;
  $("count").textContent =
    threads.length +
    " chats · " +
    threads.reduce(
      (a, t) => a + t.messages.filter((m) => m[0] === "You").length,
      0,
    ) +
    " user messages";
  $("topic").textContent = current.title;
  $("messages").replaceChildren();
  if (!current.messages.length)
    $("messages").textContent = "Start a conversation!";
  for (let [who, s] of current.messages) {
    let p = document.createElement("div");
    p.className = "bubble " + (who === "You" ? "mine" : "bot");
    let by = document.createElement("b");
    by.textContent = who === "You" ? name : who;
    p.append(by, document.createTextNode(s));
    $("messages").append(p);
  }
  $("messages").scrollTop = $("messages").scrollHeight;
  $("question").value = current.draft || "";
  $("send").disabled = !$("question").value.trim() || !!current.pending;
  $("api").textContent = current.pending
    ? "Preparing reply…"
    : "Local demo · Sample replies";
}
const faq = [
  [
    /slam|locali[sz]|lidar|laser/i,
    "A particle filter estimates pose on an existing map. SLAM additionally infers the map, so both vehicle motion and landmark locations carry uncertainty.",
  ],
  [
    /pursuit|steer|giro|control/i,
    "Pure Pursuit turns towards a lookahead point. The commanded curvature is 2 sin(α) / L, where α is the heading error and L the target distance.",
  ],
  [
    /robot|turtle|ros|maze/i,
    "ROS 2 nodes exchange laser scans, odometry, estimated poses and paths. A controller translates the path into linear and angular velocity commands.",
  ],
  [
    /dijkstra|madrid|route|ruta/i,
    "Dijkstra expands the lowest-cost reachable node first. With positive travel times a longer street can still be faster than a short, slow one.",
  ],
  [
    /manhattan|aed|dea\b|defib/i,
    "A set-covering model opens the fewest sites within a radius. A p-median model fixes the device count and minimises total travel.",
  ],
  [
    /sarsa|q.learn|refuerzo/i,
    "SARSA samples the next action from its policy. Q-learning uses the maximum action value. Their targets can diverge under exploration.",
  ],
  [
    /rag\b|retrieval/i,
    "Retrieval-augmented generation searches for supporting passages before drafting an answer. Evaluate retrieval recall and factual support separately.",
  ],
  [
    /dassit|django|api|ollama|model|next/i,
    "DassIt uses a Next.js client, a Django REST API and a local Ollama model. This guest session uses sample replies and sends nothing to a server.",
  ],
  [
    /hello|hey|hola|hi\b/i,
    "Hello! Ask about routing, robot navigation, SARSA, RAG or how DassIt works.",
  ],
];
function reply(s, t) {
  let match = s.match(
    /^\s*(-?\d+(?:\.\d+)?)\s*([+*/-])\s*(-?\d+(?:\.\d+)?)\s*$/,
  );
  if (match) {
    let a = Number(match[1]),
      b = Number(match[3]);
    return String(
      {
        "+": a + b,
        "-": a - b,
        "*": a * b,
        "/": b ? a / b : "Division by zero",
      }[match[2]],
    );
  }
  if (/previous|anterior/i.test(s))
    return t.messages.at(-3)?.[1] || "This is the first question.";
  return (
    faq.find(([r]) => r.test(s))?.[1] ||
    "This offline demo supports project questions and simple arithmetic. Try “What is RAG?” or “Explain Dijkstra”."
  );
}
function send(s) {
  let t = current;
  if (t.pending || !s.trim()) return;
  if (!t.messages.length) t.title = s.trim().slice(0, 39);
  t.messages.push(["You", s]);
  t.draft = "";
  t.pending = true;
  render();
  setTimeout(() => {
    t.messages.push(["DassIt", reply(s, t)]);
    t.pending = false;
    if (t === current) render();
  }, 380);
}
$("question").oninput = (e) => {
  current.draft = e.target.value;
  $("send").disabled = !!current.pending || !e.target.value.trim();
};
$("composer").onsubmit = (e) => {
  e.preventDefault();
  send($("question").value);
};
$("new").onclick = () => {
  fresh();
  $("question").focus();
};
$("showChat").onclick = () => choose(current);
$("showProfile").onclick = () => {
  profile = true;
  render();
};
$("saveName").onsubmit = (e) => {
  e.preventDefault();
  name = $("displayName").value.trim() || "Guest";
  choose(current);
};
$("exit").onclick = () => {
  away = true;
  render();
};
$("guest").onclick = () => {
  away = false;
  choose(current);
};
for (let q of ["Explain SLAM", "What is RAG?", "Compare SARSA and Q-learning"])
  button($("prompts"), q, () => send(q));
render();
