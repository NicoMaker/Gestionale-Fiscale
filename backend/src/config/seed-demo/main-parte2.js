const D = require("../demo-data"); // ← tutti i dati inventati stanno qui
const { calcolaCodiceFiscale } = require("./cf-dispari");
const { calcolaPartitaIva, ANNO, ANNO_PREC } = require("./db-path");

function mainParte2(ctx18) {
  D.CLIENTI.forEach((c) => {
    const s = ctx18.sottoMap[c.sotto];
    if (!s) throw new Error(`Sottotipologia sconosciuta: ${c.sotto}`);
    const cf = c.nascita ? calcolaCodiceFiscale(c.nome, c.nascita) : null;
    const piva = c.piva ? calcolaPartitaIva() : null;
    const attivo = c.attivo === undefined ? 1 : c.attivo;
    ctx18.run(
      `INSERT INTO clienti (nome, codice_fiscale, partita_iva, email, telefono, indirizzo, citta, cap, provincia, pec, sdi, iban, note, referente, attivo, contabilita)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      [
        c.nome,
        cf,
        piva,
        c.email || null,
        c.tel || null,
        c.indirizzo || `Via Roma ${1 + Math.floor(Math.random() * 120)}`,
        c.citta || null,
        c.cap || null,
        c.prov || null,
        c.pec || null,
        c.sdi || null,
        `IT60X054${Math.floor(1000000000 + Math.random() * 8999999999)}`.substring(
          0,
          27,
        ),
        c.note || null,
        c.ref || null,
        attivo,
        c.contabilita || 0,
      ],
    );
    const id = ctx18.lastId();
    ctx18.cliMap[c.key] = id;
    ctx18.run(
      `INSERT INTO clienti_config_annuale (id_cliente, anno, id_tipologia, id_sottotipologia, col2_value, col3_value, periodicita)
       VALUES (?,?,?,?,?,?,?)`,
      [id, ANNO, s.id_tipologia, s.id_sottotipologia, s.col2, s.col3, c.per],
    );
  });
  console.log(
    `✅ Clienti: ${D.CLIENTI.length} + configurazioni annuali ${ANNO}`,
  );

  // ── 2b) CONFIG ANNO PRECEDENTE (storicità / cambio regime) ───────────────
  // Idraulica Blu era Semplificato nel ${ANNO_PREC}, ora Forfettario.
  {
    const sPrec = ctx18.sottoMap["PF_DITTA_SEM"];
    ctx18.run(
      `INSERT INTO clienti_config_annuale (id_cliente, anno, id_tipologia, id_sottotipologia, col2_value, col3_value, periodicita) VALUES (?,?,?,?,?,?,?)`,
      [
        ctx18.cliMap["ditta_f"],
        ANNO_PREC,
        sPrec.id_tipologia,
        sPrec.id_sottotipologia,
        sPrec.col2,
        sPrec.col3,
        "trimestrale",
      ],
    );
  }
  {
    const s = ctx18.sottoMap["PF_PROF_FOR"];
    ctx18.run(
      `INSERT INTO clienti_config_annuale (id_cliente, anno, id_tipologia, id_sottotipologia, col2_value, col3_value, periodicita) VALUES (?,?,?,?,?,?,?)`,
      [
        ctx18.cliMap["prof_f"],
        ANNO_PREC,
        s.id_tipologia,
        s.id_sottotipologia,
        s.col2,
        s.col3,
        "annuale",
      ],
    );
  }
  console.log(`✅ Configurazioni ${ANNO_PREC} (storicità): 2`);

  // ── 3) ADEMPIMENTI_CLIENTE ──────────────────────────────────────────────
  ctx18.righeAdp = 0;
}

module.exports = { mainParte2 };
