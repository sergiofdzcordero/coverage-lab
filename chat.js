let turns = [],
  stage = 3,
  offline = false,
  busy = false;
let chat = document.createElement("div");
chat.id = "chat";
chat.setAttribute("aria-live", "polite");
$("legend").after(chat);
function draw() {
  bg();
  stamp(
    "DASSIT   /   REQUEST TRACE",
    offline ? "OFFLINE TEST" : "LOCAL SIMULATION",
  );
  let names = ["Next.js", "Django REST", "Ollama", "Next.js"],
    ops = ["Compose", "Validate", "Generate", "Render"];
  for (let i = 0; i < 4; i++) {
    let x = 40 + i * 230,
      c = i === 2 && offline ? red : i <= stage ? accent : dim;
    box(x, 117, 185, 101, i === stage ? "#493979" : "#243049", 18);
    txt("0" + (i + 1) + "   " + ops[i], x + 15, 151, c, 16);
    txt(names[i], x + 15, 192, white, 22);
    if (i < 3) txt("→", x + 195, 177, c, 26);
  }
  let last = turns.at(-1),
    q = last?.q || "Waiting for input";
  box(40, 255, 875, 290, "#0a111f", 16);
  txt("REQUEST   /   JSON", 68, 303, accent);
  txt("{", 68, 346, white, 23);
  txt('  "model": "llama3.2:3b",', 85, 386, green, 22);
  txt(
    '  "message": ' +
      JSON.stringify(q.slice(0, 49) + (q.length > 49 ? "…" : "")),
    85,
    428,
    gold,
    20,
  );
  txt("}", 68, 467, white, 23);
  txt(
    stage < 2
      ? "Sending…"
      : offline
        ? "503  ·  Model unavailable"
        : stage === 3
          ? "200  ·  Response rendered"
          : "Processing…",
    68,
    518,
    offline ? red : green,
    19,
  );
  metrics(["Turns", turns.length], ["Stack", offline ? "Offline" : "Replay"]);
  legend(
    "Local responses from a small FAQ. No model or remote server is connected.",
  );
}
function bubble(role, s) {
  let p = document.createElement("p");
  if (role === "You") p.className = "me";
  let b = document.createElement("small");
  b.textContent = role;
  p.append(b, document.createTextNode(s));
  chat.append(p);
  chat.scrollTop = chat.scrollHeight;
}
function answer(q) {
  if (offline)
    return "503 · Ollama is unavailable. Switch back to replay and retry.";
  if (/django|backend|api/i.test(q))
    return "Django receives the message over HTTP, validates the request and hands the prompt to the model service. Swagger documents the API.";
  if (/next|frontend|interface/i.test(q))
    return "Next.js renders the chat, collects your message and updates the conversation when Django responds.";
  if (/ollama|model|llama/i.test(q))
    return "The original Docker stack runs Llama 3.2 through Ollama. This public demo uses a local FAQ so you can inspect the flow without a GPU.";
  if (/previous|last question/i.test(q))
    return turns.length > 1
      ? "Your previous question was “" + turns.at(-2).q + "”"
      : "This is your first turn.";
  return "Try asking about Next.js, Django or Ollama, or ask for your previous question.";
}
let inp = add("input");
inp.type = "text";
inp.placeholder = "Ask about the stack…";
inp.maxLength = 180;
inp.setAttribute("aria-label", "Message");
function send(q, instant = false) {
  if (busy || !q.trim()) return;
  busy = true;
  inp.value = "";
  turns.push({ q });
  bubble("You", q);
  stage = 0;
  draw();
  function advance() {
    stage++;
    draw();
    if (stage === 3) {
      bubble("DassIt · replay", answer(q));
      busy = false;
    } else setTimeout(advance, 340);
  }
  if (instant) {
    stage = 2;
    advance();
  } else setTimeout(advance, 340);
}
inp.onkeydown = (e) => {
  if (e.key === "Enter") send(inp.value);
};
btn("Send", () => send(inp.value), true);
btn("Clear", () => {
  if (!busy) {
    turns = [];
    chat.replaceChildren();
    draw();
  }
});
select("Service mode", ["Normal replay", "Simulate outage"], (i) => {
  offline = !!i;
  draw();
});
add("label").textContent = "Example requests";
for (let s of [
  "What does Django do?",
  "Which model runs here?",
  "My previous question?",
])
  btn(s, () => send(s));
notes(
  "<p>The team application connects Next.js, Django REST and Ollama with Docker Compose. This interactive trace uses illustrative JSON and synthetic status codes. Try a simulated outage, then switch back to replay and resend. Messages stay in memory until you clear them or reload.</p>",
);
send("Which model runs here?", true);
