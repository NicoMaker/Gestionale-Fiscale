// ─── AZIONI FILTRO ────────────────────────────────────────────

function toggleFiltroPercorso(event, tipCod, col2, col3, per) {
  if (event) {
    event.stopPropagation();
    event.preventDefault();
  }
  const key = _buildFiltroKey(tipCod, col2, col3, per);

  if (_filtroManualeNessuno) {
    // Prima selezione dopo "Nessuno": attiva solo questo chip
    _filtroManualeNessuno = false;
    _activeFiltroKeys = new Set([key]);
  } else {
    if (_activeFiltroKeys.has(key)) {
      _activeFiltroKeys.delete(key);
      // Se ora è vuoto → passa in stato "nessuno manuale"
      if (_activeFiltroKeys.size === 0) _filtroManualeNessuno = true;
    } else {
      _activeFiltroKeys.add(key);
    }
  }

  _syncGlobalFiltroKeys();
  salvaFiltriSuStorage(); // Salva le modifiche

  // Aggiorna solo il chip cliccato e il contatore, non tutto il pannello
  _updateSingleChip(key, tipCod, col2, col3, per);
  _aggiornaTipFiltroCounter();

  // Applica subito il filtro alla lista clienti (era mancante: la selezione
  // sembrava "in ritardo" perché il chip si aggiornava ma la lista no)
  applyClientiFiltriDB();
}

function toggleTipologiaGruppo(event, tipCod) {
  if (event) {
    event.stopPropagation();
    event.preventDefault();
  }
  const data = _getTipologiePercorsiData();
  const tip = data[tipCod];
  if (!tip) return;
  const cfg = _cfg();
  const ivaPer = (cfg.periodicitaIva || []).map((p) => p.value);
  const annPer = (cfg.periodicitaAnnuale || []).map((p) => p.value);

  const allKeys = [];
  tip.percorsi.forEach((p) => {
    const perList = p.isForf ? annPer : p.hasPer ? ivaPer : [""];
    perList.forEach((per) =>
      allKeys.push(_buildFiltroKey(tipCod, p.col2, p.col3, per)),
    );
  });

  if (_filtroManualeNessuno) {
    // Attiva tutto il gruppo partendo da zero
    _filtroManualeNessuno = false;
    allKeys.forEach((k) => _activeFiltroKeys.add(k));
  } else {
    const allActive = allKeys.every((k) => _activeFiltroKeys.has(k));
    if (allActive) {
      allKeys.forEach((k) => _activeFiltroKeys.delete(k));
      if (_activeFiltroKeys.size === 0) _filtroManualeNessuno = true;
    } else {
      allKeys.forEach((k) => _activeFiltroKeys.add(k));
    }
  }

  _syncGlobalFiltroKeys();
  salvaFiltriSuStorage(); // Salva le modifiche
  _refreshTipFiltroPanel();
  applyClientiFiltriDB();
}

// ── "✦ Tutti": seleziona tutto (resetta flag nessuno) ────────
function selezionaTuttiTipFiltro(event) {
  if (event) {
    event.stopPropagation();
    event.preventDefault();
  }
  _filtroManualeNessuno = false;
  _activeFiltroKeys = new Set(_getAllKeys());
  _syncGlobalFiltroKeys();
  salvaFiltriSuStorage(); // Salva le modifiche
  _refreshTipFiltroPanel();
  applyClientiFiltriDB();
}

// ── "✕ Nessuno": deseleziona tutto, rimane nessuno finché
//    l'utente non clicca singolarmente o "Tutti"  ────────────
function deselezionaTuttiTipFiltro(event) {
  if (event) {
    event.stopPropagation();
    event.preventDefault();
  }
  _filtroManualeNessuno = true;
  _activeFiltroKeys = new Set();
  _syncGlobalFiltroKeys();
  salvaFiltriSuStorage(); // Salva le modifiche
  _refreshTipFiltroPanel();
  applyClientiFiltriDB();
}

function _refreshTipFiltroPanel() {
  const container = document.getElementById("tip-filtro-container");
  if (!container) return;
  const tmp = document.createElement("div");
  tmp.innerHTML = renderTipologieFiltroPanel();
  container.innerHTML = "";
  container.appendChild(tmp.firstChild);
  _aggiornaTipFiltroCounter();
  container.style.display = _tipFiltroPanelOpen ? "block" : "none";
}
