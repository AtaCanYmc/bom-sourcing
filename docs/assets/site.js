// Each part button lists its evidence blocks in data-evidence.
// Evidence blocks are ranges of lines tagged with data-block in the file excerpts.
const trace = document.querySelector(".trace");
const parts = [...trace.querySelectorAll(".part")];
const svg = trace.querySelector("svg");
const NS = "http://www.w3.org/2000/svg";

const linesOf = (block) => [...trace.querySelectorAll(`li[data-block~="${block}"]`)];

function add(name, attributes) {
  const node = document.createElementNS(NS, name);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
  svg.append(node);
}

function draw() {
  svg.replaceChildren();
  if (getComputedStyle(svg).display === "none") return;
  const origin = trace.getBoundingClientRect();
  const routes = parts.flatMap((part) => part.dataset.evidence.split(" ").map((block, index, all) => {
    const lines = linesOf(block).map((line) => line.getBoundingClientRect());
    const box = part.getBoundingClientRect();
    return {
      live: part.getAttribute("aria-pressed") === "true",
      x1: lines[0].right - origin.left,
      y1: (lines[0].top + lines.at(-1).bottom) / 2 - origin.top,
      x2: box.left - origin.left,
      y2: box.top + (box.height * (index + 1)) / (all.length + 1) - origin.top,
    };
  }));
  // One vertical channel per route keeps the traces from overlapping.
  routes.forEach((route, index) => {
    const step = (route.x2 - route.x1 - 48) / (routes.length - 1);
    route.mid = route.x1 + 24 + step * index;
  });
  // Active traces go last so they sit on top.
  routes.sort((a, b) => a.live - b.live);
  for (const { live, x1, y1, x2, y2, mid } of routes) {
    const cut = Math.min(12, Math.abs(y2 - y1) / 2);
    const dy = Math.sign(y2 - y1) * cut;
    const className = live ? "live" : "";
    add("path", {
      class: className,
      pathLength: 1,
      d: `M${x1} ${y1}H${mid - cut}L${mid} ${y1 + dy}V${y2 - dy}L${mid + cut} ${y2}H${x2}`,
    });
    add("circle", { class: className, cx: x1, cy: y1, r: 5 });
    add("circle", { class: className, cx: x2, cy: y2, r: 5 });
  }
}

function select(selected) {
  for (const part of parts) part.setAttribute("aria-pressed", String(part === selected));
  for (const line of trace.querySelectorAll(".lit")) line.classList.remove("lit");
  for (const block of selected.dataset.evidence.split(" ")) {
    for (const line of linesOf(block)) line.classList.add("lit");
  }
  // Animate only in response to a selection, not on resize redraws.
  svg.classList.add("route");
  draw();
}

for (const part of parts) part.addEventListener("click", () => select(part));
new ResizeObserver(() => {
  svg.classList.remove("route");
  draw();
}).observe(trace);
document.fonts.ready.then(draw);

const copy = document.querySelector(".copy");
if (navigator.clipboard) {
  const label = copy.textContent;
  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(document.querySelector(".command code").textContent);
      copy.textContent = copy.dataset.done;
    } catch {
      copy.textContent = copy.dataset.failed;
    }
    setTimeout(() => { copy.textContent = label; }, 2000);
  });
} else {
  copy.hidden = true;
}
