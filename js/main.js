/* ==========================================================
   Smart Technologies JR S.A.S. — Web Smart 2
   Cada módulo se activa solo si su sección existe en la página.
   ========================================================== */

/* Correo que recibirá las solicitudes del formulario de contacto.
   Mientras esté vacío, el formulario funciona como demostración. */
const CONTACT_EMAIL = "";

document.documentElement.classList.add("js");
const RM = matchMedia("(prefers-reduced-motion: reduce)");
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

$$(".year").forEach((el) => (el.textContent = new Date().getFullYear()));

/* ---------- Cabecera, progreso de lectura y botón arriba ---------- */
(() => {
  const hdr = $(".hdr"), bar = $(".hdr-progress"), top = $(".totop");
  let busy = false;
  const update = () => {
    const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
    hdr?.classList.toggle("is-stuck", y > 10);
    if (bar) bar.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
    top?.classList.toggle("on", y > 600);
    busy = false;
  };
  addEventListener("scroll", () => { if (!busy) { busy = true; requestAnimationFrame(update); } }, { passive: true });
  update();
})();

/* ---------- Menú móvil ---------- */
(() => {
  const btn = $(".menu-btn"), list = $("#menu-list");
  if (!btn || !list) return;
  const set = (open) => { btn.setAttribute("aria-expanded", String(open)); list.classList.toggle("is-open", open); };
  btn.addEventListener("click", () => set(btn.getAttribute("aria-expanded") !== "true"));
  addEventListener("keydown", (e) => { if (e.key === "Escape" && list.classList.contains("is-open")) { set(false); btn.focus(); } });
  document.addEventListener("click", (e) => { if (!e.target.closest(".menu")) set(false); });
})();

/* ---------- Aparición al hacer scroll ---------- */
(() => {
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }), { threshold: 0.12, rootMargin: "0px 0px -30px 0px" });
  $$(".rv").forEach((el) => {
    const sib = el.parentElement ? $$(":scope > .rv", el.parentElement) : [];
    const i = sib.indexOf(el);
    if (i > 0) el.style.setProperty("--d", `${Math.min(i, 6) * 80}ms`);
    io.observe(el);
  });
})();

/* ---------- Cifras animadas ---------- */
(() => {
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target);
    const el = e.target, to = +el.dataset.to, from = +(el.dataset.from || 0);
    if (RM.matches) { el.textContent = to; return; }
    const t0 = performance.now();
    const step = (t) => {
      const p = Math.min(1, (t - t0) / 1300);
      el.textContent = Math.round(from + (to - from) * (1 - (1 - p) ** 3));
      if (p < 1) requestAnimationFrame(step);
    };
    el.textContent = from;
    requestAnimationFrame(step);
  }), { threshold: 0.6 });
  $$(".num").forEach((el) => io.observe(el));
})();

/* ---------- Red tecnológica del héroe (sutil) ---------- */
(() => {
  const cv = $(".net");
  if (!cv) return;
  const host = cv.closest(".hero"), ctx = cv.getContext("2d"), btn = $(".motion", host);
  let w, h, pts = [], raf = null, run = !RM.matches, vis = true;
  const mouse = { x: -1e4, y: -1e4 };
  const size = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    w = cv.clientWidth; h = cv.clientHeight;
    cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(70, (w * h) / 20000));
    pts = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - .5) * .25, vy: (Math.random() - .5) * .25 }));
    draw(false);
  };
  const draw = (move) => {
    ctx.clearRect(0, 0, w, h);
    for (const p of pts) {
      if (move) { p.x += p.vx; p.y += p.vy; if (p.x < 0 || p.x > w) p.vx *= -1; if (p.y < 0 || p.y > h) p.vy *= -1; }
    }
    ctx.lineWidth = 1;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      for (let j = i + 1; j < pts.length; j++) {
        const b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 150) { ctx.strokeStyle = `rgba(143,181,255,${(1 - d / 150) * .22})`; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
      }
      const md = Math.hypot(a.x - mouse.x, a.y - mouse.y);
      if (md < 180) { ctx.strokeStyle = `rgba(143,181,255,${(1 - md / 180) * .5})`; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke(); }
      ctx.fillStyle = "rgba(183,207,255,.75)"; ctx.beginPath(); ctx.arc(a.x, a.y, 1.6, 0, 7); ctx.fill();
    }
  };
  const loop = () => { draw(true); raf = requestAnimationFrame(loop); };
  const start = () => { if (!raf && run && vis) loop(); };
  const stop = () => { cancelAnimationFrame(raf); raf = null; };
  host.addEventListener("pointermove", (e) => { const r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
  host.addEventListener("pointerleave", () => { mouse.x = mouse.y = -1e4; });
  const vio = new IntersectionObserver(([e]) => { vis = e.isIntersecting; vis ? start() : stop(); });
  vio.observe(host);
  addEventListener("resize", size);
  const label = () => { btn.setAttribute("aria-pressed", String(!run)); btn.firstElementChild.textContent = run ? "Pausar animación" : "Reanudar animación"; };
  btn?.addEventListener("click", () => { run = !run; label(); run ? start() : stop(); });
  if (btn) label();
  size(); start();
})();

/* ---------- Metodología paso a paso (inicio) ---------- */
(() => {
  const root = $(".stepper");
  if (!root) return;
  const STEPS = [
    ["Diseño y consultoría", "Entendemos el reto de cada cliente y diseñamos la solución técnica adecuada, con talento humano calificado."],
    ["Ejecución", "Implementamos el proyecto con tecnología avanzada, cumpliendo estándares técnicos y éticos."],
    ["Operación", "Ponemos la solución a trabajar y acompañamos su puesta en marcha en la organización."],
    ["Mantenimiento", "Garantizamos resultados confiables, seguros y eficientes a lo largo del tiempo."],
  ];
  const btns = $$(".step-btn", root), panel = $(".step-panel", root), bar = $(".step-bar span", root);
  let cur = 0, timer = null, user = false, inView = false;
  const show = (i) => {
    cur = i;
    btns.forEach((b, k) => { b.classList.toggle("is-on", k === i); b.setAttribute("aria-pressed", String(k === i)); });
    $("h3", panel).textContent = STEPS[i][0];
    $("p", panel).textContent = STEPS[i][1];
    bar.style.width = `${(i + 1) * 25}%`;
    panel.classList.remove("swap"); void panel.offsetWidth; panel.classList.add("swap");
  };
  const auto = () => {
    clearTimeout(timer);
    if (user || !inView || RM.matches) return;
    timer = setTimeout(() => { show((cur + 1) % STEPS.length); auto(); }, 4200);
  };
  btns.forEach((b, i) => b.addEventListener("click", () => { user = true; show(i); clearTimeout(timer); }));
  const io = new IntersectionObserver(([e]) => { inView = e.isIntersecting; auto(); }, { threshold: .5 });
  io.observe(root);
})();

/* ---------- Línea de tiempo que se llena al hacer scroll ---------- */
(() => {
  const tl = $(".timeline"), fill = $(".tl-line span");
  if (!tl || !fill) return;
  let busy = false;
  const upd = () => {
    const r = tl.getBoundingClientRect(), vh = innerHeight * .6;
    const p = Math.max(0, Math.min(1, (vh - r.top) / r.height));
    fill.style.height = `${p * 100}%`;
    busy = false;
  };
  addEventListener("scroll", () => { if (!busy) { busy = true; requestAnimationFrame(upd); } }, { passive: true });
  upd();
})();

/* ---------- Valores (acordeón) ---------- */
(() => {
  const btns = $$(".val");
  if (!btns.length) return;
  const set = (b, open) => { b.setAttribute("aria-expanded", String(open)); document.getElementById(b.getAttribute("aria-controls")).hidden = !open; };
  btns.forEach((b) => b.addEventListener("click", () => set(b, b.getAttribute("aria-expanded") !== "true")));
  $$("[data-vals]").forEach((x) => x.addEventListener("click", () => btns.forEach((b) => set(b, x.dataset.vals === "open"))));
  set(btns[0], true);
})();

/* ---------- Servicios (pestañas verticales) ---------- */
(() => {
  const tabs = $$('.svc-tabs [role="tab"]');
  if (!tabs.length) return;
  const vertical = () => matchMedia("(min-width: 901px)").matches;
  const select = (t, focus) => {
    tabs.forEach((x) => {
      const on = x === t;
      x.setAttribute("aria-selected", String(on)); x.tabIndex = on ? 0 : -1;
      document.getElementById(x.getAttribute("aria-controls")).hidden = !on;
    });
    if (focus) t.focus();
    if (!vertical()) t.scrollIntoView({ inline: "nearest", block: "nearest", behavior: RM.matches ? "auto" : "smooth" });
    history.replaceState(null, "", `#${t.id.slice(2)}`);
  };
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => select(t, false));
    t.addEventListener("keydown", (e) => {
      const nextKeys = ["ArrowDown", "ArrowRight"], prevKeys = ["ArrowUp", "ArrowLeft"];
      let n = null;
      if (nextKeys.includes(e.key)) n = tabs[(i + 1) % tabs.length];
      if (prevKeys.includes(e.key)) n = tabs[(i - 1 + tabs.length) % tabs.length];
      if (e.key === "Home") n = tabs[0];
      if (e.key === "End") n = tabs[tabs.length - 1];
      if (n) { e.preventDefault(); select(n, true); }
    });
  });
  const fromHash = document.getElementById(`t-${location.hash.slice(1)}`);
  if (fromHash) select(fromHash, false);
})();

/* ---------- Proyectos: filtro, contador y mapa ---------- */
(() => {
  const items = $$(".proj");
  if (!items.length) return;
  const segs = $$(".seg-btn"), count = $(".proj-count");
  const pins = $$(".co-map .pin[data-project]"), deps = $$(".co-map .dep-active");
  const apply = (f) => {
    segs.forEach((b) => { const on = b.dataset.f === f; b.classList.toggle("is-on", on); b.setAttribute("aria-pressed", String(on)); });
    const regions = new Set(); let n = 0;
    items.forEach((it) => { const show = f === "all" || it.dataset.status === f; it.hidden = !show; if (show) { n++; regions.add(it.dataset.region); } });
    pins.forEach((p) => p.classList.toggle("is-dim", f !== "all" && p.dataset.status !== f));
    deps.forEach((d) => d.classList.toggle("is-dim", !regions.has(d.dataset.region)));
    if (count) count.textContent = `Mostrando ${n} proyecto${n === 1 ? "" : "s"}`;
  };
  segs.forEach((b) => b.addEventListener("click", () => apply(b.dataset.f)));
  const hot = (id, region) => {
    pins.forEach((p) => p.classList.toggle("is-hot", p.dataset.project === id));
    deps.forEach((d) => d.classList.toggle("is-hot", d.dataset.region === region));
    items.forEach((it) => it.classList.toggle("is-hot", it.dataset.project === id));
  };
  const cool = () => { pins.forEach((p) => p.classList.remove("is-hot")); deps.forEach((d) => d.classList.remove("is-hot")); items.forEach((it) => it.classList.remove("is-hot")); };
  items.forEach((it) => {
    const on = () => hot(it.dataset.project, it.dataset.region);
    it.addEventListener("pointerenter", on); it.addEventListener("focus", on);
    it.addEventListener("pointerleave", cool); it.addEventListener("blur", cool);
  });
  pins.forEach((p) => {
    const it = items.find((x) => x.dataset.project === p.dataset.project);
    p.addEventListener("pointerenter", () => hot(p.dataset.project, it?.dataset.region));
    p.addEventListener("pointerleave", cool);
  });
})();

/* ---------- Contacto: asistente en tres pasos ---------- */
(() => {
  const form = $(".wizard");
  if (!form) return;
  const panes = $$(".wz-pane", form), steps = $$(".wz-steps li", form), bar = $(".wz-bar span", form);
  const prev = $(".wz-prev", form), next = $(".wz-next", form), send = $(".wz-send", form);
  const msg = $("#c-msg"), cnt = $(".cnt", form), summary = $(".summary", form);
  let cur = 0;

  const setErr = (input, text) => {
    const fld = input.closest(".fld");
    if (!fld) return;
    fld.classList.toggle("bad", !!text);
    text ? input.setAttribute("aria-invalid", "true") : input.removeAttribute("aria-invalid");
    $(".err", fld).textContent = text || "";
  };
  const validate = (i) => {
    if (i === 0) {
      const ok = !!$('input[name="servicio"]:checked', form);
      $('[data-err="servicio"]', form).textContent = ok ? "" : "Elige el servicio que necesitas.";
      if (!ok) $('input[name="servicio"]', form).focus();
      return ok;
    }
    if (i === 1) {
      const name = $("#c-nombre"), mail = $("#c-email");
      const okN = name.value.trim().length >= 2, okM = mail.checkValidity() && mail.value.trim() !== "";
      setErr(name, okN ? "" : "Escribe tu nombre.");
      setErr(mail, okM ? "" : "Escribe un correo válido, por ejemplo nombre@empresa.com.");
      if (!okN) name.focus(); else if (!okM) mail.focus();
      return okN && okM;
    }
    const ok = msg.value.trim().length >= 10;
    setErr(msg, ok ? "" : "Cuéntanos un poco más (mínimo 10 caracteres).");
    if (!ok) msg.focus();
    return ok;
  };
  const data = () => Object.fromEntries(new FormData(form));
  const renderSummary = () => {
    const d = data();
    summary.replaceChildren();
    const rows = [["Servicio", d.servicio], ["Nombre", d.nombre], ["Correo", d.email], ["Entidad", [d.empresa, d.sector].filter(Boolean).join(" · ")]];
    rows.forEach(([k, v]) => { if (!v) return; const p = document.createElement("div"); const b = document.createElement("b"); b.textContent = `${k}: `; p.append(b, v); summary.append(p); });
  };
  const go = (i, init = false) => {
    cur = i;
    panes.forEach((p, k) => (p.hidden = k !== i));
    steps.forEach((s, k) => {
      s.classList.toggle("is-on", k === i); s.classList.toggle("is-done", k < i);
      k === i ? s.setAttribute("aria-current", "step") : s.removeAttribute("aria-current");
      $("span", s).textContent = k < i ? "✓" : String(k + 1);
    });
    bar.style.width = `${((i + 1) / panes.length) * 100}%`;
    prev.hidden = i === 0; next.hidden = i === panes.length - 1; send.hidden = i !== panes.length - 1;
    if (i === panes.length - 1) renderSummary();
    if (init) return;
    const first = $("input:not([type=radio]), textarea", panes[i]) || $("input", panes[i]);
    first?.focus({ preventScroll: true });
    form.scrollIntoView({ block: "start", behavior: RM.matches ? "auto" : "smooth" });
  };
  next.addEventListener("click", () => { if (validate(cur)) go(cur + 1); });
  prev.addEventListener("click", () => go(cur - 1));
  form.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && e.target.tagName === "INPUT" && cur < panes.length - 1) { e.preventDefault(); next.click(); }
  });
  $$('input[name="servicio"]', form).forEach((r) => r.addEventListener("change", () => ($('[data-err="servicio"]', form).textContent = "")));
  $$(".fld input, .fld textarea", form).forEach((el) => el.addEventListener("input", () => setErr(el, "")));
  msg.addEventListener("input", () => (cnt.textContent = msg.value.length));

  // contacto.html#renovables preselecciona el servicio
  const pre = $(`input[name="servicio"][data-key="${CSS.escape(location.hash.slice(1))}"]`, form);
  if (pre) pre.checked = true;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!validate(2)) return;
    const d = data(), first = d.nombre.trim().split(/\s+/)[0];
    if (CONTACT_EMAIL) {
      const s = encodeURIComponent(`Solicitud de ${d.servicio} — ${d.nombre}`);
      const b = encodeURIComponent(`Nombre: ${d.nombre}\nCorreo: ${d.email}\nTeléfono: ${d.telefono || "-"}\nEntidad: ${d.empresa || "-"} (${d.sector})\nServicio: ${d.servicio}\n\n${d.mensaje}`);
      location.href = `mailto:${CONTACT_EMAIL}?subject=${s}&body=${b}`;
      toast(`Gracias, ${first}. Se abrirá tu correo para enviar la solicitud.`);
    } else {
      toast(`Gracias, ${first}. Tu solicitud de ${d.servicio} quedó lista.`);
    }
    form.reset(); cnt.textContent = "0"; go(0);
  });
  go(0, true);
})();

function toast(text) {
  const t = $(".toast");
  if (!t) return;
  t.textContent = text; t.classList.add("on");
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("on"), 5000);
}
