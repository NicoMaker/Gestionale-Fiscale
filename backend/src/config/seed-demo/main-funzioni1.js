const D = require("../demo-data"); // ← tutti i dati inventati stanno qui
const { dataScadMese } = require("./cf-dispari");
const {
  dataScadTrim,
  dataScadSem,
  dataScadAnn,
  statoPerData,
  importiPer,
  dataCompletamento,
} = require("./data-scad-trim");

function mainFunzioni1(ctx18) {
  ctx18.periodiDi = function periodiDi(a, anno, cod) {
    if (a.tipo === "testo") return [{ key: "ann", scad: null }];
    if (a.scadenza_tipo === "mensile")
      return Array.from({ length: 12 }, (_, i) => ({
        key: `M${i + 1}`,
        mese: i + 1,
        scad: dataScadMese(anno, i + 1),
      }));
    if (a.scadenza_tipo === "trimestrale")
      return Array.from({ length: 4 }, (_, i) => ({
        key: `T${i + 1}`,
        trimestre: i + 1,
        scad: dataScadTrim(anno, i + 1),
      }));
    if (a.scadenza_tipo === "semestrale")
      return Array.from({ length: 2 }, (_, i) => ({
        key: `S${i + 1}`,
        semestre: i + 1,
        scad: dataScadSem(anno, i + 1),
      }));
    return [{ key: "ann", scad: dataScadAnn(anno, cod) }];
  };

  ctx18.inserisciRiga = function inserisciRiga(
    id_cliente,
    a,
    anno,
    p,
    stato,
    note,
    importi,
    dataCompl,
  ) {
    ctx18.run(
      `INSERT INTO adempimenti_cliente
        (id_cliente, id_adempimento, anno, mese, trimestre, semestre, stato, data_scadenza, data_completamento, note,
         importo, importo_saldo, importo_acconto1, importo_acconto2, importo_iva, importo_contabilita, cont_completata, iva_completata)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      [
        id_cliente,
        a.id,
        anno,
        p.mese || null,
        p.trimestre || null,
        p.semestre || null,
        stato,
        p.scad || null,
        dataCompl,
        note,
        importi.importo || null,
        importi.importo_saldo || null,
        importi.importo_acconto1 || null,
        importi.importo_acconto2 || null,
        importi.importo_iva || null,
        importi.importo_contabilita || null,
        importi.cont_completata || 0,
        importi.iva_completata || 0,
      ],
    );
    ctx18.righeAdp++;
  };

  ctx18.assegna = function assegna(cliKey, anno, forzaCompletato = false) {
    const id_cliente = ctx18.cliMap[cliKey];
    (D.ASSEGNAZIONI[cliKey] || []).forEach((cod) => {
      const a = ctx18.adpMap[cod];
      if (!a) return;
      if (a.anno_validita && a.anno_validita !== anno) return; // rispetta anno di validità
      ctx18.periodiDi(a, anno, cod).forEach((p) => {
        if (a.tipo === "testo") {
          return ctx18.inserisciRiga(
            id_cliente,
            a,
            anno,
            p,
            "text_only",
            D.TESTO_ADEMPIMENTO[cliKey] || "",
            {},
            null,
          );
        }
        let stato;
        const ov = D.OVERRIDE_STATO[`${cliKey}|${cod}|${p.key}`];
        if (ov) stato = ov;
        else if (forzaCompletato) stato = "completato";
        else if (a.tipo === "checkbox") {
          const b = statoPerData(p.scad);
          stato = b === "in_corso" ? "da_fare" : b;
        } else stato = statoPerData(p.scad);
        const importi = importiPer(a.tipo, stato);
        const dataCompl =
          stato === "completato" && p.scad ? dataCompletamento(p.scad) : null;
        ctx18.inserisciRiga(
          id_cliente,
          a,
          anno,
          p,
          stato,
          null,
          importi,
          dataCompl,
        );
      });
    });
  };
}

module.exports = { mainFunzioni1 };
