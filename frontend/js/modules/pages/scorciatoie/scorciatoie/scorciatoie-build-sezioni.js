"use strict";

// ── Costruzione dell'indice di ricerca ──────────────────────
function scorciatoie_buildSezioni() {
  const R = window.GF_SHORTCUTS;
  if (!R)
    return {
      errore: true,
      sezioni: [],
    };
  const { PAGINE, GLOBALI, MODAL, NAV, LISTA_COMUNE, ASPETTO } = R;

  const palette = [
    { key: "Ctrl K / ⌘ K", label: "Apre la ricerca rapida «Vai a…»" },
    { key: "↑ / ↓", label: "Scorre le pagine nell'elenco" },
    { key: "Invio", label: "Apre la pagina evidenziata" },
    {
      key: "Esc",
      label:
        "Chiude la ricerca (oppure clic sul tasto Esc con il mouse, o fuori dalla finestra)",
    },
  ];

  const navTasti = NAV.map((n) => ({
    key: `g ${n[0]}`,
    label: `Vai a ${n[2]}`,
  }));

  const sezioni = [];

  sezioni.push({
    id: "palette",
    icona: "🔎",
    titolo: "Ricerca rapida (Ctrl K)",
    tasti: palette,
  });

  sezioni.push({
    id: "globali",
    icona: "🌍",
    titolo: "Ovunque",
    tasti: GLOBALI,
  });

  sezioni.push({
    id: "nav",
    icona: "🧭",
    titolo: "Vai a… (g + lettera)",
    tasti: navTasti,
  });

  if (ASPETTO && ASPETTO.pannello && ASPETTO.pannello.length) {
    sezioni.push({
      id: "aspetto",
      icona: "🎨",
      titolo: "Aspetto e colori",
      tasti: ASPETTO.ovunque,
    });
    sezioni.push({
      id: "aspetto",
      icona: "🎨",
      titolo: "Pannello «Personalizza aspetto» aperto",
      tasti: ASPETTO.pannello,
    });
  }

  sezioni.push({
    id: "modal",
    icona: "🪟",
    titolo: "Nelle finestre (modal)",
    tasti: MODAL,
  });

  Object.entries(PAGINE).forEach(([k, p]) => {
    sezioni.push({
      id: k,
      icona: scorciatoie_ICONE[k] || "📄",
      titolo: p.titolo,
      tasti: [...p.tasti, ...(p.lista ? LISTA_COMUNE : [])],
    });
  });

  return { errore: false, sezioni };
}

// ── Filtro ──────────────────────────────────────────────────
function scorciatoie_sezioneVisibile(sez) {
  // Filtro categoria
  if (
    scorciatoie_FILTRI.categorie.size > 0 &&
    !scorciatoie_FILTRI.categorie.has(sez.id)
  ) {
    return false;
  }
  // Filtro ricerca
  if (scorciatoie_FILTRI.ricerca.trim()) {
    const q = scorciatoie_norm(scorciatoie_FILTRI.ricerca);
    const inTitolo = scorciatoie_norm(sez.titolo).includes(q);
    const inTasti = sez.tasti.some(
      (t) =>
        scorciatoie_norm(t.key).includes(q) ||
        scorciatoie_norm(t.label).includes(q),
    );
    if (!inTitolo && !inTasti) return false;
  }
  return true;
}
