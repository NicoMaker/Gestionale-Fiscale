/**
 * RICERCA.JS — Interrogazioni di sola lettura usate dall'assistente.
 *
 * Tutte le funzioni lavorano sul database locale del gestionale e restituiscono
 * righe già "leggibili" (date in italiano, importi in euro, stati con etichetta).
 * Le colonne che iniziano con "_" sono dati di servizio (id) e non vengono
 * mostrate nella tabella della chat.
 */
const { queryAll, queryOne } = require("../config/database");

const PAGE_SIZE = 100;

const MESI = [
  "", "Gennaio", "Febbraio", "Marzo", "Aprile", "Maggio", "Giugno",
  "Luglio", "Agosto", "Settembre", "Ottobre", "Novembre", "Dicembre",
];
const STATI = {
  da_fare: "Da fare",
  in_corso: "In corso",
  completato: "Completato",
  n_a: "N/A",
  text_only: "Solo testo",
};

// ─── utilità di formato ──────────────────────────────────────────────────────
function oggiISO() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
function aggiungiGiorni(iso, giorni) {
  const d = new Date(`${iso}T12:00:00`);
  d.setDate(d.getDate() + giorni);
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
function dataIt(iso) {
  if (!iso) return "";
  const m = String(iso).match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : String(iso);
}
function euro(n) {
  if (n === null || n === undefined || n === "" || Number.isNaN(Number(n))) return "";
  const [intero, dec] = Math.abs(Number(n)).toFixed(2).split(".");
  return `${Number(n) < 0 ? "-" : ""}${intero.replace(/\B(?=(\d{3})+(?!\d))/g, ".")},${dec} €`;
}
function like(term) {
  const pulito = String(term || "").trim().slice(0, 160);
  return `%${pulito.replace(/[\\%_]/g, "\\$&")}%`;
}
function inClause(lista) {
  return `(${lista.map(() => "?").join(",")})`;
}
function periodoLabel(r) {
  if (r.mese) return `${MESI[r.mese]} ${r.anno}`;
  if (r.trimestre) return `${r.trimestre}° trimestre ${r.anno}`;
  if (r.semestre) return `${r.semestre}° semestre ${r.anno}`;
  return `Annuale ${r.anno}`;
}
function importoTotaleSql(alias = "ac") {
  return `(COALESCE(${alias}.importo,0)+COALESCE(${alias}.importo_saldo,0)+COALESCE(${alias}.importo_iva,0)+COALESCE(${alias}.importo_contabilita,0))`;
}
function annoCorrente() {
  return new Date().getFullYear();
}

// ─── SCADENZE (adempimenti assegnati ai clienti) ─────────────────────────────
function condizioniScadenze(f) {
  const anno = f.year || annoCorrente();
  const where = ["ac.anno = ?", "c.attivo = 1"];
  const par = [anno];
  if (f.clienteId) { where.push("ac.id_cliente = ?"); par.push(f.clienteId); }
  if (f.adempimentoIds?.length) {
    where.push(`ac.id_adempimento IN ${inClause(f.adempimentoIds)}`);
    par.push(...f.adempimentoIds);
  }
  if (f.stati?.length) {
    where.push(`ac.stato IN ${inClause(f.stati)}`);
    par.push(...f.stati);
  }
  if (f.mese) { where.push("ac.mese = ?"); par.push(f.mese); }
  if (f.meseScadenza) { where.push("CAST(strftime('%m', ac.data_scadenza) AS INTEGER) = ?"); par.push(f.meseScadenza); }
  if (f.trimestre) { where.push("ac.trimestre = ?"); par.push(f.trimestre); }
  if (f.semestre) { where.push("ac.semestre = ?"); par.push(f.semestre); }
  if (f.tipologiaIds?.length || f.sottotipologiaIds?.length) {
    const sub = ["cc.id_cliente = ac.id_cliente", "cc.anno = ac.anno"];
    if (f.tipologiaIds?.length) { sub.push(`cc.id_tipologia IN ${inClause(f.tipologiaIds)}`); par.push(...f.tipologiaIds); }
    if (f.sottotipologiaIds?.length) { sub.push(`cc.id_sottotipologia IN ${inClause(f.sottotipologiaIds)}`); par.push(...f.sottotipologiaIds); }
    where.push(`EXISTS (SELECT 1 FROM clienti_config_annuale cc WHERE ${sub.join(" AND ")})`);
  }
  if (f.scadute) {
    where.push("ac.data_scadenza < ? AND ac.stato IN ('da_fare','in_corso')");
    par.push(oggiISO());
  }
  if (f.entroGiorni) {
    where.push("ac.data_scadenza BETWEEN ? AND ? AND ac.stato IN ('da_fare','in_corso')");
    par.push(oggiISO(), aggiungiGiorni(oggiISO(), f.entroGiorni));
  }
  if (f.senzaImporto) where.push(`${importoTotaleSql()} = 0 AND a.is_checkbox = 0 AND a.is_text_only = 0`);
  if (f.importoMin != null) { where.push(`${importoTotaleSql()} >= ?`); par.push(f.importoMin); }
  if (f.importoMax != null) { where.push(`${importoTotaleSql()} <= ?`); par.push(f.importoMax); }
  if (f.searchTerm) {
    where.push("(c.nome LIKE ? ESCAPE '\\' OR a.nome LIKE ? ESCAPE '\\' OR a.codice LIKE ? ESCAPE '\\' OR ac.note LIKE ? ESCAPE '\\')");
    const p = like(f.searchTerm);
    par.push(p, p, p, p);
  }
  return { where: where.join(" AND "), par, anno };
}

const FROM_SCADENZE = `FROM adempimenti_cliente ac
  JOIN clienti c ON c.id = ac.id_cliente
  JOIN adempimenti a ON a.id = ac.id_adempimento`;

function cercaScadenze(f, offset) {
  const { where, par, anno } = condizioniScadenze(f);
  const righe = queryAll(
    `SELECT ac.id, ac.id_cliente, c.nome AS cliente, a.codice, a.nome AS adempimento, ac.anno, ac.mese, ac.trimestre,
            ac.semestre, ac.stato, ac.data_scadenza, ac.data_completamento, ac.importo, ac.importo_saldo,
            ac.importo_acconto1, ac.importo_acconto2, ac.importo_iva, ac.importo_contabilita, ac.note
     ${FROM_SCADENZE} WHERE ${where}
     ORDER BY ac.data_scadenza IS NULL, ac.data_scadenza, c.nome, a.nome LIMIT ? OFFSET ?`,
    [...par, PAGE_SIZE + 1, offset],
  );
  const oggi = oggiISO();
  const rows = righe.map((r) => {
    const dettagli = [];
    if (r.importo) dettagli.push(`Importo ${euro(r.importo)}`);
    if (r.importo_saldo) dettagli.push(`Saldo ${euro(r.importo_saldo)}`);
    if (r.importo_acconto1) dettagli.push(`1° acconto ${euro(r.importo_acconto1)}`);
    if (r.importo_acconto2) dettagli.push(`2° acconto ${euro(r.importo_acconto2)}`);
    if (r.importo_iva) dettagli.push(`IVA ${euro(r.importo_iva)}`);
    if (r.importo_contabilita) dettagli.push(`Contabilità ${euro(r.importo_contabilita)}`);
    const scaduta = r.data_scadenza && r.data_scadenza < oggi && ["da_fare", "in_corso"].includes(r.stato);
    return {
      cliente: r.cliente,
      adempimento: `${r.adempimento}`,
      periodo: periodoLabel(r),
      stato: STATI[r.stato] || r.stato,
      scadenza: dataIt(r.data_scadenza) + (scaduta ? " ⚠ scaduta" : ""),
      importi: dettagli.join(" · "),
      note: r.note || "",
      _clienteId: r.id_cliente,
      _anno: r.anno,
    };
  });
  return { rows, anno };
}

function totaliScadenze(f) {
  const { where, par } = condizioniScadenze(f);
  const t = queryOne(
    `SELECT COUNT(*) AS n,
            SUM(CASE WHEN ac.stato='da_fare' THEN 1 ELSE 0 END) AS da_fare,
            SUM(CASE WHEN ac.stato='in_corso' THEN 1 ELSE 0 END) AS in_corso,
            SUM(CASE WHEN ac.stato='completato' THEN 1 ELSE 0 END) AS completato,
            SUM(CASE WHEN ac.data_scadenza < ? AND ac.stato IN ('da_fare','in_corso') THEN 1 ELSE 0 END) AS scadute,
            SUM(${importoTotaleSql()}) AS importo,
            COUNT(DISTINCT ac.id_cliente) AS clienti
     ${FROM_SCADENZE} WHERE ${where}`,
    [oggiISO(), ...par],
  );
  return t || {};
}

// ─── CLIENTI ─────────────────────────────────────────────────────────────────
function cercaClienti(f, offset) {
  const anno = f.year || annoCorrente();
  const where = [];
  const par = [anno, anno];
  if (f.activeOnly !== false) where.push("c.attivo = 1");
  if (f.clienteId) { where.push("c.id = ?"); par.push(f.clienteId); }
  if (f.tipologiaIds?.length) { where.push(`cc.id_tipologia IN ${inClause(f.tipologiaIds)}`); par.push(...f.tipologiaIds); }
  if (f.sottotipologiaIds?.length) { where.push(`cc.id_sottotipologia IN ${inClause(f.sottotipologiaIds)}`); par.push(...f.sottotipologiaIds); }
  if (f.contabilita === true) where.push("c.contabilita = 1");
  if (f.contabilita === false) where.push("c.contabilita = 0");
  if (f.citta) { where.push("(c.citta LIKE ? ESCAPE '\\' OR c.provincia LIKE ? ESCAPE '\\')"); par.push(like(f.citta), like(f.citta)); }
  if (f.periodicita) { where.push("cc.periodicita = ?"); par.push(f.periodicita); }
  if (f.senzaAdempimenti) {
    where.push("NOT EXISTS (SELECT 1 FROM adempimenti_cliente x WHERE x.id_cliente = c.id AND x.anno = ?)");
    par.push(anno);
  }
  if (f.adempimentoIds?.length) {
    where.push(`EXISTS (SELECT 1 FROM adempimenti_cliente x WHERE x.id_cliente = c.id AND x.anno = ? AND x.id_adempimento IN ${inClause(f.adempimentoIds)})`);
    par.push(anno, ...f.adempimentoIds);
  }
  if (f.campoMancante) {
    const col = { email: "email", pec: "pec", iban: "iban", telefono: "telefono", sdi: "sdi", cf: "codice_fiscale", piva: "partita_iva" }[f.campoMancante];
    if (col) where.push(`(c.${col} IS NULL OR TRIM(c.${col}) = '')`);
  }
  if (f.searchTerm) {
    where.push("(c.nome LIKE ? ESCAPE '\\' OR c.codice_fiscale LIKE ? ESCAPE '\\' OR c.partita_iva LIKE ? ESCAPE '\\' OR c.email LIKE ? ESCAPE '\\' OR c.pec LIKE ? ESCAPE '\\' OR c.citta LIKE ? ESCAPE '\\' OR c.referente LIKE ? ESCAPE '\\' OR c.telefono LIKE ? ESCAPE '\\')");
    const p = like(f.searchTerm);
    par.push(p, p, p, p, p, p, p, p);
  }
  const righe = queryAll(
    `SELECT c.id, c.nome, t.codice AS tip_codice, t.nome AS tip_nome, st.nome AS sottotipologia, cc.periodicita,
            c.codice_fiscale, c.partita_iva, c.email, c.pec, c.telefono, c.citta, c.provincia, c.referente, c.contabilita, c.attivo,
            (SELECT COUNT(*) FROM adempimenti_cliente x WHERE x.id_cliente = c.id AND x.anno = ? AND x.stato IN ('da_fare','in_corso')) AS aperti
     FROM clienti c
     LEFT JOIN clienti_config_annuale cc ON cc.id_cliente = c.id
          AND cc.anno = (SELECT MAX(z.anno) FROM clienti_config_annuale z WHERE z.id_cliente = c.id AND z.anno <= ?)
     LEFT JOIN tipologie_cliente t ON t.id = cc.id_tipologia
     LEFT JOIN sottotipologie st ON st.id = cc.id_sottotipologia
     ${where.length ? "WHERE " + where.join(" AND ") : ""}
     ORDER BY c.nome LIMIT ? OFFSET ?`,
    [...par, PAGE_SIZE + 1, offset],
  );
  const rows = righe.map((r) => ({
    nome: r.nome + (r.attivo ? "" : " (non attivo)"),
    tipologia: r.tip_codice ? `${r.tip_codice} · ${r.sottotipologia || r.tip_nome}` : "",
    città: [r.citta, r.provincia && `(${r.provincia})`].filter(Boolean).join(" "),
    codice_fiscale: r.codice_fiscale || "",
    partita_iva: r.partita_iva || "",
    contatti: [r.email, r.pec, r.telefono].filter(Boolean).join(" · "),
    contabilità: r.contabilita ? "Sì" : "No",
    adempimenti_aperti: r.aperti,
    _clienteId: r.id,
    _anno: anno,
  }));
  return { rows, anno };
}

// ─── ALTRE ENTITÀ ────────────────────────────────────────────────────────────
function cercaAppunti(f, offset) {
  const where = ["1=1"];
  const par = [];
  if (f.clienteId) { where.push("a.id_cliente = ?"); par.push(f.clienteId); }
  if (f.stati?.includes("completato") && !f.stati.includes("da_fare")) where.push("a.completato = 1");
  else if (f.stati?.length && !f.stati.includes("completato")) where.push("a.completato = 0");
  if (f.scadute) { where.push("a.completato = 0 AND a.data_scadenza < ?"); par.push(oggiISO()); }
  if (f.entroGiorni) { where.push("a.completato = 0 AND a.data_scadenza BETWEEN ? AND ?"); par.push(oggiISO(), aggiungiGiorni(oggiISO(), f.entroGiorni)); }
  if (f.priorita) { where.push("a.priorita = ?"); par.push(f.priorita); }
  if (f.searchTerm) {
    where.push("(a.titolo LIKE ? ESCAPE '\\' OR a.contenuto LIKE ? ESCAPE '\\' OR c.nome LIKE ? ESCAPE '\\')");
    const p = like(f.searchTerm);
    par.push(p, p, p);
  }
  const righe = queryAll(
    `SELECT a.id, a.titolo, a.contenuto, a.data_scadenza, a.priorita, a.completato, a.id_cliente, c.nome AS cliente
     FROM appunti a LEFT JOIN clienti c ON c.id = a.id_cliente
     WHERE ${where.join(" AND ")}
     ORDER BY a.completato, a.data_scadenza IS NULL, a.data_scadenza LIMIT ? OFFSET ?`,
    [...par, PAGE_SIZE + 1, offset],
  );
  const oggi = oggiISO();
  return {
    rows: righe.map((r) => ({
      titolo: r.titolo,
      cliente: r.cliente || "—",
      scadenza: dataIt(r.data_scadenza) + (!r.completato && r.data_scadenza && r.data_scadenza < oggi ? " ⚠ scaduta" : ""),
      priorità: r.priorita || "",
      stato: r.completato ? "Completato" : "Aperto",
      dettaglio: String(r.contenuto || "").slice(0, 140),
      _clienteId: r.id_cliente || undefined,
    })),
  };
}

function cercaNote(f, offset) {
  const where = ["1=1"];
  const par = [];
  if (f.clienteId) { where.push("pb.id_cliente = ?"); par.push(f.clienteId); }
  if (f.searchTerm) {
    where.push("(pb.titolo LIKE ? ESCAPE '\\' OR pb.contenuto LIKE ? ESCAPE '\\' OR pb.allegati LIKE ? ESCAPE '\\' OR c.nome LIKE ? ESCAPE '\\')");
    const p = like(f.searchTerm);
    par.push(p, p, p, p);
  }
  const righe = queryAll(
    `SELECT pb.id, pb.tipo, pb.titolo, pb.contenuto, pb.data_creazione, pb.id_cliente, c.nome AS cliente
     FROM pagina_bianca pb LEFT JOIN clienti c ON c.id = pb.id_cliente
     WHERE ${where.join(" AND ")} ORDER BY pb.data_creazione DESC LIMIT ? OFFSET ?`,
    [...par, PAGE_SIZE + 1, offset],
  );
  return {
    rows: righe.map((r) => ({
      tipo: r.tipo === "cliente" ? "Nota cliente" : "Nota studio",
      titolo: r.titolo || "(senza titolo)",
      cliente: r.cliente || "—",
      creata_il: dataIt(r.data_creazione),
      anteprima: String(r.contenuto || "").replace(/\s+/g, " ").slice(0, 140),
      _clienteId: r.id_cliente || undefined,
    })),
  };
}

function cercaAdempimenti(f, offset) {
  const anno = f.year || annoCorrente();
  const where = ["1=1"];
  const par = [anno];
  if (f.adempimentoIds?.length) { where.push(`a.id IN ${inClause(f.adempimentoIds)}`); par.push(...f.adempimentoIds); }
  if (f.periodicita) { where.push("a.scadenza_tipo = ?"); par.push(f.periodicita); }
  if (f.searchTerm) {
    where.push("(a.nome LIKE ? ESCAPE '\\' OR a.codice LIKE ? ESCAPE '\\' OR a.descrizione LIKE ? ESCAPE '\\')");
    const p = like(f.searchTerm);
    par.push(p, p, p);
  }
  const righe = queryAll(
    `SELECT a.id, a.codice, a.nome, a.descrizione, a.scadenza_tipo, a.is_contabilita, a.has_rate, a.is_checkbox, a.is_text_only, a.attivo,
            (SELECT COUNT(*) FROM adempimenti_cliente x WHERE x.id_adempimento = a.id AND x.anno = ?) AS assegnati
     FROM adempimenti a WHERE a.attivo = 1 AND ${where.join(" AND ")} ORDER BY a.nome LIMIT ? OFFSET ?`,
    [...par, PAGE_SIZE + 1, offset],
  );
  return {
    rows: righe.map((r) => ({
      codice: r.codice,
      adempimento: r.nome,
      periodicità: r.scadenza_tipo,
      caratteristiche: [r.has_rate && "a rate", r.is_contabilita && "con contabilità/IVA", r.is_checkbox && "spunta", r.is_text_only && "solo testo"].filter(Boolean).join(", ") || "standard",
      assegnati_nell_anno: r.assegnati,
      descrizione: r.descrizione || "",
    })),
    anno,
  };
}

function cercaTipologie(f, offset) {
  const where = ["1=1"];
  const par = [];
  if (f.tipologiaIds?.length) { where.push(`id IN ${inClause(f.tipologiaIds)}`); par.push(...f.tipologiaIds); }
  if (f.searchTerm) {
    where.push("(nome LIKE ? ESCAPE '\\' OR codice LIKE ? ESCAPE '\\' OR descrizione LIKE ? ESCAPE '\\')");
    const p = like(f.searchTerm);
    par.push(p, p, p);
  }
  const righe = queryAll(
    `SELECT id, codice, nome, descrizione,
            (SELECT COUNT(*) FROM clienti_config_annuale cc JOIN clienti c ON c.id = cc.id_cliente
              WHERE cc.id_tipologia = tipologie_cliente.id AND cc.anno = ? AND c.attivo = 1) AS clienti
     FROM tipologie_cliente WHERE ${where.join(" AND ")} ORDER BY nome LIMIT ? OFFSET ?`,
    [f.year || annoCorrente(), ...par, PAGE_SIZE + 1, offset],
  );
  return { rows: righe.map((r) => ({ codice: r.codice, tipologia: r.nome, clienti_attivi: r.clienti, descrizione: r.descrizione || "" })) };
}

function cercaSottotipologie(f, offset) {
  const where = ["st.is_separator = 0"];
  const par = [];
  if (f.tipologiaIds?.length) { where.push(`st.id_tipologia IN ${inClause(f.tipologiaIds)}`); par.push(...f.tipologiaIds); }
  if (f.sottotipologiaIds?.length) { where.push(`st.id IN ${inClause(f.sottotipologiaIds)}`); par.push(...f.sottotipologiaIds); }
  if (f.searchTerm) {
    where.push("(st.nome LIKE ? ESCAPE '\\' OR st.codice LIKE ? ESCAPE '\\' OR t.nome LIKE ? ESCAPE '\\')");
    const p = like(f.searchTerm);
    par.push(p, p, p);
  }
  const righe = queryAll(
    `SELECT st.id, st.codice, st.nome, t.nome AS tipologia, t.codice AS tip_codice
     FROM sottotipologie st JOIN tipologie_cliente t ON t.id = st.id_tipologia
     WHERE ${where.join(" AND ")} ORDER BY t.nome, st.ordine, st.nome LIMIT ? OFFSET ?`,
    [...par, PAGE_SIZE + 1, offset],
  );
  return { rows: righe.map((r) => ({ codice: r.codice, sottotipologia: r.nome, tipologia: `${r.tip_codice} · ${r.tipologia}` })) };
}

function cercaCestino(f, offset) {
  const where = ["1=1"];
  const par = [];
  if (f.searchTerm) {
    where.push("(tabella LIKE ? ESCAPE '\\' OR dati_json LIKE ? ESCAPE '\\')");
    const p = like(f.searchTerm);
    par.push(p, p);
  }
  const righe = queryAll(
    `SELECT id, tabella, record_id, dati_json, data_eliminazione FROM cestino
     WHERE ${where.join(" AND ")} ORDER BY data_eliminazione DESC LIMIT ? OFFSET ?`,
    [...par, PAGE_SIZE + 1, offset],
  );
  const NOMI = { clienti: "Cliente", adempimenti: "Adempimento", appunti: "Scadenza studio", pagina_bianca: "Nota", adempimenti_cliente: "Adempimento assegnato" };
  return {
    rows: righe.map((row) => {
      let d = {};
      try { d = JSON.parse(row.dati_json || "{}"); } catch { /* json non valido */ }
      const etichetta = d.nome || d.titolo || d.codice ||
        (d.cliente_nome && d.adempimento_nome ? `${d.cliente_nome} · ${d.adempimento_nome}${d.anno ? ` · ${d.anno}` : ""}` : `Record #${row.record_id}`);
      return { id: row.id, tipo: NOMI[row.tabella] || row.tabella, elemento: etichetta, eliminato_il: dataIt(row.data_eliminazione) };
    }),
  };
}

function cercaConfigurazioni(f, offset) {
  const anno = f.year || annoCorrente();
  const where = ["cc.anno = ?"];
  const par = [anno];
  if (f.activeOnly !== false) where.push("c.attivo = 1");
  if (f.clienteId) { where.push("c.id = ?"); par.push(f.clienteId); }
  if (f.tipologiaIds?.length) { where.push(`cc.id_tipologia IN ${inClause(f.tipologiaIds)}`); par.push(...f.tipologiaIds); }
  if (f.sottotipologiaIds?.length) { where.push(`cc.id_sottotipologia IN ${inClause(f.sottotipologiaIds)}`); par.push(...f.sottotipologiaIds); }
  if (f.periodicita) { where.push("cc.periodicita = ?"); par.push(f.periodicita); }
  if (f.searchTerm) { where.push("c.nome LIKE ? ESCAPE '\\'"); par.push(like(f.searchTerm)); }
  const righe = queryAll(
    `SELECT c.id AS id_cliente, c.nome AS cliente, cc.anno, t.nome AS tipologia, st.nome AS sottotipologia, cc.col2_value, cc.col3_value, cc.periodicita
     FROM clienti_config_annuale cc JOIN clienti c ON c.id = cc.id_cliente
     LEFT JOIN tipologie_cliente t ON t.id = cc.id_tipologia LEFT JOIN sottotipologie st ON st.id = cc.id_sottotipologia
     WHERE ${where.join(" AND ")} ORDER BY c.nome LIMIT ? OFFSET ?`,
    [...par, PAGE_SIZE + 1, offset],
  );
  return {
    rows: righe.map((r) => ({
      cliente: r.cliente, anno: r.anno, tipologia: r.tipologia || "", sottotipologia: r.sottotipologia || "",
      periodicità: r.periodicita || "", _clienteId: r.id_cliente, _anno: r.anno,
    })),
    anno,
  };
}

const PAGINA_PER_ENTITA = {
  clienti: "clienti", configurazioni: "clienti", scadenze: "scadenzario_globale", adempimenti: "adempimenti",
  appunti: "appunti", note: "pagina_bianca", tipologie: "tipologie", sottotipologie: "tipologie", cestino: "cestino",
};
const ETICHETTE = {
  clienti: "Clienti", configurazioni: "Configurazioni annuali", scadenze: "Scadenze e adempimenti assegnati",
  adempimenti: "Catalogo adempimenti", appunti: "Scadenze dello studio", note: "Note e documenti",
  tipologie: "Tipologie clienti", sottotipologie: "Sottotipologie clienti", cestino: "Cestino",
};

/** Esegue una ricerca e restituisce {entity,label,rows,truncated,nextOffset,continuation,navigate,totali}. */
function eseguiRicerca(f, offset = 0) {
  let r;
  switch (f.entity) {
    case "clienti": r = cercaClienti(f, offset); break;
    case "scadenze": r = cercaScadenze(f, offset); break;
    case "adempimenti": r = cercaAdempimenti(f, offset); break;
    case "appunti": r = cercaAppunti(f, offset); break;
    case "note": r = cercaNote(f, offset); break;
    case "tipologie": r = cercaTipologie(f, offset); break;
    case "sottotipologie": r = cercaSottotipologie(f, offset); break;
    case "cestino": r = cercaCestino(f, offset); break;
    case "configurazioni": r = cercaConfigurazioni(f, offset); break;
    default: throw new Error(`Entità non supportata: ${f.entity}`);
  }
  const hasMore = r.rows.length > PAGE_SIZE;
  const rows = r.rows.slice(0, PAGE_SIZE);
  const anno = r.anno || f.year || null;
  let label = ETICHETTE[f.entity] + (["scadenze", "clienti", "configurazioni", "adempimenti"].includes(f.entity) && anno ? ` — ${anno}` : "");
  const out = {
    entity: f.entity,
    label,
    rows,
    truncated: hasMore,
    nextOffset: offset + rows.length,
    continuation: { ...f },
    page: PAGINA_PER_ENTITA[f.entity],
  };
  if (f.entity === "scadenze" && offset === 0) out.totali = totaliScadenze(f);
  const clientiRiga = new Set(rows.map((x) => x._clienteId).filter(Boolean));
  if (clientiRiga.size === 1) out.clienteId = [...clientiRiga][0];
  return out;
}

// ─── CONTEGGI / RIEPILOGHI ───────────────────────────────────────────────────
/** Raggruppa le scadenze (per stato, adempimento, tipologia, mese, cliente) mantenendo i filtri. */
function raggruppaScadenze(f, groupBy) {
  const { where, par, anno } = condizioniScadenze(f);
  const cols = {
    stato: { sel: "ac.stato", lab: "stato" },
    adempimento: { sel: "a.nome", lab: "adempimento" },
    cliente: { sel: "c.nome", lab: "cliente" },
    mese: { sel: "COALESCE(ac.mese, ac.trimestre * 3, ac.semestre * 6, 13)", lab: "periodo" },
    tipologia: {
      sel: "COALESCE((SELECT t.codice FROM clienti_config_annuale cc JOIN tipologie_cliente t ON t.id = cc.id_tipologia WHERE cc.id_cliente = ac.id_cliente AND cc.anno = ac.anno), '?')",
      lab: "tipologia",
    },
  }[groupBy] || { sel: "ac.stato", lab: "stato" };
  const righe = queryAll(
    `SELECT ${cols.sel} AS k, COUNT(*) AS n,
            SUM(CASE WHEN ac.stato IN ('da_fare','in_corso') THEN 1 ELSE 0 END) AS aperte,
            SUM(CASE WHEN ac.stato='completato' THEN 1 ELSE 0 END) AS completate,
            SUM(${importoTotaleSql()}) AS importo
     ${FROM_SCADENZE} WHERE ${where} GROUP BY k ORDER BY ${groupBy === "mese" ? "k" : "n DESC"}`,
    par,
  );
  return {
    entity: "scadenze",
    label: `Scadenze ${anno} per ${cols.lab}`,
    rows: righe.map((r) => ({
      [cols.lab]: groupBy === "stato" ? STATI[r.k] || r.k : groupBy === "mese" ? (r.k === 13 ? "Annuali" : MESI[r.k] || r.k) : r.k,
      totale: r.n, aperte: r.aperte, completate: r.completate, importo: euro(r.importo),
    })),
    truncated: false,
    page: "sintesi",
  };
}

function raggruppaClienti(f) {
  const anno = f.year || annoCorrente();
  const righe = queryAll(
    `SELECT COALESCE(t.codice,'?') AS cod, COALESCE(t.nome,'Senza tipologia') AS tnome, COUNT(*) AS n
     FROM clienti c LEFT JOIN clienti_config_annuale cc ON cc.id_cliente = c.id
       AND cc.anno = (SELECT MAX(z.anno) FROM clienti_config_annuale z WHERE z.id_cliente = c.id AND z.anno <= ?)
     LEFT JOIN tipologie_cliente t ON t.id = cc.id_tipologia
     WHERE c.attivo = 1 GROUP BY cod, tnome ORDER BY n DESC`,
    [anno],
  );
  return {
    entity: "clienti",
    label: `Clienti attivi per tipologia — ${anno}`,
    rows: righe.map((r) => ({ codice: r.cod, tipologia: r.tnome, clienti: r.n })),
    truncated: false,
    page: "clienti",
  };
}

function riepilogoGenerale(year) {
  const anno = year || annoCorrente();
  const n = (sql, p = []) => queryOne(sql, p)?.n ?? 0;
  const oggi = oggiISO();
  const rows = [
    { voce: "Clienti attivi", valore: n("SELECT COUNT(*) AS n FROM clienti WHERE attivo = 1") },
    { voce: `Adempimenti assegnati nel ${anno}`, valore: n("SELECT COUNT(*) AS n FROM adempimenti_cliente WHERE anno = ?", [anno]) },
    { voce: `Da fare nel ${anno}`, valore: n("SELECT COUNT(*) AS n FROM adempimenti_cliente WHERE anno = ? AND stato = 'da_fare'", [anno]) },
    { voce: `In corso nel ${anno}`, valore: n("SELECT COUNT(*) AS n FROM adempimenti_cliente WHERE anno = ? AND stato = 'in_corso'", [anno]) },
    { voce: `Completati nel ${anno}`, valore: n("SELECT COUNT(*) AS n FROM adempimenti_cliente WHERE anno = ? AND stato = 'completato'", [anno]) },
    { voce: `Aperti e già scaduti nel ${anno}`, valore: n("SELECT COUNT(*) AS n FROM adempimenti_cliente WHERE anno = ? AND stato IN ('da_fare','in_corso') AND data_scadenza < ?", [anno, oggi]) },
    { voce: "Scadenze dello studio aperte", valore: n("SELECT COUNT(*) AS n FROM appunti WHERE completato = 0") },
    { voce: "Scadenze dello studio scadute", valore: n("SELECT COUNT(*) AS n FROM appunti WHERE completato = 0 AND data_scadenza < ?", [oggi]) },
    { voce: "Note e documenti", valore: n("SELECT COUNT(*) AS n FROM pagina_bianca") },
    { voce: "Elementi nel cestino", valore: n("SELECT COUNT(*) AS n FROM cestino") },
  ];
  return { entity: null, label: `Riepilogo del gestionale — ${anno}`, rows, truncated: false, page: "dashboard" };
}

/** Scheda sintetica di un cliente: anagrafica + stato delle scadenze. */
function schedaCliente(clienteId, year) {
  const anno = year || annoCorrente();
  const base = cercaClienti({ clienteId, year: anno, activeOnly: false }, 0).rows[0];
  if (!base) return null;
  const t = totaliScadenze({ clienteId, year: anno });
  const rows = [
    { voce: "Cliente", valore: base.nome },
    { voce: "Tipologia", valore: base.tipologia || "—" },
    { voce: "Città", valore: base.città || "—" },
    { voce: "Codice fiscale", valore: base.codice_fiscale || "—" },
    { voce: "Partita IVA", valore: base.partita_iva || "—" },
    { voce: "Contatti", valore: base.contatti || "—" },
    { voce: `Adempimenti ${anno}`, valore: t.n || 0 },
    { voce: "Da fare", valore: t.da_fare || 0 },
    { voce: "In corso", valore: t.in_corso || 0 },
    { voce: "Completati", valore: t.completato || 0 },
    { voce: "Scaduti e ancora aperti", valore: t.scadute || 0 },
    { voce: "Importi complessivi", valore: euro(t.importo) || "—" },
  ];
  return { entity: null, label: `Scheda cliente — ${base.nome}`, rows, truncated: false, page: "scadenzario", clienteId, anno };
}

const ENTITA = ["clienti", "configurazioni", "scadenze", "adempimenti", "appunti", "note", "tipologie", "sottotipologie", "cestino"];
/** Accetta solo filtri noti e dai tipi attesi (usato per i dati che arrivano dal browser). */
function pulisciFiltri(raw) {
  if (!raw || typeof raw !== "object" || !ENTITA.includes(raw.entity)) return null;
  const f = { entity: raw.entity };
  const int = (v, min, max) => Number.isInteger(v) && v >= min && v <= max;
  const ids = (v) => Array.isArray(v) && v.length <= 60 && v.every((x) => int(x, 1, 1e9));
  if (typeof raw.searchTerm === "string" && raw.searchTerm.trim()) f.searchTerm = raw.searchTerm.slice(0, 160);
  if (int(raw.year, 2000, 2100)) f.year = raw.year;
  if (Array.isArray(raw.stati)) f.stati = raw.stati.filter((x) => ["da_fare", "in_corso", "completato", "n_a", "text_only"].includes(x));
  for (const k of ["adempimentoIds", "tipologiaIds", "sottotipologiaIds"]) if (ids(raw[k]) && raw[k].length) f[k] = raw[k];
  if (int(raw.clienteId, 1, 1e9)) f.clienteId = raw.clienteId;
  if (int(raw.mese, 1, 12)) f.mese = raw.mese;
  if (int(raw.meseScadenza, 1, 12)) f.meseScadenza = raw.meseScadenza;
  if (int(raw.trimestre, 1, 4)) f.trimestre = raw.trimestre;
  if (int(raw.semestre, 1, 2)) f.semestre = raw.semestre;
  if (int(raw.entroGiorni, 1, 3650)) f.entroGiorni = raw.entroGiorni;
  for (const k of ["scadute", "senzaImporto", "senzaAdempimenti", "activeOnly", "contabilita"]) if (typeof raw[k] === "boolean") f[k] = raw[k];
  for (const k of ["importoMin", "importoMax"]) if (typeof raw[k] === "number" && Number.isFinite(raw[k])) f[k] = raw[k];
  if (typeof raw.citta === "string") f.citta = raw.citta.slice(0, 80);
  if (["mensile", "trimestrale", "semestrale", "annuale"].includes(raw.periodicita)) f.periodicita = raw.periodicita;
  if (["email", "pec", "iban", "telefono", "sdi", "cf", "piva"].includes(raw.campoMancante)) f.campoMancante = raw.campoMancante;
  if (["alta", "media", "bassa"].includes(raw.priorita)) f.priorita = raw.priorita;
  return f;
}

module.exports = {
  pulisciFiltri,
  PAGE_SIZE, MESI, STATI, oggiISO, aggiungiGiorni, dataIt, euro, annoCorrente,
  eseguiRicerca, raggruppaScadenze, raggruppaClienti, riepilogoGenerale, schedaCliente, totaliScadenze,
};
