(function () {
  /* While SAMPLE is true, no button or form can contact the clinic.
     Set it to false only when the doctor has approved the site. */
  const SAMPLE = true, PHONE = "918558877874", WHATSAPP = "918558877874";
  const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* menu */
  const head = $("#head"), menu = $(".menu"), open = (v) => { head.classList.toggle("open", v); menu.setAttribute("aria-expanded", v); };
  menu.onclick = () => open(!head.classList.contains("open"));
  $$("#nav a").forEach((a) => a.addEventListener("click", () => open(false)));
  addEventListener("keydown", (e) => { if (e.key === "Escape") open(false); });
  document.addEventListener("click", (e) => { if (!e.target.closest("header")) open(false); });

  /* contact buttons */
  let timer;
  const toast = (m) => { $("#toast").textContent = m; clearTimeout(timer); timer = setTimeout(() => ($("#toast").textContent = ""), 5000); };
  $$("[data-contact]").forEach((a) => {
    if (!SAMPLE) { a.href = a.dataset.contact === "tel" ? "tel:+" + PHONE : "https://wa.me/" + WHATSAPP; return; }
    a.setAttribute("role", "button"); a.tabIndex = 0;
    const say = () => toast("This is a sample. On the real website this button contacts the clinic. Nothing was sent.");
    a.addEventListener("click", say);
    a.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); say(); } });
  });

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /* photo panels: one opens, the others fold */
  const panels = $$("#panels article");
  panels.forEach((p) => p.querySelector("button").addEventListener("click", () => panels.forEach((q) => { const on = q === p; q.classList.toggle("on", on); q.querySelector("button").setAttribute("aria-expanded", on); })));

  /* scroll: words light up, photos drift, the clinic slides sideways */
  const say = $("#say"), hero = $(".hero"), fig = $(".doctor figure"), clinic = $(".clinic"), track = $("#track");
  [...say.childNodes].forEach((n) => { if (n.nodeType === 3) n.replaceWith(...n.textContent.split(/(\s+)/).filter(Boolean).map((t) => { if (!t.trim()) return t; const e = document.createElement("span"); e.className = "w"; e.textContent = t; return e; })); else n.classList.add("w"); });
  const words = $$("#say .w"); let slide = 0;
  function measure() {
    const pin = innerWidth > 800 && innerHeight >= 560 && !calm; document.documentElement.classList.toggle("still", innerWidth > 800 && !pin);
    slide = pin ? Math.max(0, track.scrollWidth - clinic.clientWidth) : 0; clinic.style.height = slide ? slide + innerHeight + "px" : ""; if (!slide) track.style.transform = ""; paint();
  }
  function paint() {
    if (calm) return; const H = innerHeight;
    hero.style.setProperty("--p", clamp(scrollY / H, 0, 1).toFixed(3));
    const s = say.getBoundingClientRect(); if (s.top < H && s.bottom > 0) { const p = clamp((H * .82 - s.top) / (s.height + H * .3), 0, 1) * (words.length + 4); words.forEach((w, i) => w.style.setProperty("--o", clamp((p - i) / 4, 0, 1).toFixed(2))); }
    const f = fig.getBoundingClientRect(); if (f.top < H && f.bottom > 0) fig.style.setProperty("--p", clamp((H - f.top) / (H + f.height), 0, 1).toFixed(3));
    if (slide) track.style.transform = `translate3d(${-clamp(-clinic.getBoundingClientRect().top, 0, slide)}px,0,0)`;
  }
  let waiting; const ask = () => { if (!waiting) waiting = requestAnimationFrame(() => { waiting = 0; paint(); }); };
  addEventListener("scroll", ask, { passive: true }); addEventListener("resize", measure); addEventListener("load", measure); measure(); if (document.fonts) document.fonts.ready.then(measure);

  /* video player: YouTube loads only after a tap */
  const stage = $("#stage"), covers = $$("#covers button"), big = stage.innerHTML;
  function cue(b, play) {
    const v = b.dataset.v, name = b.querySelector("span").firstChild.textContent;
    covers.forEach((c) => c.setAttribute("aria-pressed", c === b));
    if (play) { const f = document.createElement("iframe"); f.src = `https://www.youtube-nocookie.com/embed/${v}?autoplay=1&playsinline=1&rel=0`; f.title = name; f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen"; f.allowFullscreen = true; f.referrerPolicy = "strict-origin-when-cross-origin"; stage.replaceChildren(f); return; }
    stage.innerHTML = big; const p = stage.querySelector(".play"); p.querySelector("img").src = b.querySelector("img").src; p.querySelector("b").textContent = name; p.setAttribute("aria-label", "Play video: " + name); p.onclick = () => cue(b, true);
  }
  covers.forEach((b) => (b.onclick = () => { cue(b, true); const r = stage.getBoundingClientRect(); if (r.top < 60 || r.bottom > innerHeight) stage.scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" }); }));
  cue(covers[0], false);
  $$("[data-reason]").forEach((a) => a.addEventListener("click", () => ($("#form").reason.value = a.dataset.reason)));

  /* reading guide: [from, zone, name, text] */
  const KINDS = {
    sugar: { min: 40, max: 350, start: 95, unit: "mg/dL", see: ["Red cells flow freely, with a little sugar for energy.", "Extra sugar crowds the blood and slowly harms the vessel walls."], z: [
      [40, 0, "Low", "Low sugar can be serious. Take something sweet now. If you feel confused, faint or no better, get medical help straight away."],
      [70, 1, "Usual range", "This is the usual range for fasting sugar. Keep up your routine checks."],
      [100, 2, "A little high", "This is above the usual fasting range. Book a visit to talk about food, activity and a repeat test."],
      [126, 3, "High", "Readings here can mean diabetes, or that treatment needs a change. Book a visit soon."],
      [250, 4, "Very high", "Speak to a doctor today. With vomiting, fast breathing or drowsiness, go to a hospital."]] },
    bp: { min: 70, max: 220, start: 118, unit: "mmHg", see: ["The vessel is wide and relaxed, so blood flows easily.", "The vessel is narrow, so every heartbeat pushes harder on its walls."], z: [
      [70, 0, "Low", "If you feel dizzy, faint or unwell, get medical help. If you feel fine, mention it at your next visit."],
      [90, 1, "Usual range", "This is the usual range for the upper number. Check it again from time to time."],
      [130, 2, "A little high", "Not an emergency. Check it on a few different days, cut down on salt, and book a visit."],
      [140, 3, "High", "Rest for five minutes and check again. If it stays here, book a visit soon."],
      [180, 4, "Very high", "Rest five minutes and check again. If it is still this high, get medical help today. With chest pain, breathlessness, weakness or blurred vision, call 108."]] },
    fever: { min: 95, max: 106, step: .1, start: 98.6, unit: "°F", see: ["Calm blood flow, with red cells drifting by.", "Germs join the flow and your body turns up the heat."], z: [
      [95, 0, "Low", "Warm up and check again. If you are shivering, confused or very sleepy, get medical help now."],
      [97, 1, "Usual range", "This is the usual range for body temperature."],
      [99.1, 2, "A little high", "Rest, drink water and check again in a few hours. If it rises or lasts, book a visit."],
      [100.4, 3, "Fever", "Book a visit, above all if it lasts more than two days. Don’t start antibiotics on your own."],
      [103, 4, "High fever", "Speak to a doctor today. With a stiff neck, confusion, fits, bleeding or trouble breathing, go to a hospital."]] }
  };
  const tone = ["#9fc4ff", "#7ad9ab", "#ffd071", "#ff9d7a", "#ff5c78"], range = $("#range"), meter = $(".reading");
  let kind, name;
  const canvas = $("#vessel"), view = window.vessel3d ? vessel3d(canvas, () => canvas.classList.add("on")) : { set() {}, play() {}, load() {} };
  if ("IntersectionObserver" in window) {
    new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); view.load(); } }, { rootMargin: "1200px" }).observe(canvas);
    new IntersectionObserver((es) => view.play(es[0].isIntersecting && !document.hidden)).observe(canvas);
  } else view.load();
  const read = () => {
    const v = +range.value, z = [...kind.z].reverse().find((q) => v >= q[0]);
    $("#val").textContent = kind.step ? v.toFixed(1) : v; range.setAttribute("aria-valuetext", `${v} ${kind.unit}, ${z[2]}`);
    if ($("#zname").textContent !== z[2] || $("#ztext").textContent !== z[3]) { meter.dataset.zone = z[1]; $("#zname").textContent = z[2]; $("#ztext").textContent = z[3]; $("#see").textContent = kind.see[z[1] > 1 ? 1 : 0]; }
    const usual = kind.z[1][0]; view.set(name, clamp((v - usual) / ((kind.z[4][0] - usual) * 1.25), 0, 1));
  };
  const choose = (k) => {
    name = k; kind = KINDS[k]; range.step = kind.step || 1; range.min = kind.min; range.max = kind.max; range.value = kind.start; $("#unit").textContent = kind.unit;
    $("#zones").innerHTML = kind.z.map((q, i) => `<i style="flex:${(kind.z[i + 1] ? kind.z[i + 1][0] : kind.max) - q[0]} 1 0;--c:${tone[q[1]]}"></i>`).join("");
    $$(".pick button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.kind === k)); read();
  };
  range.addEventListener("input", read); $$(".pick button").forEach((b) => (b.onclick = () => choose(b.dataset.kind))); choose("sugar");

  /* moving reviews, after 21st.dev "Testimonials with Marquee" */
  const R = [
    [["12", "reviews mention her friendly nature"], "Explains things clearly and listens patiently.", ["4", "reviews say she treats patients like family"], "Kind about fees for people who cannot afford them.", ["6", "reviews mention polite staff"]],
    ["Answers messages and calls, even on Sundays and festival days.", ["7", "reviews mention clear explanations"], "Good knowledge of diabetes and general health.", ["7", "reviews call her humble"], "Gives proper treatment and advice, like family.", ["4", "reviews call her honest"]]
  ];
  R.forEach((row, k) => { const li = row.map((x) => Array.isArray(x) ? `<li class="n"><b>${x[0]}</b><p>${x[1]}</p></li>` : `<li><p>${x}</p><small>Google review, in short</small></li>`).join(""); $("#l" + (k + 1)).innerHTML = `<ul>${li}</ul>` + `<ul aria-hidden="true">${li}</ul>`.repeat(2); });
  $(".stop").onclick = (e) => { const on = $(".film").classList.toggle("paused"); e.target.textContent = on ? "Play" : "Pause"; e.target.setAttribute("aria-pressed", on); };

  /* booking */
  const form = $("#form"), d = new Date(); form.day.min = new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const day = new Date(form.day.value + "T00:00").toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" });
    const msg = `Hello, I would like to visit Dr. Bhavna Arora. Name: ${form.name.value.trim()}. Reason: ${form.reason.value}. Preferred day: ${day}.`;
    if (!SAMPLE) { location.href = "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(msg); return; }
    const b = document.createElement("b"); b.textContent = "Sample only. Nothing was sent. The clinic would receive:"; $("#sent").replaceChildren(b, msg);
  });

  /* phone bar stays away from the first screen and the form */
  const dock = $(".dock"), busy = new Set();
  if ("IntersectionObserver" in window) [$(".hero .cta"), $(".meter"), form].forEach((el) => new IntersectionObserver((es) => { es.forEach((x) => busy[x.isIntersecting ? "add" : "delete"](el)); dock.classList.toggle("away", busy.size > 0); }).observe(el));
  else dock.classList.remove("away");
})();
