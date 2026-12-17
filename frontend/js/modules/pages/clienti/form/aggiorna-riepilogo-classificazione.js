function aggiornaRiepilogoClassificazione() {
  const box = document.getElementById("cliente-riepilogo-box");
  const content = document.getElementById("riepilogo-classificazione");
  if (!box || !content) return;
  const tipCodice = _getTipologiaCodice();
  const tip = (state.tipologie || []).find((t) => t.codice === tipCodice);
  const cfg = _cfg();
  const col2 = document.getElementById("c-col2")?.value || "";
  const col3 = document.getElementById("c-col3")?.value || "";
  const col4 = document.getElementById("c-col4")?.value || "";
  const annPer = (cfg.periodicitaAnnuale || []).map((p) => p.value);
  const col4Eff = annPer.includes(col3) ? annPer[0] || "annuale" : col4;
  const tipColor = (cfg.tipologie || {})[tipCodice]?.color || "var(--accent)";

  // --- Aggiorna badge tipologia e colore bordo box ---
  const badge = document.getElementById("riepilogo-tip-badge");
  if (badge) {
    if (tip && tipColor) {
      const tipInfo = (cfg.tipologie || {})[tipCodice] || {};
      badge.style.display = "";
      badge.style.color = tipColor;
      badge.style.background = tipColor + "18";
      badge.style.borderColor = tipColor + "66";
      badge.innerHTML = `<span class="tip-badge-icon">${tipInfo.icon || "📋"}</span><span class="tip-badge-code">${tip.codice}</span><span class="tip-badge-desc">— ${tip.nome}</span>`;
    } else {
      badge.style.display = "none";
      badge.innerHTML = "";
    }
  }
  // Aggiorna border-left del box col colore tipologia
  if (tipColor && tip) {
    box.style.borderLeftColor = tipColor;
  } else {
    box.style.borderLeftColor = "";
  }

  let chips = [];
  if (col2) {
    const opt = COL2_OPTIONS[tipCodice]?.find((o) => o.value === col2);
    if (opt)
      chips.push(
        `<div class="riepilogo-chip"><span class="chip-label">Sottocategoria:</span><span class="chip-value">${opt.label}</span></div>`,
      );
  }
  if (col3)
    chips.push(
      `<div class="riepilogo-chip"><span class="chip-label">Regime:</span><span class="chip-value">${col3}</span></div>`,
    );
  if (col4Eff) {
    const perObj = [
      ...(cfg.periodicitaIva || []),
      ...(cfg.periodicitaAnnuale || []),
    ].find((p) => p.value === col4Eff);
    chips.push(
      `<div class="riepilogo-chip"><span class="chip-label">Periodicità:</span><span class="chip-value">${perObj ? perObj.label : col4Eff}</span></div>`,
    );
  }
  if (tip) {
    content.innerHTML = chips.join("");
    box.style.display = "";
  } else box.style.display = "none";
}

function validaClassificazioneCliente() {
  const tipologia = document.getElementById("c-tipologia").value;
  if (!tipologia) {
    showNotif("La Tipologia è obbligatoria", "error");
    document.getElementById("c-tipologia").focus();
    return false;
  }
  const col2Wrap = document.getElementById("wrap-col2");
  const col3Wrap = document.getElementById("wrap-col3");
  const col4Wrap = document.getElementById("wrap-col4");
  if (col2Wrap && col2Wrap.style.display !== "none")
    if (!document.getElementById("c-col2").value) {
      showNotif("La Sottocategoria è obbligatoria", "error");
      document.getElementById("c-col2").focus();
      return false;
    }
  if (col3Wrap && col3Wrap.style.display !== "none")
    if (!document.getElementById("c-col3").value) {
      showNotif("Il Regime è obbligatorio", "error");
      document.getElementById("c-col3").focus();
      return false;
    }
  const col3Val = document.getElementById("c-col3")?.value || "";
  const cfg = _cfg();
  const annPer = (cfg.periodicitaAnnuale || []).map((p) => p.value);
  if (
    !annPer.includes(col3Val) &&
    col4Wrap &&
    col4Wrap.style.display !== "none"
  )
    if (!document.getElementById("c-col4").value) {
      showNotif("La Periodicità è obbligatoria", "error");
      document.getElementById("c-col4").focus();
      return false;
    }
  return true;
}

function onTipologiaChange() {
  const col2Sel = document.getElementById("c-col2");
  if (col2Sel) col2Sel.value = "";
  const col3Sel = document.getElementById("c-col3");
  if (col3Sel) col3Sel.value = "";
  _nascondiCol4();
  const badge = document.getElementById("col4-forfettario-badge");
  if (badge) badge.style.display = "none";

  // Ensure JSON data is loaded before updating columns
  if (_cfg() && _cfg().percorsi) {
    aggiornaColonneCliente();
  } else {
    // If JSON is not ready, wait and try again
    setTimeout(() => {
      if (_cfg() && _cfg().percorsi) {
        aggiornaColonneCliente();
      }
    }, 100);
  }
}

function onCol2Change() {
  const col2Val = document.getElementById("c-col2")?.value || "";
  lastClienteFormValues.col2 = col2Val;
  const col3Sel = document.getElementById("c-col3");
  if (col3Sel) col3Sel.value = "";
  // Nascondi il badge forfettario quando cambia col2
  const badge = document.getElementById("col4-forfettario-badge");
  if (badge) badge.style.display = "none";
  aggiornaColonneCliente();
}

function onCol3Change() {
  const tipCodice = _getTipologiaCodice();
  const col2Val = document.getElementById("c-col2")?.value || "";
  const col3Val = document.getElementById("c-col3")?.value || "";
  lastClienteFormValues.col2 = col2Val;
  lastClienteFormValues.col3 = col3Val;
  _aggiornaCol3(tipCodice, col2Val);
  _aggiornCol4BasedOnCol3(tipCodice, col3Val);
  aggiornaRiepilogoClassificazione();
}
