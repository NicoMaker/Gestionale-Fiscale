/**
 * Prova end-to-end di TUTTI i percorsi del JSON:  npm run test:percorsi
 *
 * Per ogni percorso di frontend/json/tipologie-data.json:
 *   1. scrive la frase all'assistente (POST /api/assistant/message)
 *   2. conferma la proposta (POST /api/assistant/confirm)
 *   3. controlla nel database tipologia, sottocategoria, col2, col3, periodicità e contabilità
 * Lavora su una COPIA temporanea del database: i dati veri non vengono toccati.
 */
const fs = require("fs");
const os = require("os");
const path = require("path");
const http = require("http");

const ORIGINE = path.join(__dirname, "../db/gestionale.db");
const TEMP = path.join(
  fs.mkdtempSync(path.join(os.tmpdir(), "gestionale-test-")),
  "test.db",
);
if (fs.existsSync(ORIGINE)) fs.copyFileSync(ORIGINE, TEMP);
process.env.GESTIONALE_DB_PATH = TEMP; // PRIMA di caricare il database

const { initDB, queryOne, queryAll } = require("../src/config/database");
const createApp = require("../src/app");
const {
  elencoPercorsi,
  periodicitaAmmesse,
  carica,
} = require("../src/config/percorsi");

const ANNO = new Date().getFullYear();
let ok = 0;
let ko = 0;
const verifica = (condizione, nome, dettaglio = "") => {
  if (condizione) ok++;
  else ko++;
  console.log(
    `${condizione ? "✅" : "❌"} ${nome}${condizione ? "" : `  →  ${dettaglio}`}`,
  );
};

// il limite di 20 richieste/minuto è una protezione vera dell'app: nel test si azzera la finestra, il codice non cambia
const { requestWindows } = require("../src/routes/assistantRoutes/router");

function chiama(porta, percorso, corpo) {
  requestWindows.clear();
  return new Promise((risolvi, rifiuta) => {
    const dati = JSON.stringify(corpo);
    const req = http.request(
      {
        host: "127.0.0.1",
        port: porta,
        path: percorso,
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Origin: `http://127.0.0.1:${porta}`,
          "Content-Length": Buffer.byteLength(dati),
        },
      },
      (res) => {
        let testo = "";
        res.on("data", (c) => (testo += c));
        res.on("end", () =>
          risolvi({
            status: res.statusCode,
            body: testo ? JSON.parse(testo) : {},
          }),
        );
      },
    );
    req.on("error", rifiuta);
    req.end(dati);
  });
}

// frase naturale per ogni percorso (nome unico per poterlo ritrovare)
function frase(p, nome, periodicita, contabilita) {
  const parti = ["Crea cliente", nome, p.tip];
  if (p.col2Label)
    parti.push(
      p.col2Label === "Ditta Individuale"
        ? "ditta individuale"
        : p.col2Label.toLowerCase(),
    );
  if (p.col3Label) parti.push(p.col3Label.toLowerCase());
  if (periodicita) parti.push(periodicita);
  parti.push(contabilita ? "con contabilità" : "senza contabilità");
  return parti.join(" ");
}

(async () => {
  await initDB();
  const app = createApp();
  const server = http.createServer(app);
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const porta = server.address().port;

  const percorsi = elencoPercorsi();
  verifica(
    percorsi.length === 13,
    "il JSON contiene 13 percorsi",
    `trovati ${percorsi.length}`,
  );

  // ── 1) ogni percorso, con ogni periodicità consentita, con e senza contabilità ──
  let n = 0;
  for (const p of percorsi) {
    const ammesse = periodicitaAmmesse(p);
    const periodi = ammesse.length ? ammesse : [null];
    // per i regimi con scelta si prova sia mensile sia trimestrale
    for (const per of periodi) {
      for (const contab of [false, true]) {
        n++;
        const nome = `Zeta Prova ${String(n).padStart(3, "0")}`;
        const testo = frase(p, nome, per, contab);
        const etichetta = `${p.codice}${per ? ` · ${per}` : ""}${contab ? " · contabilità" : ""}`;
        const msg = await chiama(porta, "/api/assistant/message", {
          text: testo,
        });
        const token = msg.body.proposal?.token;
        if (!token) {
          verifica(
            false,
            etichetta,
            `nessuna proposta per «${testo}»: ${msg.body.reply || msg.body.error}`,
          );
          continue;
        }
        const conf = await chiama(porta, "/api/assistant/confirm", { token });
        if (conf.status !== 200) {
          verifica(
            false,
            etichetta,
            `conferma fallita (${conf.status}): ${conf.body.error}`,
          );
          continue;
        }
        const riga = queryOne(
          `SELECT c.contabilita, t.codice AS tip, st.codice AS sotto, cc.col2_value, cc.col3_value, cc.periodicita, cc.anno
           FROM clienti c JOIN clienti_config_annuale cc ON cc.id_cliente = c.id
           LEFT JOIN tipologie_cliente t ON t.id = cc.id_tipologia
           LEFT JOIN sottotipologie st ON st.id = cc.id_sottotipologia
           WHERE c.nome = ? AND c.attivo = 1`,
          [nome],
        );
        const attesaPer = p.isForfettario
          ? "annuale"
          : ammesse.length
            ? per
            : null;
        const errori = [];
        if (!riga) errori.push("cliente non trovato");
        else {
          if (riga.tip !== p.tip) errori.push(`tipologia ${riga.tip}≠${p.tip}`);
          if (riga.sotto !== p.codice)
            errori.push(`sottocategoria ${riga.sotto}≠${p.codice}`);
          if ((riga.col2_value ?? null) !== p.col2_value)
            errori.push(`col2 ${riga.col2_value}≠${p.col2_value}`);
          if ((riga.col3_value ?? null) !== p.col3_value)
            errori.push(`col3 ${riga.col3_value}≠${p.col3_value}`);
          if ((riga.periodicita ?? null) !== attesaPer)
            errori.push(`periodicità ${riga.periodicita}≠${attesaPer}`);
          if (Boolean(riga.contabilita) !== contab)
            errori.push(`contabilità ${riga.contabilita}≠${contab}`);
          if (riga.anno !== ANNO) errori.push(`anno ${riga.anno}≠${ANNO}`);
        }
        verifica(!errori.length, etichetta, errori.join("; "));
      }
    }
  }

  // ── 2) i casi incompleti devono far domandare ciò che manca (mai creare a metà) ──
  const incompleti = [
    ["Crea cliente Mario Bianchi PF", /sottocategoria/i],
    ["Crea cliente Gamma Test PF ditta ordinario", /periodicit/i],
    [
      "Crea cliente Delta Test PF professionista",
      /sottocategoria|ordinario|forfettario/i,
    ],
    ["Crea cliente Omega Test Srl", /periodicit/i],
    ["Crea cliente Sigma Test SC forfettario", /non esiste|possibili/i],
  ];
  for (const [testo, atteso] of incompleti) {
    const msg = await chiama(porta, "/api/assistant/message", { text: testo });
    verifica(
      !msg.body.proposal && atteso.test(msg.body.reply || ""),
      `incompleto → domanda: «${testo}»`,
      msg.body.reply || JSON.stringify(msg.body),
    );
  }

  // ── 3) forfettario forza l'annuale anche se l'utente scrive «mensile» ──
  {
    const msg = await chiama(porta, "/api/assistant/message", {
      text: "Crea cliente Forza Prova PF professionista forfettario mensile",
    });
    const conf = msg.body.proposal
      ? await chiama(porta, "/api/assistant/confirm", {
          token: msg.body.proposal.token,
        })
      : null;
    const r = queryOne(
      "SELECT cc.periodicita p FROM clienti c JOIN clienti_config_annuale cc ON cc.id_cliente=c.id WHERE c.nome='Forza Prova'",
    );
    verifica(
      conf?.status === 200 && r?.p === "annuale",
      "forfettario → periodicità annuale forzata",
      JSON.stringify(r),
    );
  }

  // ── 4) anno esplicito e nome tra virgolette ──
  {
    const msg = await chiama(porta, "/api/assistant/message", {
      text: "Crea cliente «Studio Socio Ditta Rossi» PF privato per il 2025",
    });
    const conf = msg.body.proposal
      ? await chiama(porta, "/api/assistant/confirm", {
          token: msg.body.proposal.token,
        })
      : null;
    const r = queryOne(
      "SELECT cc.anno a, st.codice s FROM clienti c JOIN clienti_config_annuale cc ON cc.id_cliente=c.id LEFT JOIN sottotipologie st ON st.id=cc.id_sottotipologia WHERE c.nome='Studio Socio Ditta Rossi'",
    );
    verifica(
      conf?.status === 200 && r?.a === 2025 && r?.s === "PF_PRIV",
      "nome tra virgolette con «Socio/Ditta» dentro + anno 2025",
      `${msg.body.reply} ${JSON.stringify(r)}`,
    );
  }

  // ── 5) il JSON e il database hanno gli stessi codici sottotipologia ──
  {
    const inDb = new Set(
      queryAll("SELECT codice FROM sottotipologie WHERE is_separator = 0").map(
        (r) => r.codice,
      ),
    );
    const mancanti = percorsi
      .filter((p) => !inDb.has(p.codice))
      .map((p) => p.codice);
    verifica(
      !mancanti.length,
      "tutti i codici del JSON esistono in sottotipologie",
      mancanti.join(", "),
    );
    const tipDb = new Set(
      queryAll("SELECT codice FROM tipologie_cliente").map((r) => r.codice),
    );
    const tipJson = Object.keys(carica().tipologie);
    verifica(
      tipJson.every((t) => tipDb.has(t)),
      "tutte le tipologie del JSON esistono nel database",
      tipJson.filter((t) => !tipDb.has(t)).join(", "),
    );
  }

  server.close();
  fs.rmSync(path.dirname(TEMP), { recursive: true, force: true });
  console.log(
    ko
      ? `\n${ko} prove non superate (${ok} ok)`
      : `\nTutte le ${ok} prove superate`,
  );
  process.exit(ko ? 1 : 0);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
