function toggleSelezione(id) {
  if (cestinoSelezione.has(id)) cestinoSelezione.delete(id);
  else cestinoSelezione.add(id);
  const container = document.getElementById("cestino-content");
  if (container) renderCestinoTabella(container, getCestinoDataFiltrato());
}

function toggleSelezioneAll(checked) {
  const visible = getCestinoDataFiltrato();
  if (checked) visible.forEach((i) => cestinoSelezione.add(i.id));
  else visible.forEach((i) => cestinoSelezione.delete(i.id));
  const container = document.getElementById("cestino-content");
  if (container) renderCestinoTabella(container);
}

function deselezionaTutti() {
  cestinoSelezione.clear();
  const container = document.getElementById("cestino-content");
  if (container) renderCestinoTabella(container, getCestinoDataFiltrato());
}

// ── Ripristino singolo ─────────────────────────────────────────
function ripristinaDaCestino(id) {
  if (!confirm("Vuoi ripristinare questo elemento?")) return;
  socket.emit("ripristina:cestino", { id });
}

// ── Elimina singolo ───────────────────────────────────────────
function eliminaDefinitivoCestino(id) {
  if (
    !confirm(
      "Eliminare definitivamente questo elemento? L'operazione non è reversibile.",
    )
  )
    return;
  socket.emit("delete:cestino_item", { id });
}

// ── Ripristina tutto ──────────────────────────────────────────
function ripristinaTutto() {
  const visibili = getCestinoDataFiltrato();
  const ripristinabili = visibili.filter(isRipristinabile);
  if (!ripristinabili.length) {
    alert("Nessun elemento ripristinabile tra quelli visibili.");
    return;
  }
  const nonRipristinabili = visibili.length - ripristinabili.length;
  const hasFiltro = cestinoFiltro.tabelle.size > 0 || cestinoFiltro.search;
  let msg = hasFiltro
    ? `Ripristinare i ${ripristinabili.length} elementi visibili (filtrati)?`
    : `Ripristinare tutti i ${ripristinabili.length} elementi ripristinabili?`;
  if (nonRipristinabili > 0) {
    msg += `\n\n⚠️ ${nonRipristinabili} element${nonRipristinabili === 1 ? "o" : "i"} non verr${nonRipristinabili === 1 ? "à" : "anno"} ripristinato (dipendenze mancanti, es. cliente o adempimento già eliminato).`;
  }
  if (!confirm(msg)) return;
  socket.emit("ripristina:cestino:bulk", {
    ids: ripristinabili.map((i) => i.id),
  });
}

// ── Ripristina bulk (selezione) ───────────────────────────────
function ripristinaBulk() {
  const selezionati = cestinoData.filter((i) => cestinoSelezione.has(i.id));
  const ripristinabili = selezionati.filter(isRipristinabile);
  const nonRipristinabili = selezionati.length - ripristinabili.length;
  if (!ripristinabili.length) {
    alert("Nessuno degli elementi selezionati è ripristinabile.");
    return;
  }
  let msg = `Ripristinare ${ripristinabili.length} element${ripristinabili.length === 1 ? "o" : "i"} selezionat${ripristinabili.length === 1 ? "o" : "i"}?`;
  if (nonRipristinabili > 0) {
    msg += `\n\n⚠️ ${nonRipristinabili} element${nonRipristinabili === 1 ? "o" : "i"} verr${nonRipristinabili === 1 ? "à" : "anno"} saltato (dipendenze mancanti).`;
  }
  if (!confirm(msg)) return;
  socket.emit("ripristina:cestino:bulk", {
    ids: ripristinabili.map((i) => i.id),
  });
}

// ── Elimina bulk (selezione) ──────────────────────────────────
function eliminaBulk() {
  const ids = Array.from(cestinoSelezione);
  if (!ids.length) return;
  if (
    !confirm(
      `Eliminare definitivamente ${ids.length} element${ids.length === 1 ? "o" : "i"} selezionat${ids.length === 1 ? "o" : "i"}? L'operazione non è reversibile.`,
    )
  )
    return;
  socket.emit("delete:cestino:bulk", { ids });
  cestinoSelezione.clear();
}

// ── Svuota cestino ────────────────────────────────────────────
function svuotaCestino() {
  const visibili = getCestinoDataFiltrato();
  const hasFiltro = cestinoFiltro.tabelle.size > 0 || cestinoFiltro.search;

  if (!visibili.length) {
    alert(
      hasFiltro
        ? "Nessun elemento visibile da eliminare."
        : "Il cestino è già vuoto.",
    );
    return;
  }

  if (hasFiltro) {
    if (
      !confirm(
        `Eliminare definitivamente i ${visibili.length} elementi visibili? L'operazione non è reversibile.`,
      )
    )
      return;
    socket.emit("delete:cestino:bulk", { ids: visibili.map((i) => i.id) });
    cestinoSelezione.clear();
  } else {
    if (
      !confirm(
        `Eliminare definitivamente tutti i ${cestinoData.length} elementi nel cestino? L'operazione non è reversibile.`,
      )
    )
      return;
    socket.emit("svuota:cestino");
  }
}

function escapeHtml(str) {
  if (!str) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
