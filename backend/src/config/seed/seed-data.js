

function seedData(db) {
  // ── TIPOLOGIE ──
  const tipologie = [
    { codice: "PF", nome: "Persona Fisica", colore: "#5b8df6" },
    { codice: "SP", nome: "Società di Persone", colore: "#a78bfa" },
    { codice: "SC", nome: "Società di Capitali", colore: "#34d399" },
    { codice: "ASS", nome: "Associazione", colore: "#fbbf24" },
  ];

  tipologie.forEach((t) => {
    db.run(
      `INSERT OR IGNORE INTO tipologie_cliente (codice, nome, colore) VALUES (?,?,?)`,
      [t.codice, t.nome, t.colore],
    );
  });

  // Recupera gli ID inseriti
  const stmt = db.prepare(`SELECT id, codice FROM tipologie_cliente`);
  const tipMap = {};
  while (stmt.step()) {
    const row = stmt.getAsObject();
    tipMap[row.codice] = row.id;
  }
  stmt.free();

  // ── SOTTOTIPOLOGIE PF ──
  const sottoPF = [
    { codice: "PF_PRIV", nome: "Privato", is_sep: 0, ordine: 1 },
    { codice: "PF_SOCIO", nome: "Socio", is_sep: 0, ordine: 2 },
    {
      codice: "PF_DITTA_ORD",
      nome: "Ditta Individuale Ordinario",
      is_sep: 0,
      ordine: 3,
    },
    {
      codice: "PF_DITTA_SEM",
      nome: "Ditta Individuale Semplificato",
      is_sep: 0,
      ordine: 4,
    },
    {
      codice: "PF_DITTA_FOR",
      nome: "Ditta Individuale Forfettario",
      is_sep: 0,
      ordine: 5,
    },
    {
      codice: "PF_PROF_ORD",
      nome: "Professionista Ordinario",
      is_sep: 0,
      ordine: 6,
    },
    {
      codice: "PF_PROF_SEM",
      nome: "Professionista Semplificato",
      is_sep: 0,
      ordine: 7,
    },
    {
      codice: "PF_PROF_FOR",
      nome: "Professionista Forfettario",
      is_sep: 0,
      ordine: 8,
    },
  ];

  const sottoSP = [
    { codice: "SP_ORD", nome: "Ordinaria", is_sep: 0, ordine: 1 },
    { codice: "SP_SEMP", nome: "Semplificata", is_sep: 0, ordine: 2 },
  ];

  const sottoSC = [
    { codice: "SC_ORD", nome: "Ordinaria", is_sep: 0, ordine: 1 },
  ];

  const sottoASS = [
    { codice: "ASS_ORD", nome: "Ordinaria", is_sep: 0, ordine: 1 },
    { codice: "ASS_SEMP", nome: "Semplificata", is_sep: 0, ordine: 2 },
  ];

  const allSotto = [
    ...sottoPF.map((s) => ({ ...s, tip: "PF" })),
    ...sottoSP.map((s) => ({ ...s, tip: "SP" })),
    ...sottoSC.map((s) => ({ ...s, tip: "SC" })),
    ...sottoASS.map((s) => ({ ...s, tip: "ASS" })),
  ];

  allSotto.forEach((s) => {
    const tipId = tipMap[s.tip];
    if (!tipId) return;
    db.run(
      `INSERT OR IGNORE INTO sottotipologie (id_tipologia, codice, nome, is_separator, ordine) VALUES (?,?,?,?,?)`,
      [tipId, s.codice, s.nome, s.is_sep, s.ordine],
    );
  });
}

module.exports = { seedData };
