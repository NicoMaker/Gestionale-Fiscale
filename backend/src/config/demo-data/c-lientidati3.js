const { cLIENTIDati1 } = require("./c-lientidati1");
const { cLIENTIDati2 } = require("./c-lientidati2");

function cLIENTIDati3() {
  return [
    {
      key: "ass_sem",
      nome: "Associazione Culturale Lux",
      sotto: "ASS_SEMP",
      per: "trimestrale",
      contabilita: 0,
      piva: true,
      citta: "Cagliari",
      prov: "CA",
      cap: "09124",
      email: "info@lux.it",
      tel: "070 223311",
      ref: "",
    },
    // Cliente ESTERO (SDI convenzionale XXXXXXX) — mostra il caso operazioni estere
    {
      key: "estero",
      nome: "Weber Handels GmbH",
      sotto: "SC_ORD",
      per: "mensile",
      contabilita: 1,
      piva: true,
      citta: "Bolzano",
      prov: "BZ",
      cap: "39100",
      email: "info@weber-gmbh.de",
      tel: "0471 112200",
      ref: "Mr. Weber",
      sdi: "XXXXXXX",
      pec: "weber@pec.it",
    },
    // Cliente ELIMINATO (finisce nel Cestino, attivo=0). Nessun adempimento associato.
    {
      key: "deleted",
      nome: "Vecchio Cliente Cessato",
      sotto: "PF_DITTA_SEM",
      per: "trimestrale",
      contabilita: 0,
      piva: true,
      nascita: { g: 1, m: 1, a: 1960, sesso: "M", comune: "H501" },
      citta: "Roma",
      prov: "RM",
      cap: "00100",
      email: "cessato@example.it",
      tel: "",
      ref: "",
      attivo: 0,
    },
  ];
}

// ═══════════════════════════════════════════════════════════════════════════
//  2) CLIENTI  (tabelle: clienti + clienti_config_annuale)
// ───────────────────────────────────────────────────────────────────────────
//  sotto  = codice sottotipologia (definisce tipologia, regime, colonne).
//  per    = periodicità IVA: 'mensile' | 'trimestrale' | 'annuale' | null.
//  piva   = true → genera una Partita IVA valida.
//  nascita = dati per generare il Codice Fiscale (persone fisiche).
//  attivo = 0 → il cliente finisce nel Cestino (eliminato).
// ═══════════════════════════════════════════════════════════════════════════
const CLIENTI = [...cLIENTIDati1(), ...cLIENTIDati2(), ...cLIENTIDati3()];

module.exports = { cLIENTIDati3, CLIENTI };
