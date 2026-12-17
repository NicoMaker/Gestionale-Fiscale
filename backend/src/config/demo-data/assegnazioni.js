

// ═══════════════════════════════════════════════════════════════════════════
//  3) ASSEGNAZIONI ADEMPIMENTI → CLIENTI  (tabella: adempimenti_cliente)
// ───────────────────────────────────────────────────────────────────────────
//  Per ogni cliente (chiave) elenca i CODICI adempimento da assegnare.
//  Gli stati (da fare / in corso / completato) sono generati automaticamente
//  in base al calendario. I casi N/A sono in OVERRIDE_STATO.
// ═══════════════════════════════════════════════════════════════════════════
const ASSEGNAZIONI = {
  priv: ["REDDITI", "IMU", "NOTE_CLI"],
  socio: ["REDDITI", "NOTE_CLI"],
  ditta_o: [
    "IVA_M",
    "F24_M",
    "CONTAB",
    "LIPE",
    "DICH_IVA",
    "REDDITI",
    "IRAP",
    "IMU",
    "NOTE_CLI",
    "CPB",
  ],
  ditta_s: [
    "IVA_T",
    "LIPE",
    "CONTAB",
    "DICH_IVA",
    "REDDITI",
    "IRAP",
    "IMU",
    "NOTE_CLI",
  ],
  ditta_f: ["REDDITI", "IMU", "NOTE_CLI"], // forfettario: niente IVA
  prof_o: [
    "IVA_T",
    "LIPE",
    "CONTAB",
    "DICH_IVA",
    "REDDITI",
    "IRAP",
    "CU",
    "NOTE_CLI",
    "CPB",
  ],
  prof_s: [
    "IVA_M",
    "F24_M",
    "CONTAB",
    "DICH_IVA",
    "REDDITI",
    "IRAP",
    "CU",
    "NOTE_CLI",
  ],
  prof_f: ["REDDITI", "NOTE_CLI"], // forfettario
  sp_ord: [
    "IVA_M",
    "F24_M",
    "CONTAB",
    "LIPE",
    "DICH_IVA",
    "REDDITI",
    "IRAP",
    "IMU",
    "CU",
    "NOTE_CLI",
  ],
  sp_sem: [
    "IVA_T",
    "LIPE",
    "CONTAB",
    "DICH_IVA",
    "REDDITI",
    "IRAP",
    "IMU",
    "NOTE_CLI",
  ],
  sc_ord: [
    "IVA_M",
    "F24_M",
    "CONTAB",
    "LIPE",
    "DICH_IVA",
    "REDDITI",
    "IRAP",
    "BILANCIO",
    "CU",
    "NOTE_CLI",
    "CPB",
  ],
  ass_ord: ["IVA_T", "LIPE", "CONTAB", "DICH_IVA", "IRAP", "CU", "NOTE_CLI"],
  ass_sem: ["REDDITI", "NOTE_CLI"],
  estero: [
    "IVA_M",
    "F24_M",
    "CONTAB",
    "INTRA",
    "ESTERO",
    "DICH_IVA",
    "REDDITI",
    "IRAP",
    "BILANCIO",
    "NOTE_CLI",
  ],
};

// Clienti a cui replicare gli adempimenti anche nell'anno precedente (tutto
// completato), per avere dati storici quando si cambia anno nella topbar.
const STORICO = ["ditta_o", "sc_ord"];

module.exports = { ASSEGNAZIONI, STORICO };
