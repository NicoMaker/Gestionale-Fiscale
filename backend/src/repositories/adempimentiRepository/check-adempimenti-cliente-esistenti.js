const { runQuery, queryAll, queryOne } = require("../../config/database");
const { getMeseNome } = require("./create-adempimento-personalizzato");

function checkAdempimentiClienteEsistenti(id_cliente, anno) {
  const adp = queryAll(
    `SELECT * FROM adempimenti WHERE attivo = 1 AND (anno_validita IS NULL OR anno_validita = ?)`,
    [anno],
  );
  const esistenti = queryAll(
    `
    SELECT id_adempimento, mese, trimestre, semestre FROM adempimenti_cliente 
    WHERE id_cliente = ? AND anno = ?`,
    [id_cliente, anno],
  );
  const risultato = [];
  adp.forEach((a) => {
    const status = {
      id_adempimento: a.id,
      nome: a.nome,
      codice: a.codice,
      scadenza_tipo: a.scadenza_tipo,
      esistenti: [],
      mancanti: [],
      totale: 0,
    };
    if (a.is_text_only) {
      status.totale = 1;
      const esiste = esistenti.find(
        (e) =>
          e.id_adempimento === a.id &&
          e.mese === null &&
          e.trimestre === null &&
          e.semestre === null,
      );
      if (esiste) status.esistenti.push({ periodo: "Testo", id: esiste.id });
      else status.mancanti.push({ periodo: "Testo" });
    } else if (a.scadenza_tipo === "trimestrale") {
      status.totale = 4;
      for (let t = 1; t <= 4; t++) {
        const esiste = esistenti.find(
          (e) => e.id_adempimento === a.id && e.trimestre === t,
        );
        if (esiste) status.esistenti.push({ periodo: `T${t}`, id: esiste.id });
        else status.mancanti.push({ periodo: `T${t}`, mese: t });
      }
    } else if (a.scadenza_tipo === "semestrale") {
      status.totale = 2;
      for (let s = 1; s <= 2; s++) {
        const esiste = esistenti.find(
          (e) => e.id_adempimento === a.id && e.semestre === s,
        );
        if (esiste) status.esistenti.push({ periodo: `S${s}`, id: esiste.id });
        else status.mancanti.push({ periodo: `S${s}`, mese: s * 6 });
      }
    } else if (a.scadenza_tipo === "mensile") {
      status.totale = 12;
      for (let m = 1; m <= 12; m++) {
        const esiste = esistenti.find(
          (e) => e.id_adempimento === a.id && e.mese === m,
        );
        if (esiste)
          status.esistenti.push({ periodo: getMeseNome(m), id: esiste.id });
        else status.mancanti.push({ periodo: getMeseNome(m), mese: m });
      }
    } else {
      status.totale = 1;
      const esiste = esistenti.find(
        (e) =>
          e.id_adempimento === a.id &&
          e.mese === null &&
          e.trimestre === null &&
          e.semestre === null,
      );
      if (esiste) status.esistenti.push({ periodo: "Ann", id: esiste.id });
      else status.mancanti.push({ periodo: "Ann", mese: null });
    }
    risultato.push(status);
  });
  return risultato;
}

module.exports = { checkAdempimentiClienteEsistenti };
