(function () {
  "use strict";

  const mount = document.getElementById("assistant-mount");
  if (!mount) return;

  const history = [];
  const pageLabels = {
    dashboard: "Dashboard",
    clienti: "Clienti",
    scadenzario: "Scadenzario cliente",
    scadenzario_globale: "Vista globale",
    sintesi: "Sintesi adempimenti",
    adempimenti: "Adempimenti",
    tipologie: "Tipologie clienti",
    appunti: "Scadenze studio",
    pagina_bianca: "Note e documenti",
    cestino: "Cestino",
    scorciatoie: "Scorciatoie",
  };
  const pageByEntity = {
    clienti: "clienti",
    configurazioni: "clienti",
    scadenze: "scadenzario_globale",
    adempimenti: "adempimenti",
    appunti: "appunti",
    note: "pagina_bianca",
    tipologie: "tipologie",
    sottotipologie: "tipologie",
    cestino: "cestino",
  };

  mount.innerHTML = `
    <button class="assistant-launcher" id="assistant-launcher" type="button" aria-controls="assistant-panel" aria-expanded="false">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H11l-5.5 4v-4.2A2.5 2.5 0 0 1 4 13.5z"/><path d="M8 8h8M8 11.5h5"/></svg>
      <span>Chiedi al gestionale</span>
    </button>
    <section class="assistant-panel" id="assistant-panel" role="region" aria-label="Assistente del gestionale" hidden>
      <header class="assistant-panel-header">
        <div class="assistant-panel-brand">
          <span class="assistant-panel-kicker">GESTIONALE FISCALE</span>
          <div class="assistant-panel-title">Assistente</div>
        </div>
        <div class="assistant-header-actions">
          <button class="assistant-icon-button" id="assistant-clear" type="button" aria-label="Nuova conversazione">Nuova chat</button>
          <button class="assistant-icon-button" id="assistant-close" type="button" aria-label="Chiudi assistente">Chiudi</button>
        </div>
      </header>
      <div class="assistant-privacy">
        I messaggi e le ultime battute vengono inviati a Vercel AI Gateway per interpretare la richiesta. I record trovati restano nel gestionale e non vengono inviati al modello.
        <label class="assistant-consent-label"><input id="assistant-consent" type="checkbox"><span>Ho letto e acconsento all’invio del testo della chat per l’elaborazione.</span></label>
      </div>
      <details class="assistant-guide">
        <summary>Come si usa l’assistente</summary>
        <div class="assistant-guide-content">
          <p><strong>1. Scrivi una richiesta</strong> in modo semplice, ad esempio: “Apri Clienti”, “Mostrami gli adempimenti aperti” o “Riepiloga le scadenze di Rossi”.</p>
          <p><strong>2. Controlla la risposta.</strong> Per le ricerche puoi consultare i risultati e aprire la sezione relativa; se ci sono altri record, usa “Carica altri risultati”.</p>
          <p><strong>3. Conferma le operazioni.</strong> Le modifiche vengono prima proposte: verifica i dettagli e premi “Conferma e applica” solo se sono corretti. Puoi sempre annullare.</p>
          <p>Per iniziare, seleziona il consenso all’invio del testo della chat. Usa “Nuova chat” per ricominciare e “Chiudi” per terminare.</p>
        </div>
      </details>
      <div class="assistant-messages" id="assistant-messages" role="log" aria-live="polite" aria-relevant="additions text">
        <div class="assistant-welcome" id="assistant-welcome">
          <div class="assistant-welcome-title">Cosa vuoi fare?</div>
          <div class="assistant-welcome-copy">Puoi cercare dati, chiedere un riepilogo, aprire una sezione o preparare un’operazione da confermare.</div>
          <div class="assistant-suggestions">
            <button class="assistant-suggestion" type="button" data-prompt="Apri la sezione Clienti">Apri Clienti</button>
            <button class="assistant-suggestion" type="button" data-prompt="Mostrami gli adempimenti ancora da fare quest’anno">Adempimenti aperti</button>
            <button class="assistant-suggestion" type="button" data-prompt="Fammi un riepilogo del gestionale">Riepilogo</button>
          </div>
        </div>
      </div>
      <form class="assistant-composer" id="assistant-form">
        <label class="sr-only" for="assistant-input">Scrivi cosa vuoi fare nel gestionale</label>
        <textarea id="assistant-input" rows="1" maxlength="2000" placeholder="Cerca, chiedi o descrivi un’operazione…" required></textarea>
        <button class="assistant-send" id="assistant-send" type="submit">Invia</button>
      </form>
    </section>
  `;

  const launcher = document.getElementById("assistant-launcher");
  const panel = document.getElementById("assistant-panel");
  const messages = document.getElementById("assistant-messages");
  const input = document.getElementById("assistant-input");
  const sendButton = document.getElementById("assistant-send");
  const consent = document.getElementById("assistant-consent");
  const form = document.getElementById("assistant-form");

  function togglePanel(open) {
    panel.hidden = !open;
    launcher.setAttribute("aria-expanded", String(open));
    if (open) input.focus();
    else launcher.focus();
  }

  function addMessage(role, text, className) {
    const message = document.createElement("div");
    message.className = `assistant-message assistant-message-${role}${className ? ` ${className}` : ""}`;
    const label = document.createElement("div");
    label.className = "assistant-message-label";
    label.textContent = role === "user" ? "TU" : "ASSISTENTE";
    const content = document.createElement("div");
    content.className = "assistant-message-text";
    content.textContent = text;
    message.append(label, content);
    messages.appendChild(message);
    messages.scrollTop = messages.scrollHeight;
    return message;
  }

  function addStatus(text, isError) {
    const status = document.createElement("div");
    status.className = isError ? "assistant-error" : "assistant-empty";
    status.setAttribute("role", isError ? "alert" : "status");
    status.textContent = text;
    messages.appendChild(status);
    messages.scrollTop = messages.scrollHeight;
    return status;
  }

  function formatValue(value) {
    if (value === null || value === undefined || value === "") return "—";
    if (typeof value === "boolean") return value ? "Sì" : "No";
    if (value === 1) return "Sì";
    if (value === 0) return "No";
    return String(value);
  }

  function appendResultRows(body, rows, columns) {
    rows.forEach((row) => {
      const tr = document.createElement("tr");
      columns.forEach((column) => {
        const td = document.createElement("td");
        td.textContent = formatValue(row[column]);
        tr.appendChild(td);
      });
      body.appendChild(tr);
    });
  }

  function appendNavigationButton(parent, page) {
    if (!pageLabels[page]) return;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "assistant-quiet-button";
    button.textContent = `Apri ${pageLabels[page]}`;
    button.addEventListener("click", () => {
      const navItem = document.querySelector(`.nav-item[data-page="${page}"]`);
      if (navItem) navItem.click();
      togglePanel(false);
    });
    parent.appendChild(button);
  }

  function appendResult(result) {
    if (!result || !Array.isArray(result.rows)) return;
    const card = document.createElement("section");
    card.className = "assistant-result assistant-print-selected";
    card.setAttribute("aria-label", result.label || "Risultati della ricerca");
    const title = document.createElement("div");
    title.className = "assistant-result-title";
    title.textContent = result.label || "Risultati";
    card.appendChild(title);

    let columns = [];
    let body = null;
    if (!result.rows.length) {
      const empty = document.createElement("p");
      empty.className = "assistant-empty";
      empty.textContent = "Nessun record corrisponde ai criteri richiesti.";
      card.appendChild(empty);
    } else {
      const wrap = document.createElement("div");
      wrap.className = "assistant-table-wrap";
      const table = document.createElement("table");
      table.className = "assistant-table";
      columns = Object.keys(result.rows[0]);
      const head = document.createElement("thead");
      const headingRow = document.createElement("tr");
      columns.forEach((column) => {
        const cell = document.createElement("th");
        cell.scope = "col";
        cell.textContent = column.replaceAll("_", " ");
        headingRow.appendChild(cell);
      });
      head.appendChild(headingRow);
      body = document.createElement("tbody");
      appendResultRows(body, result.rows, columns);
      table.append(head, body);
      wrap.appendChild(table);
      card.appendChild(wrap);
    }

    let footnote = null;
    if (result.truncated) {
      footnote = document.createElement("p");
      footnote.className = "assistant-result-footnote";
      footnote.textContent = `Mostrati ${result.rows.length} risultati. Carica gli altri per consultare l’intero archivio.`;
      card.appendChild(footnote);
    }

    const actions = document.createElement("div");
    actions.className = "assistant-result-actions";
    const printButton = document.createElement("button");
    printButton.type = "button";
    printButton.className = "assistant-quiet-button";
    printButton.textContent = "Stampa risultati";
    printButton.addEventListener("click", () => {
      document.querySelectorAll(".assistant-print-selected").forEach((node) => node.classList.remove("assistant-print-selected"));
      card.classList.add("assistant-print-selected");
      document.body.classList.add("assistant-print-mode");
      window.addEventListener("afterprint", () => document.body.classList.remove("assistant-print-mode"), { once: true });
      window.print();
    });
    actions.appendChild(printButton);
    const currentResultPage = pageByEntity[result.entity];
    if (currentResultPage) appendNavigationButton(actions, currentResultPage);
    if (result.truncated && body && result.continuation) {
      let nextOffset = result.nextOffset;
      let hasMore = true;
      const loadMore = document.createElement("button");
      loadMore.type = "button";
      loadMore.className = "assistant-quiet-button";
      loadMore.textContent = "Carica altri risultati";
      loadMore.addEventListener("click", async () => {
        loadMore.disabled = true;
        try {
          const response = await fetch("/api/assistant/search-more", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ...result.continuation, offset: nextOffset }),
            credentials: "same-origin",
          });
          const data = await response.json();
          if (!response.ok) throw new Error(data.error || "Impossibile caricare altri risultati.");
          appendResultRows(body, data.result.rows, columns);
          nextOffset = data.result.nextOffset;
          hasMore = data.result.truncated;
          footnote.textContent = hasMore
            ? `Mostrati ${nextOffset} risultati. Carica gli altri per consultare l’intero archivio.`
            : `Archivio consultato: ${nextOffset} risultati.`;
          if (hasMore) loadMore.disabled = false;
          else loadMore.remove();
          messages.scrollTop = messages.scrollHeight;
        } catch (error) {
          loadMore.disabled = false;
          footnote.textContent = error.message || "Impossibile caricare altri risultati.";
        }
      });
      actions.appendChild(loadMore);
    }
    card.appendChild(actions);
    messages.appendChild(card);
    messages.scrollTop = messages.scrollHeight;
  }

  function appendProposal(proposal) {
    const card = document.createElement("section");
    card.className = "assistant-action-card";
    const title = document.createElement("div");
    title.className = "assistant-action-title";
    title.textContent = proposal.permanent ? "Conferma eliminazione definitiva" : proposal.destructive ? "Conferma eliminazione" : "Conferma operazione";
    const description = document.createElement("p");
    description.className = "assistant-action-description";
    description.textContent = proposal.description;
    const actions = document.createElement("div");
    actions.className = "assistant-result-actions";
    const confirmButton = document.createElement("button");
    confirmButton.className = "assistant-confirm-button";
    confirmButton.type = "button";
    confirmButton.textContent = proposal.permanent ? "Conferma eliminazione definitiva" : proposal.destructive ? "Conferma eliminazione" : "Conferma e applica";
    const cancelButton = document.createElement("button");
    cancelButton.className = "assistant-quiet-button";
    cancelButton.type = "button";
    cancelButton.textContent = "Annulla";
    confirmButton.addEventListener("click", async () => {
      confirmButton.disabled = true;
      cancelButton.disabled = true;
      try {
        const response = await fetch("/api/assistant/confirm", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token: proposal.token }),
          credentials: "same-origin",
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Operazione non riuscita.");
        card.replaceChildren();
        const success = document.createElement("p");
        success.className = "assistant-success";
        success.setAttribute("role", "status");
        success.textContent = data.message;
        card.appendChild(success);
        history.push({ role: "assistant", content: data.message });
        if (history.length > 12) history.splice(0, history.length - 12);
      } catch (error) {
        card.replaceChildren();
        const failure = document.createElement("p");
        failure.className = "assistant-error";
        failure.setAttribute("role", "alert");
        failure.textContent = error.message;
        card.appendChild(failure);
      }
    });
    cancelButton.addEventListener("click", () => {
      card.remove();
      addStatus("Operazione annullata. Nessuna modifica è stata applicata.");
    });
    actions.append(confirmButton, cancelButton);
    card.append(title, description, actions);
    messages.appendChild(card);
    messages.scrollTop = messages.scrollHeight;
  }

  async function submitMessage(text) {
    if (!consent.checked) {
      addStatus("Per continuare, leggi l’informativa e seleziona la casella di consenso.", true);
      consent.focus();
      return;
    }
    const cleanText = String(text || "").trim();
    if (!cleanText) return;

    document.getElementById("assistant-welcome")?.remove();
    addMessage("user", cleanText);
    input.value = "";
    sendButton.disabled = true;
    const pending = addStatus("Sto interpretando la richiesta…");
    const activePage = document.querySelector(".nav-item.active")?.dataset.page || "";
    try {
      const response = await fetch("/api/assistant/message", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: cleanText, history: history.slice(-6), currentPage: activePage, consent: consent.checked }),
        credentials: "same-origin",
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "La richiesta non è riuscita.");
      pending.remove();
      addMessage("assistant", data.reply || "Richiesta elaborata.");
      history.push({ role: "user", content: cleanText }, { role: "assistant", content: data.reply || "" });
      if (history.length > 12) history.splice(0, history.length - 12);
      if (data.result) appendResult(data.result);
      if (data.proposal) appendProposal(data.proposal);
      if (data.navigate) {
        const navItem = document.querySelector(`.nav-item[data-page="${data.navigate}"]`);
        if (navItem) navItem.click();
      }
    } catch (error) {
      pending.remove();
      addStatus(error.message || "Si è verificato un errore.", true);
    } finally {
      sendButton.disabled = false;
      input.focus();
    }
  }

  launcher.addEventListener("click", () => togglePanel(panel.hidden));
  document.getElementById("assistant-close").addEventListener("click", () => togglePanel(false));
  document.getElementById("assistant-clear").addEventListener("click", () => {
    history.length = 0;
    messages.replaceChildren();
    const welcome = document.createElement("div");
    welcome.className = "assistant-welcome";
    welcome.id = "assistant-welcome";
    const title = document.createElement("div");
    title.className = "assistant-welcome-title";
    title.textContent = "Nuova conversazione";
    const copy = document.createElement("div");
    copy.className = "assistant-welcome-copy";
    copy.textContent = "Puoi chiedere una ricerca, un riepilogo, una sezione o un’operazione da confermare.";
    welcome.append(title, copy);
    messages.appendChild(welcome);
    input.focus();
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    submitMessage(input.value);
  });
  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey && !event.isComposing && event.keyCode !== 229) {
      event.preventDefault();
      submitMessage(input.value);
    }
  });
  mount.querySelectorAll("[data-prompt]").forEach((button) => {
    button.addEventListener("click", () => {
      input.value = button.dataset.prompt || "";
      input.focus();
    });
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !panel.hidden) togglePanel(false);
  });
})();
