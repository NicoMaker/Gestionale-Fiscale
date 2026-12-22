function stampaPaginaBiancaParte2(ctx11) {
  ctx11.printDoc.write(
    stampaPaginaBiancaHtml1(ctx11) + stampaPaginaBiancaHtml2(ctx11),
  );
}

function stampaPaginaBiancaParte3(ctx11) {
  ctx11.printDoc.close();

  // Attende il caricamento del frame poi apre subito la finestra di stampa nativa
  ctx11.printFrame.onload = () => {
    ctx11.printFrame.contentWindow.focus();
    ctx11.printFrame.contentWindow.print();
  };
  // Fallback nel caso onload non scatti (contenuto già pronto)
  setTimeout(() => {
    ctx11.printFrame.contentWindow.focus();
    ctx11.printFrame.contentWindow.print();
  }, 150);

  // Rimuove il frame dopo la stampa (o dopo un timeout di sicurezza)
  const cleanupFrame = () => {
    if (ctx11.printFrame && ctx11.printFrame.parentNode)
      ctx11.printFrame.remove();
  };
  if (ctx11.printFrame.contentWindow) {
    ctx11.printFrame.contentWindow.onafterprint = cleanupFrame;
  }
  setTimeout(cleanupFrame, 5000);
}

// ═══════════════════════════════════════════════════════════════
// FUNZIONE STAMPA PER LA PAGINA BIANCA
// ═══════════════════════════════════════════════════════════════
function stampaPaginaBianca() {
  const ctx11 = {};
  const esito5 = stampaPaginaBiancaParte1(ctx11);
  if (esito5 && "v" in esito5) return esito5.v;
  stampaPaginaBiancaParte2(ctx11);
  stampaPaginaBiancaParte3(ctx11);
}

// ═══════════════════════════════════════════════════════════════
// SETUP SOCKET LISTENERS
// ═══════════════════════════════════════════════════════════════
function setupPaginaBiancaSocketListeners() {
  if (typeof socket === "undefined") return;
  if (paginaBiancaListenersRegistered) return;

  socket.on("res:pagina_bianca", ({ success, data }) => {
    if (success && state.page === "pagina_bianca") {
      renderPaginaBiancaList(data);
    }
  });

  socket.on("res:create:pagina_bianca", ({ success }) => {
    if (success && state.page === "pagina_bianca") {
      filterPaginaBianca();
      showNotif("Nota creata con successo", "success");
    } else if (success) {
      showNotif("Nota creata con successo", "success");
    }
  });

  socket.on("res:update:pagina_bianca", ({ success }) => {
    if (success && state.page === "pagina_bianca") {
      filterPaginaBianca();
      showNotif("Nota aggiornata", "success");
    } else if (success) {
      showNotif("Nota aggiornata", "success");
    }
  });

  socket.on("res:delete:pagina_bianca", ({ success }) => {
    if (success && state.page === "pagina_bianca") {
      filterPaginaBianca();
      showNotif("Nota eliminata", "success");
    } else if (success) {
      showNotif("Nota eliminata", "success");
    }
  });

  socket.on("res:delete:pagina_bianca:bulk", ({ success }) => {
    if (success && state.page === "pagina_bianca") {
      filterPaginaBianca();
    }
  });

  socket.on("broadcast:pagina_bianca_updated", () => {
    if (
      state.page === "pagina_bianca" &&
      typeof filterPaginaBianca === "function"
    )
      filterPaginaBianca();
  });

  paginaBiancaListenersRegistered = true;
}

// ═══════════════════════════════════════════════════════════════
// FUNZIONI PER LA RICERCA CLIENTI NEL DROPDOWN (FILTRO PAGINA)
// ═══════════════════════════════════════════════════════════════
function filterClientiSelect(searchTerm) {
  const select = document.getElementById("pb-filtro-cliente-select");
  if (!select || !state.clienti) return;

  const searchLower = (searchTerm || "").toLowerCase().trim();
  const options = select.querySelectorAll("option");
  let visibleCount = 0;

  options.forEach((opt) => {
    if (opt.value === "") {
      opt.style.display = "";
      opt.style.backgroundColor = "";
      return;
    }
    const text = (opt.textContent || "").toLowerCase();
    if (searchLower === "" || text.includes(searchLower)) {
      opt.style.display = "";
      opt.style.backgroundColor = "";
      visibleCount++;
    } else {
      opt.style.display = "none";
      opt.style.backgroundColor = "#ffcccc";
    }
  });

  if (visibleCount === 1 && searchLower !== "" && select.value === "") {
    for (let i = 0; i < options.length; i++) {
      const opt = options[i];
      if (opt.value !== "" && opt.style.display !== "none") {
        select.value = opt.value;
        onPaginaBiancaClienteSelectChange();
        break;
      }
    }
  }

  // Riporta sempre lo scroll della lista in cima dopo il filtraggio
  select.scrollTop = 0;
}
