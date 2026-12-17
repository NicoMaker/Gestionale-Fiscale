function setApplicaModalita(m) {
  _applicaModalita = m;
  const btnIns = document.getElementById("applica-mode-inserisci");
  const btnEl = document.getElementById("applica-mode-elimina");

  // ⭐ Usa la classe "attivo" (già definita in CSS con stili !important)
  // invece di stili inline, che venivano sovrascritti dalla regola di base
  // #applica-mode-inserisci/#applica-mode-elimina { ... !important } e quindi
  // non si vedeva mai il cambio di colore al click.
  if (btnIns) btnIns.classList.toggle("attivo", m === "inserisci");
  if (btnEl) btnEl.classList.toggle("attivo", m === "elimina");

  const btnApplica = document.getElementById("btn-esegui-applica");
  if (btnApplica) {
    if (!m) {
      // Nessuna modalità scelta: bottone disabilitato e neutro
      btnApplica.textContent = "⬆ Scegli modalità sopra";
      btnApplica.style.background = "var(--surface3)";
      btnApplica.style.borderColor = "var(--border)";
      btnApplica.style.color = "var(--text3)";
      btnApplica.disabled = true;
    } else if (m === "elimina") {
      btnApplica.textContent = "🗑️ Elimina da Clienti Selezionati";
      btnApplica.style.background = "var(--red)";
      btnApplica.style.borderColor = "var(--red)";
      btnApplica.style.color = "#fff";
      btnApplica.disabled = false;
    } else {
      btnApplica.textContent = "📋 Applica a Clienti Selezionati";
      btnApplica.style.background = "";
      btnApplica.style.borderColor = "";
      btnApplica.style.color = "";
      btnApplica.disabled = false;
    }
  }

  const infoBox = document.querySelector("#modal-applica-adempimenti .infobox");
  if (infoBox) {
    if (!m) {
      infoBox.innerHTML =
        "👆 Scegli prima la modalità: <strong>Inserisci</strong> per aggiungere adempimenti ai clienti, oppure <strong>Elimina</strong> per rimuoverli.";
      infoBox.style.background = "var(--surface2)";
      infoBox.style.borderColor = "var(--border)";
      infoBox.style.color = "var(--text2)";
    } else if (m === "elimina") {
      infoBox.innerHTML =
        "🗑️ Seleziona adempimenti e clienti: verranno eliminati solo quelli già presenti. Se un cliente non ha quell'adempimento viene ignorato.";
      infoBox.style.background =
        "color-mix(in srgb, var(--red) 3%, transparent)";
      infoBox.style.borderColor =
        "color-mix(in srgb, var(--red) 27%, transparent)";
      infoBox.style.color = "var(--red)";
    } else {
      infoBox.innerHTML =
        "✅ Seleziona uno o più adempimenti e uno o più clienti.<br>📌 Gli adempimenti già presenti vengono conservati.";
      infoBox.style.background = "";
      infoBox.style.borderColor = "";
      infoBox.style.color = "";
    }
  }
}

function apriApplicaAdempimentiPerVuoti() {
  socket.emit("get:clienti_senza_adempimenti", { anno: state.anno });
  socket.once("res:clienti_senza_adempimenti", function (data) {
    if (data.success && data.data && data.data.length > 0) {
      const clientiVuotiIds = data.data.map(function (c) {
        return c.id;
      });
      // Ricarica sempre i dati freschi dal server (vedi openApplicaAdempimenti)
      socket.emit("get:adempimenti");
      socket.once("res:adempimenti", function (adpData) {
        if (adpData.success) {
          state.adempimenti = adpData.data;
          apriModalConPreselezione(clientiVuotiIds);
        }
      });
    } else {
      showNotif("Nessun cliente senza adempimenti da assegnare", "info");
    }
  });
}

function apriModalConPreselezione(clientiVuotiIds) {
  socket.emit("get:clienti", { anno: state.anno });
  socket.once("res:clienti", function (data) {
    if (data.success) {
      state.clienti = data.data;
      renderApplicaAdempimentiModal();
      renderApplicaClientiList();
      setTimeout(function () {
        document
          .querySelectorAll(".applica-cliente-checkbox")
          .forEach(function (cb) {
            if (clientiVuotiIds.indexOf(parseInt(cb.value)) !== -1)
              cb.checked = true;
          });
        const infoBox = document.querySelector(
          "#modal-applica-adempimenti .infobox",
        );
        if (infoBox) {
          infoBox.innerHTML =
            "✅ <strong>" +
            clientiVuotiIds.length +
            '</strong> clienti senza adempimenti preselezionati.<br>📌 Scegli gli adempimenti da assegnare e premi "Applica".';
          infoBox.style.background =
            "color-mix(in srgb, var(--orange) 9%, transparent)";
          infoBox.style.borderColor = "var(--orange)";
          infoBox.style.color = "var(--orange)";
        }
      }, 100);
      document.getElementById("applica-adempimenti-anno").value = state.anno;
      openModal("modal-applica-adempimenti");
    }
  });
}
