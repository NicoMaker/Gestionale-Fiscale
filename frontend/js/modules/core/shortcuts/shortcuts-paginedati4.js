"use strict";

function shortcuts_PAGINEDati4() {
  return {
    scadenzario_globale: {
      titolo: "Vista Globale",
      tasti: [
        ...shortcuts_anno("changeAnnoGlobale"),
        {
          key: "f",
          label: "Filtro tipologie",
          run: shortcuts_act("toggleGlobTipFiltroPanel"),
        },
        {
          key: "l",
          label: "Scegli i clienti",
          run: shortcuts_apriSel("glob-sel-cliente"),
        },
        {
          key: "a",
          label: "Scegli gli adempimenti",
          run: shortcuts_apriSel("glob-filtro-adp"),
        },
        {
          key: "u",
          label: "Filtra per stato",
          run: shortcuts_apriSel("glob-filtro-stato"),
        },
        {
          key: "r",
          label: "Ripristina i filtri",
          run: shortcuts_act("resetGlobaleFiltri"),
        },
        {
          key: "s",
          label: "Selezione multipla di scadenze",
          run: shortcuts_act("attivaModalitaSelezione", "toggleScadBulkMode"),
        },
        {
          key: "Canc",
          label: "Elimina le scadenze selezionate",
          run: shortcuts_act("eliminaBulkScadenzario"),
        },
        {
          key: "Shift P",
          label: "Stampa",
          run: () => window.print(),
          shift: true,
        },
      ],
    },
    sintesi: {
      titolo: "Sintesi Adempimenti",
      tasti: [
        ...shortcuts_anno("changeAnnoSintesi"),
        {
          key: "r",
          label: "Ripristina i filtri",
          run: shortcuts_act("resetSintesiFiltri"),
        },
        {
          key: "l",
          label: "Scegli i clienti",
          run: shortcuts_apriSel("sint-filtro-cliente"),
        },
        {
          key: "a",
          label: "Scegli gli adempimenti",
          run: shortcuts_apriSel("sint-filtro-adp"),
        },
        {
          key: "u",
          label: "Scegli le tipologie di cliente",
          run: shortcuts_apriSel("sint-filtro-tipo-utente"),
        },
        {
          key: "Shift P",
          label: "Stampa la sintesi completa",
          run: shortcuts_act("stampaSintesiCompleta"),
          shift: true,
        },
        {
          key: "Esc",
          label: "Chiude il dettaglio",
          run: shortcuts_act("sintesiCloseDettaglio"),
        },
      ],
    },
  };
}

function shortcuts_PAGINEDati5() {
  return {
    adempimenti: {
      titolo: "Adempimenti",
      lista: true,
      tasti: [
        {
          key: "n",
          label: "Nuovo adempimento",
          run: shortcuts_act("openNuovoAdpDef"),
        },
        {
          key: "r",
          label: "Ripristina i filtri",
          run: shortcuts_act("resetAdempimentiFiltri"),
        },
        {
          key: "e",
          label: "Modifica l'adempimento evidenziato",
          run: shortcuts_rigaAzione("editAdpDef"),
        },
        {
          key: "Canc",
          label: "Elimina l'adempimento evidenziato (o i selezionati)",
          run: () =>
            shortcuts_eliminaCorrenteOSelezione(
              "deleteAdpDef",
              "eliminaAdpSelezionati",
            ),
        },
        {
          key: "Shift D",
          label: "Deseleziona tutti",
          run: shortcuts_act("deselezionaTuttiAdp"),
          shift: true,
        },
        {
          key: "Shift P",
          label: "Stampa",
          run: () => window.print(),
          shift: true,
        },
      ],
    },
    tipologie: {
      titolo: "Tipologie Clienti",
      tasti: [
        {
          key: "Shift P",
          label: "Stampa",
          run: () => window.print(),
          shift: true,
        },
      ],
    },
  };
}
