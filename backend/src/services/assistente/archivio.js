/** Riconosce nel testo i nomi già presenti nel gestionale. */
const { queryAll } = require("../../config/database");
const { semplice } = require("./testo");

const SQL = {
  cliente: "SELECT nome FROM clienti WHERE attivo = 1",
  adempimento: "SELECT nome FROM adempimenti WHERE attivo = 1",
};

function nomi(tipo) {
  return queryAll(SQL[tipo]).map((row) => row.nome);
}

/** True se `nome` corrisponde esattamente a un record del tipo indicato. */
function esiste(tipo, nome) {
  const cercato = semplice(nome);
  return nomi(tipo).find((n) => semplice(n) === cercato) || null;
}

/** Nome più lungo del gestionale citato dentro il testo (solo per le ricerche). */
function citato(tipo, text) {
  const frase = ` ${semplice(text)} `;
  return (
    nomi(tipo)
      .filter(
        (n) => semplice(n).length > 1 && frase.includes(` ${semplice(n)} `),
      )
      .sort((a, b) => b.length - a.length)[0] || null
  );
}

/**
 * Divide "X a Y" nel punto in cui X è un adempimento e Y un cliente esistente
 * (i nomi possono contenere a loro volta "a", "di", "da").
 */
function coppia(text) {
  const separatori =
    /\s+(?:al cliente|del cliente|dal cliente|a|ad|al|di|da|per)\s+/gi;
  let match;
  let primo = null;
  while ((match = separatori.exec(text))) {
    const sinistra = text.slice(0, match.index).trim();
    const destra = text.slice(match.index + match[0].length).trim();
    primo ||= { adempimento: sinistra, cliente: destra };
    const adempimento = esiste("adempimento", sinistra);
    const cliente = esiste("cliente", destra);
    if (adempimento && cliente) return { adempimento, cliente };
    separatori.lastIndex = match.index + 1;
  }
  return primo;
}

module.exports = { esiste, citato, coppia };
