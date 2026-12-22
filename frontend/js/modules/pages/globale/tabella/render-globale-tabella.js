// ═══════════════════════════════════════════════════════════════
// GLOBALE-TABELLA.JS — Helper periodi ordinati, render tabella completo,
//                      esposizioni globali
// Dipende da: globale-filtri.js
// ═══════════════════════════════════════════════════════════════
// ═══════════════════════════════════════════════════════════════
// RENDER TABELLA COMPLETO (UNICA VERSIONE CANONICA)
// ═══════════════════════════════════════════════════════════════

function renderGlobaleTabella(rawData) {
  const ctx8 = { rawData: rawData };
  renderGlobaleTabellaParte1(ctx8);
  renderGlobaleTabellaParte2(ctx8);
  renderGlobaleTabellaParte3(ctx8);
  renderGlobaleTabellaParte4(ctx8);
  renderGlobaleTabellaParte5(ctx8);
}

// ═══════════════════════════════════════════════════════════════
// ESPOSIZIONE GLOBALE
// ═══════════════════════════════════════════════════════════════

window.toggleGlobTipFiltroPanel = toggleGlobTipFiltroPanel;

window.closeGlobTipFiltroPanel = closeGlobTipFiltroPanel;

window.resetGlobaleFiltri = resetGlobaleFiltri;

function attivaModalitaSelezioneGlobale(clienteId) {
  if (typeof attivaModalitaSelezione === "function") {
    attivaModalitaSelezione("globale");
  }
}

window.attivaModalitaSelezioneGlobale = attivaModalitaSelezioneGlobale;

window.resetGlobaleClienteSel = resetGlobaleClienteSel;

window.applyGlobaleFiltri = applyGlobaleFiltri;

window.applyGlobaleFiltriLocali = applyGlobaleFiltriLocali;

window.applyGlobaleFiltriDebounced = applyGlobaleFiltriDebounced;

window.navigaAdempimento = navigaAdempimento;

window.changeAnnoGlobale = changeAnnoGlobale;

window.populateGlobaleClienti = populateGlobaleClienti;

window.renderGlobaleClientiSelect = renderGlobaleClientiSelect;

window.onGlobaleClienteChange = onGlobaleClienteChange;
