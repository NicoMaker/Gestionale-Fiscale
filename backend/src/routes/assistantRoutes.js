const crypto = require("crypto");
const express = require("express");
const { Output, generateText } = require("ai");
const { z } = require("zod");
const { queryAll, queryOne } = require("../config/database");
const clientiRepository = require("../repositories/clientiRepository");
const appuntiRepository = require("../repositories/appuntiRepository");
const adempimentiRepository = require("../repositories/adempimentiRepository");
const cestinoRepository = require("../repositories/cestinoRepository");
const paginaBiancaRepository = require("../repositories/paginaBiancaRepository");
const cestinoRestoreService = require("../services/cestinoRestoreService");

const router = express.Router();
const MODEL = "anthropic/claude-sonnet-5.5";
const SEARCH_PAGE_SIZE = 100;
const searchMoreSchema = z.object({
  entity: z.enum(["clienti", "configurazioni", "scadenze", "adempimenti", "appunti", "note", "tipologie", "sottotipologie", "cestino"]),
  searchTerm: z.string().max(160).nullable().optional(),
  year: z.number().int().min(2000).max(2100).nullable().optional(),
  status: z.enum(["da_fare", "in_corso", "completato", "text_only"]).nullable().optional(),
  activeOnly: z.boolean().nullable().optional(),
  offset: z.number().int().min(0).max(1000000),
}).strict();
const pendingActions = new Map();
const requestWindows = new Map();
const ACTION_TTL_MS = 2 * 60 * 1000;
const RATE_LIMIT = 20;
const RATE_WINDOW_MS = 60 * 1000;
const RESTORABLE_TRASH_TABLES = new Set(["clienti", "adempimenti", "appunti", "pagina_bianca", "adempimenti_cliente"]);

const pageOptions = [
  "dashboard",
  "clienti",
  "scadenzario",
  "scadenzario_globale",
  "sintesi",
  "adempimenti",
  "tipologie",
  "appunti",
  "pagina_bianca",
  "cestino",
  "scorciatoie",
];

const intentSchema = z
  .object({
    kind: z.enum(["reply", "navigate", "search", "report", "prepare_action"]),
    reply: z.string().max(700),
    page: z.enum(pageOptions).nullable(),
    entity: z
      .enum([
        "clienti",
        "configurazioni",
        "scadenze",
        "adempimenti",
        "appunti",
        "note",
        "tipologie",
        "sottotipologie",
        "cestino",
      ])
      .nullable(),
    searchTerm: z.string().max(160).nullable(),
    year: z.number().int().min(2000).max(2100).nullable(),
    status: z.enum(["da_fare", "in_corso", "completato", "text_only"]).nullable(),
    activeOnly: z.boolean().nullable(),
    operation: z.enum(["create_client", "create_note", "create_document", "create_adempimento", "assign_adempimento", "complete_note", "delete_client", "delete_note", "delete_document", "delete_adempimento", "delete_assignment", "restore_trash", "restore_all_trash", "delete_trash_item", "empty_trash"]).nullable(),
    targetId: z.number().int().positive().nullable(),
    targetName: z.string().max(120).nullable(),
    categoryName: z.string().max(100).nullable(),
    adempimentoName: z.string().max(140).nullable(),
    noteTitle: z.string().max(160).nullable(),
    content: z.string().max(4000).nullable(),
    dueDate: z.string().max(10).nullable(),
    priority: z.enum(["bassa", "media", "alta"]).nullable(),
    documentType: z.enum(["studio", "cliente"]).nullable(),
    adempimentoType: z.enum(["annuale", "semestrale", "trimestrale", "mensile"]).nullable(),
  })
  .strict();

function limitRequests(req, res, next) {
  const now = Date.now();
  const key = req.ip || req.socket.remoteAddress || "unknown";
  const recent = (requestWindows.get(key) || []).filter((time) => now - time < RATE_WINDOW_MS);
  if (recent.length >= RATE_LIMIT) {
    return res.status(429).json({ error: "Hai raggiunto il limite temporaneo. Riprova tra poco." });
  }
  recent.push(now);
  requestWindows.set(key, recent);
  if (requestWindows.size > 2000) {
    for (const [ip, times] of requestWindows) {
      if (!times.some((time) => now - time < RATE_WINDOW_MS)) requestWindows.delete(ip);
    }
  }
  next();
}

function requireSameOrigin(req, res, next) {
  const origin = req.get("origin");
  if (!origin) return res.status(403).json({ error: "Richiesta non consentita." });
  const host = req.get("x-forwarded-host") || req.get("host");
  const protocol = (req.get("x-forwarded-proto") || req.protocol || "http").split(",")[0].trim();
  try {
    if (new URL(origin).origin !== `${protocol}://${host}`) {
      return res.status(403).json({ error: "Richiesta non consentita." });
    }
  } catch {
    return res.status(403).json({ error: "Richiesta non consentita." });
  }
  next();
}

function normalize(value) {
  return String(value || "").trim().toLocaleLowerCase("it-IT");
}

function findExactActiveClient(name) {
  if (!name) return null;
  const matches = queryAll(
    "SELECT id, nome FROM clienti WHERE attivo = 1 AND LOWER(TRIM(nome)) = LOWER(TRIM(?)) ORDER BY id LIMIT 2",
    [name],
  );
  return matches.length === 1 ? matches[0] : null;
}

function findExactCategory(name) {
  if (!name) return null;
  const matches = queryAll(
    "SELECT id, nome FROM tipologie_cliente WHERE LOWER(TRIM(nome)) = LOWER(TRIM(?)) ORDER BY id LIMIT 2",
    [name],
  );
  return matches.length === 1 ? matches[0] : null;
}

function findExactAdempimento(name) {
  if (!name) return null;
  const matches = queryAll(
    "SELECT * FROM adempimenti WHERE attivo = 1 AND LOWER(TRIM(nome)) = LOWER(TRIM(?)) ORDER BY id LIMIT 2",
    [name],
  );
  return matches.length === 1 ? matches[0] : null;
}

function safeSearchPattern(term) {
  const cleaned = String(term || "").trim().slice(0, 160);
  return `%${cleaned.replace(/[\\%_]/g, "\\$&")}%`;
}

function searchData(intent, offset = 0) {
  const { entity, searchTerm, status, year, activeOnly } = intent;
  const pattern = safeSearchPattern(searchTerm);
  const hasTerm = Boolean(String(searchTerm || "").trim());
  const selectedYear = year || new Date().getFullYear();
  let rows = [];
  let label = "";

  if (entity === "clienti") {
    label = "Clienti";
    rows = queryAll(
      `SELECT id, nome, codice_fiscale, partita_iva, email, telefono, indirizzo, citta, cap, provincia, pec, sdi, iban, note, referente, contabilita, attivo
       FROM clienti
       WHERE (? = 0 OR attivo = 1)
         AND (? = 0 OR nome LIKE ? ESCAPE '\\' OR codice_fiscale LIKE ? ESCAPE '\\' OR partita_iva LIKE ? ESCAPE '\\' OR email LIKE ? ESCAPE '\\' OR pec LIKE ? ESCAPE '\\')
       ORDER BY nome LIMIT ? OFFSET ?`,
      [activeOnly === false ? 0 : 1, hasTerm ? 1 : 0, pattern, pattern, pattern, pattern, pattern, SEARCH_PAGE_SIZE + 1, offset],
    );
  } else if (entity === "scadenze") {
    label = `Scadenze e adempimenti assegnati — ${selectedYear}`;
    rows = queryAll(
      `SELECT ac.id, c.nome AS cliente, a.nome AS adempimento, ac.anno, ac.mese, ac.trimestre, ac.semestre, ac.stato, ac.data_scadenza, ac.data_completamento, ac.importo, ac.importo_saldo, ac.importo_acconto1, ac.importo_acconto2, ac.importo_iva, ac.importo_contabilita, ac.note
       FROM adempimenti_cliente ac
       JOIN clienti c ON c.id = ac.id_cliente
       JOIN adempimenti a ON a.id = ac.id_adempimento
       WHERE ac.anno = ?
         AND (? = 0 OR ac.stato = ?)
         AND (? = 0 OR c.nome LIKE ? ESCAPE '\\' OR a.nome LIKE ? ESCAPE '\\')
       ORDER BY c.nome, a.nome, ac.mese, ac.trimestre, ac.semestre LIMIT ? OFFSET ?`,
      [selectedYear, status ? 1 : 0, status, hasTerm ? 1 : 0, pattern, pattern, SEARCH_PAGE_SIZE + 1, offset],
    );
  } else if (entity === "adempimenti") {
    label = "Adempimenti disponibili";
    rows = queryAll(
      `SELECT id, codice, nome, descrizione, scadenza_tipo, is_contabilita, has_rate, is_checkbox, is_text_only, rate_labels, anno_validita, attivo
       FROM adempimenti
       WHERE (? = 0 OR nome LIKE ? ESCAPE '\\' OR codice LIKE ? ESCAPE '\\' OR descrizione LIKE ? ESCAPE '\\')
ORDER BY nome LIMIT ? OFFSET ?`,
      [hasTerm ? 1 : 0, pattern, pattern, pattern, SEARCH_PAGE_SIZE + 1, offset],
    );
  } else if (entity === "appunti") {
    label = "Scadenze dello studio";
    rows = queryAll(
      `SELECT a.id, a.titolo, a.contenuto, a.data_scadenza, a.priorita, a.completato, c.nome AS cliente
       FROM appunti a LEFT JOIN clienti c ON c.id = a.id_cliente
       WHERE (? = 0 OR a.titolo LIKE ? ESCAPE '\\' OR a.contenuto LIKE ? ESCAPE '\\' OR c.nome LIKE ? ESCAPE '\\')
         AND (? = 0 OR a.completato = ?)
       ORDER BY a.completato, a.data_scadenza IS NULL, a.data_scadenza LIMIT ? OFFSET ?`,
      [hasTerm ? 1 : 0, pattern, pattern, pattern, status ? 1 : 0, status === "completato" ? 1 : 0, SEARCH_PAGE_SIZE + 1, offset],
    );
  } else if (entity === "note") {
    label = "Note e documenti";
    rows = queryAll(
      `SELECT pb.id, pb.tipo, pb.titolo, pb.contenuto, pb.allegati, pb.data_creazione, c.nome AS cliente
       FROM pagina_bianca pb LEFT JOIN clienti c ON c.id = pb.id_cliente
       WHERE (? = 0 OR pb.titolo LIKE ? ESCAPE '\\' OR pb.contenuto LIKE ? ESCAPE '\\' OR pb.allegati LIKE ? ESCAPE '\\' OR c.nome LIKE ? ESCAPE '\\')
       ORDER BY pb.data_creazione DESC LIMIT ? OFFSET ?`,
      [hasTerm ? 1 : 0, pattern, pattern, pattern, pattern, SEARCH_PAGE_SIZE + 1, offset],
    );
  } else if (entity === "tipologie") {
    label = "Tipologie clienti";
    rows = queryAll(
      `SELECT id, codice, nome, descrizione, colore FROM tipologie_cliente WHERE (? = 0 OR nome LIKE ? ESCAPE '\\' OR codice LIKE ? ESCAPE '\\' OR descrizione LIKE ? ESCAPE '\\') ORDER BY nome LIMIT ? OFFSET ?`,
      [hasTerm ? 1 : 0, pattern, pattern, pattern, SEARCH_PAGE_SIZE + 1, offset],
    );
  } else if (entity === "configurazioni") {
    label = `Configurazioni annuali — ${selectedYear}`;
    rows = queryAll(
      `SELECT cc.id, c.nome AS cliente, cc.anno, t.nome AS tipologia, st.nome AS sottotipologia, cc.col2_value, cc.col3_value, cc.periodicita
       FROM clienti_config_annuale cc
       JOIN clienti c ON c.id = cc.id_cliente
       LEFT JOIN tipologie_cliente t ON t.id = cc.id_tipologia
       LEFT JOIN sottotipologie st ON st.id = cc.id_sottotipologia
       WHERE (? = 0 OR c.attivo = 1)
         AND (? = 0 OR cc.anno = ?)
         AND (? = 0 OR c.nome LIKE ? ESCAPE '\\' OR t.nome LIKE ? ESCAPE '\\' OR st.nome LIKE ? ESCAPE '\\' OR cc.col2_value LIKE ? ESCAPE '\\' OR cc.col3_value LIKE ? ESCAPE '\\' OR cc.periodicita LIKE ? ESCAPE '\\')
       ORDER BY c.nome, cc.anno DESC LIMIT ? OFFSET ?`,
      [activeOnly === false ? 0 : 1, year ? 1 : 0, selectedYear, hasTerm ? 1 : 0, pattern, pattern, pattern, pattern, pattern, pattern, SEARCH_PAGE_SIZE + 1, offset],
    );
  } else if (entity === "sottotipologie") {
    label = "Sottotipologie clienti";
    rows = queryAll(
      `SELECT st.id, st.codice, st.nome, st.is_separator, st.ordine, t.nome AS tipologia
       FROM sottotipologie st
       JOIN tipologie_cliente t ON t.id = st.id_tipologia
       WHERE (? = 0 OR st.nome LIKE ? ESCAPE '\\' OR st.codice LIKE ? ESCAPE '\\' OR t.nome LIKE ? ESCAPE '\\')
       ORDER BY t.nome, st.ordine, st.nome LIMIT ? OFFSET ?`,
      [hasTerm ? 1 : 0, pattern, pattern, pattern, SEARCH_PAGE_SIZE + 1, offset],
    );
  } else if (entity === "cestino") {
    label = "Elementi nel cestino";
    rows = queryAll(
      `SELECT id, tabella, record_id, dati_json, data_eliminazione FROM cestino
       WHERE (? = 0 OR tabella LIKE ? ESCAPE '\\' OR CAST(record_id AS TEXT) LIKE ? ESCAPE '\\' OR dati_json LIKE ? ESCAPE '\\')
       ORDER BY data_eliminazione DESC LIMIT ? OFFSET ?`,
      [hasTerm ? 1 : 0, pattern, pattern, pattern, SEARCH_PAGE_SIZE + 1, offset],
    ).map((row) => {
      let data = {};
      try { data = JSON.parse(row.dati_json || "{}"); } catch {}
      const itemLabel = data.nome || data.titolo || data.codice ||
        (data.id_cliente && data.id_adempimento
          ? `Cliente #${data.id_cliente} · adempimento #${data.id_adempimento}${data.anno ? ` · ${data.anno}` : ""}`
          : `Record #${row.record_id}`);
      return { id: row.id, tabella: row.tabella, record_id: row.record_id, elemento: itemLabel, data_eliminazione: row.data_eliminazione };
    });
  }

  const hasMore = rows.length > SEARCH_PAGE_SIZE;
  const pageRows = rows.slice(0, SEARCH_PAGE_SIZE);
  return {
    entity,
    label,
    rows: pageRows,
    truncated: hasMore,
    nextOffset: offset + pageRows.length,
    continuation: { entity, searchTerm, status, year, activeOnly },
  };
}

function getReport(year) {
  const selectedYear = year || new Date().getFullYear();
  const activeClients = queryOne("SELECT COUNT(*) AS total FROM clienti WHERE attivo = 1").total;
  const assignedThisYear = queryOne(
    "SELECT COUNT(*) AS total FROM adempimenti_cliente WHERE anno = ?",
    [selectedYear],
  ).total;
  const openThisYear = queryOne(
    "SELECT COUNT(*) AS total FROM adempimenti_cliente WHERE anno = ? AND stato IN ('da_fare', 'in_corso')",
    [selectedYear],
  ).total;
  const openStudioNotes = queryOne(
    "SELECT COUNT(*) AS total FROM appunti WHERE completato = 0",
  ).total;
  const allNotes = queryOne("SELECT COUNT(*) AS total FROM pagina_bianca").total;
  return {
    label: `Riepilogo aggiornato dal gestionale — ${selectedYear}`,
    rows: [
      { voce: "Clienti attivi", valore: activeClients },
      { voce: `Adempimenti assegnati nel ${selectedYear}`, valore: assignedThisYear },
      { voce: `Adempimenti ancora aperti nel ${selectedYear}`, valore: openThisYear },
      { voce: "Scadenze dello studio ancora aperte", valore: openStudioNotes },
      { voce: "Note e documenti registrati", valore: allNotes },
    ],
    truncated: false,
  };
}

function cleanInput(value, maxLength) {
  return String(value || "").trim().slice(0, maxLength);
}

function getTrashItemLabel(item) {
  const data = item?.dati || {};
  return data.nome || data.titolo || data.codice ||
    (data.id_cliente && data.id_adempimento
      ? `Cliente #${data.id_cliente} · adempimento #${data.id_adempimento}${data.anno ? ` · ${data.anno}` : ""}`
      : `Record #${item?.record_id}`);
}

function fingerprintTrashItem(item) {
  return crypto.createHash("sha256")
    .update(JSON.stringify([item.id, item.tabella, item.record_id, item.dati_json, item.data_eliminazione]))
    .digest("hex");
}

function findTrashItem(intent) {
  const items = cestinoRepository.getCestino();
  if (intent.targetId) return items.find((item) => Number(item.id) === intent.targetId) || null;
  const targetName = normalize(cleanInput(intent.targetName, 120));
  if (!targetName) return null;
  const matches = items.filter((item) => normalize(getTrashItemLabel(item)) === targetName);
  return matches.length === 1 ? matches[0] : matches.length > 1 ? { ambiguous: true } : null;
}

function prepareAction(intent) {
  const now = Date.now();
  for (const [token, action] of pendingActions) {
    if (action.expiresAt <= now) pendingActions.delete(token);
  }
  if (pendingActions.size >= 100) return { error: "Hai già troppe azioni in attesa. Conferma o annulla una richiesta precedente." };

  const operation = intent.operation;
  if (operation === "create_client") {
    const name = cleanInput(intent.targetName, 120);
    const categoryName = cleanInput(intent.categoryName, 100);
    if (name.length < 2 || !categoryName) {
      return { error: "Per preparare il cliente indicami nome completo e tipologia già presente nel gestionale." };
    }
    if (clientiRepository.checkNomeExists(name)) {
      return { error: `Esiste già un cliente attivo con il nome “${name}”. Non ho creato duplicati; apri Clienti per controllare la scheda esistente.` };
    }
    const inactive = clientiRepository.getClienteInattivoByNome(name);
    if (inactive) {
      return { error: `“${name}” esiste già come cliente inattivo. Per evitare una riattivazione involontaria, gestisci questa scheda dalla sezione Clienti.` };
    }
    const category = findExactCategory(categoryName);
    if (!category) {
      const options = queryAll("SELECT nome FROM tipologie_cliente ORDER BY nome").map((row) => row.nome);
      return { error: `Non trovo una tipologia con questo nome. Tipologie disponibili: ${options.join(", ") || "nessuna"}.` };
    }
    return {
      description: `Creare il cliente “${name}” con tipologia “${category.nome}”. Il gestionale controllerà di nuovo eventuali duplicati al salvataggio.`,
      action: { operation, name, categoryId: category.id, year: new Date().getFullYear() },
    };
  }

  if (operation === "create_note") {
    const title = cleanInput(intent.noteTitle, 160);
    const content = cleanInput(intent.content, 4000);
    if (title.length < 2) return { error: "Dimmi un titolo per la scadenza dello studio." };
    if (intent.dueDate && !/^\d{4}-\d{2}-\d{2}$/.test(intent.dueDate)) {
      return { error: "La data di scadenza deve essere nel formato AAAA-MM-GG." };
    }
    if (intent.dueDate) {
      const parsedDate = new Date(`${intent.dueDate}T00:00:00Z`);
      if (Number.isNaN(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== intent.dueDate) {
        return { error: "La data indicata non è valida." };
      }
    }
    let clientId = null;
    let clientName = "";
    if (intent.targetName) {
      const client = findExactActiveClient(cleanInput(intent.targetName, 120));
      if (!client) return { error: `Non trovo un cliente attivo con il nome esatto “${cleanInput(intent.targetName, 120)}”. Cerca prima il cliente e riprova.` };
      clientId = client.id;
      clientName = client.nome;
    }
    const priority = intent.priority || "media";
    return {
      description: `Creare la scadenza “${title}”${clientName ? ` per ${clientName}` : ""}${intent.dueDate ? `, con data ${intent.dueDate}` : ""}. Priorità: ${priority}.`,
      action: { operation, title, content, clientId, dueDate: intent.dueDate || null, priority },
    };
  }

  if (operation === "create_document") {
    const title = cleanInput(intent.noteTitle, 200);
    const content = cleanInput(intent.content, 4000);
    const type = intent.documentType;
    if (!type) return { error: "Specifica se vuoi creare una nota dello studio o una nota cliente." };
    if (!title && !content) return { error: "Per creare una nota inserisci almeno un titolo o un contenuto." };
    let clientId = null;
    let clientName = "";
    if (type === "cliente") {
      const name = cleanInput(intent.targetName, 120);
      const client = findExactActiveClient(name);
      if (!client) return { error: "Per una nota cliente indicami il nome esatto di un cliente attivo. Nessuna nota è stata creata." };
      clientId = client.id;
      clientName = client.nome;
    }
    return {
      description: `Creare la nota ${type === "studio" ? "dello studio" : `per ${clientName}`}${title ? ` “${title}”` : ""}.`,
      action: { operation, type, title, content, clientId },
    };
  }

  if (operation === "create_adempimento") {
    const name = cleanInput(intent.adempimentoName || intent.noteTitle, 140);
    const type = intent.adempimentoType;
    if (name.length < 2 || !/[a-z0-9]/i.test(name) || !type) return { error: "Per creare un adempimento indicami un nome valido e la periodicità (annuale, semestrale, trimestrale o mensile)." };
    const duplicate = queryAll(
      "SELECT id FROM adempimenti WHERE attivo = 1 AND LOWER(TRIM(nome)) = LOWER(TRIM(?)) LIMIT 1",
      [name],
    );
    if (duplicate.length) return { error: `Esiste già un adempimento attivo chiamato “${name}”. Non ho creato duplicati.` };
    return {
      description: `Creare l’adempimento “${name}” con periodicità ${type}. Non verrà assegnato automaticamente ai clienti.`,
      action: { operation, name, type, description: cleanInput(intent.content, 4000) },
    };
  }

  if (operation === "assign_adempimento") {
    const clientName = cleanInput(intent.targetName, 120);
    const adempimentoName = cleanInput(intent.adempimentoName, 140);
    const year = intent.year || new Date().getFullYear();
    if (!clientName || !adempimentoName) {
      return { error: "Per assegnare un adempimento servono il nome esatto di un cliente e dell’adempimento." };
    }
    const client = findExactActiveClient(clientName);
    if (!client) return { error: `Non trovo un cliente attivo con il nome esatto “${clientName}”. Nessuna assegnazione è stata fatta.` };
    const adempimento = findExactAdempimento(adempimentoName);
    if (!adempimento) return { error: `Non trovo un adempimento attivo con il nome esatto “${adempimentoName}”. Nessuna assegnazione è stata fatta.` };
    return {
      description: `Assegnare “${adempimento.nome}” a ${client.nome} per il ${year}. Saranno aggiunti solo i periodi mancanti; quelli già presenti verranno mantenuti.`,
      action: { operation, clientId: client.id, clientName: client.nome, adempimento, year },
    };
  }

  if (operation === "complete_note") {
    const title = cleanInput(intent.noteTitle || intent.searchTerm, 160);
    if (title.length < 2) return { error: "Indicami il titolo esatto dell’appunto da completare." };
    const matches = queryAll(
      "SELECT id, titolo FROM appunti WHERE completato = 0 AND LOWER(TRIM(titolo)) = LOWER(TRIM(?)) ORDER BY id LIMIT 2",
      [title],
    );
    if (matches.length !== 1) {
      return { error: matches.length ? `Ci sono più appunti chiamati “${title}”; specifica quale.` : `Non trovo un appunto aperto con il titolo esatto “${title}”.` };
    }
    return {
      description: `Segnare come completato l’appunto “${matches[0].titolo}”.`,
      action: { operation, id: matches[0].id, title: matches[0].titolo },
    };
  }

  if (operation === "delete_client") {
    const name = cleanInput(intent.targetName, 120);
    if (!name) return { error: "Per eliminare un cliente indicami il nome esatto della scheda." };
    const client = findExactActiveClient(name);
    if (!client) return { error: `Non trovo un solo cliente attivo con il nome esatto “${name}”. Nessuna eliminazione è stata preparata.` };
    const eligibility = clientiRepository.canDeleteCliente(client.id);
    if (!eligibility.canDelete) return { error: `Non posso eliminare “${client.nome}”: ha ${eligibility.adempimentiCount} adempimenti collegati. Gestiscili prima nella sezione Scadenzario.` };
    return {
      description: `Spostare nel cestino la scheda del cliente “${client.nome}”. Il gestionale ricontrollerà che non abbia adempimenti collegati prima di disattivarla.`,
      action: { operation, id: client.id, name: client.nome },
    };
  }

  if (operation === "delete_note") {
    const title = cleanInput(intent.noteTitle || intent.searchTerm, 160);
    const clientName = cleanInput(intent.targetName, 120);
    if (title.length < 2) return { error: "Per eliminare una scadenza dello studio indicami il titolo esatto." };
    let client = null;
    if (clientName) {
      client = findExactActiveClient(clientName);
      if (!client) return { error: `Non trovo un cliente attivo con il nome esatto “${clientName}”. Nessuna eliminazione è stata preparata.` };
    }
    const matches = queryAll(
      `SELECT a.id, a.titolo, c.nome AS cliente
       FROM appunti a LEFT JOIN clienti c ON c.id = a.id_cliente
       WHERE LOWER(TRIM(a.titolo)) = LOWER(TRIM(?)) AND (? = 0 OR a.id_cliente = ?)
       ORDER BY a.id LIMIT 2`,
      [title, client ? 1 : 0, client?.id || null],
    );
    if (matches.length !== 1) {
      return { error: matches.length ? `Ci sono più scadenze chiamate “${title}”; specifica anche il cliente per identificare quella corretta.` : `Non trovo una scadenza dello studio con il titolo esatto “${title}”.` };
    }
    const note = matches[0];
    return {
      description: `Spostare nel cestino la scadenza dello studio “${note.titolo}”${note.cliente ? ` associata a ${note.cliente}` : ""}.`,
      action: { operation, id: note.id, title: note.titolo },
    };
  }

  if (operation === "delete_document") {
    const title = cleanInput(intent.noteTitle || intent.searchTerm, 200);
    const clientName = cleanInput(intent.targetName, 120);
    if (title.length < 1) return { error: "Indicami il titolo esatto della nota da eliminare." };
    let client = null;
    if (clientName) {
      client = findExactActiveClient(clientName);
      if (!client) return { error: `Non trovo un cliente attivo con il nome esatto “${clientName}”. Nessuna eliminazione è stata preparata.` };
    }
    const matches = queryAll(
      `SELECT pb.id, pb.tipo, pb.titolo, c.nome AS cliente
       FROM pagina_bianca pb LEFT JOIN clienti c ON c.id = pb.id_cliente
       WHERE LOWER(TRIM(pb.titolo)) = LOWER(TRIM(?)) AND (? = 0 OR pb.id_cliente = ?)
       ORDER BY pb.id LIMIT 2`,
      [title, client ? 1 : 0, client?.id || null],
    );
    if (matches.length !== 1) return { error: matches.length ? `Ci sono più note chiamate “${title}”; specifica anche il cliente per identificare quella corretta.` : `Non trovo una nota con il titolo esatto “${title}”.` };
    const note = matches[0];
    return {
      description: `Spostare nel cestino la nota “${note.titolo || "senza titolo"}”${note.cliente ? ` di ${note.cliente}` : " dello studio"}.`,
      action: { operation, id: note.id, title: note.titolo || "senza titolo" },
    };
  }

  if (operation === "delete_adempimento") {
    const name = cleanInput(intent.adempimentoName || intent.noteTitle, 140);
    if (name.length < 2) return { error: "Indicami il nome esatto dell’adempimento da eliminare." };
    const matches = queryAll(
      "SELECT id, nome FROM adempimenti WHERE attivo = 1 AND LOWER(TRIM(nome)) = LOWER(TRIM(?)) ORDER BY id LIMIT 2",
      [name],
    );
    if (matches.length !== 1) return { error: matches.length ? `Ci sono più adempimenti chiamati “${name}”; specifica quale.` : `Non trovo un adempimento attivo chiamato “${name}”.` };
    const eligibility = adempimentiRepository.canDeleteAdempimento(matches[0].id);
    if (!eligibility.canDelete) return { error: `Non posso eliminare “${matches[0].nome}”: è ancora assegnato a ${eligibility.clientiCount} periodi/clienti. Rimuovi prima le assegnazioni dalla sezione Scadenzario.` };
    return {
      description: `Spostare nel cestino la definizione “${matches[0].nome}”. Il gestionale ricontrollerà che non abbia assegnazioni prima di eliminarla.`,
      action: { operation, id: matches[0].id, name: matches[0].nome },
    };
  }

  if (operation === "delete_assignment") {
    const clientName = cleanInput(intent.targetName, 120);
    const adempimentoName = cleanInput(intent.adempimentoName, 140);
    const year = intent.year || new Date().getFullYear();
    if (!clientName || !adempimentoName) return { error: "Per eliminare un adempimento indicami il nome esatto del cliente e dell’adempimento." };
    const client = findExactActiveClient(clientName);
    if (!client) return { error: `Non trovo un solo cliente attivo con il nome esatto “${clientName}”. Nessuna eliminazione è stata preparata.` };
    const adempimento = findExactAdempimento(adempimentoName);
    if (!adempimento) return { error: `Non trovo un adempimento attivo con il nome esatto “${adempimentoName}”. Nessuna eliminazione è stata preparata.` };
    const assignments = queryAll(
      "SELECT id FROM adempimenti_cliente WHERE id_cliente = ? AND id_adempimento = ? AND anno = ? ORDER BY id",
      [client.id, adempimento.id, year],
    );
    if (!assignments.length) return { error: `Non trovo periodi di “${adempimento.nome}” assegnati a ${client.nome} per il ${year}.` };
    return {
      description: `Spostare nel cestino ${assignments.length} periodi dell’adempimento “${adempimento.nome}” assegnato a ${client.nome} per il ${year}.`,
      action: { operation, clientId: client.id, clientName: client.nome, adempimentoId: adempimento.id, adempimentoName: adempimento.nome, year, expectedIds: assignments.map((row) => Number(row.id)) },
    };
  }

  if (operation === "restore_all_trash") {
    const items = cestinoRepository.getCestino().filter((item) => RESTORABLE_TRASH_TABLES.has(item.tabella));
    if (!items.length) return { error: "Non ci sono elementi ripristinabili nel cestino." };
    return {
      description: `Ripristinare ${items.length} ${items.length === 1 ? "elemento" : "elementi"} compatibili presenti nel cestino. Il gestionale ricontrollerà i collegamenti e i vincoli prima di ripristinarli; gli elementi non validi resteranno nel cestino.`,
      action: { operation, expectedItems: items.map((item) => ({ id: Number(item.id), fingerprint: fingerprintTrashItem(item) })) },
    };
  }

  if (operation === "restore_trash" || operation === "delete_trash_item") {
    const item = findTrashItem(intent);
    if (!item && !intent.targetId && !cleanInput(intent.targetName, 120)) {
      return { error: "Indicami l’ID o il nome esatto dell’elemento presente nel cestino." };
    }
    if (item?.ambiguous) return { error: "Ci sono più elementi con questo nome nel cestino. Cerca l’elemento e indicami il suo ID." };
    if (!item) return { error: "Non trovo un elemento corrispondente nel cestino. Nessuna modifica è stata preparata." };
    if (operation === "restore_trash") {
      if (!RESTORABLE_TRASH_TABLES.has(item.tabella)) return { error: `Il gestionale non supporta il ripristino di elementi “${item.tabella}”.` };
      return {
        description: `Ripristinare dal cestino “${getTrashItemLabel(item)}” (${item.tabella}, ID cestino ${item.id}). Il gestionale controllerà i collegamenti e i vincoli prima di completare il ripristino.`,
        action: { operation, id: item.id, table: item.tabella, recordId: item.record_id, fingerprint: fingerprintTrashItem(item) },
      };
    }
    return {
      description: `Eliminare definitivamente dal cestino “${getTrashItemLabel(item)}” (${item.tabella}, ID cestino ${item.id}). Questa operazione non può essere annullata.`,
      action: { operation, id: item.id, table: item.tabella, recordId: item.record_id, fingerprint: fingerprintTrashItem(item) },
    };
  }

  if (operation === "empty_trash") {
    const items = cestinoRepository.getCestino();
    if (!items.length) return { error: "Il cestino è già vuoto." };
    return {
      description: `Svuotare il cestino ed eliminare definitivamente ${items.length} ${items.length === 1 ? "elemento" : "elementi"}. Questa operazione non può essere annullata.`,
      action: { operation, expectedIds: items.map((item) => Number(item.id)).sort((a, b) => a - b) },
    };
  }

  return { error: "Questa modifica non è disponibile dall’assistente. Apri la sezione interessata per completarla." };
}

function createProposal(prepared) {
  const token = crypto.randomBytes(32).toString("base64url");
  pendingActions.set(token, { ...prepared.action, expiresAt: Date.now() + ACTION_TTL_MS });
  return {
    token,
    description: prepared.description,
    destructive: prepared.action.operation.startsWith("delete_") || prepared.action.operation === "empty_trash",
    permanent: ["delete_trash_item", "empty_trash"].includes(prepared.action.operation),
    expiresInSeconds: ACTION_TTL_MS / 1000,
  };
}

async function interpretMessage(text, history, currentPage) {
  const { output } = await generateText({
    model: MODEL,
    output: Output.object({ schema: intentSchema }),
    system: `Sei l'assistente in lingua italiana del gestionale fiscale Gestionale-Fiscale. Interpreti richieste, ma non hai accesso al database e non esegui modifiche.
Restituisci soltanto un'intenzione strutturata conforme allo schema. Non inventare dati, record, numeri, stati, tabelle o scorciatoie. I risultati li leggerà il backend locale; non puoi vederli.
Pagine disponibili: dashboard, clienti, scadenzario, scadenzario_globale, sintesi, adempimenti, tipologie, appunti (scadenze studio), pagina_bianca (note e documenti), cestino, scorciatoie.
Per trovare o filtrare record usa kind=search e seleziona l'entità più adatta tra clienti, configurazioni annuali, scadenze assegnate, catalogo adempimenti, appunti, note, tipologie, sottotipologie e cestino. Per numeri aggregati usa kind=report. Se l'utente chiede di aprire/andare a una sezione usa kind=navigate e page.
Puoi solo preparare queste azioni (mai eseguirle): create_client (richiede targetName e categoryName), create_note (scadenza dello studio: richiede noteTitle; può usare content, targetName, dueDate AAAA-MM-GG e priority), create_document (nota dello studio o cliente: richiede documentType e almeno noteTitle o content; per cliente richiede targetName esatto), create_adempimento (richiede adempimentoName e adempimentoType tra annuale, semestrale, trimestrale, mensile; non assegnarlo automaticamente), assign_adempimento (richiede targetName cliente, adempimentoName e year), complete_note (richiede noteTitle o searchTerm), delete_client (richiede targetName esatto), delete_note (scadenza dello studio: richiede noteTitle esatto e, se serve a distinguere omonimi, targetName cliente), delete_document (nota: richiede noteTitle esatto e, se serve a distinguere omonimi, targetName cliente), delete_adempimento (richiede adempimentoName esatto) e delete_assignment (richiede targetName cliente, adempimentoName esatto e year). Le eliminazioni devono essere richieste esplicitamente, vengono proposte per conferma e rispettano i vincoli del gestionale; non eliminare mai per nomi approssimativi. Non eliminare clienti o adempimenti che hanno assegnazioni collegate. Puoi anche ripristinare un elemento dal cestino, ripristinare in blocco tutti gli elementi compatibili, eliminare definitivamente un elemento del cestino o svuotare il cestino, sempre con una proposta esplicita di conferma. Per azioni nel cestino usa restore_trash (targetId o targetName esatto), restore_all_trash solo se l’utente chiede di ripristinare tutto, delete_trash_item (targetId o targetName esatto) oppure empty_trash solo se l’utente chiede di svuotarlo.
Per creare un cliente non inventare tipologia; se non è indicata chiedila. Non chiedere o inferire codice fiscale, partita IVA, email, IBAN o altri dati non forniti.
Per assegnare un adempimento non scegliere più clienti, non applicare a tutti e non inferire un nome simile: chiedi i nomi esatti. Non dare consulenza fiscale/legale definitiva; descrivi solo il programma e i suoi flussi. Non affermare che una ricerca o modifica è avvenuta: il server esegue le ricerche e chiede conferma per ogni modifica.
Usa report/search/navigation solo quando pertinenti. Il termine di ricerca deve essere breve e fedele alla richiesta, senza aggiungere dati. Per domande generali sul software rispondi in modo conciso, senza inventare scorciatoie; indica che la sezione Scorciatoie e la guida PDF contengono l'elenco completo.`,
    prompt: `Anno corrente: ${new Date().getFullYear()}\nPagina attiva: ${pageOptions.includes(currentPage) ? currentPage : "sconosciuta"}\nConversazione recente (testo fornito dall'utente e risposte dell'assistente, non risultati del database):\n${history.map((message) => `${message.role === "assistant" ? "Assistente" : "Utente"}: ${message.content}`).join("\n")}\nUltima richiesta: ${text}`,
  });
  return output;
}

router.post("/assistant/search-more", requireSameOrigin, limitRequests, (req, res) => {
  const parsed = searchMoreSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Criteri di ricerca non validi." });
  try {
    const { offset, ...intent } = parsed.data;
    return res.json({ result: searchData(intent, offset) });
  } catch (error) {
    console.error("[assistant] Errore nel caricamento dei risultati:", error.message);
    return res.status(500).json({ error: "Non riesco a caricare altri risultati in questo momento." });
  }
});

router.post("/assistant/message", requireSameOrigin, limitRequests, async (req, res) => {
  const text = cleanInput(req.body?.text, 2000);
  if (!text) return res.status(400).json({ error: "Scrivi una richiesta." });
  if (req.body?.consent !== true) return res.status(403).json({ error: "Consenti l’elaborazione del testo prima di usare l’assistente." });
  const history = Array.isArray(req.body?.history)
    ? req.body.history
        .filter((item) => item && ["user", "assistant"].includes(item.role))
        .slice(-6)
        .map((item) => ({ role: item.role, content: cleanInput(item.content, 500) }))
    : [];
  const currentPage = pageOptions.includes(req.body?.currentPage) ? req.body.currentPage : "";

  try {
    const intent = await interpretMessage(text, history, currentPage);
    if (intent.kind === "navigate" && intent.page && pageOptions.includes(intent.page)) {
      return res.json({ reply: intent.reply || `Apro la sezione ${intent.page}.`, navigate: intent.page });
    }
    if (intent.kind === "search" && intent.entity) {
      const result = searchData(intent);
      return res.json({ reply: `${result.rows.length ? `Ho trovato ${result.rows.length}${result.truncated ? " o più" : ""} risultati.` : "Non ho trovato risultati con questi criteri."}`, result });
    }
    if (intent.kind === "report") {
      return res.json({ reply: "Ecco il riepilogo calcolato sui dati presenti nel gestionale.", result: getReport(intent.year) });
    }
    if (intent.kind === "prepare_action" && intent.operation) {
      const prepared = prepareAction(intent);
      if (prepared.error) return res.json({ reply: prepared.error });
      return res.json({ reply: "Controlla i dettagli e conferma solo se sono corretti.", proposal: createProposal(prepared) });
    }
    return res.json({ reply: intent.reply || "Posso aiutarti a trovare dati, aprire una sezione o preparare alcune operazioni del gestionale." });
  } catch (error) {
    console.error("[assistant] Errore nella richiesta:", error.message);
    const unauthenticated = Number(error.statusCode || error.status) === 401 || /unauthenticated|ai_gateway_api_key/i.test(String(error.message || ""));
    const status = Number(error.statusCode || error.status) === 429 ? 429 : unauthenticated ? 503 : 502;
    const message = status === 429
      ? "Il servizio AI è momentaneamente occupato. Riprova tra poco."
      : unauthenticated
        ? "L’assistente IA non è autorizzato in questa anteprima. Collega il repository a un progetto Vercel abilitato al Gateway e riprova."
        : "Non riesco a interpretare la richiesta in questo momento. Riprova tra poco.";
    return res.status(status).json({ error: message });
  }
});

router.post("/assistant/confirm", requireSameOrigin, (req, res) => {
  const token = cleanInput(req.body?.token, 100);
  const action = pendingActions.get(token);
  if (!action || action.expiresAt <= Date.now()) {
    pendingActions.delete(token);
    return res.status(410).json({ error: "La conferma è scaduta. Prepara di nuovo l’operazione." });
  }
  pendingActions.delete(token);

  try {
    let message;
    if (action.operation === "create_client") {
      const category = queryOne("SELECT id FROM tipologie_cliente WHERE id = ?", [action.categoryId]);
      if (!category) return res.status(409).json({ error: "La tipologia selezionata non è più disponibile. Nessun cliente è stato creato." });
      const id = clientiRepository.createCliente({
        nome: action.name,
        id_tipologia: action.categoryId,
        anno: action.year,
        contabilita: 0,
      });
      message = `Cliente “${action.name}” creato (scheda ${id}).`;
      req.app.get("io")?.emit("broadcast:clienti_updated");
    } else if (action.operation === "create_note") {
      if (action.clientId && !queryOne("SELECT id FROM clienti WHERE id = ? AND attivo = 1", [action.clientId])) {
        return res.status(409).json({ error: "Il cliente associato non è più attivo. Nessuna scadenza è stata creata." });
      }
      const id = appuntiRepository.createAppunto({
        titolo: action.title,
        contenuto: action.content,
        id_cliente: action.clientId,
        data_scadenza: action.dueDate,
        priorita: action.priority,
        completato: 0,
      });
      message = `Scadenza “${action.title}” creata (scheda ${id}).`;
      req.app.get("io")?.emit("broadcast:appunti_updated");
    } else if (action.operation === "create_document") {
      if (action.clientId && !queryOne("SELECT id FROM clienti WHERE id = ? AND attivo = 1", [action.clientId])) {
        return res.status(409).json({ error: "Il cliente associato non è più attivo. Nessuna nota è stata creata." });
      }
      const id = paginaBiancaRepository.createPaginaBianca({
        tipo: action.type,
        titolo: action.title || null,
        contenuto: action.content || null,
        id_cliente: action.clientId,
      });
      message = `Nota ${action.type === "studio" ? "dello studio" : "cliente"} creata${action.title ? `: “${action.title}”` : ""} (scheda ${id}).`;
      req.app.get("io")?.emit("broadcast:pagina_bianca_updated");
    } else if (action.operation === "create_adempimento") {
      const duplicate = queryOne(
        "SELECT id FROM adempimenti WHERE attivo = 1 AND LOWER(TRIM(nome)) = LOWER(TRIM(?)) LIMIT 1",
        [action.name],
      );
      if (duplicate) return res.status(409).json({ error: `È già presente un adempimento attivo chiamato “${action.name}”. Nessuna modifica è stata applicata.` });
      const created = adempimentiRepository.createAdempimentoPersonalizzato({
        nome: action.name,
        descrizione: action.description || undefined,
        scadenza_tipo: action.type,
        genera_immediatamente: false,
      });
      message = `Adempimento “${action.name}” creato (${action.type}, codice ${created.codice}). Non è stato assegnato ai clienti.`;
      req.app.get("io")?.emit("broadcast:adempimenti_updated");
    } else if (action.operation === "assign_adempimento") {
      const client = queryOne("SELECT id, nome FROM clienti WHERE id = ? AND attivo = 1", [action.clientId]);
      const adempimento = queryOne("SELECT * FROM adempimenti WHERE id = ? AND attivo = 1", [action.adempimento.id]);
      if (!client || normalize(client.nome) !== normalize(action.clientName) || !adempimento || normalize(adempimento.nome) !== normalize(action.adempimento.nome) || adempimento.scadenza_tipo !== action.adempimento.scadenza_tipo) {
        return res.status(409).json({ error: "Il cliente o l’adempimento è cambiato dopo la richiesta. Nessuna assegnazione è stata fatta; prepara di nuovo l’operazione." });
      }
      const result = adempimentiRepository.inserisciAdempimentoSeAssenteConDettagli(
        action.clientId,
        adempimento,
        action.year,
      );
      message = result.inseriti
        ? `Assegnazione completata: ${result.inseriti} periodi nuovi per “${action.adempimento.nome}” a ${action.clientName}; ${result.mantenuti} già presenti sono stati mantenuti.`
        : `L’adempimento era già assegnato a ${action.clientName}; non sono stati creati duplicati.`;
      req.app.get("io")?.emit("broadcast:clienti_updated");
      req.app.get("io")?.emit("broadcast:scadenzario_updated");
    } else if (action.operation === "complete_note") {
      appuntiRepository.toggleAppuntoCompletato(action.id, true);
      message = `Appunto “${action.title}” segnato come completato.`;
      req.app.get("io")?.emit("broadcast:appunti_updated");
    } else if (action.operation === "delete_client") {
      const client = queryOne("SELECT id, nome FROM clienti WHERE id = ? AND attivo = 1", [action.id]);
      if (!client || normalize(client.nome) !== normalize(action.name)) return res.status(409).json({ error: "Il cliente non è più attivo o la scheda è cambiata. Nessuna eliminazione è stata eseguita." });
      const eligibility = clientiRepository.canDeleteCliente(action.id);
      if (!eligibility.canDelete) return res.status(409).json({ error: `La scheda è cambiata: “${client.nome}” ora ha ${eligibility.adempimentiCount} adempimenti collegati. Nessuna eliminazione è stata eseguita.` });
      clientiRepository.deleteCliente(action.id);
      message = `Scheda di “${client.nome}” spostata nel cestino.`;
      req.app.get("io")?.emit("broadcast:clienti_updated");
    } else if (action.operation === "delete_note") {
      const note = queryOne("SELECT id, titolo FROM appunti WHERE id = ?", [action.id]);
      if (!note || normalize(note.titolo) !== normalize(action.title)) return res.status(409).json({ error: "La scadenza non è più presente o è cambiata. Nessuna eliminazione è stata eseguita." });
      appuntiRepository.deleteAppunto(action.id);
      message = `Scadenza “${note.titolo}” spostata nel cestino.`;
      req.app.get("io")?.emit("broadcast:appunti_updated");
    } else if (action.operation === "delete_document") {
      const note = queryOne("SELECT id, titolo FROM pagina_bianca WHERE id = ?", [action.id]);
      if (!note || normalize(note.titolo || "senza titolo") !== normalize(action.title)) return res.status(409).json({ error: "La nota non è più presente o è cambiata. Nessuna eliminazione è stata eseguita." });
      paginaBiancaRepository.deletePaginaBianca(action.id);
      message = `Nota “${note.titolo || "senza titolo"}” spostata nel cestino.`;
      req.app.get("io")?.emit("broadcast:pagina_bianca_updated");
    } else if (action.operation === "delete_adempimento") {
      const adempimento = queryOne("SELECT id, nome FROM adempimenti WHERE id = ? AND attivo = 1", [action.id]);
      if (!adempimento || normalize(adempimento.nome) !== normalize(action.name)) return res.status(409).json({ error: "L’adempimento non è più attivo o è cambiato. Nessuna eliminazione è stata eseguita." });
      const eligibility = adempimentiRepository.canDeleteAdempimento(action.id);
      if (!eligibility.canDelete) return res.status(409).json({ error: `L’adempimento è cambiato: “${adempimento.nome}” è ora assegnato a ${eligibility.clientiCount} periodi/clienti. Nessuna eliminazione è stata eseguita.` });
      adempimentiRepository.deleteAdempimento(action.id);
      message = `Adempimento “${adempimento.nome}” spostato nel cestino.`;
      req.app.get("io")?.emit("broadcast:adempimenti_updated");
    } else if (action.operation === "delete_assignment") {
      const client = queryOne("SELECT id, nome FROM clienti WHERE id = ? AND attivo = 1", [action.clientId]);
      const adempimento = queryOne("SELECT id, nome FROM adempimenti WHERE id = ? AND attivo = 1", [action.adempimentoId]);
      if (!client || normalize(client.nome) !== normalize(action.clientName) || !adempimento || normalize(adempimento.nome) !== normalize(action.adempimentoName)) return res.status(409).json({ error: "Il cliente o l’adempimento non è più attivo o è cambiato. Nessuna eliminazione è stata eseguita." });
      const currentIds = queryAll(
        "SELECT id FROM adempimenti_cliente WHERE id_cliente = ? AND id_adempimento = ? AND anno = ? ORDER BY id",
        [action.clientId, action.adempimentoId, action.year],
      ).map((row) => Number(row.id));
      if (JSON.stringify(currentIds) !== JSON.stringify(action.expectedIds)) return res.status(409).json({ error: "I periodi assegnati sono cambiati dopo la richiesta. Nessuna eliminazione è stata eseguita; prepara di nuovo l’operazione." });
      const result = adempimentiRepository.eliminaAdempimentiDaClienti([action.adempimentoId], [action.clientId], action.year);
      message = `${result.eliminati} periodi di “${action.adempimentoName}” per ${action.clientName} spostati nel cestino.`;
      req.app.get("io")?.emit("broadcast:clienti_updated");
      req.app.get("io")?.emit("broadcast:scadenzario_updated");
    } else if (action.operation === "restore_all_trash") {
      const items = action.expectedItems.map((expected) => cestinoRepository.getCestinoItem(expected.id));
      if (items.some((item, index) => !item || fingerprintTrashItem(item) !== action.expectedItems[index].fingerprint)) {
        return res.status(409).json({ error: "Il contenuto del cestino è cambiato dopo la richiesta. Nessun elemento è stato ripristinato; prepara di nuovo l’operazione." });
      }
      const io = req.app.get("io");
      if (!io) return res.status(503).json({ error: "Il servizio di aggiornamento del gestionale non è disponibile. Nessun ripristino è stato eseguito." });
      let restoredCount = 0;
      let failedCount = 0;
      for (const item of items) {
        try {
          const restored = cestinoRestoreService.restoreItem(io, item);
          if (restored) {
            cestinoRepository.eliminaDalCestino(item.id);
            restoredCount += 1;
          } else {
            failedCount += 1;
          }
        } catch {
          failedCount += 1;
        }
      }
      io.emit("broadcast:cestino_updated");
      message = `Ripristinati ${restoredCount} ${restoredCount === 1 ? "elemento" : "elementi"}; ${failedCount} ${failedCount === 1 ? "elemento è rimasto" : "elementi sono rimasti"} nel cestino perché i controlli non sono stati superati.`;
    } else if (action.operation === "restore_trash") {
      const item = cestinoRepository.getCestinoItem(action.id);
      if (!item || item.tabella !== action.table || Number(item.record_id) !== Number(action.recordId) || fingerprintTrashItem(item) !== action.fingerprint) {
        return res.status(409).json({ error: "L’elemento è cambiato o non è più nel cestino. Nessun ripristino è stato eseguito." });
      }
      const io = req.app.get("io");
      if (!io) return res.status(503).json({ error: "Il servizio di aggiornamento del gestionale non è disponibile. Nessun ripristino è stato eseguito." });
      const restored = cestinoRestoreService.restoreItem(io, item);
      if (!restored) return res.status(409).json({ error: "Il gestionale non supporta il ripristino di questo elemento." });
      cestinoRepository.eliminaDalCestino(action.id);
      io.emit("broadcast:cestino_updated");
      message = `“${getTrashItemLabel(item)}” è stato ripristinato dal cestino.`;
    } else if (action.operation === "delete_trash_item") {
      const item = cestinoRepository.getCestinoItem(action.id);
      if (!item || item.tabella !== action.table || Number(item.record_id) !== Number(action.recordId) || fingerprintTrashItem(item) !== action.fingerprint) {
        return res.status(409).json({ error: "L’elemento è cambiato o non è più nel cestino. Nessuna eliminazione definitiva è stata eseguita." });
      }
      cestinoRepository.eliminaDalCestino(action.id);
      req.app.get("io")?.emit("broadcast:cestino_updated");
      message = `“${getTrashItemLabel(item)}” è stato eliminato definitivamente dal cestino.`;
    } else if (action.operation === "empty_trash") {
      const currentIds = queryAll("SELECT id FROM cestino ORDER BY id").map((row) => Number(row.id));
      if (JSON.stringify(currentIds) !== JSON.stringify(action.expectedIds)) {
        return res.status(409).json({ error: "Il contenuto del cestino è cambiato dopo la richiesta. Nessun elemento è stato eliminato; prepara di nuovo l’operazione." });
      }
      const count = cestinoRepository.svuotaCestino();
      req.app.get("io")?.emit("broadcast:cestino_updated");
      message = `Cestino svuotato: ${count} ${count === 1 ? "elemento eliminato" : "elementi eliminati"} definitivamente.`;
    } else {
      return res.status(400).json({ error: "Operazione non supportata." });
    }
    return res.json({ message });
  } catch (error) {
    console.error("[assistant] Operazione confermata non riuscita:", error.message);
    const duplicate = String(error.message).includes("NOME_DUPLICATO");
    return res.status(duplicate ? 409 : 400).json({ error: duplicate ? "Esiste già un cliente attivo con quel nome; non è stato creato un duplicato." : "Non è stato possibile completare l’operazione. Controlla i dati nella sezione del gestionale e riprova." });
  }
});

module.exports = router;
