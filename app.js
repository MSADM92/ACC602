(() => {
"use strict";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fmt = (s) => esc(s).split("\n").map((l) => {
  if (!/\d/.test(l) || !/=/.test(l)) return l;
  const i = l.lastIndexOf("=");
  return l.slice(0, i + 1) + l.slice(i + 1).replace(/^(\s*≈?\s*)([\d][\d,.]*%?)/, '$1<b class="res">$2</b>');
}).join("<br>");
const LET = ["أ", "ب", "ج", "د"];
const EXAM = new Date("2027-01-02T08:00:00+03:00");
const icon = (n, cls = "w-5 h-5") => (window.ICONS[n] || "").replace("<svg", `<svg class="${cls}" aria-hidden="true"`);

// ---------- التخزين ----------
const KEY = "fin604-v1";
const S = Object.assign({ mcq: {}, essay: {}, afaq: {}, cards: {}, seen: {}, streak: { d: "", n: 0 } }, JSON.parse(localStorage.getItem(KEY) || "{}"));
const save = () => localStorage.setItem(KEY, JSON.stringify(S));
function touchStreak() {
  const t = new Date().toISOString().slice(0, 10);
  if (S.streak.d === t) return;
  const y = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
  S.streak = { d: t, n: S.streak.d === y ? S.streak.n + 1 : 1 };
  save();
}

// ---------- أدوات ----------
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const mistakes = () => MCQ.filter((q) => S.mcq[q.id] && S.mcq[q.id].last === false);
const answered = () => MCQ.filter((q) => S.mcq[q.id]).length;
const mastered = () => MCQ.filter((q) => S.mcq[q.id] && S.mcq[q.id].last === true).length;
const vibrate = (p) => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };
function confettiBurst(big) {
  if (!window.confetti) return;
  const c = ["#1f6f5c", "#7fb8a4", "#e8c872", "#ffffff"];
  confetti({ particleCount: big ? 140 : 60, spread: big ? 100 : 70, origin: { y: 0.7 }, colors: c, disableForReducedMotion: true });
  if (big) setTimeout(() => confetti({ particleCount: 80, angle: 60, spread: 60, origin: { x: 0, y: 0.8 }, colors: c }), 250);
  if (big) setTimeout(() => confetti({ particleCount: 80, angle: 120, spread: 60, origin: { x: 1, y: 0.8 }, colors: c }), 400);
}
function toast(msg) {
  const t = $("#toast"); t.textContent = msg; t.classList.remove("opacity-0", "translate-y-4");
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.add("opacity-0", "translate-y-4"), 1800);
}
const pill = (t, cls = "") => `<span class="inline-flex items-center rounded-full bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-200 px-2.5 py-0.5 text-xs font-medium ${cls}"><bdi>${esc(t)}</bdi></span>`;
const card = (inner, cls = "") => `<div class="glass rounded-3xl p-5 ${cls}">${inner}</div>`;
const backBtn = (href, label = "رجوع") => `<a href="${href}" class="press inline-flex items-center gap-1 text-brand-700 dark:text-brand-300 text-sm font-medium mb-3">${icon("chevron-right", "w-4 h-4")}${label}</a>`;
const h1 = (t, sub = "") => `<div class="mb-5 anim-in"><h1 class="font-display text-[28px] leading-tight font-extrabold text-ink dark:text-white">${t}</h1>${sub ? `<p class="text-muted mt-1 text-[15px]">${sub}</p>` : ""}</div>`;
const dayWord = (n) => (n <= 2 ? "يوم" : n <= 10 ? "أيام" : "يوما");
const bar = (v, max) => `<div class="h-2 rounded-full bg-brand-100/70 dark:bg-white/10 overflow-hidden"><div class="h-full rounded-full bg-gradient-to-l from-brand-500 to-brand-700 transition-all duration-700" style="width:${max ? Math.round((v / max) * 100) : 0}%"></div></div>`;

// ---------- الواجهات ----------
const V = {};

V.home = () => {
  const ksa = (t) => Math.floor((t + 3 * 3600e3) / 864e5);
  const days = Math.max(0, ksa(+EXAM) - ksa(Date.now()));
  const mis = mistakes().length, ess = ESSAYS.filter((e) => S.essay[e.id]?.done).length;
  const known = Object.values(S.cards).filter((v) => v === 1).length;
  return `
  ${h1("مذاكرة المالية المتقدمة", "فالك التوفيق والدرجة كاملة")}
  <div class="relative overflow-hidden rounded-[28px] p-6 mb-4 text-white bg-gradient-to-br from-brand-600 via-brand-700 to-brand-900 shadow-glow anim-in">
    <div class="absolute -left-10 -top-10 w-44 h-44 rounded-full bg-white/10 blur-2xl"></div>
    <div class="absolute left-5 top-5 opacity-20">${icon("graduation-cap", "w-20 h-20")}</div>
    <div class="relative">
      <div class="text-white/75 text-sm">باقي على الاختبار</div>
      <div class="font-display text-5xl font-extrabold mt-1">${days ? `${days} <span class="text-2xl font-bold">${dayWord(days)}</span>` : "اليوم"}</div>
      <div class="text-white/80 text-sm mt-1">السبت 2 يناير 2027</div>
      <div class="flex gap-2 mt-5">
        <a href="#/mcq/run?mode=practice&sec=all&order=rand" class="press flex-1 inline-flex justify-center items-center gap-2 rounded-2xl bg-white text-brand-800 font-bold py-3">${icon("zap", "w-4 h-4")}تدريب سريع</a>
        <a href="#/mcq/run?mode=practice&sec=mis&order=rand" class="press flex-1 inline-flex justify-center items-center gap-2 rounded-2xl bg-white/15 backdrop-blur border border-white/25 font-bold py-3">${icon("rotate-ccw", "w-4 h-4")}أخطائي (${mis})</a>
      </div>
    </div>
  </div>
  <div class="flex items-center gap-1.5 whitespace-nowrap mb-6 px-1 text-[12.5px] anim-in" style="animation-delay:.05s">
    <span class="font-bold text-ink/70 dark:text-white/70">تقدمك:</span>
    ${[["الاختيارات", `${mastered()}/${MCQ.length}`, "list-checks"], ["المقالي", `${ess}/${ESSAYS.length}`, "pen-line"], ["البطاقات", `${known}/${CARDS.length}`, "layers"]].map(([t, v, i]) => `<span class="inline-flex items-center gap-1 text-ink/60 dark:text-white/60"><span class="text-brand-600 dark:text-brand-300">${icon(i, "w-3.5 h-3.5")}</span>${t} <b class="ltr-num text-ink/80 dark:text-white/80">${v}</b></span>`).join('<span class="text-ink/20 dark:text-white/20">·</span>')}
  </div>
  <h2 class="font-display font-bold text-lg mb-3">اختر تدريبك</h2>
  <div class="grid grid-cols-2 gap-3">
    ${[
      ["#/mcq", "list-checks", "الاختيارات", "53 سؤالا بنص الملف"],
      ["#/essay", "pen-line", "المقالي", "5 تمارين + قائمة نقاط"],
      ["#/afaq", "building-2", "حالة أفق", "5 أسئلة فقرة فقرة"],
      ["#/ref", "book-open", "مرجع المعايير", "ماذا يعالج وكيف تحكم"],
      ["#/disc", "messages-square", "أسئلة النقاش", "من ملخصات الدكتور"],
      ["#/cards", "layers", "بطاقات سريعة", "اقلب وراجع"],
      ["#/ch1", "chart-pie", "الفصل الأول", "تطبيقات الشرائح"],
      ["#/mist", "triangle-alert", "أخطاء متكررة", "صحح الفهم قبل الاختبار"]
    ].map(([h, i, t, s], k) => `
    <a href="${h}" class="press glass rounded-3xl p-4 block anim-in" style="animation-delay:${0.08 + k * 0.03}s">
      <div class="w-10 h-10 rounded-2xl bg-brand-50 dark:bg-brand-900/50 text-brand-700 dark:text-brand-200 grid place-items-center">${icon(i)}</div>
      <div class="font-bold mt-3">${t}</div><div class="text-xs text-muted mt-0.5">${s}</div>
    </a>`).join("")}
  </div>
  <a href="#/method" class="press glass rounded-3xl p-4 mt-3 flex items-center gap-3">
    <div class="w-10 h-10 rounded-2xl bg-gold-100 text-gold-700 grid place-items-center">${icon("lightbulb")}</div>
    <div class="flex-1"><div class="font-bold">طريقة حل المقالي</div><div class="text-xs text-muted">حكم ← سبب من النص ← قاعدة ← معالجة</div></div>${icon("chevron-left", "w-5 h-5 text-muted")}
  </a>
  <div class="text-center text-xs text-muted mt-6 mb-2">${S.streak.n ? `${icon("flame", "w-4 h-4 inline text-gold-600")} أيام المذاكرة المتتالية: ${S.streak.n}` : ""}</div>`;
};

// ----- الاختيارات -----
V.mcq = () => {
  const secs = SECTIONS.map((s) => {
    const qs = MCQ.filter((q) => q.s === s.id), ok = qs.filter((q) => S.mcq[q.id]?.last === true).length;
    return `<a href="#/mcq/run?mode=practice&sec=${s.id}&order=seq" class="press glass rounded-3xl p-4 block">
      <div class="flex items-center justify-between"><div class="font-bold">${s.title}: ${s.std}</div><span class="text-xs text-muted ltr-num">${ok}/${qs.length}</span></div>
      <div class="text-xs text-muted mt-1 mb-3">${pill(s.tags)}</div>${bar(ok, qs.length)}</a>`;
  }).join("");
  return `${h1("الاختيارات", "نص ملف التمارين (نسخة 16 ديسمبر المصححة)")}
  ${card(`
    <div class="font-bold mb-3">جلسة مخصصة</div>
    <div class="text-sm text-muted mb-2">النطاق</div>
    <div class="flex flex-wrap gap-2 mb-4" id="f-sec">
      ${[["all", "الكل"], ["mis", `أخطائي (${mistakes().length})`], ["new", "لم احلها"], ...SECTIONS.map((s) => [String(s.id), s.title])].map(([v, t], i) => `<button data-v="${v}" class="chip ${i === 0 ? "on" : ""}">${t}</button>`).join("")}
    </div>
    <div class="text-sm text-muted mb-2">الوضع</div>
    <div class="seg mb-4" id="f-mode"><button data-v="practice" class="on">تدريب: تصحيح فوري</button><button data-v="exam">اختبار: الدرجة بالنهاية</button></div>
    <div class="text-sm text-muted mb-2">الترتيب</div>
    <div class="seg mb-5" id="f-order"><button data-v="rand" class="on">عشوائي</button><button data-v="seq">بترتيب الملف</button></div>
    <button id="f-go" class="press btn-primary w-full">${icon("play", "w-4 h-4")}ابدأ</button>`, "mb-5 anim-in")}
  <div class="grid gap-3">${secs}</div>`;
};
V.mcqBind = () => {
  $$(".chip, .seg button").forEach((b) => b.addEventListener("click", () => { $$("button", b.parentElement).forEach((x) => x.classList.remove("on")); b.classList.add("on"); }));
  $("#f-go").addEventListener("click", () => {
    const g = (id) => $(`#${id} .on`).dataset.v;
    location.hash = `#/mcq/run?mode=${g("f-mode")}&sec=${g("f-sec")}&order=${g("f-order")}`;
  });
};

let RUN = null;
function startRun(p) {
  let qs = MCQ.slice();
  if (p.sec === "mis") qs = mistakes();
  else if (p.sec === "new") qs = qs.filter((q) => !S.mcq[q.id]);
  else if (p.sec !== "all") qs = qs.filter((q) => String(q.s) === p.sec);
  if (p.ids) { const ids = p.ids.split(","); qs = MCQ.filter((q) => ids.includes(q.id)); }
  if (p.order === "rand") qs = shuffle(qs);
  RUN = { mode: p.mode, qs, i: 0, picks: {}, done: false, key: location.hash };
}
V.run = (p) => {
  if (!RUN || RUN.key !== location.hash) startRun(p);
  if (!RUN.qs.length) return `${backBtn("#/mcq")}${card(`<div class="text-center py-8"><div class="text-brand-600 mx-auto w-fit">${icon("party-popper", "w-12 h-12")}</div><div class="font-bold text-lg mt-3">ما فيه أسئلة هنا</div><div class="text-muted text-sm mt-1">${p.sec === "mis" ? "ما عندك أخطاء محفوظة. ممتاز" : "جرب نطاقا آخر"}</div></div>`)}`;
  if (RUN.done) return V.result();
  const q = RUN.qs[RUN.i], pick = RUN.picks[q.id], show = RUN.mode === "practice" && pick !== undefined;
  const sec = SECTIONS.find((s) => s.id === q.s);
  return `
  <div class="flex items-center justify-between mb-3">
    <a href="#/mcq" class="press text-muted">${icon("x", "w-6 h-6")}</a>
    <div class="text-sm font-medium ltr-num">${RUN.i + 1} / ${RUN.qs.length}</div>
    <div class="text-xs">${RUN.mode === "exam" ? pill("وضع الاختبار") : pill("تدريب")}</div>
  </div>
  <div class="mb-4">${bar(RUN.i + (pick !== undefined ? 1 : 0), RUN.qs.length)}</div>
  <div class="glass rounded-[28px] p-5 mb-4 anim-pop" id="qcard">
    <div class="flex items-center gap-2 mb-3 text-xs">${pill(`${sec.title} · س ${q.id.split(".")[1]}`)} ${pill(q.std)}</div>
    <div class="text-[17px] leading-8 font-medium">${esc(q.q)}</div>
  </div>
  <div class="grid gap-2.5" id="opts">
    ${q.o.map((o, i) => {
      let st = "";
      if (show) st = i === q.a ? "ok" : i === pick ? "bad" : "dim";
      else if (pick === i) st = "sel";
      return `<button data-i="${i}" class="opt press ${st}" ${show ? "disabled" : ""}><span class="let">${LET[i]}</span><span class="flex-1 text-start leading-7">${esc(o)}</span>${show && i === q.a ? icon("circle-check", "w-5 h-5 shrink-0") : show && i === pick ? icon("circle-x", "w-5 h-5 shrink-0") : ""}</button>`;
    }).join("")}
  </div>
  ${show ? `
  <div class="mt-4 grid gap-3 anim-in">
    <div class="rounded-3xl p-4 ${pick === q.a ? "bg-emerald-50 dark:bg-emerald-900/30 border border-emerald-200/70 dark:border-emerald-700/40" : "bg-rose-50 dark:bg-rose-900/30 border border-rose-200/70 dark:border-rose-700/40"}">
      <div class="font-bold mb-1">${pick === q.a ? "صح" : `الصحيح: ${LET[q.a]}`}</div>
      <div class="text-[15px] leading-7"><span class="font-semibold text-brand-700 dark:text-brand-300">ببساطة: </span>${fmt(q.easy)}</div>
    </div>
    <details class="glass rounded-3xl p-4"><summary class="font-semibold cursor-pointer">تعليل الدكتور</summary><div class="text-[15px] leading-7 mt-2 text-ink/80 dark:text-white/80">${esc(q.why)}</div></details>
  </div>` : ""}
  <div class="h-24"></div>
  <div class="fixed inset-x-0 bottom-0 z-30 px-4 pb-safe pt-3 glass-bar">
    <div class="max-w-xl mx-auto flex gap-2 pb-3">
      <button id="prev" class="press btn-ghost" ${RUN.i === 0 ? "disabled" : ""}>${icon("chevron-right", "w-5 h-5")}</button>
      <button id="next" class="press btn-primary flex-1" ${pick === undefined ? "disabled" : ""}>${RUN.i === RUN.qs.length - 1 ? "إنهاء" : "التالي"}${icon("chevron-left", "w-5 h-5")}</button>
    </div>
  </div>`;
};
V.runBind = () => {
  if (!RUN || !RUN.qs.length) return;
  if (RUN.done) return V.resultBind();
  const q = RUN.qs[RUN.i];
  $$("#opts .opt").forEach((b) => b.addEventListener("click", () => {
    const i = +b.dataset.i;
    if (RUN.mode === "practice" && RUN.picks[q.id] !== undefined) return;
    RUN.picks[q.id] = i;
    if (RUN.mode === "practice") {
      record(q, i);
      if (i === q.a) { vibrate(15); confettiBurst(false); } else { vibrate([30, 40, 30]); }
      render(true);
      if (i !== q.a) setTimeout(() => $("#qcard")?.classList.add("shake"), 10);
    } else { $$("#opts .opt").forEach((x) => x.classList.remove("sel")); b.classList.add("sel"); $("#next").disabled = false; vibrate(8); }
  }));
  $("#next")?.addEventListener("click", () => {
    if (RUN.i < RUN.qs.length - 1) { RUN.i++; render(); window.scrollTo({ top: 0 }); }
    else { if (RUN.mode === "exam") RUN.qs.forEach((x) => RUN.picks[x.id] !== undefined && record(x, RUN.picks[x.id])); RUN.done = true; render(); window.scrollTo({ top: 0 }); }
  });
  $("#prev")?.addEventListener("click", () => { if (RUN.i > 0) { RUN.i--; render(); } });
};
function record(q, i) {
  const r = S.mcq[q.id] || { c: 0, w: 0 };
  if (i === q.a) r.c++; else r.w++;
  r.last = i === q.a; S.mcq[q.id] = r; touchStreak(); save();
}
V.result = () => {
  const n = RUN.qs.length, ok = RUN.qs.filter((q) => RUN.picks[q.id] === q.a).length, pct = Math.round((ok / n) * 100);
  const wrong = RUN.qs.filter((q) => RUN.picks[q.id] !== q.a);
  RUN.celebrate = pct >= 80;
  return `
  ${backBtn("#/mcq", "الاختيارات")}
  <div class="glass rounded-[28px] p-6 text-center anim-pop">
    <div class="relative w-36 h-36 mx-auto">
      <svg viewBox="0 0 36 36" class="w-36 h-36 -rotate-90"><circle cx="18" cy="18" r="15.9" fill="none" stroke="currentColor" class="text-brand-100 dark:text-white/10" stroke-width="3"/><circle cx="18" cy="18" r="15.9" fill="none" stroke="currentColor" class="text-brand-600 ring-anim" stroke-width="3" stroke-linecap="round" stroke-dasharray="${pct} 100"/></svg>
      <div class="absolute inset-0 grid place-items-center"><div><div class="font-display text-4xl font-extrabold" dir="ltr">${ok}/${n}</div><div class="text-sm text-muted" dir="ltr">${pct}%</div></div></div>
    </div>
    <div class="font-display font-bold text-xl mt-4">${pct === 100 ? "الدرجة كاملة" : pct >= 80 ? "ممتاز، قريب جدا" : pct >= 60 ? "جيد، راجع الخطأ" : "راجع التعليل وارجع لها"}</div>
    <div class="flex gap-2 mt-5">
      ${wrong.length ? `<a href="#/mcq/run?mode=practice&ids=${wrong.map((q) => q.id).join(",")}&order=seq&t=${Date.now()}" class="press btn-primary flex-1">${icon("rotate-ccw", "w-4 h-4")}أعد الخطأ (${wrong.length})</a>` : ""}
      <a href="#/mcq" class="press btn-ghost flex-1">جلسة جديدة</a>
    </div>
  </div>
  ${RUN.mode === "exam" && wrong.length ? `<h2 class="font-display font-bold text-lg mt-6 mb-3">مراجعة الأخطاء</h2>
  <div class="grid gap-3">${wrong.map((q) => card(`<div class="text-xs mb-2">${pill("س " + q.id)} ${pill(q.std)}</div><div class="font-medium leading-7 mb-2">${esc(q.q)}</div>
    ${RUN.picks[q.id] !== undefined ? `<div class="text-sm text-rose-600 dark:text-rose-300 mb-1">إجابتك: ${LET[RUN.picks[q.id]]}) ${esc(q.o[RUN.picks[q.id]])}</div>` : `<div class="text-sm text-muted mb-1">لم تجب</div>`}
    <div class="text-sm text-emerald-700 dark:text-emerald-300 mb-2">الصحيح: ${LET[q.a]}) ${esc(q.o[q.a])}</div>
    <div class="text-sm leading-7"><b>ببساطة:</b> ${fmt(q.easy)}</div>`)).join("")}</div>` : ""}`;
};
V.resultBind = () => { if (RUN.celebrate && !RUN.celebrated) { RUN.celebrated = true; setTimeout(() => confettiBurst(true), 300); vibrate([20, 60, 20]); } };

// ----- المقالي -----
const essayCard = (e, st, href) => `<a href="${href}" class="press glass rounded-3xl p-4 flex items-center gap-3">
  <div class="w-11 h-11 rounded-2xl ${st?.done ? "bg-brand-600 text-white" : "bg-brand-50 dark:bg-brand-900/50 text-brand-700 dark:text-brand-200"} grid place-items-center">${st?.done ? icon("check", "w-5 h-5") : icon("pen-line", "w-5 h-5")}</div>
  <div class="flex-1"><div class="font-bold">${e.n}: ${e.title}</div><div class="text-xs text-muted mt-0.5">${e.std ? pill(e.std) : ""} ${st?.score !== undefined ? `<span class="ms-1 ltr-num">${st.score}/${e.check.length}</span>` : ""}</div></div>${icon("chevron-left", "w-5 h-5 text-muted")}</a>`;
V.essay = () => `${h1("التمارين المقالية", "اكتب إجابتك، ثم اكشف حل الدكتور وصحح نفسك بقائمة النقاط")}
  <a href="#/method" class="press block rounded-3xl p-4 mb-4 bg-gold-50 dark:bg-gold-900/20 border border-gold-200/70 dark:border-gold-700/30"><div class="flex items-center gap-2 font-bold text-gold-800 dark:text-gold-200">${icon("lightbulb", "w-5 h-5")}قبل ما تبدأ: طريقة الحل</div><div class="text-sm mt-1 text-ink/70 dark:text-white/70">فكك المطالب، ظلل المفاتيح، ثم حكم ← سبب ← قاعدة ← معالجة</div></a>
  <div class="grid gap-3">${ESSAYS.map((e) => essayCard(e, S.essay[e.id], `#/essay/${e.id}`)).join("")}</div>
  <a href="#/afaq" class="press glass rounded-3xl p-4 mt-3 flex items-center gap-3"><div class="w-11 h-11 rounded-2xl bg-brand-700 text-white grid place-items-center">${icon("building-2", "w-5 h-5")}</div><div class="flex-1"><div class="font-bold">حالة مجموعة أفق</div><div class="text-xs text-muted">تجمع التمارين الخمسة في حالة واحدة</div></div>${icon("chevron-left", "w-5 h-5 text-muted")}</a>`;

function essayBody(id, store, item, opts) {
  const st = store[id] || {};
  return `
  ${card(`<div class="text-[16px] leading-8 whitespace-pre-line">${fmt(item.q)}</div>
    ${item.req ? `<div class="mt-4 pt-4 border-t border-black/5 dark:border-white/10"><div class="font-bold mb-2">المطلوب</div><ol class="grid gap-2">${item.req.map((r, i) => `<li class="flex gap-2 leading-7"><span class="num">${i + 1}</span><span>${esc(r)}</span></li>`).join("")}</ol></div>` : ""}`, "mb-4 anim-in")}
  <div class="glass rounded-3xl p-4 mb-4">
    <div class="flex items-center justify-between mb-2"><div class="font-bold">إجابتك</div><span class="text-xs text-muted" id="saved">${st.text ? "محفوظة" : ""}</span></div>
    <textarea id="ans" rows="8" class="w-full rounded-2xl bg-white/70 dark:bg-black/20 border border-black/5 dark:border-white/10 p-3 leading-7 outline-none focus:ring-2 focus:ring-brand-400" placeholder="اكتب هنا كما تكتب في الاختبار...">${esc(st.text || "")}</textarea>
  </div>
  <button id="reveal" class="press btn-primary w-full mb-4 ${st.open ? "hidden" : ""}">${icon("eye", "w-4 h-4")}${opts.revealLabel}</button>
  <div id="sol" class="${st.open ? "" : "hidden"}">
    ${card(`<div class="font-bold mb-3 flex items-center gap-2">${icon("file-check", "w-5 h-5 text-brand-600")}${opts.solLabel}</div>${opts.note ? `<div class="text-xs text-muted mb-3">${opts.note}</div>` : ""}<div class="grid gap-3">${item.ans.map((a) => `<div class="leading-8 text-[15px]">${a.split("\n").map((l, j, arr) => opts.heads && j === 0 && arr.length > 1 ? `<div class="font-display font-extrabold text-[17px] text-brand-800 dark:text-brand-200 mb-1"><bdi>${fmt(l)}</bdi></div>` : `<div>${fmt(l)}</div>`).join("")}</div>`).join("")}</div>`, "mb-4")}
    ${card(`<div class="flex items-center justify-between mb-3"><div class="font-bold flex items-center gap-2">${icon("list-checks", "w-5 h-5 text-brand-600")}صحح نفسك</div><div class="font-display font-bold ltr-num" id="score">0/${item.check.length}</div></div>
      <div class="grid gap-2" id="checks">${item.check.map((c, i) => `<label class="check press"><input type="checkbox" data-i="${i}" ${st.checks?.[i] ? "checked" : ""}><span class="box">${icon("check", "w-3.5 h-3.5")}</span><span class="leading-7">${esc(c)}</span></label>`).join("")}</div>
      <button id="finish" class="press btn-primary w-full mt-4">${icon("flag", "w-4 h-4")}سجل النتيجة</button>`, "mb-4")}
  </div>`;
}
function essayBind(id, store, item) {
  const st = (store[id] = store[id] || {});
  const ta = $("#ans");
  ta.addEventListener("input", () => { st.text = ta.value; save(); $("#saved").textContent = "محفوظة"; });
  $("#reveal").addEventListener("click", () => { st.open = true; save(); $("#reveal").classList.add("hidden"); $("#sol").classList.remove("hidden"); $("#sol").classList.add("anim-in"); setTimeout(() => $("#sol").scrollIntoView({ behavior: "smooth", block: "start" }), 50); });
  const upd = () => { const n = $$("#checks input:checked").length; $("#score").textContent = `${n}/${item.check.length}`; };
  $$("#checks input").forEach((c) => c.addEventListener("change", () => { st.checks = st.checks || {}; st.checks[c.dataset.i] = c.checked; save(); upd(); vibrate(6); }));
  upd();
  $("#finish").addEventListener("click", () => {
    const n = $$("#checks input:checked").length; st.score = n; st.done = true; touchStreak(); save();
    const pct = n / item.check.length;
    if (pct >= 0.8) confettiBurst(true); toast(pct >= 0.8 ? `ممتاز: ${n}/${item.check.length}` : `سجلت ${n}/${item.check.length}. راجع النقاط الناقصة`);
  });
}
V.essayOne = (id) => {
  const e = ESSAYS.find((x) => x.id === id);
  return `${backBtn("#/essay", "المقالي")}${h1(`${e.n}: ${e.title}`, `<bdi>${e.std}</bdi>`)}${essayBody(id, S.essay, e, { revealLabel: "أظهر حل الدكتور", solLabel: "حل الدكتور" })}`;
};
V.essayOneBind = (id) => essayBind(id, S.essay, ESSAYS.find((x) => x.id === id));

// ----- أفق -----
V.afaq = () => `${h1("حالة مجموعة أفق", "خمسة أسئلة، اكتب ثم قارن بالحل")}
  <details class="glass rounded-3xl p-4 mb-3 anim-in"><summary class="font-bold cursor-pointer flex items-center gap-2">${icon("file-text", "w-5 h-5 text-brand-600")}نص الحالة</summary><div class="leading-8 mt-3 whitespace-pre-line text-[15px]">${esc(AFAQ.intro)}</div></details>
  <details class="glass rounded-3xl p-4 mb-3"><summary class="font-bold cursor-pointer flex items-center gap-2">${icon("map", "w-5 h-5 text-brand-600")}خريطة الحل: ماذا يفعل كل سؤال</summary>
    <div class="mt-3 overflow-x-auto"><table class="tbl"><thead><tr>${AFAQ.map[0].map((h) => `<th>${h}</th>`).join("")}</tr></thead><tbody>${AFAQ.map.slice(1).map((r) => `<tr>${r.map((c) => `<td><bdi>${esc(c)}</bdi></td>`).join("")}</tr>`).join("")}</tbody></table></div>${AFAQ.mapNote ? `<div class="mt-3 font-bold text-brand-800 dark:text-brand-200 leading-7">${esc(AFAQ.mapNote)}</div>` : ""}</details>
  ${AFAQ.table ? `<details class="glass rounded-3xl p-4 mb-3"><summary class="font-bold cursor-pointer flex items-center gap-2">${icon("grid-2x2", "w-5 h-5 text-brand-600")}جدول الحل كاملا</summary>
    <div class="text-xs text-muted mt-2">اسحب الجدول أفقيا، وعمود المسألة ثابت</div>
    <div class="afaq-x mt-2"><table class="afaq-t"><thead><tr>${AFAQ.table[0].map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${AFAQ.table.slice(1).map((r) => `<tr>${r.map((c, j) => `<td>${c.split("\n").map((l) => `<div>${j === 0 ? `<bdi>${esc(l)}</bdi>` : fmt(l)}</div>`).join("")}</td>`).join("")}</tr>`).join("")}</tbody></table></div></details>` : ""}

  <div class="grid gap-3">${AFAQ.qs.map((q, i) => essayCard({ n: q.n, title: q.t, std: "", check: q.check }, S.afaq["q" + i], `#/afaq/${i}`)).join("")}</div>`;
V.afaqOne = (i) => {
  const q = AFAQ.qs[i];
  return `${backBtn("#/afaq", "حالة أفق")}${h1(`${q.n}: ${q.t}`)}
  <details class="glass rounded-3xl p-4 mb-3"><summary class="font-semibold cursor-pointer text-sm">نص الحالة</summary><div class="leading-8 mt-3 whitespace-pre-line text-[15px]">${esc(AFAQ.intro)}</div></details>
  ${essayBody("q" + i, S.afaq, q, { revealLabel: "أظهر الحل المقترح", solLabel: "الحل المقترح", heads: true, note: "حل مختصر مراجع على مصادر المقرر، وليس حلا رسميا من الدكتور" })}
  <div class="flex gap-2">${i > 0 ? `<a href="#/afaq/${i - 1}" class="press btn-ghost flex-1">${icon("chevron-right", "w-4 h-4")}السابق</a>` : ""}${i < AFAQ.qs.length - 1 ? `<a href="#/afaq/${i + 1}" class="press btn-ghost flex-1">التالي${icon("chevron-left", "w-4 h-4")}</a>` : ""}</div>`;
};
V.afaqOneBind = (i) => essayBind("q" + i, S.afaq, AFAQ.qs[i]);

// ----- المرجع -----
V.ref = () => `${h1("مرجع المعايير", "من ملخصات الدكتور وملف التمارين، وليس نص المعايير الرسمي")}

  <div class="grid grid-cols-2 gap-3">${STANDARDS.map((s, k) => `<a href="#/ref/${s.id}" class="press glass rounded-3xl p-4 block anim-in" style="animation-delay:${k * 0.03}s">
    <div class="w-10 h-10 rounded-2xl bg-brand-50 dark:bg-brand-900/50 text-brand-700 dark:text-brand-200 grid place-items-center">${icon(s.icon)}</div>
    <div class="font-display font-extrabold mt-3" dir="ltr" style="text-align:right">${s.code}</div><div class="text-xs text-muted mt-0.5">${s.name}</div></a>`).join("")}</div>`;
V.refOne = (id) => {
  const s = STANDARDS.find((x) => x.id === id);
  const sec = (t, ic, body) => card(`<div class="font-bold mb-3 flex items-center gap-2">${icon(ic, "w-5 h-5 text-brand-600")}${t}</div>${body}`, "mb-3");
  const list = (a) => `<ul class="grid gap-2">${a.map((x) => `<li class="flex gap-2 leading-7 text-[15px]"><span class="text-brand-500 mt-0.5">${icon("dot", "w-5 h-5")}</span><span>${fmt(x)}</span></li>`).join("")}</ul>`;
  return `${backBtn("#/ref", "المرجع")}
  <div class="mb-5 anim-in"><div class="font-display text-[30px] font-extrabold" dir="ltr" style="text-align:right">${s.code}</div><div class="text-muted">${s.name}</div></div>
  ${sec("ماذا يعالج؟", "target", `<p class="leading-8 text-[15px]">${esc(s.what)}</p>`)}
  ${sec("كيف تحكم؟", "scale", list(s.judge))}
  ${sec("القواعد", "book-marked", list(s.rules))}
  ${sec("أين تجد الدليل في السؤال", "search", `<p class="leading-8 text-[15px]">${esc(s.evidence)}</p>`)}
  ${sec("المعالجة والأرقام", "calculator", list(s.treat))}
  ${s.except ? `<div class="rounded-3xl p-4 mb-3 bg-gold-50 dark:bg-gold-900/20 border border-gold-200/70 dark:border-gold-700/30 text-[15px] leading-7"><b>انتبه: </b>${esc(s.except)}</div>` : ""}
  ${!s.template.length ? "" : sec("قالب جاهز للمقالي", "quote", `<div class="grid gap-2">${s.template.map((t) => `<p class="leading-8 text-[15px] rounded-2xl bg-white/60 dark:bg-white/5 p-3">${esc(t)}</p>`).join("")}</div>`)}
  ${s.steps ? sec(s.steps.title, "list-checks", `<p class="text-sm text-muted leading-7 mb-3">${esc(s.steps.intro)}</p>
    <div class="grid gap-2">${s.steps.types.map(([t, rows]) => `<details class="rounded-2xl bg-white/60 dark:bg-white/5 p-3"><summary class="font-bold cursor-pointer">${esc(t)}</summary>
      <ol class="grid gap-2 mt-3">${rows.map((r, i) => `<li class="flex gap-2 leading-7 text-[15px]"><span class="num">${i + 1}</span><span><b>${esc(Array.isArray(r) ? r[0] : s.steps.names[i])}:</b> ${esc(Array.isArray(r) ? r[1] : r).replace(/\n/g, "<br>")}</span></li>`).join("")}</ol></details>`).join("")}</div>
    <p class="leading-8 text-[15px] mt-3">${esc(s.steps.close)}</p>
    ${s.steps.transition ? `<div class="font-bold mt-3 mb-1">تذكير: أحكام الانتقال تذكر مع تغيير السياسة فقط</div>${list(s.steps.transition)}` : ""}
    ${s.steps.cases ? `<div class="font-bold mt-4 mb-2">مثال تطبيقي (التمرين الخامس)</div>
    <div class="grid gap-2">${s.steps.cases.map(([t, d]) => `<p class="leading-8 text-[15px] rounded-2xl bg-white/60 dark:bg-white/5 p-3"><b>${esc(t)}:</b> ${esc(d)}</p>`).join("")}</div>` : ""}`) : ""}
  <a href="#/mcq/run?mode=practice&ids=${MCQ.filter((q) => q.std === s.code).map((q) => q.id).join(",")}&order=rand&t=1" class="press btn-primary w-full mt-2 ${MCQ.some((q) => q.std === s.code) ? "" : "hidden"}">${icon("list-checks", "w-4 h-4")}اختيارات هذا المعيار</a>`;
};
V.refOneBind = (id) => {
  const s = STANDARDS.find((x) => x.id === id);
};

// ----- النقاش -----
V.disc = () => `${h1("أسئلة النقاش", "من ملخصات الدكتور. فكر بالجواب ثم اكشفه")}
  ${DISCUSSION.map((g) => `<div class="mb-5 anim-in"><div class="flex items-center gap-2 mb-2"><h2 class="font-display font-bold text-lg"><bdi>${g.std}</bdi></h2><span class="text-xs text-muted">${esc(g.src)}</span></div>
  <div class="grid gap-2.5">${g.items.map(([q, a, e]) => `<div class="glass rounded-3xl p-4 qa"><div class="font-medium leading-7">${esc(q)}</div>
    <button class="press reveal mt-3 text-sm font-semibold text-brand-700 dark:text-brand-300 inline-flex items-center gap-1">${icon("eye", "w-4 h-4")}أظهر الجواب</button>
    <div class="ans hidden mt-3 pt-3 border-t border-black/5 dark:border-white/10"><p class="leading-8 text-[15px]">${fmt(a)}</p><p class="text-sm mt-2 text-brand-700 dark:text-brand-300 leading-7"><b>ببساطة:</b> ${fmt(e)}</p></div></div>`).join("")}</div></div>`).join("")}`;
V.discBind = () => $$(".qa .reveal").forEach((b) => b.addEventListener("click", () => { b.classList.add("hidden"); const a = $(".ans", b.parentElement); a.classList.remove("hidden"); a.classList.add("anim-in"); }));

// ----- الفصل الأول -----
V.ch1 = () => `${h1("الفصل الأول", "تطبيقات مبنية على أمثلة الشرائح (ش 1-61). ليست أسئلة من الدكتور")}
  <div class="grid gap-3">${CH1.map((x, i) => `<div class="glass rounded-3xl p-4 qa anim-in" style="animation-delay:${i * 0.03}s"><div class="flex items-center gap-2 mb-2"><span class="num">${i + 1}</span><span class="font-bold">${esc(x.t)}</span></div>
    <div class="leading-8 text-[15px]">${esc(x.q)}</div>
    <button class="press reveal mt-3 text-sm font-semibold text-brand-700 dark:text-brand-300 inline-flex items-center gap-1">${icon("eye", "w-4 h-4")}أظهر الحل خطوة بخطوة</button>
    <ol class="ans hidden mt-3 pt-3 border-t border-black/5 dark:border-white/10 grid gap-2">${x.a.map((s, k) => `<li class="flex gap-2 leading-7 text-[15px]"><span class="num sm">${k + 1}</span><span>${fmt(s)}</span></li>`).join("")}</ol></div>`).join("")}</div>`;
V.ch1Bind = V.discBind;

// ----- البطاقات -----
let DECK = null;
V.cards = () => {
  if (!DECK) DECK = { order: shuffle(CARDS.map((_, i) => i)), i: 0, flip: false, only: false };
  const list = DECK.only ? DECK.order.filter((k) => S.cards[k] !== 1) : DECK.order;
  if (!list.length) return `${h1("بطاقات سريعة")}${card(`<div class="text-center py-8"><div class="text-brand-600 w-fit mx-auto">${icon("trophy", "w-12 h-12")}</div><div class="font-bold text-lg mt-3">حفظت كل البطاقات</div><button id="reset-cards" class="press btn-ghost mt-4">ابدأ من جديد</button></div>`)}`;
  if (DECK.i >= list.length) DECK.i = 0;
  const k = list[DECK.i], [f, b] = CARDS[k];
  const known = Object.values(S.cards).filter((v) => v === 1).length;
  return `${h1("بطاقات سريعة", "اضغط للقلب، اسحب يمين أو يسار")}
  <div class="flex items-center justify-between mb-3 text-sm"><span class="text-muted ltr-num">${DECK.i + 1} / ${list.length}</span>
    <label class="inline-flex items-center gap-2"><span class="text-muted">غير المحفوظة فقط</span><input type="checkbox" id="only" class="toggle" ${DECK.only ? "checked" : ""}></label></div>
  <div class="mb-3">${bar(known, CARDS.length)}</div>
  <div class="flip-wrap" id="fc"><div class="flip ${DECK.flip ? "is-flipped" : ""}">
    <div class="face front glass"><div class="text-xs text-muted mb-3">${S.cards[k] === 1 ? "محفوظة" : "سؤال"}</div><div class="font-display font-bold text-2xl leading-relaxed">${esc(f)}</div><div class="absolute bottom-5 inset-x-0 text-center text-xs text-muted">${icon("hand", "w-4 h-4 inline")} اضغط للقلب</div></div>
    <div class="face back"><div class="text-xs text-white/70 mb-3">الجواب</div><div class="text-xl leading-9 font-semibold">${esc(b)}</div></div>
  </div></div>
  <div class="grid grid-cols-2 gap-3 mt-5">
    <button id="c-no" class="press btn-ghost">${icon("rotate-ccw", "w-4 h-4")}راجعها</button>
    <button id="c-yes" class="press btn-primary">${icon("check", "w-4 h-4")}أعرفها</button>
  </div>`;
};
V.cardsBind = () => {
  $("#reset-cards")?.addEventListener("click", () => { S.cards = {}; save(); DECK = null; render(); });
  if (!$("#fc")) return;
  const list = DECK.only ? DECK.order.filter((k) => S.cards[k] !== 1) : DECK.order;
  const k = list[DECK.i];
  const go = (v) => {
    S.cards[k] = v; touchStreak(); save(); vibrate(v ? 12 : [10, 30, 10]);
    const el = $("#fc .flip"); el.style.transition = "transform .35s cubic-bezier(.2,.8,.2,1), opacity .35s"; el.style.transform = `translateX(${v ? -120 : 120}%) rotate(${v ? -12 : 12}deg)`; el.style.opacity = "0";
    setTimeout(() => { DECK.flip = false; if (!DECK.only || !v) DECK.i++; render(); }, 280);
  };
  $("#c-yes").addEventListener("click", () => go(1));
  $("#c-no").addEventListener("click", () => go(0));
  $("#only").addEventListener("change", (e) => { DECK.only = e.target.checked; DECK.i = 0; DECK.flip = false; render(); });
  // سحب بفيزياء نابضية
  const wrap = $("#fc"), el = $("#fc .flip");
  let x0 = null, dx = 0, moved = false;
  wrap.addEventListener("pointerdown", (e) => { x0 = e.clientX; dx = 0; moved = false; el.style.transition = "none"; wrap.setPointerCapture(e.pointerId); });
  wrap.addEventListener("pointermove", (e) => { if (x0 === null) return; dx = e.clientX - x0; if (Math.abs(dx) > 6) moved = true; el.style.transform = `translateX(${dx}px) rotate(${dx / 25}deg)${DECK.flip ? " rotateY(180deg)" : ""}`; });
  const end = () => {
    if (x0 === null) return; x0 = null;
    if (Math.abs(dx) > 90) return go(dx < 0 ? 1 : 0);
    el.style.transition = "transform .5s cubic-bezier(.34,1.56,.64,1)"; el.style.transform = DECK.flip ? "rotateY(180deg)" : "";
    if (!moved) { DECK.flip = !DECK.flip; el.classList.toggle("is-flipped", DECK.flip); el.style.transform = ""; vibrate(5); }
  };
  wrap.addEventListener("pointerup", end); wrap.addEventListener("pointercancel", end);
};

// ----- الأخطاء المتكررة -----
V.mist = () => `${h1("أخطاء متكررة", "عبارات يقع فيها الطلاب كثيرا، وصوابها")}
  ${MISTAKES.map((g, gi) => `<div class="mb-5 anim-in" style="animation-delay:${gi * 0.04}s"><h2 class="font-display font-bold text-lg mb-2">${esc(g.area)}</h2><div class="grid gap-2.5">
  ${g.items.map(([w, r]) => `<div class="glass rounded-3xl p-4"><div class="flex gap-2 items-start text-rose-600 dark:text-rose-300 leading-7">${icon("circle-x", "w-5 h-5 shrink-0 mt-1")}<span>${esc(w)}</span></div><div class="flex gap-2 items-start text-emerald-700 dark:text-emerald-300 leading-7 mt-2">${icon("circle-check", "w-5 h-5 shrink-0 mt-1")}<span>${esc(r)}</span></div></div>`).join("")}</div></div>`).join("")}`;

// ----- طريقة المقالي -----
V.method = () => `${backBtn("#/", "الرئيسية")}${h1(METHOD.title, "نفس اسلوب حلول الدكتور في ملف التمارين")}
  <div class="grid gap-3">${METHOD.steps.map(([t, d], i) => `<div class="glass rounded-3xl p-4 flex gap-3 anim-in" style="animation-delay:${i * 0.04}s"><span class="num lg">${i + 1}</span><div><div class="font-bold">${t}</div><div class="text-[15px] leading-7 text-ink/75 dark:text-white/75 mt-0.5">${esc(d)}</div></div></div>`).join("")}</div>
  ${card(`<div class="font-bold mb-2">مثال سريع (التمرين الخامس)</div><p class="leading-8 text-[15px]"><b>حكم:</b> فاتورة الصيانة خطأ فترة سابقة. <b>سبب:</b> وصلت قبل اعتماد قوائم 2026. <b>قاعدة:</b> وفق IAS 8 يصحح الخطأ الجوهري رجعيا. <b>معالجة:</b> تعاد أرقام مقارنة 2026 أو تعدل الأرصدة الافتتاحية، ولا يحمل على 2027.</p>`, "mt-4")}`;

// ----- المزيد -----
V.more = () => `${h1("المزيد")}
  <div class="grid gap-3">${[
    ["#/disc", "messages-square", "أسئلة النقاش", "من ملخصات الدكتور"],
    ["#/ch1", "chart-pie", "الفصل الأول", "تطبيقات الشرائح خطوة بخطوة"],
    ["#/cards", "layers", "بطاقات سريعة", `${CARDS.length} بطاقة`],
    ["#/mist", "triangle-alert", "أخطاء متكررة", "صحح الفهم"],
    ["#/method", "lightbulb", "طريقة حل المقالي", "سبع خطوات"],
    ["#/afaq", "building-2", "حالة أفق", "خمسة أسئلة"],
    ["#/progress", "chart-column", "تقدمي", "الإحصائيات والتصفير"]
  ].map(([h, i, t, s]) => `<a href="${h}" class="press glass rounded-3xl p-4 flex items-center gap-3"><div class="w-11 h-11 rounded-2xl bg-brand-50 dark:bg-brand-900/50 text-brand-700 dark:text-brand-200 grid place-items-center">${icon(i)}</div><div class="flex-1"><div class="font-bold">${t}</div><div class="text-xs text-muted">${s}</div></div>${icon("chevron-left", "w-5 h-5 text-muted")}</a>`).join("")}</div>
  <div class="text-center text-xs text-muted mt-8 leading-6">المصادر: ملف التمارين (نسخة 16 ديسمبر)، ملخصات الدكتور، ملخص الفصل الأول، نموذج حالة أفق.<br>للمذاكرة فقط.</div>`;

V.progress = () => {
  const rows = SECTIONS.map((s) => { const qs = MCQ.filter((q) => q.s === s.id); return [s, qs.filter((q) => S.mcq[q.id]?.last === true).length, qs.filter((q) => S.mcq[q.id]?.last === false).length, qs.length]; });
  return `${backBtn("#/more", "المزيد")}${h1("تقدمي", "محفوظ على هذا الجهاز فقط")}
  ${card(`<div class="grid grid-cols-3 text-center gap-2"><div><div class="font-display text-3xl font-extrabold ltr-num">${answered()}</div><div class="text-xs text-muted">أجبت</div></div><div><div class="font-display text-3xl font-extrabold text-emerald-600 ltr-num">${mastered()}</div><div class="text-xs text-muted">آخر محاولة صح</div></div><div><div class="font-display text-3xl font-extrabold text-rose-500 ltr-num">${mistakes().length}</div><div class="text-xs text-muted">أخطاء</div></div></div>`, "mb-4")}
  <div class="grid gap-3 mb-6">${rows.map(([s, ok, bad, n]) => card(`<div class="flex justify-between mb-2"><span class="font-bold">${s.title}: ${s.std}</span><span class="text-sm ltr-num">${ok}/${n}</span></div>${bar(ok, n)}${bad ? `<div class="text-xs text-rose-500 mt-2">${bad} خطأ</div>` : ""}`)).join("")}</div>
  <button id="reset" class="press w-full rounded-2xl py-3 font-bold text-rose-600 bg-rose-50 dark:bg-rose-900/20">${icon("trash-2", "w-4 h-4 inline")} تصفير كل التقدم</button>`;
};
V.progressBind = () => $("#reset").addEventListener("click", () => {
  if ($("#reset").dataset.sure) { localStorage.removeItem(KEY); location.hash = "#/"; location.reload(); }
  else { $("#reset").dataset.sure = 1; $("#reset").textContent = "اضغط مرة ثانية للتأكيد"; }
});

// ---------- الموجه ----------
const TABS = [["#/", "house", "الرئيسية"], ["#/mcq", "list-checks", "الاختيارات"], ["#/essay", "pen-line", "المقالي"], ["#/ref", "book-open", "المرجع"], ["#/more", "grid-2x2", "المزيد"]];
function route() {
  const h = location.hash || "#/";
  const [path, qs] = h.slice(1).split("?");
  const p = Object.fromEntries(new URLSearchParams(qs || ""));
  const seg = path.split("/").filter(Boolean);
  const r = seg[0] || "home";
  if (r === "mcq" && seg[1] === "run") return ["run", p];
  if (r === "essay" && seg[1]) return ["essayOne", seg[1]];
  if (r === "afaq" && seg[1]) return ["afaqOne", +seg[1]];
  if (r === "ref" && seg[1]) return ["refOne", seg[1]];
  return [V[r] ? r : "home", p];
}
function render(keep) {
  const [name, arg] = route();
  const main = $("#main");
  main.innerHTML = `<div class="${keep ? "" : "page-in"}">${V[name](arg)}</div>`;
  (V[name + "Bind"] || (() => {}))(arg);
  const inRun = name === "run" && RUN && !RUN.done && RUN.qs.length;
  $("#tabbar").classList.toggle("hide", !!inRun);
  const base = "#/" + (location.hash.slice(2).split(/[/?]/)[0] || "");
  const map = { "#/": "#/", "#/mcq": "#/mcq", "#/essay": "#/essay", "#/afaq": "#/essay", "#/ref": "#/ref" };
  const active = map[base] || (base === "#/" ? "#/" : "#/more");
  $$("#tabbar a").forEach((a) => a.classList.toggle("on", a.getAttribute("href") === active));
}
function shell() {
  document.body.insertAdjacentHTML("beforeend", `
  <nav id="tabbar" class="fixed inset-x-0 bottom-0 z-40 glass-bar pb-safe transition-transform duration-300">
    <div class="max-w-xl mx-auto grid grid-cols-5">${TABS.map(([h, i, t]) => `<a href="${h}" class="tab press">${icon(i, "w-6 h-6")}<span>${t}</span></a>`).join("")}</div>
  </nav>
  <div id="toast" class="fixed z-50 left-1/2 -translate-x-1/2 bottom-28 opacity-0 translate-y-4 transition-all duration-300 rounded-full bg-ink/90 text-white text-sm px-4 py-2 shadow-lg pointer-events-none"></div>`);
}
window.addEventListener("hashchange", () => { if (!location.hash.startsWith("#/mcq/run")) RUN = null; render(); window.scrollTo({ top: 0 }); });
shell(); render();
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {});
})();
