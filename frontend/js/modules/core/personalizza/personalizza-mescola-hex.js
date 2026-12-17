"use strict";

// Sposta un colore verso nero/bianco finché si legge (contrasto ≥ min) su tutti i fondi
function personalizza_mescolaHex(a, b, t) {
  const A = personalizza_rgb(a),
    B = personalizza_rgb(b);
  return (
    "#" +
    A.map((v, i) =>
      Math.round(v + (B[i] - v) * t)
        .toString(16)
        .padStart(2, "0"),
    ).join("")
  );
}

function personalizza_rendiLeggibile(col, fondi, min) {
  if (!personalizza_isHex(col) || fondi.some((f) => !personalizza_isHex(f)))
    return col;
  if (fondi.every((f) => personalizza_contrasto(col, f) >= min)) return col;
  const chiaro =
    fondi.reduce((s, f) => s + personalizza_luminanza(f), 0) / fondi.length >
    0.4;
  const verso = chiaro ? "#000000" : "#ffffff";
  for (let t = 0.04; t <= 1.001; t += 0.04) {
    const r = personalizza_mescolaHex(col, verso, t);
    if (fondi.every((f) => personalizza_contrasto(r, f) >= min)) return r;
  }
  return verso;
}

function personalizza_sanifica(raw) {
  const s = personalizza_stato0();
  if (!raw || typeof raw !== "object") return s;
  if (
    typeof raw.preset === "string" &&
    (raw.preset in personalizza_PRESETS || raw.preset === "custom")
  )
    s.preset = raw.preset;
  ["light", "dark"].forEach((m) => {
    personalizza_COLOR_KEYS.forEach((k) => {
      const v = raw[m] && raw[m][k];
      s[m][k] = personalizza_isHex(v) ? v.toLowerCase() : null;
    });
  });
  const mi = raw.misure || {};
  Object.keys(personalizza_MISURE_RANGE).forEach((k) => {
    const n = Number(mi[k]);
    s.misure[k] = Number.isFinite(n)
      ? Math.round(personalizza_clamp(n, personalizza_MISURE_RANGE[k]) * 2) / 2
      : personalizza_MISURE_DEF[k];
  });
  if (mi.densita in personalizza_DENS_VAL || mi.densita === "custom")
    s.misure.densita = mi.densita;
  if (raw.font in personalizza_FONTS) s.font = raw.font;
  if (raw.effetti && typeof raw.effetti === "object") {
    s.effetti.aurora = raw.effetti.aurora !== false;
    s.effetti.animazioni = raw.effetti.animazioni !== false;
    s.effetti.leggibile = raw.effetti.leggibile !== false;
    s.effetti.zebra = raw.effetti.zebra === true;
    s.effetti.griglia = raw.effetti.griglia === true;
  }
  return s;
}

function personalizza_carica() {
  try {
    const j = localStorage.getItem(personalizza_STORAGE_KEY);
    if (j) personalizza_state = personalizza_sanifica(JSON.parse(j));
  } catch (_) {
    personalizza_state = personalizza_stato0();
  }
}

function personalizza_salva() {
  clearTimeout(personalizza__saveT);
  personalizza__saveT = setTimeout(() => {
    try {
      localStorage.setItem(
        personalizza_STORAGE_KEY,
        JSON.stringify(personalizza_state),
      );
    } catch (_) {}
  }, 150);
}
