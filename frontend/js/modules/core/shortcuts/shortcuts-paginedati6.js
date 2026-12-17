"use strict";

function shortcuts_PAGINEDati6() {
  return {
    appunti: {
      titolo: "Scadenze Studio",
      lista: true,
      tasti: [
        {
          key: "n",
          label: "Nuova scadenza studio",
          run: shortcuts_act("openNuovoAppunto"),
        },
        {
          key: "c",
          label: "Segna fatta / da fare la scadenza evidenziata",
          run: shortcuts_rigaAzione("toggleAppuntoCompletato"),
        },
        {
          key: "e",
          label: "Apri / modifica la scadenza evidenziata",
          run: shortcuts_rigaApri,
        },
        {
          key: "s",
          label: "Filtra per stato (da fare / completate)",
          run: shortcuts_apriSel("appunti-filtro-completato"),
        },
        {
          key: "p",
          label: "Filtra per priorità",
          run: shortcuts_apriSel("appunti-filtro-priorita"),
        },
        {
          key: "l",
          label: "Filtra per cliente",
          run: shortcuts_apriSel("appunti-filtro-cliente"),
        },
        {
          key: "Canc",
          label: "Elimina la scadenza evidenziata (o le selezionate)",
          run: () =>
            shortcuts_eliminaCorrenteOSelezione(
              "deleteAppunto",
              "eliminaAppuntiSelezionati",
            ),
        },
        {
          key: "Shift D",
          label: "Deseleziona tutte",
          run: shortcuts_act("deselezionaTuttiAppunti"),
          shift: true,
        },
        {
          key: "Shift C",
          label: "Copia le scadenze (da un anno all'altro)",
          run: () =>
            typeof window.openCopiaAppunti === "function"
              ? (window.openCopiaAppunti(), true)
              : false,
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
