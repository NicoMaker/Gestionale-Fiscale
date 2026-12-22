const { runQuery, queryAll, queryOne } = require("../../config/database");
const {
  inserisciAdempimentoSeAssente,
} = require("./inserisci-adempimento-se-assente");

function createAdempimentoPersonalizzato(data) {
  const baseCodice = data.nome
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "_")
    .substring(0, 10);
  let codiceUnivoco = baseCodice;
  let counter = 1;
  while (
    queryOne(`SELECT id FROM adempimenti WHERE codice = ? AND attivo = 1`, [
      codiceUnivoco,
    ])
  ) {
    codiceUnivoco = `${baseCodice}_${counter++}`;
  }

  runQuery(
    `
    INSERT INTO adempimenti (codice, nome, descrizione, scadenza_tipo, is_contabilita, has_rate, is_checkbox, is_text_only, rate_labels) 
    VALUES (?,?,?,?,?,?,?,?,?)`,
    [
      codiceUnivoco,
      data.nome,
      data.descrizione || `Adempimento: ${data.nome}`,
      data.scadenza_tipo || "annuale",
      data.is_contabilita || 0,
      data.has_rate || 0,
      data.is_checkbox || 0,
      data.is_text_only || 0,
      null,
    ],
  );

  const newId = queryOne(`SELECT last_insert_rowid() as id`).id;
  let generati = 0;
  if (data.genera_immediatamente && data.clienti_selezionati) {
    const nuovoAdp = queryOne(`SELECT * FROM adempimenti WHERE id = ?`, [
      newId,
    ]);
    let clientiDaProcessare = [];
    if (data.clienti_selezionati === "tutti") {
      clientiDaProcessare = queryAll(
        `SELECT id FROM clienti WHERE attivo = 1`,
      ).map((c) => c.id);
    } else if (Array.isArray(data.clienti_selezionati)) {
      clientiDaProcessare = data.clienti_selezionati;
    }
    clientiDaProcessare.forEach((clienteId) => {
      generati += inserisciAdempimentoSeAssente(
        clienteId,
        nuovoAdp,
        data.anno || new Date().getFullYear(),
      );
    });
  }
  return { id: newId, codice: codiceUnivoco, generati_per_clienti: generati };
}

function getMeseNome(mese) {
  const mesi = [
    "Gen",
    "Feb",
    "Mar",
    "Apr",
    "Mag",
    "Giu",
    "Lug",
    "Ago",
    "Set",
    "Ott",
    "Nov",
    "Dic",
  ];
  return mesi[mese - 1] || "Mese";
}

module.exports = { createAdempimentoPersonalizzato, getMeseNome };
