function assistantAvviaFunzioni2(ctx) {
  ctx.appendResult = function appendResult(result) {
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
      ctx.appendResultRows(body, result.rows, columns);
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
      document
        .querySelectorAll(".assistant-print-selected")
        .forEach((node) => node.classList.remove("assistant-print-selected"));
      card.classList.add("assistant-print-selected");
      document.body.classList.add("assistant-print-mode");
      window.addEventListener(
        "afterprint",
        () => document.body.classList.remove("assistant-print-mode"),
        { once: true },
      );
      window.print();
    });
    actions.appendChild(printButton);
    const currentResultPage = ctx.pageByEntity[result.entity];
    if (currentResultPage)
      ctx.appendNavigationButton(actions, currentResultPage);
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
            body: JSON.stringify({
              ...result.continuation,
              offset: nextOffset,
            }),
            credentials: "same-origin",
          });
          const data = await response.json();
          if (!response.ok)
            throw new Error(
              data.error || "Impossibile caricare altri risultati.",
            );
          ctx.appendResultRows(body, data.result.rows, columns);
          nextOffset = data.result.nextOffset;
          hasMore = data.result.truncated;
          footnote.textContent = hasMore
            ? `Mostrati ${nextOffset} risultati. Carica gli altri per consultare l’intero archivio.`
            : `Archivio consultato: ${nextOffset} risultati.`;
          if (hasMore) loadMore.disabled = false;
          else loadMore.remove();
          ctx.messages.scrollTop = ctx.messages.scrollHeight;
        } catch (error) {
          loadMore.disabled = false;
          footnote.textContent =
            error.message || "Impossibile caricare altri risultati.";
        }
      });
      actions.appendChild(loadMore);
    }
    card.appendChild(actions);
    ctx.messages.appendChild(card);
    ctx.messages.scrollTop = ctx.messages.scrollHeight;
  };
}
