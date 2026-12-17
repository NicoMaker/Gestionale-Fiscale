function assistantAvviaParte1(ctx) {
  ctx.mount = document.getElementById("assistant-mount");
  if (!ctx.mount) return { v: undefined };

  ctx.history = [];
  ctx.pageLabels = {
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
  ctx.pageByEntity = {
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

  ctx.mount.innerHTML = `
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
        I messaggi vengono letti da un modello AI (Ollama) sul computer dove gira il gestionale: niente va a servizi esterni.
        <label class="assistant-consent-label"><input id="assistant-consent" type="checkbox"><span>Ho letto e acconsento all’elaborazione del testo della chat.</span></label>
      </div>
      <details class="assistant-guide">
        <summary>Come si usa l’assistente</summary>
        <div class="assistant-guide-content">
          <p><strong>1. Scrivi una richiesta</strong> in modo semplice, ad esempio: “Apri Clienti”, “Mostrami gli adempimenti aperti” o “Riepiloga le scadenze di Rossi”.</p>
          <p><strong>2. Controlla la risposta.</strong> Per le ricerche puoi consultare i risultati e aprire la sezione relativa; se ci sono altri record, usa “Carica altri risultati”.</p>
          <p><strong>3. Conferma le operazioni.</strong> Le modifiche vengono prima proposte: verifica i dettagli e premi “Conferma e applica” solo se sono corretti. Puoi sempre annullare.</p>
          <p>Per iniziare, seleziona il consenso all’elaborazione del testo. Usa “Nuova chat” per ricominciare e “Chiudi” per terminare.</p>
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

  ctx.launcher = document.getElementById("assistant-launcher");
  ctx.panel = document.getElementById("assistant-panel");
  ctx.messages = document.getElementById("assistant-messages");
  ctx.input = document.getElementById("assistant-input");
  ctx.sendButton = document.getElementById("assistant-send");
  ctx.consent = document.getElementById("assistant-consent");
  ctx.form = document.getElementById("assistant-form");
}

function assistantAvviaParte4(ctx) {
  ctx.launcher.addEventListener("click", () =>
    ctx.togglePanel(ctx.panel.hidden),
  );
  document
    .getElementById("assistant-close")
    .addEventListener("click", () => ctx.togglePanel(false));
  document.getElementById("assistant-clear").addEventListener("click", () => {
    ctx.history.length = 0;
    ctx.messages.replaceChildren();
    const welcome = document.createElement("div");
    welcome.className = "assistant-welcome";
    welcome.id = "assistant-welcome";
    const title = document.createElement("div");
    title.className = "assistant-welcome-title";
    title.textContent = "Nuova conversazione";
    const copy = document.createElement("div");
    copy.className = "assistant-welcome-copy";
    copy.textContent =
      "Puoi chiedere una ricerca, un riepilogo, una sezione o un’operazione da confermare.";
    welcome.append(title, copy);
    ctx.messages.appendChild(welcome);
    ctx.input.focus();
  });
}

function assistantAvviaParte5(ctx) {
  ctx.form.addEventListener("submit", (event) => {
    event.preventDefault();
    ctx.submitMessage(ctx.input.value);
  });
  ctx.input.addEventListener("keydown", (event) => {
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !event.isComposing &&
      event.keyCode !== 229
    ) {
      event.preventDefault();
      ctx.submitMessage(ctx.input.value);
    }
  });
  ctx.mount.querySelectorAll("[data-prompt]").forEach((button) => {
    button.addEventListener("click", () => {
      ctx.input.value = button.dataset.prompt || "";
      ctx.input.focus();
    });
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !ctx.panel.hidden) ctx.togglePanel(false);
  });
}
