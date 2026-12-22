// ═══════════════════════════════════════════════════════════════
// SINTESI.JS — Pagina "Sintesi Adempimenti": matrice CLIENTI × ADEMPIMENTI
// ═══════════════════════════════════════════════════════════════

const _SINT_STATO_INFO = {
  completato: { icon: "✅", label: "Completato", color: "var(--green)" },
  in_corso: { icon: "🔄", label: "In corso", color: "var(--yellow)" },
  da_fare: { icon: "☐", label: "Da fare", color: "var(--red)" },
  n_a: { icon: "➖", label: "N/A", color: "var(--t3)" },
  text_only: { icon: "📝", label: "Testo", color: "var(--purple)" },
};

// Stato per il filtro clienti → array di id (multi‑select)
let _sintesiClienteFiltro = [];

// Stato per il filtro tipo utente (PF / SP / SC / ASS) → ora array per multi‑select
let _sintesiTipiUtenteFiltro = [];

// Stato per i filtri di stato (done, partial, todo, na)
let _sintesiStatoFiltri = {
  done: false,
  partial: false,
  todo: false,
  na: false,
};

// Cache per i dati della sintesi
let _sintesiCache = {
  clienti: null,
  adempimenti: null,
  sintesiData: null,
  lookup: null,
  statiClienti: null,
};

// ═══════════════════════════════════════════════════════════════
// RENDER PAGINA PRINCIPALE
// ═══════════════════════════════════════════════════════════════

function renderSintesiPage() {
  // Carica i clienti per il selettore
  if (!state.clienti || state.clienti.length === 0) {
    if (typeof socket !== "undefined") {
      socket.emit("get:clienti", { anno: state.anno });
      socket.once("res:clienti", function (d) {
        if (d.success) {
          state.clienti = d.data;
          _sintesiCache.clienti = d.data;
          _renderSintesiTopbar();
          if (state.page === "sintesi") renderSintesiTabella();
        }
      });
    }
  } else {
    _sintesiCache.clienti = state.clienti;
    _renderSintesiTopbar();
  }

  // Carica gli adempimenti
  if (!state.adempimenti || state.adempimenti.length === 0) {
    if (typeof socket !== "undefined") {
      socket.emit("get:adempimenti");
      socket.once("res:adempimenti", function (d) {
        if (d.success) {
          state.adempimenti = d.data;
          _sintesiCache.adempimenti = d.data;
          _popolaSintesiAdpSelect();
          if (state.page === "sintesi") renderSintesiTabella();
        }
      });
    }
  } else {
    _sintesiCache.adempimenti = state.adempimenti;
    _popolaSintesiAdpSelect();
  }

  // Carica i dati della sintesi
  loadSintesi();
}
