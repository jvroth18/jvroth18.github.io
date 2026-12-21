// Illustrative training files only. No client data, network calls or persistence.
const files = [
  {
    id: "print", name: "East River Print Co.", title: "Location change",
    type: "Property renewal", tint: "#ffb17a",
    email: ["We moved the presses to ", "48 Wharf Lane", " last month. Same coverage, please. Mail still goes to 12."],
    record: "Prior policy", fields: [["Premises", "12 Wharf Lane"], ["Mailing", "12 Wharf Lane"], ["Business", "Print shop"]],
    question: "One address changed. Which one?",
    reason: "The presses moved to 48 Wharf Lane. The client still gets mail at 12. I can update the premises and leave the mailing address alone.",
    action: "Update premises",
    draft: "Premises changed from 12 to 48 Wharf Lane. Mailing stays at 12 Wharf Lane. The renewal draft is ready for a broker to check.",
    ask: "Can you confirm that 48 Wharf Lane is now the only location for the presses and that mail should still go to 12 Wharf Lane?"
  },
  {
    id: "fleet", name: "Ditmars Delivery", title: "Vehicle count",
    type: "Commercial auto", tint: "#a5d2da",
    email: ["Our new van arrives Friday. We’re ", "keeping both older vans", " for the holiday rush. I’ll send the VIN when we pick it up."],
    record: "Vehicle schedule", fields: [["Vehicles", "2 vans"], ["Current fleet", "2019 · 2022"], ["New VIN", "Missing"]],
    question: "A replacement or a third van?",
    reason: "The client is keeping both vans. I can add a third row to the working draft and flag the missing VIN. The file stays incomplete.",
    action: "Add a pending van",
    draft: "The draft now lists two existing vans and one pending addition. The new van’s VIN and exact pickup date are still required before review can finish.",
    ask: "Can you send the new van’s VIN and exact pickup date, and confirm both existing vans will stay in service?"
  },
  {
    id: "bakery", name: "Broadway Bakehouse", title: "Payroll revision",
    type: "Workers’ compensation", tint: "#edc976",
    email: ["With two more bakers starting next month, we expect ", "$30,000 a month", " in total payroll for the next policy year."],
    record: "Renewal worksheet", fields: [["Annual payroll", "$300,000"], ["Period", "12 months"], ["Business", "Bakery"]],
    question: "Are those figures on the same basis?",
    reason: "The worksheet asks for a yearly figure. At $30,000 a month for 12 months, the new estimate is $360,000. That’s $60,000 above the prior amount.",
    action: "Use $360,000",
    draft: "Estimated annual payroll changed from $300,000 to $360,000. I kept the client’s monthly figure and the 12-month calculation in the review notes.",
    ask: "Does the $30,000 monthly estimate include both new bakers for the full policy year, and should we use $360,000 as your annual estimate?"
  }
];

const byId = (id) => document.getElementById(id);
const answers = new Map();
const questions = new Map();
const queue = byId("queue");
let current;
const buttons = files.map((file, index) => {
  const button = document.createElement("button");
  button.innerHTML = '<span class="number"></span><span class="file-label"><strong></strong><small></small></span><span class="state"></span>';
  button.querySelector(".number").textContent = String(index + 1).padStart(2, "0");
  button.querySelector("strong").textContent = file.name;
  button.querySelector("small").textContent = file.title;
  button.addEventListener("click", () => show(file));
  queue.append(button);
  return button;
});

function updateQueue() {
  byId("progress").max = files.length;
  byId("progress").value = answers.size;
  byId("count").textContent = answers.size + " of " + files.length + " reviewed";
  byId("restart").disabled = !answers.size;
  byId("summary").hidden = !current || answers.size !== files.length;
  buttons.forEach((button, i) => {
    const file = files[i];
    const choice = answers.get(file.id);
    button.setAttribute("aria-current", String(file === current));
    button.querySelector(".state").textContent = choice ? "✓" : "";
    button.querySelector("small").textContent = choice ? (choice === "ask" ? "Question drafted" : "Change drafted") : file.title;
    button.dataset.state = choice || "open";
  });
}

function updateDecision() {
  const choice = answers.get(current.id);
  const asking = choice === "ask";
  const status = choice ? (asking ? "Question drafted" : "Change drafted") : "Needs review";
  byId("file").dataset.state = choice || "open";
  byId("status").textContent = status;
  byId("signal").textContent = choice ? (asking ? "Relay · Unsent email" : "Relay · Working draft") : "Relay found a discrepancy";
  byId("question").textContent = choice ? (asking ? "One question for the client" : "Proposed change") : current.question;
  byId("explanation").textContent = choice ? current.draft : current.reason;
  byId("explanation").hidden = !!asking;
  byId("editor").hidden = !asking;
  if (asking) byId("message").value = questions.get(current.id) || current.ask;
  byId("accept").textContent = current.action + " →";
  byId("accept").hidden = byId("hold").hidden = !!choice;
  byId("next").hidden = byId("undo").hidden = !choice;
  byId("next").textContent = answers.size === files.length ? "View handoff →" : "Next open file →";
  updateQueue();
}

function show(file, initial = false) {
  current = file;
  byId("handoff").hidden = true;
  const panel = byId("file");
  panel.hidden = false;
  byId("client").textContent = file.name;
  byId("number").textContent = "File 00" + (42 + files.indexOf(file));
  byId("type").textContent = file.type + "  /  " + file.title;
  byId("picture").setAttribute("href", "#art-" + file.id);
  panel.style.setProperty("--tint", file.tint);
  const mark = document.createElement("mark");
  mark.textContent = file.email[1];
  byId("email").replaceChildren("“" + file.email[0], mark, file.email[2] + "”");
  byId("record").textContent = file.record;
  byId("fields").replaceChildren(...file.fields.map(([label, value]) => {
    const row = document.createElement("div");
    const key = document.createElement("dt");
    const detail = document.createElement("dd");
    key.textContent = label;
    detail.textContent = value;
    row.append(key, detail);
    return row;
  }));
  updateDecision();
  if (!initial) {
    if (location.protocol === "https:") history.replaceState(null, "", "#" + file.id);
    window.track?.("relay-file-" + file.id);
    byId("client").focus({preventScroll:true});
    if (panel.getBoundingClientRect().top < 0) panel.scrollIntoView({block:"start"});
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
      panel.animate?.([{opacity:.65,transform:"translateY(5px)"},{opacity:1,transform:"none"}],{duration:220});
  }
}

function decide(choice) {
  if (choice) answers.set(current.id, choice);
  else answers.delete(current.id);
  updateDecision();
  byId(choice ? "next" : "accept").focus({preventScroll:true});
  byId("file").querySelector(".review").scrollIntoView({block:"nearest"});
  window.track?.("relay-" + current.id + "-" + (choice || "undo"));
}

function handoff() {
  if (answers.size !== files.length) return;
  current = null;
  updateQueue();
  byId("file").hidden = true;
  byId("handoff").hidden = false;
  const questionCount = [...answers.values()].filter(v => v === "ask").length;
  byId("totals").textContent = "Change drafts · " + (files.length - questionCount) + "     /     Follow-up questions · " + questionCount;
  byId("outcomes").replaceChildren(...files.map(file => {
    const section = document.createElement("section");
    const edit = document.createElement("button");
    edit.textContent = "Revisit →";
    edit.setAttribute("aria-label", "Revisit " + file.name);
    edit.onclick = () => show(file);
    const name = document.createElement("h3");
    name.textContent = file.name;
    const text = document.createElement("p");
    text.textContent = answers.get(file.id) === "ask"
      ? "Unsent · “" + (questions.get(file.id) || file.ask) + "”" : file.draft;
    section.append(edit, name, text);
    return section;
  }));
  byId("done").focus({preventScroll:true});
  if (byId("handoff").getBoundingClientRect().top < 0) byId("handoff").scrollIntoView({block:"start"});
  window.track?.("relay-handoff");
}

function restart() {
  answers.clear();
  questions.clear();
  byId("message").value = "";
  show(files[0]);
  window.track?.("relay-restart");
}

byId("message").addEventListener("input", (event) => {
  questions.set(current.id, event.target.value.trim());
});
byId("message").addEventListener("blur", (event) => {
  if (current && !event.target.value.trim()) event.target.value = current.ask;
});
byId("accept").onclick = () => decide("draft");
byId("hold").onclick = () => decide("ask");
byId("undo").onclick = () => decide(null);
byId("next").onclick = () => {
  const next = files.find(file => !answers.has(file.id));
  if (next) show(next);
  else handoff();
};
byId("summary").onclick = handoff;
byId("restart").onclick = byId("again").onclick = restart;
document.addEventListener("keydown", (event) => {
  if (event.target.closest("textarea, input, [contenteditable]")) return;
  if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
  const file = files[Number(event.key) - 1];
  if (file) show(file);
});
show(files.find(file => "#" + file.id === location.hash) || files[0], true);
