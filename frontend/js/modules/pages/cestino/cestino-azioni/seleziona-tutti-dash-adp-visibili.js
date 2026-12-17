// ═══════════════════════════════════════════════════════════════
// DASHBOARD-RENDER.JS — Filtri stato/search, pannello tipologie,
//                        aggiornamento contenuto, render principale
// Dipende da: dashboard-applica.js
// ═══════════════════════════════════════════════════════════════
// ─── VISTA GLOBALE ────────────────────────────────────────────

// ─── SELEZIONE MULTIPLA CARD ADEMPIMENTO (DASHBOARD) ──────────

function selezionaTuttiDashAdpVisibili() {
  // Seleziona tutte le card attualmente visibili (dopo filtri stato/search)
  const grid = document.getElementById("dash-adp-grid");
  if (!grid) return;
  const cardNomi = Array.from(grid.querySelectorAll(".dash-adp-card"))
    .map(function (card) {
      // Il nome è nel div .dash-adp-nome
      const nomeEl = card.querySelector(".dash-adp-nome");
      return nomeEl ? nomeEl.textContent.trim() : null;
    })
    .filter(Boolean);

  const sel = _getDashSelezionati();
  cardNomi.forEach(function (nome) {
    sel.add(nome);
  });
  if (state.dashStats) updateDashboardContent(state.dashStats);
}

socket.on("res:ripristina:cestino", ({ success, error }) => {
  if (!success) alert("Errore ripristino: " + error);
});

socket.on("res:ripristina:cestino:bulk", ({ success, ok, failed, error }) => {
  if (!success) {
    alert("Errore: " + error);
    return;
  }
  if (failed && failed.length) {
    const dettagli = failed.map((f) => `• ID ${f.id}: ${f.error}`).join("\n");
    alert(
      `✅ Ripristinati: ${ok}\n❌ Falliti: ${failed.length}\n\nDettagli fallimenti:\n${dettagli}`,
    );
  }
});

socket.on("res:delete:cestino:bulk", ({ success, error }) => {
  if (!success) alert("Errore eliminazione: " + error);
});

socket.on("res:svuota:cestino", ({ success, eliminati, error }) => {
  if (!success) alert("Errore: " + error);
});

window.renderCestinoPage = renderCestinoPage;

window.applyCestinoFiltri = applyCestinoFiltri;

window.toggleFiltroTipo = toggleFiltroTipo;

window.resetFiltroTipi = resetFiltroTipi;

window.ripristinaDaCestino = ripristinaDaCestino;

window.eliminaDefinitivoCestino = eliminaDefinitivoCestino;

window.svuotaCestino = svuotaCestino;

window.ripristinaTutto = ripristinaTutto;

window.ripristinaBulk = ripristinaBulk;

window.eliminaBulk = eliminaBulk;

window.toggleSelezione = toggleSelezione;

window.toggleSelezioneAll = toggleSelezioneAll;

window.deselezionaTutti = deselezionaTutti;

// ─── FILTRI STATO / SEARCH ────────────────────────────────────

// ─── FILTRO TIPOLOGIE SU ADEMPIMENTI ─────────────────────────

// ─── AGGIORNAMENTO CONTENUTO DASHBOARD ───────────────────────

// ─── RENDER PRINCIPALE ────────────────────────────────────────

// ─── SOCKET LISTENERS ─────────────────────────────────────────

if (typeof socket !== "undefined") {
  socket.on("res:clienti_senza_adempimenti", function (data) {
    if (data.success) renderClientiSenzaAdempimenti(data.data);
  });
  socket.on("res:applica:adempimenti_a_clienti", function (data) {
    if (data.success) {
      let msg =
        "✅ Applicati " +
        data.inseriti +
        " adempimenti a " +
        data.clienti +
        " clienti";
      if (data.dettagli && data.dettagli.skipped > 0)
        msg += " — " + data.dettagli.skipped + " già esistenti";
      showNotif(msg, "success");
      socket.emit("get:stats", { anno: state.anno });
      caricaClientiSenzaAdempimenti();
    } else {
      showNotif("❌ Errore: " + (data.error || "Operazione fallita"), "error");
    }
  });

  socket.on("res:elimina:adempimenti_a_clienti", function (data) {
    if (data.success) {
      let msg =
        "🗑️ Eliminati " +
        data.eliminati +
        " record da " +
        data.clienti +
        " clienti";
      if (data.nonTrovati > 0)
        msg += " (" + data.nonTrovati + " già assenti, ignorati)";
      showNotif(msg, "success");
      socket.emit("get:stats", { anno: state.anno });
      caricaClientiSenzaAdempimenti();
    } else {
      showNotif(
        "❌ Errore eliminazione: " + (data.error || "Operazione fallita"),
        "error",
      );
    }
  });
}

// ─── ESPOSIZIONE GLOBALE ──────────────────────────────────────

window.caricaClientiSenzaAdempimenti = caricaClientiSenzaAdempimenti;

window.goVistaGlobaleAdp = goVistaGlobaleAdp;

window.toggleDashAdpCard = toggleDashAdpCard;

window.selezionaTuttiDashAdpVisibili = selezionaTuttiDashAdpVisibili;

window.clearDashAdpSelezione = clearDashAdpSelezione;

window.apriVistaGlobaleDaSelezione = apriVistaGlobaleDaSelezione;

window.onDashFiltroStatoAdp = onDashFiltroStatoAdp;
