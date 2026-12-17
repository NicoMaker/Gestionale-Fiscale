function assistantAvviaFunzioni3(ctx) {
  ctx.appendProposal = function appendProposal(proposal) {
    const card = document.createElement("section");
    card.className = "assistant-action-card";
    const title = document.createElement("div");
    title.className = "assistant-action-title";
    title.textContent = proposal.permanent
      ? "Conferma eliminazione definitiva"
      : proposal.destructive
        ? "Conferma eliminazione"
        : "Conferma operazione";
    const description = document.createElement("p");
    description.className = "assistant-action-description";
    description.textContent = proposal.description;
    const actions = document.createElement("div");
    actions.className = "assistant-result-actions";
    const confirmButton = document.createElement("button");
    confirmButton.className = "assistant-confirm-button";
    confirmButton.type = "button";
    confirmButton.textContent = proposal.permanent
      ? "Conferma eliminazione definitiva"
      : proposal.destructive
        ? "Conferma eliminazione"
        : "Conferma e applica";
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
        if (!response.ok)
          throw new Error(data.error || "Operazione non riuscita.");
        card.replaceChildren();
        const success = document.createElement("p");
        success.className = "assistant-success";
        success.setAttribute("role", "status");
        success.textContent = data.message;
        card.appendChild(success);
        ctx.history.push({ role: "assistant", content: data.message });
        if (ctx.history.length > 12)
          ctx.history.splice(0, ctx.history.length - 12);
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
      ctx.addStatus(
        "Operazione annullata. Nessuna modifica è stata applicata.",
      );
    });
    actions.append(confirmButton, cancelButton);
    card.append(title, description, actions);
    ctx.messages.appendChild(card);
    ctx.messages.scrollTop = ctx.messages.scrollHeight;
  };

  ctx.submitMessage = async function submitMessage(text) {
    if (!ctx.consent.checked) {
      ctx.addStatus(
        "Per continuare, leggi l’informativa e seleziona la casella di consenso.",
        true,
      );
      ctx.consent.focus();
      return;
    }
    const cleanText = String(text || "").trim();
    if (!cleanText) return;

    document.getElementById("assistant-welcome")?.remove();
    ctx.addMessage("user", cleanText);
    ctx.input.value = "";
    ctx.sendButton.disabled = true;
    const pending = ctx.addStatus("Sto interpretando la richiesta…");
    const activePage =
      document.querySelector(".nav-item.active")?.dataset.page || "";
    try {
      const response = await fetch("/api/assistant/message", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: cleanText,
          history: ctx.history.slice(-6),
          currentPage: activePage,
          consent: ctx.consent.checked,
        }),
        credentials: "same-origin",
      });
      const data = await response.json();
      if (!response.ok)
        throw new Error(data.error || "La richiesta non è riuscita.");
      pending.remove();
      ctx.addMessage("assistant", data.reply || "Richiesta elaborata.");
      ctx.history.push(
        { role: "user", content: cleanText },
        { role: "assistant", content: data.reply || "" },
      );
      if (ctx.history.length > 12)
        ctx.history.splice(0, ctx.history.length - 12);
      if (data.result) ctx.appendResult(data.result);
      if (data.proposal) ctx.appendProposal(data.proposal);
      if (data.navigate) {
        const navItem = document.querySelector(
          `.nav-item[data-page="${data.navigate}"]`,
        );
        if (navItem) navItem.click();
      }
    } catch (error) {
      pending.remove();
      ctx.addStatus(error.message || "Si è verificato un errore.", true);
    } finally {
      ctx.sendButton.disabled = false;
      ctx.input.focus();
    }
  };
}
