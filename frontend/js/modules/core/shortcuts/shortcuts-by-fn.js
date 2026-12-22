"use strict";

// Primo elemento visibile con onclick che contiene la funzione indicata
function shortcuts_byFn(fn, root = document) {
  const needle = fn.includes("(") ? fn : fn + "(";
  return shortcuts_$$(`[onclick*="${needle}"]`, root).find(shortcuts_visible);
}

function shortcuts_clickFn(fn, root) {
  const el = shortcuts_byFn(fn, root);
  if (el) {
    el.click();
    return true;
  }
  return false;
}

function shortcuts_openModalEl() {
  const open = shortcuts_$$(".modal-overlay.open");
  return open[open.length - 1] || null;
}

function shortcuts_focusRiga(delta, assoluto) {
  const rs = shortcuts_righe();
  if (!rs.length) return false;
  const attuale = rs.findIndex((r) => r.classList.contains("kb-focus"));
  rs.forEach((r) => r.classList.remove("kb-focus"));
  const idx =
    assoluto !== undefined
      ? assoluto < 0
        ? rs.length - 1
        : assoluto
      : Math.min(rs.length - 1, Math.max(0, attuale + delta));
  const r = rs[idx];
  r.classList.add("kb-focus");
  r.scrollIntoView({ block: "nearest", behavior: "smooth" });
  return true;
}

function shortcuts_rigaCorrente() {
  const rs = shortcuts_righe();
  return rs.find((r) => r.classList.contains("kb-focus")) || null;
}

// Esegue sulla riga a fuoco il pulsante il cui onclick contiene `fn`
function shortcuts_rigaAzione(fn) {
  return () => {
    const r = shortcuts_rigaCorrente();
    if (!r) return false;
    const b = shortcuts_$$(`[onclick*="${fn}"]`, r)[0];
    if (b) {
      b.click();
      return true;
    }
    return false;
  };
}

function shortcuts_PAGINEDati1() {
  return {
    dashboard: {
      titolo: "Dashboard",
      tasti: [
        ...shortcuts_anno("changeAnno"),
        {
          key: "u",
          label: "Mostra tutti gli adempimenti",
          run: shortcuts_act("setDashCat('tutti')"),
        },
        {
          key: "a",
          label: "Applica adempimenti ai clienti",
          run: shortcuts_act("openApplicaAdempimenti"),
        },
        {
          key: "v",
          label: "Applica ai clienti senza adempimenti",
          run: shortcuts_act("apriApplicaAdempimentiPerVuoti"),
        },
        {
          key: "c",
          label: "Copia configurazione da un anno all'altro",
          run: shortcuts_act("openCopiaTutti"),
        },
        {
          key: "f",
          label: "Filtro tipologie clienti",
          run: shortcuts_act("toggleDashTipFiltroPanel"),
        },
        {
          key: "r",
          label: "Ripristina i filtri",
          run: shortcuts_act("resetDashFiltri"),
        },
        {
          key: "p",
          label: "Nuovo adempimento personalizzato",
          run: shortcuts_apriFn("openAdempimentoPersonalizzatoFromDashboard"),
        },
        {
          key: "o",
          label: "Apri la selezione in Vista Globale",
          run: shortcuts_act("apriVistaGlobaleDaSelezione"),
        },
        {
          key: "Shift A",
          label: "Seleziona tutti gli adempimenti visibili",
          run: shortcuts_act("selezionaTuttiDashAdpVisibili"),
          shift: true,
        },
        {
          key: "Shift D",
          label: "Deseleziona gli adempimenti",
          run: shortcuts_act("clearDashAdpSelezione"),
          shift: true,
        },
        {
          key: "Shift P",
          label: "Stampa",
          run: () => window.print(),
          shift: true,
        },
      ],
    },
  };
}
