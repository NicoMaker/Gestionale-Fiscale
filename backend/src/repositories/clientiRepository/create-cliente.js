const {
  runQuery,
  runQueryAndGetId,
  queryAll,
  queryOne,
} = require("../../config/database");
const {
  checkNomeExists,
  getClienteInattivoByNome,
  saveConfigCliente,
  getClienteAttivoByNome,
} = require("./save-config-cliente");

function createCliente(data) {
  const anno = data.anno || new Date().getFullYear();
  console.log("📝 createCliente con anno:", anno, "data:", data);

  const nomeEsistente = checkNomeExists(data.nome);
  if (nomeEsistente) {
    throw new Error(
      `NOME_DUPLICATO: Esiste già un cliente con nome "${data.nome}"`,
    );
  }

  const clienteInattivo = getClienteInattivoByNome(data.nome);
  if (clienteInattivo) {
    runQuery(
      `UPDATE clienti SET
        nome = ?, codice_fiscale = ?, partita_iva = ?, email = ?, telefono = ?,
        indirizzo = ?, citta = ?, cap = ?, provincia = ?, pec = ?, sdi = ?,
        iban = ?, note = ?, referente = ?, contabilita = ?, attivo = 1,
        updated_at = datetime('now')
      WHERE id = ?`,
      [
        data.nome,
        data.codice_fiscale || null,
        data.partita_iva || null,
        data.email || null,
        data.telefono || null,
        data.indirizzo || null,
        data.citta || null,
        data.cap || null,
        data.provincia || null,
        data.pec || null,
        data.sdi || null,
        data.iban || null,
        data.note || null,
        data.referente || null,
        data.contabilita || 0,
        clienteInattivo.id,
      ],
    );

    saveConfigCliente({
      id_cliente: clienteInattivo.id,
      anno,
      id_tipologia: data.id_tipologia,
      id_sottotipologia: data.id_sottotipologia || null,
      col2_value: data.col2_value || null,
      col3_value: data.col3_value || null,
      periodicita: data.periodicita || null,
    });

    return clienteInattivo.id;
  }

  let id = runQueryAndGetId(
    `INSERT INTO clienti (
      nome, codice_fiscale, partita_iva, email, telefono, 
      indirizzo, citta, cap, provincia, pec, sdi, iban, note, referente, contabilita
    ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
    [
      data.nome,
      data.codice_fiscale || null,
      data.partita_iva || null,
      data.email || null,
      data.telefono || null,
      data.indirizzo || null,
      data.citta || null,
      data.cap || null,
      data.provincia || null,
      data.pec || null,
      data.sdi || null,
      data.iban || null,
      data.note || null,
      data.referente || null,
      data.contabilita || 0,
    ],
  );

  id = Number(id);
  if (!Number.isFinite(id) || id <= 0) {
    const createdCliente = getClienteAttivoByNome(data.nome);
    if (createdCliente && createdCliente.id) {
      id = Number(createdCliente.id);
    }
  }

  if (!id) {
    console.error("❌ Impossibile ottenere l'ID del nuovo cliente");
    throw new Error("Impossibile ottenere l'ID del nuovo cliente");
  }

  saveConfigCliente({
    id_cliente: id,
    anno,
    id_tipologia: data.id_tipologia,
    id_sottotipologia: data.id_sottotipologia || null,
    col2_value: data.col2_value || null,
    col3_value: data.col3_value || null,
    periodicita: data.periodicita || null,
  });

  return id;
}

module.exports = { createCliente };
