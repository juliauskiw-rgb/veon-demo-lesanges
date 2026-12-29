// Visit plan: seven arches (tabs), services added to one bill with the first-visit discount.
const $ = <T extends Element>(s: string, r: ParentNode = document) => r.querySelector<T>(s)!;
const $$ = <T extends Element>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];
const tabs = $$<HTMLButtonElement>(".arch");
const adds = $$<HTMLButtonElement>(".add");
const items = $<HTMLUListElement>(".bill__items"), sumBox = $<HTMLElement>(".bill__sum"), empty = $<HTMLElement>(".bill__empty"), clear = $<HTMLButtonElement>(".bill__clear");
const bar = $<HTMLElement>(".callbar b");
const fmt = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00A0") + "\u00A0грн";

function open(t: HTMLButtonElement, focus = false) {
  for (const x of tabs) {
    const on = x === t;
    x.setAttribute("aria-selected", String(on));
    x.tabIndex = on ? 0 : -1;
    document.getElementById(x.getAttribute("aria-controls")!)!.hidden = !on;
  }
  if (focus) t.focus({ preventScroll: true });
  const row = t.parentElement!;
  if (row.scrollWidth > row.clientWidth) row.scrollTo({ left: t.offsetLeft - row.clientWidth / 2 + t.offsetWidth / 2, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
}
tabs.forEach((t, i) => {
  t.addEventListener("click", () => open(t));
  t.addEventListener("keydown", (e) => {
    const n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
    if (n === undefined) return;
    e.preventDefault();
    open(tabs[(n + tabs.length) % tabs.length], true);
  });
});

function draw() {
  const on = adds.filter((a) => a.getAttribute("aria-pressed") === "true");
  const old = new Set($$<HTMLElement>("li", items).map((l) => l.dataset.key));
  items.replaceChildren(...on.map((a) => {
    const li = document.createElement("li");
    li.dataset.key = a.dataset.key;
    if (!old.has(a.dataset.key)) li.className = "is-new";
    const n = document.createElement("span"), p = document.createElement("span"), x = document.createElement("button");
    n.textContent = $(".add__name", a).textContent; p.textContent = a.dataset.price!;
    x.type = "button"; x.setAttribute("aria-label", "Прибрати: " + n.textContent); x.textContent = "×";
    x.addEventListener("click", () => { a.setAttribute("aria-pressed", "false"); draw(); ($<HTMLElement>("li button", items) ?? tabs.find((t) => t.tabIndex === 0))?.focus(); });
    li.append(n, p, x);
    return li;
  }));
  const sum = on.reduce((s, a) => s + Number(a.dataset.sum), 0), from = on.some((a) => a.dataset.open === "1") ? "від " : "";
  const has = on.length > 0, off = Math.round(sum * 0.95);
  empty.hidden = has; sumBox.hidden = !has; clear.hidden = !has;
  $("s", sumBox).textContent = from + fmt(sum);
  $("output", sumBox).textContent = has ? from + fmt(off) : "";
  $<HTMLElement>(".bill__note", sumBox).hidden = !from;
  bar.textContent = has ? from + fmt(off) : "063 101 02 03";
  tabs.forEach((t) => {
    const k = t.id.slice(2) + "-", c = on.filter((a) => a.dataset.key!.startsWith(k)).length, m = $<HTMLElement>(".arch__n", t);
    m.hidden = !c; m.textContent = String(c); m.setAttribute("aria-label", `додано: ${c}`);
  });
}
adds.forEach((a) => a.addEventListener("click", () => { a.setAttribute("aria-pressed", String(a.getAttribute("aria-pressed") !== "true")); draw(); }));
$$<HTMLButtonElement>("[data-set]").forEach((s) => s.addEventListener("click", () => {
  const k = s.dataset.set!.split(",");
  adds.forEach((a) => a.setAttribute("aria-pressed", String(k.includes(a.dataset.key!))));
  open($<HTMLButtonElement>("#t-" + k[0].split("-")[0])); draw(); $<HTMLElement>("li button", items)?.focus({ preventScroll: true });
}));
clear.addEventListener("click", () => { adds.forEach((a) => a.setAttribute("aria-pressed", "false")); draw(); $<HTMLElement>("[data-set]").focus({ preventScroll: true }); });
draw();
