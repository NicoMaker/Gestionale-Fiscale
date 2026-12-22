"use strict";

function shortcuts_PAGINEDati7() {
  return {
    pagina_bianca: {
      titolo: "Note",
      lista: true,
      tasti: [
        {
          key: "n",
          label: "Nuova nota",
          run: shortcuts_act("openPaginaBiancaEditor"),
        },
        // ✅ FIX: chiamata diretta a setPaginaBiancaTipo per evitare che
        // `call()` clicchi sempre il primo pulsante "Studio" trovato nel DOM
        // (bug: il tasto 2 non riusciva mai a passare a "cliente").
        {
          key: "1",
          label: "Note dello studio",
          run: () => {
            if (typeof window.setPaginaBiancaTipo === "function") {
              window.setPaginaBiancaTipo("studio");
              return true;
            }
            return false;
          },
        },
        {
          key: "2",
          label: "Note dei clienti",
          run: () => {
            if (typeof window.setPaginaBiancaTipo === "function") {
              window.setPaginaBiancaTipo("cliente");
              return true;
            }
            return false;
          },
        },
        {
          key: "l",
          label: "Filtra per cliente",
          run: shortcuts_apriSel(
            "pb-filtro-cliente-select",
            "pb-filtro-cliente",
          ),
        },
        {
          key: "e",
          label: "Modifica la nota evidenziata",
          run: shortcuts_rigaAzione("openPaginaBiancaEditor"),
        },
        {
          key: "Canc",
          label: "Elimina la nota evidenziata (o le selezionate)",
          run: () =>
            shortcuts_eliminaCorrenteOSelezione(
              "deletePaginaBiancaAppunto",
              "eliminaNoteSelezionate",
            ),
        },
        {
          key: "Shift D",
          label: "Deseleziona tutte",
          run: shortcuts_act("deselezionaTutteNote"),
          shift: true,
        },
        {
          key: "r",
          label: "Ripristina i filtri",
          run: shortcuts_act("resetPaginaBiancaFiltri"),
        },
        {
          key: "Shift P",
          label: "Stampa le note",
          run: shortcuts_act("stampaPaginaBianca"),
          shift: true,
        },
      ],
    },
    scorciatoie: {
      titolo: "Scorciatoie",
      tasti: [
        {
          key: "Shift P",
          label: "Stampa l'elenco delle scorciatoie",
          run: () => window.print(),
          shift: true,
        },
      ],
    },
  };
}

function shortcuts_PAGINEDati8() {
  return {
    cestino: {
      titolo: "Cestino",
      lista: true,
      tasti: [
        {
          key: "Invio",
          label: "Ripristina l'elemento evidenziato (o i selezionati)",
          run: () =>
            shortcuts_selezionati().length
              ? shortcuts_clickFn("ripristinaBulk")
              : shortcuts_rigaAzione("ripristinaDaCestino")(),
        },
        {
          key: "Canc",
          label: "Elimina definitivamente evidenziato (o selezionati)",
          run: () =>
            shortcuts_eliminaCorrenteOSelezione(
              "eliminaDefinitivoCestino",
              "eliminaBulk",
            ),
        },
        {
          key: "Shift R",
          label: "Ripristina tutto",
          run: shortcuts_act("ripristinaTutto"),
          shift: true,
        },
        {
          key: "Shift X",
          label: "Svuota il cestino",
          run: shortcuts_act("svuotaCestino"),
          shift: true,
        },
        {
          key: "Shift D",
          label: "Deseleziona tutti",
          run: shortcuts_act("deselezionaTutti"),
          shift: true,
        },
        {
          key: "r",
          label: "Azzera il filtro per tipo",
          run: shortcuts_act("resetFiltroTipi"),
        },
      ],
    },
  };
}

function shortcuts_eliminaCorrenteOSelezione(fnSingolo, fnBulk) {
  if (shortcuts_selezionati().length && shortcuts_clickFn(fnBulk)) return true;
  return shortcuts_rigaAzione(fnSingolo)();
}
