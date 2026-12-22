"use strict";

function shortcuts_PAGINEDati3() {
  return {
    scadenzario: {
      titolo: "Scadenzario cliente",
      lista: true,
      tasti: [
        ...shortcuts_anno("changeAnnoScad"),
        { key: ", / .", label: "Cliente precedente / successivo", info: true },
        {
          key: "l",
          label: "Scegli il cliente (apre l'elenco)",
          run: () => {
            const s = shortcuts_$("#sel-cliente");
            if (!s) return false;
            s.focus();
            return true;
          },
        },
        {
          key: "n",
          label: "Aggiungi / elimina adempimento del cliente",
          run: shortcuts_act("openAddAdp"),
        },
        {
          key: "c",
          label: "Copia le scadenze da un anno all'altro",
          run: shortcuts_act("openCopia"),
        },
        {
          key: "e",
          label: "Modifica il cliente",
          run: shortcuts_act("editCliente"),
        },
        {
          key: "w",
          label: "Genera gli adempimenti mancanti del cliente",
          run: shortcuts_call("generaScadenzario"),
        },
        {
          key: "Shift G",
          label: "Genera lo scadenzario per tutti i clienti",
          run: shortcuts_call("openGeneraTutti"),
          shift: true,
        },
        {
          key: "p",
          label: "Crea un adempimento personalizzato",
          run: shortcuts_call("openAdempimentoPersonalizzato"),
        },
        {
          key: "i",
          label: "Applica adempimenti esistenti a più clienti",
          run: shortcuts_call("openApplicaAdempimenti"),
        },
        {
          key: "Shift C",
          label: "Copia la configurazione del cliente da un anno all'altro",
          run: shortcuts_call("openCopiaConfig"),
          shift: true,
        },
        {
          key: "m",
          label: "Note del cliente",
          run: shortcuts_act("openPaginaBiancaPerCliente"),
        },
        {
          key: "s",
          label: "Selezione multipla di scadenze (attiva/disattiva)",
          run: shortcuts_act("toggleScadBulkMode", "attivaModalitaSelezione"),
        },
        {
          key: "Canc",
          label: "Elimina le scadenze selezionate",
          run: shortcuts_act("eliminaBulkScadenzario"),
        },
        {
          key: "Shift A",
          label: "Seleziona tutte le scadenze",
          run: shortcuts_act("toggleSelezionaTuttiBulk"),
          shift: true,
        },
        {
          key: "r",
          label: "Ripristina i filtri",
          run: shortcuts_act("resetScadFiltri"),
        },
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
