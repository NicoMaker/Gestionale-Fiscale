function renderSintesiTabellaParte3(ctx15) {
  if (!ctx15.clientiVisibili.length || !ctx15.columns.length) {
    const msgVuoto = !ctx15.columns.length
      ? "Nessun adempimento selezionato — usa il filtro in alto o clicca ⟳ Tutti"
      : ctx15.statoFiltriAttivi.length > 0
        ? "Nessun cliente ha adempimenti nello stato selezionato per " +
          state.anno
        : "Nessun cliente corrisponde ai filtri attivi per " + state.anno;
    ctx15.bodyHtml =
      '<div class="empty">' +
      '<div class="empty-icon">🧮</div>' +
      '<p style="font-size:15px">' +
      msgVuoto +
      "</p>" +
      '<button class="btn btn-sm btn-primary" onclick="resetSintesiFiltri()" style="margin-top:12px">⟳ Rimuovi filtri</button>' +
      (ctx15.statoFiltriAttivi.length > 0
        ? '<button class="btn btn-sm btn-secondary" onclick="resetSintesiStatoFiltro()" style="margin-top:12px;margin-left:8px">✕ Solo filtro stato</button>'
        : "") +
      "</div>";
  } else {
    const ctx16 = {};
    renderSintesiTabellaParte12(ctx16, ctx15);
    renderSintesiTabellaParte22(ctx16, ctx15);
    renderSintesiTabellaParte32(ctx16, ctx15);
  }
}

function renderSintesiTabellaParte4(ctx15) {
  // Salva la posizione di scroll PRIMA di rigenerare l'HTML: dopo una
  // modifica (salvataggio dal modal) la tabella viene ridisegnata e il
  // browser altrimenti riporta la pagina in cima, facendo perdere il
  // pannello di dettaglio aperto.
  const _prevScrollTop = ctx15.container.scrollTop;
  const _prevWinY = window.scrollY || 0;
  const _prevWrap = ctx15.container.querySelector(".sint-table-wrap");
  const _prevScrollLeft = _prevWrap ? _prevWrap.scrollLeft : 0;
  const _prevWrapTop = _prevWrap ? _prevWrap.scrollTop : 0;

  ctx15.container.innerHTML =
    ctx15.headerCard +
    ctx15.legend +
    ctx15.bodyHtml +
    '<div id="sint-dettaglio"></div>';

  if (state.sintesiActiveCellKey) {
    const parts = state.sintesiActiveCellKey.split("|");
    _renderSintesiDettaglio(parseInt(parts[0]), parseInt(parts[1]));
  }

  // Ripristina la posizione: si resta sull'adempimento modificato
  const _newWrap = ctx15.container.querySelector(".sint-table-wrap");
  if (_newWrap) {
    _newWrap.scrollLeft = _prevScrollLeft;
    _newWrap.scrollTop = _prevWrapTop;
  }
  ctx15.container.scrollTop = _prevScrollTop;
  if (_prevWinY) window.scrollTo(window.scrollX || 0, _prevWinY);

  // Dopo il ridisegno (salvataggio): la tabella si posiziona sulla riga
  // del cliente modificato e il dettaglio evidenzia il periodo modificato
  if (
    state.sintesiEditedPeriodoId &&
    typeof sintesiScrollToEdited === "function"
  ) {
    if (typeof sintesiFocusTabellaCella === "function")
      sintesiFocusTabellaCella(state.sintesiFocusCellKey);
    state.sintesiFocusCellKey = null;
    sintesiScrollToEdited(true);
  }
}

function renderSintesiTabella() {
  const ctx15 = {};
  renderSintesiTabellaFunzioni1(ctx15);
  const esito8 = renderSintesiTabellaParte1(ctx15);
  if (esito8 && "v" in esito8) return esito8.v;
  renderSintesiTabellaParte2(ctx15);
  renderSintesiTabellaParte3(ctx15);
  renderSintesiTabellaParte4(ctx15);
}

// ═══════════════════════════════════════════════════════════════
// DETTAGLIO PERIODI
// ═══════════════════════════════════════════════════════════════
