"use strict";

// ─── GENERAZIONE CSS ─────────────────────────────────────────
function personalizza_bloccoTema(sel, m, dark) {
  const c = personalizza_state[m];
  const d = personalizza_DEF[m];
  const v = [];
  const extra = [];

  // Accento + sfumatura
  if (c.accent || c.accent2) {
    let a = c.accent || d.accent;
    let a2 = c.accent2 || d.accent2;
    if (personalizza_state.effetti.leggibile) {
      const f = [c.bg || d.bg, c.s0 || d.s0];
      a = personalizza_rendiLeggibile(a, f, 4.5);
      a2 = personalizza_rendiLeggibile(a2, f, 3);
    }
    v.push(
      `--accent:${a}`,
      `--accent-hov:${personalizza_mix(a, 82, dark ? "white" : "black")}`,
      `--accent-d:${personalizza_rgba(a, 0.1)}`,
      `--accent-b:${personalizza_rgba(a, 0.24)}`,
      `--accent-glow:${personalizza_rgba(a, 0.32)}`,
      `--accent-gradient:linear-gradient(135deg, ${a} 0%, ${a2} 100%)`,
      `--grad:linear-gradient(135deg, ${a} 0%, ${personalizza_mix(a, 50, a2)} 55%, ${a2} 100%)`,
      `--grad-glow:${personalizza_rgba(a, 0.45)}`,
    );
    // Testo leggibile sopra l'accento (bottoni, voce di menu attiva)
    const on = personalizza_testoSuAccento(a, a2);
    v.push(`--on-accent:${on}`);
    extra.push(
      `${sel} .btn-primary,${sel} .nav-item.active,${sel} .nav-item.active .nav-label,${sel} .nav-item.active .nav-icon{color:var(--on-accent)}`,
    );
  }

  // Sfondo / schede / bordi / testo
  if (c.bg || c.s0 || c.t0) {
    const B = c.bg || d.bg;
    const S = c.s0 || d.s0;
    let T = c.t0 || d.t0;
    let testoCorretto = false;
    // Leggibilità: se il testo non si legge sullo sfondo scelto, lo correggo
    if (personalizza_state.effetti.leggibile) {
      const T2 = personalizza_rendiLeggibile(T, [B, S], 4.5);
      if (T2 !== T) {
        T = T2;
        testoCorretto = true;
      }
    }
    if (c.bg)
      v.push(
        `--bg:${c.bg}`,
        `--glass-bg:${personalizza_mix(c.bg, 80, "transparent")}`,
      );
    if (c.s0) v.push(`--s0:${S}`);
    if (c.bg || c.s0)
      v.push(
        `--s1:${personalizza_mix(S, 95, T)}`,
        `--s2:${personalizza_mix(S, 90, T)}`,
        `--s3:${personalizza_mix(S, 84, T)}`,
        `--b0:${personalizza_mix(S, 89, T)}`,
        `--b1:${personalizza_mix(S, 80, T)}`,
        `--b2:${personalizza_mix(S, 58, T)}`,
      );
    if (c.t0 || testoCorretto)
      v.push(
        `--t0:${T}`,
        `--t1:${personalizza_mix(T, 86, S)}`,
        `--t2:${personalizza_mix(T, 64, S)}`,
        `--t3:${personalizza_mix(T, 46, S)}`,
      );
  }

  // Colori di STATO (verde, rosso, blu, giallo, arancio, viola):
  // non cambiano con i temi, solo se li modifichi tu.
  personalizza_STATO_KEYS.forEach((k) => {
    if (!c[k]) return;
    let col = c[k];
    if (personalizza_state.effetti.leggibile)
      col = personalizza_rendiLeggibile(col, [c.s0 || d.s0, c.bg || d.bg], 3.2);
    v.push(`--${k}:${col}`, `--${k}-d:${personalizza_rgba(col, 0.12)}`);
  });

  if (!v.length && !extra.length) return "";
  return (v.length ? `${sel}{${v.join(";")}}` : "") + extra.join("");
}
