"use strict";

function shortcuts_PAGINEDati2() {
  return {
    clienti: {
      titolo: "Clienti",
      lista: true,
      tasti: [
        {
          key: "n",
          label: "Nuovo cliente",
          run: shortcuts_act("openNuovoCliente"),
        },
        {
          key: "r",
          label: "Ripristina i filtri",
          run: shortcuts_act("resetClientiFiltri"),
        },
        {
          key: "f",
          label: "Filtro tipologie",
          run: shortcuts_act("toggleTipFiltroPanel"),
        },
        {
          key: "e",
          label: "Modifica il cliente evidenziato",
          run: shortcuts_rigaAzione("editCliente"),
        },
        {
          key: "s",
          label: "Scadenzario del cliente evidenziato",
          run: shortcuts_rigaAzione("goScadenzario"),
        },
        {
          key: "m",
          label: "Note del cliente evidenziato",
          run: shortcuts_rigaAzione("openPaginaBiancaPerCliente"),
        },
        {
          key: "i",
          label: "Scheda di dettaglio del cliente evidenziato",
          run: shortcuts_rigaAzione("showClienteDettaglio"),
        },
        {
          key: "Shift C",
          label: "Copia la configurazione dei clienti da un anno all'altro",
          run: shortcuts_call("openCopiaConfigTutti"),
          shift: true,
        },
        {
          key: "Canc",
          label: "Elimina il cliente evidenziato (o i selezionati)",
          run: () =>
            shortcuts_eliminaCorrenteOSelezione(
              "deleteCliente",
              "eliminaClientiSelezionati",
            ),
        },
        {
          key: "Shift D",
          label: "Deseleziona tutti",
          run: shortcuts_act("deselezionaTuttiClienti"),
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
  };
}
