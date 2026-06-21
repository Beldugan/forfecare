"use strict";

/* ============================================================
   Forfecarea — motor de calcul (cap. VII, Rezistența Materialelor)
   Unități: N · mm · MPa (N/mm²)
   ============================================================ */

const $ = (id) => document.getElementById(id);
const val = (id) => parseFloat($(id).value);
const has = (id) => $(id).value.trim() !== "" && isFinite(parseFloat($(id).value));

/* număr cu cifre semnificative rezonabile */
function fmt(x, dp = 2) {
  if (!isFinite(x)) return "—";
  if (x === 0) return "0";
  const a = Math.abs(x);
  let d = dp;
  if (a >= 1000) d = 0;
  else if (a >= 100) d = 1;
  else if (a < 1) d = 3;
  return x.toLocaleString("ro-RO", { minimumFractionDigits: 0, maximumFractionDigits: d, useGrouping: false });
}

/* bloc verdict + gauge */
function verdict(actual, limit, labelActual, labelLimit, lower = true) {
  const ratio = actual / limit;
  const ok = lower ? actual <= limit : actual >= limit;
  const pct = Math.min(ratio * 100, 130);
  const cls = ok ? "ok" : "no";
  const cmp = ok ? "≤" : ">";
  return `
    <div class="verdict ${cls}">
      <span class="vt">${ok ? "Rezistă" : "Nu rezistă"}</span>
      <span><b>${labelActual} = ${fmt(actual)} ${cmp} ${fmt(limit)}</b> = ${labelLimit}</span>
    </div>
    <div class="gauge">
      <div class="gauge-track"><div class="gauge-fill ${cls}" style="width:${pct}%"></div></div>
      <div class="gauge-lbl"><span>grad de utilizare</span><span>${fmt(ratio * 100, 1)} %</span></div>
    </div>`;
}

function block(title, formulaHTML, extra = "") {
  return `<div class="rblock"><div class="rblock-title">${title}</div>
    <div class="formula">${formulaHTML}</div>${extra}</div>`;
}

/* helper formule */
const S = (t) => `<span class="sym">${t}</span>`;
const N = (t) => `<span class="num">${t}</span>`;
const EQ = (t) => `<span class="eq">${t}</span>`;

/* ============================================================
   SCHEME (SVG)
   ============================================================ */
const arrowDefs = `<defs><marker id="arr" markerWidth="9" markerHeight="9" refX="7" refY="3" orient="auto">
  <path d="M0 0 L7 3 L0 6 z" class="sch-arrhead"/></marker></defs>`;

function schSimpla() {
  return `<svg viewBox="0 0 360 200">${arrowDefs}
    <rect x="40" y="70" width="150" height="50" class="sch-fill"/>
    <rect x="190" y="70" width="130" height="50" class="sch-fill"/>
    <line x1="190" y1="60" x2="190" y2="130" class="sch-plane"/>
    <line x1="120" y1="55" x2="120" y2="80" class="sch-force"/>
    <line x1="240" y1="135" x2="240" y2="110" class="sch-force"/>
    <text x="124" y="50" class="sch-txt acc">F</text>
    <text x="244" y="150" class="sch-txt acc">F</text>
    <text x="196" y="55" class="sch-txt acc">plan de forfecare</text>
    <text x="40" y="150" class="sch-txt muted">T = F → τ = T/A</text>
  </svg>`;
}

function schNituri(d, t) {
  return `<svg viewBox="0 0 360 210">${arrowDefs}
    <rect x="30" y="60" width="120" height="22" class="sch-fill"/>
    <rect x="150" y="82" width="160" height="22" class="sch-fill"/>
    <rect x="30" y="104" width="120" height="22" class="sch-fill"/>
    <rect x="120" y="55" width="22" height="76" rx="3" class="sch-rivet"/>
    <circle cx="131" cy="50" r="9" class="sch-rivet"/>
    <circle cx="131" cy="136" r="9" class="sch-rivet"/>
    <line x1="150" y1="55" x2="150" y2="131" class="sch-plane"/>
    <line x1="112" y1="93" x2="112" y2="131" class="sch-plane"/>
    <line x1="40" y1="71" x2="20" y2="71" class="sch-force" transform="rotate(180 30 71)"/>
    <line x1="290" y1="93" x2="320" y2="93" class="sch-force"/>
    <text x="14" y="60" class="sch-txt acc">F</text>
    <text x="318" y="83" class="sch-txt acc">F</text>
    <text x="142" y="30" class="sch-txt">⌀ d = ${fmt(d)} mm</text>
    <text x="160" y="150" class="sch-txt muted">secțiuni forfecare (I, II)</text>
    <text x="30" y="175" class="sch-txt muted">strivire pe t = ${fmt(t)} mm</text>
  </svg>`;
}

function schSuduri(type, t) {
  const lateral = type === "lateral1" || type === "lateral2";
  const cap = type === "cap";
  if (cap) {
    return `<svg viewBox="0 0 360 180">${arrowDefs}
      <rect x="40" y="70" width="135" height="40" class="sch-fill"/>
      <rect x="185" y="70" width="135" height="40" class="sch-fill"/>
      <path d="M175 70 q10 20 0 40 q10 -20 10 0 q-10 -20 0 -40" fill="#d2622a" opacity=".5" stroke="#b53127"/>
      <line x1="100" y1="90" x2="60" y2="90" class="sch-force"/>
      <line x1="260" y1="90" x2="300" y2="90" class="sch-force"/>
      <text x="48" y="60" class="sch-txt acc">F</text>
      <text x="290" y="60" class="sch-txt acc">F</text>
      <text x="150" y="135" class="sch-txt muted">cap la cap · a = t = ${fmt(t)} mm</text>
    </svg>`;
  }
  if (lateral) {
    return `<svg viewBox="0 0 360 190">${arrowDefs}
      <rect x="60" y="60" width="170" height="30" class="sch-fill"/>
      <rect x="60" y="100" width="220" height="30" class="sch-fill"/>
      <path d="M230 60 l14 0 l-14 30 z" fill="#d2622a" opacity=".5" stroke="#b53127"/>
      ${type === "lateral2" ? `<path d="M230 130 l14 0 l-14 -30 z" fill="#d2622a" opacity=".5" stroke="#b53127"/>` : ""}
      <line x1="120" y1="75" x2="70" y2="75" class="sch-force"/>
      <line x1="220" y1="115" x2="290" y2="115" class="sch-force"/>
      <text x="56" y="50" class="sch-txt acc">F</text>
      <text x="285" y="105" class="sch-txt acc">F</text>
      <text x="60" y="165" class="sch-txt muted">${type === "lateral2" ? "2 cordoane" : "1 cordon"} · a = 0,7·t = ${fmt(0.7 * t)} mm</text>
    </svg>`;
  }
  /* frontal / colt T */
  return `<svg viewBox="0 0 360 190">${arrowDefs}
    <rect x="60" y="55" width="170" height="28" class="sch-fill"/>
    <rect x="60" y="95" width="200" height="28" class="sch-fill"/>
    <path d="M230 55 l16 0 l-16 28 z" fill="#d2622a" opacity=".5" stroke="#b53127"/>
    <line x1="120" y1="69" x2="70" y2="69" class="sch-force"/>
    <line x1="210" y1="109" x2="280" y2="109" class="sch-force"/>
    <text x="56" y="45" class="sch-txt acc">F</text>
    <text x="275" y="99" class="sch-txt acc">F</text>
    <text x="60" y="160" class="sch-txt muted">cordon frontal · a = 0,7·t = ${fmt(0.7 * t)} mm</text>
  </svg>`;
}

function schPana(d, b, h) {
  return `<svg viewBox="0 0 360 200">${arrowDefs}
    <circle cx="150" cy="100" r="62" class="sch-fill"/>
    <circle cx="150" cy="100" r="3" fill="#14202b"/>
    <rect x="138" y="34" width="24" height="20" rx="2" fill="#c9d3da" stroke="#16314f" stroke-width="1.3"/>
    <path d="M210 60 A62 62 0 0 1 210 140" class="sch-thin"/>
    <line x1="150" y1="100" x2="150" y2="38" class="sch-dim"/>
    <text x="160" y="50" class="sch-txt">pană b×h = ${fmt(b)}×${fmt(h)}</text>
    <text x="225" y="100" class="sch-txt muted">butuc</text>
    <text x="60" y="180" class="sch-txt muted">arbore ⌀ d = ${fmt(d)} mm · F = 2M/d</text>
  </svg>`;
}

/* ============================================================
   MODULE DE CALCUL
   ============================================================ */

const modes = { simpla: "ver", suduri: "dim", pana: "dim" };

function calcSimpla() {
  const m = modes.simpla;
  let out = "";
  if (m === "ver") {
    const T = val("s_T"), A = val("s_A"), ta = val("s_ta");
    const tau = T / A;
    out += block("Tensiune tangențială  (rel. VII.4)",
      `${S("τ")} = ${S("T")}/${S("A")} = ${N(fmt(T) + "/" + fmt(A))} = ${EQ(fmt(tau) + " MPa")}`,
      verdict(tau, ta, "τ", "τ_a"));
    if (has("s_e") && has("s_G")) {
      const e = val("s_e"), G = val("s_G");
      const w = (T * e) / (G * A);
      out += block("Deformația de forfecare  (rel. VII.8)",
        `${S("w")} = ${S("T·e")}/${S("(G·A)")} = ${N(fmt(T) + "·" + fmt(e) + "/(" + fmt(G) + "·" + fmt(A) + ")")} = ${EQ(fmt(w, 4) + " mm")}`);
    }
  } else if (m === "dim") {
    const T = val("s_T"), ta = val("s_ta");
    const A = T / ta;
    out += block("Aria necesară  (rel. VII.6)",
      `${S("A_nec")} = ${S("T")}/${S("τ_a")} = ${N(fmt(T) + "/" + fmt(ta))} = ${EQ(fmt(A) + " mm²")}`,
      `<div class="big-result">A<sub>nec</sub> = ${fmt(A)} <span class="ur">mm²</span></div>`);
  } else {
    const A = val("s_A"), ta = val("s_ta");
    const Tc = A * ta;
    out += block("Forța tăietoare capabilă  (rel. VII.7)",
      `${S("T_cap")} = ${S("A·τ_a")} = ${N(fmt(A) + "·" + fmt(ta))} = ${EQ(fmt(Tc) + " N")}`,
      `<div class="big-result">T<sub>cap</sub> = ${fmt(Tc)} <span class="ur">N (${fmt(Tc / 1000)} kN)</span></div>`);
  }
  $("res-simpla").innerHTML = out;
  $("svg-simpla").innerHTML = schSimpla();
}

function calcNituri() {
  const F = val("n_F"), d = val("n_d"), n = val("n_n"), s = val("n_s");
  const t = val("n_t"), ta = val("n_ta"), strA = val("n_str");
  const Anit = (Math.PI * d * d) / 4;
  const tau = F / (n * s * Anit);

  let out = block("Forfecarea tijei  (rel. VII.4 / b)",
    `${S("τ")} = ${S("F")} / (${S("n·s·πd²/4")}) = ${N(fmt(F) + " / (" + fmt(n) + "·" + fmt(s) + "·" + fmt(Anit) + ")")} = ${EQ(fmt(tau) + " MPa")}`,
    verdict(tau, ta, "τ", "τ_a"));

  /* tmin pentru strivire */
  let tmin = t, tminNote = `t = ${fmt(t)} mm`;
  if (has("n_t1")) {
    const t2 = val("n_t1");
    tmin = Math.min(t, t2);
    tminNote = `min(t, 2t₁) = min(${fmt(t)}, ${fmt(t2)}) = ${fmt(tmin)} mm`;
  }
  const sigStr = F / (n * d * tmin);
  out += block("Strivirea  (rel. VII.9)",
    `${S("σ_str")} = ${S("P")}/(${S("n·d·t_min")}) = ${N(fmt(F) + "/(" + fmt(n) + "·" + fmt(d) + "·" + fmt(tmin) + ")")} = ${EQ(fmt(sigStr) + " MPa")}`,
    `<div class="note-line"><span class="tag">t_min</span><span>${tminNote}</span></div>` +
    verdict(sigStr, strA, "σ_str", "σ_a,str"));

  /* regula t_min >= 0.3d */
  const tlim = 0.3 * d;
  const okT = tmin >= tlim;
  out += block("Verificare grosime minimă  (rel. VII.11)",
    `${S("t_min")} ≥ ${S("0,3·d")} = ${N("0,3·" + fmt(d))} = ${EQ(fmt(tlim) + " mm")}`,
    `<div class="verdict ${okT ? "ok" : "no"}"><span class="vt">${okT ? "OK" : "Atenție"}</span>
       <span><b>t_min = ${fmt(tmin)} ${okT ? "≥" : "<"} ${fmt(tlim)} mm</b> — ${okT ? "pericolul strivirii este înlăturat" : "risc de strivire, mărește t sau d"}</span></div>`);

  /* secțiune slăbită opțional */
  if (has("n_Anet") && has("n_sa") && has("n_tsl")) {
    const Ag = val("n_Anet"), sa = val("n_sa"), tsl = val("n_tsl");
    const k = has("n_k") ? val("n_k") : 1;
    const Anet = Ag - k * d * tsl;
    const sig = F / Anet;
    out += block("Secțiune slăbită (întindere)",
      `${S("σ")} = ${S("F")}/(${S("ΣA − k·d·t")}) = ${N(fmt(F) + "/(" + fmt(Ag) + " − " + fmt(k) + "·" + fmt(d) + "·" + fmt(tsl) + ")")} = ${EQ(fmt(sig) + " MPa")}`,
      verdict(sig, sa, "σ", "σ_a"));
  }

  $("res-nituri").innerHTML = out;
  $("svg-nituri").innerHTML = schNituri(d, tmin);
}

function calcSuduri() {
  const m = modes.suduri;
  const type = $("w_type").value;
  const F = val("w_F"), t = val("w_t"), sa = val("w_sa");

  const cap = type === "cap";
  const lateral2 = type === "lateral2";
  const a = cap ? t : 0.7 * t;
  const aExpr = cap ? `a = t_min = ${fmt(a)} mm` : `a = 0,7·t_min = ${fmt(a)} mm`;
  const ncord = lateral2 ? 2 : 1;

  /* tensiune admisibilă: cap la cap = întindere (0,8σa); restul = forfecare (0,65σa) */
  const adm = cap ? 0.8 * sa : 0.65 * sa;
  const admSym = cap ? "σ_as,tr = 0,8·σ_a" : "τ_as = 0,65·σ_a";
  const tSym = cap ? "σ" : "τ";

  let out = block("Caracteristici cordon",
    `${S(aExpr)}<br>${S(admSym)} = ${N((cap ? "0,8·" : "0,65·") + fmt(sa))} = ${EQ(fmt(adm) + " MPa")}` +
    (ncord === 2 ? `<br>${S("2 cordoane → arie de calcul = 2·a·l_c")}` : ``));

  if (m === "dim") {
    const lc = F / (ncord * a * adm);
    const l = lc + 2 * a;
    out += block("Lungime de calcul  (rel. VII.6 → VII.14)",
      `${S("l_c")} = ${S("F")}/(${S(ncord === 2 ? "2·a·" + tSym + "_as" : "a·" + tSym + "_as")}) = ${N(fmt(F) + "/(" + (ncord === 2 ? "2·" : "") + fmt(a) + "·" + fmt(adm) + ")")} = ${EQ(fmt(lc) + " mm")}`,
      `<div class="big-result">l<sub>c</sub> = ${fmt(lc)} <span class="ur">mm</span></div>`);
    out += block("Lungime efectivă cordon  (rel. VII.14)",
      `${S("l")} = ${S("l_c + 2·a")} = ${N(fmt(lc) + " + 2·" + fmt(a))} = ${EQ(fmt(l) + " mm")}`,
      `<div class="big-result">l = ${fmt(l)} <span class="ur">mm  →  adoptat ${Math.ceil(l)} mm</span></div>`);
  } else {
    const l = val("w_l");
    const lc = l - 2 * a;
    const sig = F / (ncord * a * lc);
    out += block("Lungime de calcul  (rel. VII.14)",
      `${S("l_c")} = ${S("l − 2·a")} = ${N(fmt(l) + " − 2·" + fmt(a))} = ${EQ(fmt(lc) + " mm")}`);
    out += block(`Tensiune în cordon  (rel. VII.15–VII.19)`,
      `${S(tSym)} = ${S("F")}/(${S(ncord === 2 ? "2·a·l_c" : "a·l_c")}) = ${N(fmt(F) + "/(" + (ncord === 2 ? "2·" : "") + fmt(a) + "·" + fmt(lc) + ")")} = ${EQ(fmt(sig) + " MPa")}`,
      verdict(sig, adm, tSym, cap ? "σ_as,tr" : "τ_as"));
  }

  $("res-suduri").innerHTML = out;
  $("svg-suduri").innerHTML = schSuduri(type, t);
}

function calcPana() {
  const m = modes.pana;
  const M = val("p_M"), d = val("p_d"), b = val("p_b"), h = val("p_h");
  const ta = val("p_ta"), strA = val("p_str");
  const F = (2 * M) / d;

  let out = block("Forța din pană",
    `${S("F")} = ${S("M")}/(${S("d/2")}) = ${N(fmt(M) + "/(" + fmt(d) + "/2)")} = ${EQ(fmt(F) + " N")}`);

  if (m === "dim") {
    const lf = F / (b * ta);          // forfecare
    const ls = F / ((h / 2) * strA);  // strivire
    const lgov = Math.max(lf, ls);
    out += block("Lungime din forfecare  (rel. VII.6)",
      `${S("l_f")} = ${S("F")}/(${S("b·τ_a")}) = ${N(fmt(F) + "/(" + fmt(b) + "·" + fmt(ta) + ")")} = ${EQ(fmt(lf) + " mm")}`);
    out += block("Lungime din strivire  (rel. VII.9)",
      `${S("l_s")} = ${S("F")}/(${S("(h/2)·σ_a,str")}) = ${N(fmt(F) + "/((" + fmt(h) + "/2)·" + fmt(strA) + ")")} = ${EQ(fmt(ls) + " mm")}`,
      `<div class="big-result">l<sub>min</sub> = ${fmt(lgov)} <span class="ur">mm  (${ls >= lf ? "guvernează strivirea" : "guvernează forfecarea"})</span></div>` +
      `<div class="note-line"><span class="tag">obs.</span><span>la pene condiția determinantă este de regulă strivirea.</span></div>`);
  } else {
    const l = val("p_l");
    const tau = F / (b * l);
    const sig = F / ((h / 2) * l);
    out += block("Forfecare  (rel. VII.4)",
      `${S("τ")} = ${S("F")}/(${S("b·l")}) = ${N(fmt(F) + "/(" + fmt(b) + "·" + fmt(l) + ")")} = ${EQ(fmt(tau) + " MPa")}`,
      verdict(tau, ta, "τ", "τ_a"));
    out += block("Strivire  (rel. VII.9)",
      `${S("σ_str")} = ${S("F")}/(${S("(h/2)·l")}) = ${N(fmt(F) + "/((" + fmt(h) + "/2)·" + fmt(l) + ")")} = ${EQ(fmt(sig) + " MPa")}`,
      verdict(sig, strA, "σ_str", "σ_a,str"));
  }

  $("res-pana").innerHTML = out;
  $("svg-pana").innerHTML = schPana(d, b, h);
}

const calculators = { simpla: calcSimpla, nituri: calcNituri, suduri: calcSuduri, pana: calcPana };

/* ============================================================
   EXEMPLE DIN CURS
   ============================================================ */
const examples = {
  nituri() {
    $("n_F").value = 120000; $("n_d").value = 17; $("n_n").value = 3; $("n_s").value = 2;
    $("n_t").value = 10; $("n_t1").value = ""; $("n_ta").value = 90; $("n_str").value = 250;
    $("n_Anet").value = 1520; $("n_sa").value = 150; $("n_tsl").value = 7; $("n_k").value = 2;
    calcNituri();
  },
  suduri() {
    $("w_type").value = "lateral1";
    setMode("suduri", "dim");
    $("w_F").value = 107485; $("w_t").value = 10; $("w_sa").value = 140;
    calcSuduri();
  },
};

/* ============================================================
   UI: tabs, segmented controls, run
   ============================================================ */
function setMode(panel, mode) {
  modes[panel] = mode;
  const sec = $("panel-" + panel);
  sec.querySelectorAll(".seg-btn").forEach((b) =>
    b.classList.toggle("is-active", b.dataset.mode === mode));
  /* arată/ascunde câmpuri în funcție de mod (data-need) */
  sec.querySelectorAll("[data-need]").forEach((el) => {
    const need = el.dataset.need.split(",");
    el.style.display = need.includes(mode) ? "" : "none";
  });
}

document.querySelectorAll(".tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach((t) => t.classList.remove("is-active"));
    document.querySelectorAll(".panel").forEach((p) => p.classList.remove("is-active"));
    tab.classList.add("is-active");
    $("panel-" + tab.dataset.tab).classList.add("is-active");
  });
});

document.querySelectorAll(".panel").forEach((sec) => {
  const panel = sec.id.replace("panel-", "");
  sec.querySelectorAll(".seg-btn").forEach((btn) => {
    btn.addEventListener("click", () => setMode(panel, btn.dataset.mode));
  });
});

document.querySelectorAll(".run").forEach((btn) => {
  btn.addEventListener("click", () => {
    try { calculators[btn.dataset.calc](); }
    catch (e) {
      const box = $("res-" + btn.dataset.calc);
      box.innerHTML = `<p class="placeholder">Verifică datele de intrare — toate câmpurile necesare trebuie completate cu valori numerice.</p>`;
    }
  });
});

document.querySelectorAll(".ex-btn").forEach((btn) => {
  btn.addEventListener("click", () => examples[btn.dataset.ex]());
});

/* mod inițial + câmpuri vizibile corect la încărcare */
["suduri", "pana"].forEach((p) => setMode(p, modes[p]));
setMode("simpla", "ver");

/* schemele apar de la început */
$("svg-simpla").innerHTML = schSimpla();
$("svg-nituri").innerHTML = schNituri(17, 10);
$("svg-suduri").innerHTML = schSuduri("lateral1", 10);
$("svg-pana").innerHTML = schPana(40, 12, 8);
