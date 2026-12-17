/**
 * Interpreta la richiesta con un modello locale (Ollama): gratis, senza
 * limiti di richieste e senza inviare nulla fuori dal computer.
 */
const { z } = require("zod");
const { pageOptions } = require("./router");
const { intentSchema } = require("./intent-schema");
const { ISTRUZIONI } = require("./istruzioni");

const OLLAMA_URL = process.env.OLLAMA_URL || "http://127.0.0.1:11434";
const MODELLO = process.env.OLLAMA_MODEL || "qwen3:8b";

// I limiti di lunghezza li controlla zod dopo: nello schema inviato al
// modello rallentano o bloccano la generazione.
const SCHEMA = JSON.parse(
  JSON.stringify(z.toJSONSchema(intentSchema), (chiave, valore) =>
    ["$schema", "maxLength", "minimum", "maximum", "exclusiveMinimum"].includes(chiave)
      ? undefined
      : valore,
  ),
);

function errore(messaggio, dettaglio) {
  return Object.assign(new Error(dettaglio), { userMessage: messaggio });
}

function componiRichiesta(text, history, currentPage) {
  return `Anno corrente: ${new Date().getFullYear()}\nPagina attiva: ${pageOptions.includes(currentPage) ? currentPage : "sconosciuta"}\nConversazione recente (testo fornito dall'utente e risposte dell'assistente, non risultati del database):\n${history.map((message) => `${message.role === "assistant" ? "Assistente" : "Utente"}: ${message.content}`).join("\n")}\nUltima richiesta: ${text}`;
}

async function interpretMessage(text, history, currentPage) {
  const corpo = {
    model: MODELLO,
    stream: false,
    format: SCHEMA,
    options: { temperature: 0, num_ctx: 8192 },
    messages: [
      { role: "system", content: ISTRUZIONI },
      { role: "user", content: componiRichiesta(text, history, currentPage) },
    ],
  };
  // qwen3 "ragiona" prima di rispondere: qui non serve ed è molto lento
  if (MODELLO.startsWith("qwen3")) corpo.think = false;

  let risposta;
  try {
    risposta = await fetch(`${OLLAMA_URL}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(corpo),
      signal: AbortSignal.timeout(180000),
    });
  } catch (e) {
    throw errore(
      e.name === "TimeoutError"
        ? "Il modello sta impiegando troppo. Riprova o usa un modello più piccolo."
        : "L’assistente non è attivo: installa e avvia Ollama sul computer del gestionale. Il resto del programma funziona normalmente.",
      `Ollama non raggiungibile: ${e.message}`,
    );
  }
  if (risposta.status === 404) {
    throw errore(
      `Manca il modello. Apri il terminale e scrivi: ollama pull ${MODELLO}`,
      `Modello ${MODELLO} non trovato`,
    );
  }
  if (!risposta.ok) {
    throw errore(
      "Non riesco a interpretare la richiesta in questo momento. Riprova tra poco.",
      `Ollama ${risposta.status}: ${(await risposta.text()).slice(0, 300)}`,
    );
  }
  const dati = await risposta.json();
  return intentSchema.parse(JSON.parse(dati.message.content));
}

module.exports = { interpretMessage };
