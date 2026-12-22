// ═══════════════════════════════════════════════════════════════
// ASSISTANT.JS — Chatbot «Chiedi al gestionale»
//
// Funziona interamente in locale: il testo viene interpretato dal
// backend del gestionale (backend/src/assistant) e i dati arrivano dal
// database del programma. Nessun servizio esterno, nessun download.
//
// Cosa fa:
//  • cerca e mostra dati (clienti, scadenze, adempimenti, note…)
//  • apre pagine e schede (anche il cliente giusto nello Scadenzario)
//  • spiega gli acronimi (F24, LIPE, CU, PF…) e contiene una guida
//  • prepara modifiche che si applicano solo dopo la conferma
// ═══════════════════════════════════════════════════════════════
(function () {
  "use strict";

  const mount = document.getElementById("assistant-mount");
  if (!mount) return;

  const history = [];
  let ultimiFiltri = null; // ultima ricerca: serve per domande di seguito («e per il 2025?»)
  const cronologiaInput = [];
  let posCronologia = -1;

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

  const SUGGERIMENTI = [
    ["Scadenze da fare", "Scadenze da fare"],
    ["Scadute", "Adempimenti scaduti"],
    ["Quanti clienti ho?", "Quanti clienti ho?"],
    ["Riepilogo", "Riepilogo del gestionale"],
    ["Cosa significa LIPE?", "Cosa significa LIPE?"],
    ["Guida", "Guida"],
  ];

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
          <button class="assistant-icon-button" id="assistant-guide" type="button" aria-label="Apri la guida dell’assistente">Guida</button>
          <button class="assistant-icon-button" id="assistant-clear" type="button" aria-label="Nuova conversazione">Nuova</button>
          <button class="assistant-icon-button" id="assistant-close" type="button" aria-label="Chiudi assistente">✕</button>
        </div>
      </header>
      <div class="assistant-privacy">Funziona sul tuo computer: nessun dato esce dal gestionale. Le modifiche si applicano solo dopo la tua conferma.</div>
      <div class="assistant-messages" id="assistant-messages" role="log" aria-live="polite" aria-relevant="additions text"></div>
      <form class="assistant-composer" id="assistant-form">
        <label class="sr-only" for="assistant-input">Scrivi cosa vuoi fare nel gestionale</label>
        <textarea id="assistant-input" rows="1" maxlength="2000" placeholder="Es. scadenze F24 da fare, apri Rossi, cosa significa CPB…" required></textarea>
        <button class="assistant-send" id="assistant-send" type="submit">Invia</button>
      </form>
    </section>
  `;

  const launcher = document.getElementById("assistant-launcher");
  const panel = document.getElementById("assistant-panel");
  const messages = document.getElementById("assistant-messages");
  const input = document.getElementById("assistant-input");
  const sendButton = document.getElementById("assistant-send");
  const form = document.getElementById("assistant-form");

  // ─── utilità DOM ──────────────────────────────────────────────
  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function scrollGiu() {
    messages.scrollTop = messages.scrollHeight;
  }
  function togglePanel(open) {
    panel.hidden = !open;
    launcher.setAttribute("aria-expanded", String(open));
    if (open) {
      if (!messages.children.length) mostraBenvenuto();
      input.focus();
    } else launcher.focus();
  }
  function addMessage(role, text) {
    const message = el("div", `assistant-message assistant-message-${role}`);
    message.append(
      el(
        "div",
        "assistant-message-label",
        role === "user" ? "TU" : "ASSISTENTE",
      ),
      el("div", "assistant-message-text", text),
    );
    messages.appendChild(message);
    scrollGiu();
    return message;
  }
  function addStatus(text, isError) {
    const status = el(
      "div",
      isError ? "assistant-error" : "assistant-empty",
      text,
    );
    status.setAttribute("role", isError ? "alert" : "status");
    messages.appendChild(status);
    scrollGiu();
    return status;
  }
  function chipSuggerimenti(lista) {
    const box = el("div", "assistant-suggestions");
    lista.forEach((voce) => {
      const [etichetta, testo] = Array.isArray(voce) ? voce : [voce, voce];
      const b = el("button", "assistant-suggestion", etichetta);
      b.type = "button";
      b.addEventListener("click", () => inviaMessaggio(testo));
      box.appendChild(b);
    });
    return box;
  }
  function mostraBenvenuto(titolo) {
    const w = el("div", "assistant-welcome");
    w.id = "assistant-welcome";
    w.append(
      el("div", "assistant-welcome-title", titolo || "Cosa vuoi fare?"),
      el(
        "div",
        "assistant-welcome-copy",
        "Scrivi come parleresti a un collega: capisco gli acronimi del gestionale (F24, IVA, LIPE, CU, IMU, CPB, PF, SC…). Posso cercare dati, aprire pagine e schede, spiegare termini o preparare modifiche da confermare.",
      ),
      chipSuggerimenti(SUGGERIMENTI),
    );
    messages.appendChild(w);
  }

  // ─── apertura pagine e schede ─────────────────────────────────
  function cliccaNav(page) {
    const navItem = document.querySelector(`.nav-item[data-page="${page}"]`);
    if (navItem) navItem.click();
  }
  // Preimpostazione filtri delle pagine "ampie": Vista globale e Sintesi adempimenti
  // dest.preset = { clienteIds: [], adempimentoIds: [], adempimentoNomi: [], tipi: ["PF"], mancanti: true }
  function applicaPreset(dest) {
    const pr = dest.preset;
    if (!pr) return;
    try {
      const ids = (pr.clienteIds || []).map(Number).filter(Boolean);
      if (dest.page === "sintesi") {
        if (typeof _sintesiClienteFiltro !== "undefined")
          _sintesiClienteFiltro = ids.slice();
        if (typeof _sintesiTipiUtenteFiltro !== "undefined")
          _sintesiTipiUtenteFiltro = (pr.tipi || []).slice();
        window._sintesiAdpPreset = (pr.adempimentoIds || []).slice();
        // «cosa manca» = celle da fare o parziali
        if (typeof _sintesiStatoFiltri !== "undefined") {
          _sintesiStatoFiltri = {
            done: false,
            partial: Boolean(pr.mancanti),
            todo: Boolean(pr.mancanti),
            na: false,
          };
        }
      } else if (dest.page === "scadenzario_globale") {
        state.globaleSelectedClienti = ids.slice();
        state.globalePreFiltroAdpMulti = (pr.adempimentoNomi || []).length
          ? pr.adempimentoNomi.slice()
          : null;
        state.scadGlobale = null; // forza il ricaricamento con i filtri
      }
    } catch (e) {
      console.warn("[assistente] preimpostazione filtri:", e);
    }
  }
  function apriDestinazione(dest) {
    if (!dest || !dest.page) return;
    applicaPreset(dest);
    const vai = () => {
      cliccaNav(dest.page);
      if (dest.page === "clienti" && dest.search) {
        setTimeout(() => {
          const campo = document.getElementById("global-search-clienti");
          if (campo) {
            campo.value = dest.search;
            campo.dispatchEvent(new Event("input", { bubbles: true }));
          }
        }, 350);
      }
    };
    try {
      if (dest.anno && typeof state !== "undefined") state.anno = dest.anno;
      if (
        dest.page === "scadenzario" &&
        dest.clienteId &&
        typeof state !== "undefined"
      ) {
        const id = Number(dest.clienteId);
        const daLista = (state.clienti || []).find((c) => c.id === id);
        if (typeof socket !== "undefined" && socket && socket.emit) {
          let fatto = false;
          const chiudi = () => {
            if (fatto) return;
            fatto = true;
            if (!state.selectedCliente || state.selectedCliente.id !== id)
              state.selectedCliente = daLista || state.selectedCliente;
            vai();
          };
          socket.once("res:cliente", ({ success, data }) => {
            if (success && data) {
              state.selectedCliente = data;
              state.adpInseriti = [];
            }
            chiudi();
          });
          socket.emit("get:cliente", { id, anno: state.anno });
          setTimeout(chiudi, 1500);
          return;
        }
        if (daLista) {
          state.selectedCliente = daLista;
          state.adpInseriti = [];
        }
      }
    } catch (e) {
      console.warn("[assistente] apertura scheda:", e);
    }
    vai();
  }
  // Due pulsanti: aprono Vista globale e Sintesi adempimenti con i filtri già impostati
  function bottoniVista(parent, preset, anno) {
    const dati = [
      ["scadenzario_globale", "Apri in Vista globale"],
      ["sintesi", "Apri in Sintesi adempimenti"],
    ];
    dati.forEach(([page, testo]) =>
      bottoneApri(parent, { page, anno, preset }, testo),
    );
  }
  function bottoneApri(parent, dest, testo) {
    const b = el(
      "button",
      "assistant-quiet-button",
      testo || `Apri ${pageLabels[dest.page] || ""}`,
    );
    b.type = "button";
    b.addEventListener("click", () => {
      apriDestinazione(dest);
      if (window.matchMedia("(max-width: 700px)").matches) togglePanel(false);
    });
    parent.appendChild(b);
    return b;
  }

  // ─── formattazione tabelle ────────────────────────────────────
  function titoloColonna(nome) {
    const t = nome.replaceAll("_", " ");
    return t.charAt(0).toUpperCase() + t.slice(1);
  }
  const COLONNE_NUMERICHE = new Set([
    "totale",
    "aperte",
    "completate",
    "clienti",
    "clienti attivi",
    "valore",
    "adempimenti aperti",
    "assegnati nell anno",
    "importo",
  ]);
  function formatValue(value) {
    if (value === null || value === undefined || value === "") return "—";
    if (typeof value === "boolean") return value ? "Sì" : "No";
    return String(value);
  }
  function celle(tr, row, colonne) {
    colonne.forEach((colonna) => {
      const td = document.createElement("td");
      const v = formatValue(row[colonna]);
      td.textContent = v;
      td.title = v;
      if (colonna === "stato") {
        td.classList.add("as-stato");
        const chiave = v.toLowerCase().replace(/[^a-zà-ù]+/g, "-");
        td.dataset.stato = chiave;
      }
      if (typeof v === "string" && v.includes("⚠"))
        td.classList.add("as-scaduta");
      if (COLONNE_NUMERICHE.has(colonna.replaceAll("_", " ")))
        td.classList.add("as-num");
      tr.appendChild(td);
    });
  }
  function righe(body, rows, colonne) {
    rows.forEach((row) => {
      const tr = document.createElement("tr");
      celle(tr, row, colonne);
      if (row._clienteId) {
        tr.classList.add("as-riga-apribile");
        tr.title = "Clic per aprire lo scadenzario del cliente";
        tr.addEventListener("click", () => {
          apriDestinazione({
            page: "scadenzario",
            clienteId: row._clienteId,
            anno: row._anno,
          });
          if (window.matchMedia("(max-width: 700px)").matches)
            togglePanel(false);
        });
      }
      body.appendChild(tr);
    });
  }

  function aggiungiRisultato(result) {
    if (!result || !Array.isArray(result.rows)) return;
    if (result.continuation) ultimiFiltri = result.continuation;
    const card = el("section", "assistant-result assistant-print-selected");
    card.setAttribute("aria-label", result.label || "Risultati");
    card.appendChild(
      el("div", "assistant-result-title", result.label || "Risultati"),
    );

    let colonne = [];
    let body = null;
    if (!result.rows.length) {
      card.appendChild(
        el(
          "p",
          "assistant-empty",
          "Nessun record corrisponde ai criteri richiesti.",
        ),
      );
    } else {
      const wrap = el("div", "assistant-table-wrap");
      const table = el("table", "assistant-table");
      colonne = Object.keys(result.rows[0]).filter((k) => !k.startsWith("_"));
      const head = document.createElement("thead");
      const hr = document.createElement("tr");
      colonne.forEach((c) => {
        const th = el(
          "th",
          COLONNE_NUMERICHE.has(c.replaceAll("_", " ")) ? "as-num" : "",
          titoloColonna(c),
        );
        th.scope = "col";
        hr.appendChild(th);
      });
      head.appendChild(hr);
      body = document.createElement("tbody");
      righe(body, result.rows, colonne);
      table.append(head, body);
      wrap.appendChild(table);
      card.appendChild(wrap);
      if (result.rows.some((r) => r._clienteId))
        card.appendChild(
          el(
            "p",
            "assistant-result-footnote",
            "Tocca una riga per aprire lo scadenzario di quel cliente.",
          ),
        );
    }

    let footnote = null;
    if (result.truncated) {
      footnote = el(
        "p",
        "assistant-result-footnote",
        `Mostrati ${result.rows.length} risultati. Carica gli altri per consultare l’intero archivio.`,
      );
      card.appendChild(footnote);
    }

    const azioni = el("div", "assistant-result-actions");
    const stampa = el("button", "assistant-quiet-button", "Stampa risultati");
    stampa.type = "button";
    stampa.addEventListener("click", () => {
      document
        .querySelectorAll(".assistant-print-selected")
        .forEach((n) => n.classList.remove("assistant-print-selected"));
      card.classList.add("assistant-print-selected");
      document.body.classList.add("assistant-print-mode");
      window.addEventListener(
        "afterprint",
        () => document.body.classList.remove("assistant-print-mode"),
        { once: true },
      );
      window.print();
    });
    azioni.appendChild(stampa);
    if (result.page) {
      const dest = {
        page:
          result.clienteId && result.entity === "scadenze"
            ? "scadenzario"
            : result.page,
        clienteId: result.clienteId,
        anno: result.continuation?.year,
      };
      bottoneApri(azioni, dest, `Apri ${pageLabels[dest.page] || ""}`);
    }
    const idClienti = [
      ...new Set(result.rows.map((r) => r._clienteId).filter(Boolean)),
    ];
    if (result.clienteId && !idClienti.includes(result.clienteId))
      idClienti.push(result.clienteId);
    if (idClienti.length)
      bottoniVista(
        azioni,
        { clienteIds: idClienti, mancanti: true },
        result.anno || result.continuation?.year,
      );
    if (result.truncated && body && result.continuation) {
      let nextOffset = result.nextOffset;
      const altri = el(
        "button",
        "assistant-quiet-button",
        "Carica altri risultati",
      );
      altri.type = "button";
      altri.addEventListener("click", async () => {
        altri.disabled = true;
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
          righe(body, data.result.rows, colonne);
          nextOffset = data.result.nextOffset;
          footnote.textContent = data.result.truncated
            ? `Mostrati ${nextOffset} risultati. Carica gli altri per consultare l’intero archivio.`
            : `Archivio consultato: ${nextOffset} risultati.`;
          if (data.result.truncated) altri.disabled = false;
          else altri.remove();
          scrollGiu();
        } catch (error) {
          altri.disabled = false;
          footnote.textContent =
            error.message || "Impossibile caricare altri risultati.";
        }
      });
      azioni.appendChild(altri);
    }
    card.appendChild(azioni);
    messages.appendChild(card);
    scrollGiu();
  }

  // ─── guida dentro la chat ─────────────────────────────────────
  function aggiungiGuida(guida) {
    const card = el("section", "assistant-result as-guida");
    card.appendChild(
      el("div", "assistant-result-title", guida.titolo || "Guida"),
    );
    card.appendChild(el("p", "as-guida-intro", guida.intro || ""));
    (guida.sezioni || []).forEach((s) => {
      const det = document.createElement("details");
      det.className = "as-guida-sezione";
      det.open = (guida.sezioni || [])[0] === s;
      det.appendChild(el("summary", "", s.titolo));
      det.appendChild(chipSuggerimenti(s.esempi));
      card.appendChild(det);
    });
    if (guida.note?.length) {
      const ul = el("ul", "as-guida-note");
      guida.note.forEach((n) => ul.appendChild(el("li", "", n)));
      card.appendChild(ul);
    }
    const azioni = el("div", "assistant-result-actions");
    const pdf = el("button", "assistant-quiet-button", "Apri il manuale PDF");
    pdf.type = "button";
    pdf.addEventListener("click", apriManuale);
    azioni.appendChild(pdf);
    card.appendChild(azioni);
    messages.appendChild(card);
    scrollGiu();
  }
  function apriManuale() {
    if (typeof window.apriGuida === "function") window.apriGuida();
    else window.open("/manuale-utente-gestionale.pdf", "_blank", "noopener");
  }

  // ─── proposte di modifica (sempre con conferma) ───────────────
  function aggiungiProposta(proposal) {
    const card = el("section", "assistant-action-card");
    const titolo = proposal.permanent
      ? "Conferma eliminazione definitiva"
      : proposal.destructive
        ? "Conferma eliminazione"
        : "Conferma operazione";
    const descrizione = el(
      "p",
      "assistant-action-description",
      proposal.description,
    );
    const azioni = el("div", "assistant-result-actions");
    const conferma = el(
      "button",
      "assistant-confirm-button",
      proposal.permanent
        ? "Conferma eliminazione definitiva"
        : proposal.destructive
          ? "Conferma eliminazione"
          : "Conferma e applica",
    );
    conferma.type = "button";
    const annulla = el("button", "assistant-quiet-button", "Annulla");
    annulla.type = "button";
    conferma.addEventListener("click", async () => {
      conferma.disabled = true;
      annulla.disabled = true;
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
        const ok = el("p", "assistant-success", data.message);
        ok.setAttribute("role", "status");
        card.appendChild(ok);
        history.push({ role: "assistant", content: data.message });
        if (history.length > 12) history.splice(0, history.length - 12);
        aggiornaPaginaCorrente();
      } catch (error) {
        card.replaceChildren();
        const ko = el("p", "assistant-error", error.message);
        ko.setAttribute("role", "alert");
        card.appendChild(ko);
      }
    });
    annulla.addEventListener("click", () => {
      card.remove();
      addStatus("Operazione annullata. Nessuna modifica è stata applicata.");
    });
    azioni.append(conferma, annulla);
    card.append(
      el("div", "assistant-action-title", titolo),
      descrizione,
      azioni,
    );
    messages.appendChild(card);
    scrollGiu();
  }
  // dopo una modifica ridisegna la pagina aperta, così i dati sono subito aggiornati
  function aggiornaPaginaCorrente() {
    try {
      if (
        typeof renderPage === "function" &&
        typeof state !== "undefined" &&
        state.page
      )
        setTimeout(() => renderPage(state.page), 400);
    } catch (e) {
      /* il refresh è solo di cortesia */
    }
  }

  // ─── invio messaggio ──────────────────────────────────────────
  async function inviaMessaggio(testo) {
    const pulito = String(testo || "").trim();
    if (!pulito) return;
    document.getElementById("assistant-welcome")?.remove();
    addMessage("user", pulito);
    cronologiaInput.push(pulito);
    posCronologia = cronologiaInput.length;
    input.value = "";
    autoAltezza();
    sendButton.disabled = true;
    const attesa = addStatus("Sto cercando…");
    const paginaAttiva =
      document.querySelector(".nav-item.active")?.dataset.page || "";
    try {
      const response = await fetch("/api/assistant/message", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: pulito,
          history: history.slice(-6),
          currentPage: paginaAttiva,
          ultimiFiltri,
        }),
        credentials: "same-origin",
      });
      const data = await response.json();
      if (!response.ok)
        throw new Error(data.error || "La richiesta non è riuscita.");
      attesa.remove();
      addMessage("assistant", data.reply || "Fatto.");
      history.push(
        { role: "user", content: pulito },
        { role: "assistant", content: data.reply || "" },
      );
      if (history.length > 12) history.splice(0, history.length - 12);
      if (data.guida) aggiungiGuida(data.guida);
      if (data.result) aggiungiRisultato(data.result);
      if (data.proposal) aggiungiProposta(data.proposal);
      if (data.suggerimenti)
        messages.appendChild(chipSuggerimenti(data.suggerimenti));
      if (data.apri) {
        const riga = el("div", "assistant-result-actions");
        bottoniVista(riga, data.apri, data.apri.anno);
        messages.appendChild(riga);
      }
      if (data.apriManuale) apriManuale();
      if (data.navigate) {
        apriDestinazione(data.navigate);
        if (window.matchMedia("(max-width: 700px)").matches) togglePanel(false);
      }
      scrollGiu();
    } catch (error) {
      attesa.remove();
      addStatus(error.message || "Si è verificato un errore.", true);
    } finally {
      sendButton.disabled = false;
      input.focus();
    }
  }

  function autoAltezza() {
    input.style.height = "auto";
    input.style.height = `${Math.min(input.scrollHeight, 120)}px`;
  }

  // ─── eventi ───────────────────────────────────────────────────
  launcher.addEventListener("click", () => togglePanel(panel.hidden));
  document
    .getElementById("assistant-close")
    .addEventListener("click", () => togglePanel(false));
  document
    .getElementById("assistant-guide")
    .addEventListener("click", () => inviaMessaggio("Guida"));
  document.getElementById("assistant-clear").addEventListener("click", () => {
    history.length = 0;
    ultimiFiltri = null;
    messages.replaceChildren();
    mostraBenvenuto("Nuova conversazione");
    input.focus();
  });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    inviaMessaggio(input.value);
  });
  input.addEventListener("input", autoAltezza);
  input.addEventListener("keydown", (e) => {
    if (
      e.key === "Enter" &&
      !e.shiftKey &&
      !e.isComposing &&
      e.keyCode !== 229
    ) {
      e.preventDefault();
      inviaMessaggio(input.value);
    } else if (e.key === "ArrowUp" && !input.value && cronologiaInput.length) {
      e.preventDefault();
      posCronologia = Math.max(0, posCronologia - 1);
      input.value = cronologiaInput[posCronologia] || "";
    } else if (
      e.key === "ArrowDown" &&
      posCronologia < cronologiaInput.length
    ) {
      posCronologia += 1;
      input.value = cronologiaInput[posCronologia] || "";
    }
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !panel.hidden) togglePanel(false);
  });

  window.GF_ASSISTENTE = {
    apri: () => togglePanel(true),
    chiedi: (t) => {
      togglePanel(true);
      inviaMessaggio(t);
    },
  };
})();
