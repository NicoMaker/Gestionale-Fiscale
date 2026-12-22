"use strict";

function personalizza_buildCss() {
  const out = [];
  const L = 'html:not([data-theme="dark"])';
  const D = 'html[data-theme="dark"]';
  out.push(
    personalizza_bloccoTema(L, "light", false),
    personalizza_bloccoTema(D, "dark", true),
  );

  const m = personalizza_state.misure;
  const root = [];
  const rules = [];

  // Font
  if (
    personalizza_FONTS[personalizza_state.font] &&
    personalizza_FONTS[personalizza_state.font].css
  )
    root.push(`--sans:${personalizza_FONTS[personalizza_state.font].css}`);

  // Dimensione del testo: variabile usata da testo.js (calc(Npx * var(--gf-txt)))
  if (m.testo !== personalizza_MISURE_DEF.testo)
    root.push(`--gf-txt:${m.testo / 100}`);

  // Larghezza sidebar e altezza topbar
  if (m.sidebar !== personalizza_MISURE_DEF.sidebar)
    root.push(`--sidebar-w:${m.sidebar}px`);
  if (m.topbar !== personalizza_MISURE_DEF.topbar)
    root.push(`--topbar-h:${m.topbar}px`);

  // Arrotondamento (scala tutti i raggi)
  if (m.radius !== personalizza_MISURE_DEF.radius) {
    const k = m.radius / 100;
    const px = (n) => `${Math.round(n * k * 10) / 10}px`;
    root.push(
      `--radius:${px(10)}`,
      `--r-xs:${px(6)}`,
      `--r-sm:${px(8)}`,
      `--r-lg:${px(14)}`,
      `--r-xl:${px(18)}`,
    );
    // Raggi scritti "fissi" in aurora.css
    const fissi = [
      [".sidebar", 26],
      [".logo-icon", 14],
      [".nav-item", 12],
      [".theme-toggle", 14],
      [".topbar", 20],
      [".stat-card", 20],
      [".cliente-card", 20],
      [".modal", 26],
      [".toast", 16],
      [".cmdk", 24],
      ["input:not([type=checkbox]):not([type=radio])", 12],
      ["select", 12],
      ["textarea", 12],
    ];
    fissi.forEach(([sel, n]) =>
      rules.push(`html ${sel}{border-radius:${px(n)}}`),
    );
  }

  // Tabelle: spazi e dimensione del testo (solo le misure cambiate)
  const D0 = personalizza_MISURE_DEF;
  const r1 = (n) => Math.round(n * 10) / 10;
  if (m.cellY !== D0.cellY || m.cellX !== D0.cellX || m.tFont !== D0.tFont) {
    const Y = m.cellY,
      X = m.cellX,
      F = m.tFont;
    rules.push(
      `html tbody td{padding:${Y}px ${X}px;font-size:calc(${F}px * var(--gf-txt,1))}`,
      `html thead th{padding:${Math.max(3, Y - 1)}px ${X}px}`,
      `html .gxlv-td{padding:${r1(Y * 0.5)}px ${r1(X * 0.5)}px}`,
      `html .gxlv-td-cliente{padding:${r1(Y * 0.85)}px ${r1(X * 0.85)}px}`,
      `html .gxlv-th{padding:${r1(Y * 0.75)}px ${r1(X * 0.7)}px}`,
      `html .sint-table .sint-td{padding:${r1(Y / 3)}px ${r1(X / 3)}px}`,
      `html .sint-table .sint-td-cliente{padding:${r1(Y * 0.65)}px ${r1(X * 0.85)}px}`,
    );
  }
  if (m.headFont !== D0.headFont)
    rules.push(
      `html thead th,html .gxlv-th,html .sint-table thead th{font-size:calc(${m.headFont}px * var(--gf-txt,1))}`,
    );
  // Margini della pagina e larghezza massima del contenuto
  if (m.pageX || m.pageY) {
    const py = m.pageY ? m.pageY + "px" : "clamp(14px, 2.4vw, 32px)";
    const px = m.pageX ? m.pageX + "px" : "clamp(14px, 2.4vw, 32px)";
    rules.push(`html .content{padding:${py} ${px}}`);
  }
  if (m.maxW !== D0.maxW)
    rules.push(
      `html .content{max-width:${m.maxW >= 2400 ? "none" : m.maxW + "px"}}`,
    );
  if (personalizza_state.effetti.zebra)
    rules.push(
      "html tbody tr:nth-child(even):not(:hover){background:color-mix(in srgb, var(--t0) 4%, transparent)}",
    );
  if (personalizza_state.effetti.griglia)
    rules.push(
      "html tbody td,html thead th{border-right:1px solid var(--b1);border-bottom:1px solid var(--b1)}",
    );

  // Effetti
  if (!personalizza_state.effetti.aurora)
    rules.push("html body::before,html body::after{display:none!important}");
  if (!personalizza_state.effetti.animazioni)
    rules.push(
      "html *,html *::before,html *::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}",
    );

  // Scala interfaccia (zoom): compensa le altezze in vh
  if (m.zoom !== personalizza_MISURE_DEF.zoom) {
    root.push(`--ui-zoom:${m.zoom / 100}`);
    rules.push(
      "html body{zoom:var(--ui-zoom);height:calc(100% / var(--ui-zoom))}",
      "html .sidebar{height:calc((100vh - 24px) / var(--ui-zoom))}",
      "@media (max-width:900px){html .sidebar{height:calc(100vh / var(--ui-zoom))}}",
      "html .modal,html .modal-lg,html .modal-sm{max-height:calc(90dvh / var(--ui-zoom))}",
      "html .kb-guida{max-height:calc(94vh / var(--ui-zoom))}",
      "html .sint-table-wrap{max-height:calc(72vh / var(--ui-zoom))}",
    );
  }

  if (root.length) out.push(`html:root{${root.join(";")}}`);
  return out.concat(rules).join("\n");
}
