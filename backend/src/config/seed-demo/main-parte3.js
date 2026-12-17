const path = require("path");
const fs = require("fs");
const D = require("../demo-data"); // ← tutti i dati inventati stanno qui
const { ANNO, ANNO_PREC, OGGI, DB_PATH } = require("./db-path");

function mainParte3(ctx18) {
  Object.keys(D.ASSEGNAZIONI).forEach((k) => ctx18.assegna(k, ANNO));
  (D.STORICO || []).forEach((k) => ctx18.assegna(k, ANNO_PREC, true));
  console.log(`✅ Righe scadenzario (adempimenti_cliente): ${ctx18.righeAdp}`);

  // ── 4) APPUNTI (Scadenze Studio) ─────────────────────────────────────────
  D.APPUNTI.forEach((ap) => {
    ctx18.run(
      `INSERT INTO appunti (titolo, contenuto, id_cliente, data_inserimento, data_scadenza, priorita, completato) VALUES (?,?,?,?,?,?,?)`,
      [
        ap.titolo,
        ap.contenuto || null,
        ap.cliente ? ctx18.cliMap[ap.cliente] : null,
        `${ANNO}-07-01 09:00:00`,
        ap.scadenza || null,
        ap.priorita,
        ap.completato || 0,
      ],
    );
  });
  console.log(`✅ Scadenze Studio (appunti): ${D.APPUNTI.length}`);
}

function mainParte4(ctx18) {
  // ── 5) NOTE (pagina_bianca) ──────────────────────────────────────────────
  D.NOTE.forEach((n) => {
    ctx18.run(
      `INSERT INTO pagina_bianca (tipo, titolo, contenuto, allegati, id_cliente, data_creazione, data_modifica) VALUES (?,?,?,?,?,?,?)`,
      [
        n.tipo,
        n.titolo,
        n.contenuto || null,
        n.allegati || null,
        n.cliente ? ctx18.cliMap[n.cliente] : null,
        `${ANNO}-06-15 10:00:00`,
        `${ANNO}-06-15 10:00:00`,
      ],
    );
  });
  console.log(`✅ Note (pagina_bianca): ${D.NOTE.length}`);

  // ── 6) CESTINO ────────────────────────────────────────────────────────────
  const oraCestino = (giorniFa) => {
    const d = new Date(OGGI);
    d.setDate(d.getDate() - giorniFa);
    return d.toISOString().replace("T", " ").substring(0, 19);
  };
  let cestinoTot = 0;
  // Cliente eliminato (attivo=0) → anche nel cestino
  const clienteDel = D.CLIENTI.find((c) => c.attivo === 0);
  if (clienteDel) {
    const row = ctx18.one(`SELECT * FROM clienti WHERE id = ?`, [
      ctx18.cliMap[clienteDel.key],
    ]);
    ctx18.run(
      `INSERT INTO cestino (tabella, record_id, dati_json, eliminato_da, data_eliminazione) VALUES (?,?,?,?,?)`,
      [
        "clienti",
        ctx18.cliMap[clienteDel.key],
        JSON.stringify(row),
        "utente",
        oraCestino(3),
      ],
    );
    cestinoTot++;
  }
  (D.CESTINO || []).forEach((e) => {
    const dati = { ...e.dati };
    // Risolvi eventuali riferimenti a cliente/adempimento in id reali
    if (e.cliente && ctx18.cliMap[e.cliente])
      dati.id_cliente = ctx18.cliMap[e.cliente];
    if (e.adempimento && ctx18.adpMap[e.adempimento])
      dati.id_adempimento = ctx18.adpMap[e.adempimento].id;
    ctx18.run(
      `INSERT INTO cestino (tabella, record_id, dati_json, eliminato_da, data_eliminazione) VALUES (?,?,?,?,?)`,
      [
        e.tabella,
        e.record_id,
        JSON.stringify(dati),
        "utente",
        oraCestino(e.giorni_fa || 5),
      ],
    );
    cestinoTot++;
  });
  console.log(`✅ Cestino: ${cestinoTot} elementi`);

  // ── SALVATAGGIO ────────────────────────────────────────────────────────────
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  fs.writeFileSync(DB_PATH, Buffer.from(ctx18.db.export()));
  console.log(`\n🎉 Database demo creato: ${DB_PATH}`);
  console.log(`   Anno demo: ${ANNO} (con storico ${ANNO_PREC}).`);
  console.log(`   Avvia con:  npm start   →  http://localhost:3000\n`);
}

module.exports = { mainParte3, mainParte4 };
