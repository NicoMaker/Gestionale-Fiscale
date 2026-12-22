/**
 * Prova di TUTTE le pagine con TUTTI i casi:  npm run test:pagine
 *
 * Usa il vero server (HTTP + Socket.IO) e gli stessi eventi del frontend.
 * Per ogni percorso di frontend/json/tipologie-data.json e ogni periodicità consentita crea un cliente
 *   (a) come fa il form Clienti (evento create:cliente)  e  (b) come fa l'assistente (messaggio + conferma),
 * poi controlla che le due strade salvino la stessa cosa e che ogni pagina lo mostri correttamente:
 * Tipologie, Clienti (filtro per percorso), Cliente, Scadenzario, Vista Globale, Sintesi, Dashboard,
 * Storico configurazione, "clienti senza adempimenti" e scheda dell'assistente.
 * Lavora su una COPIA temporanea del database.
 */
const fs = require("fs");
const os = require("os");
const path = require("path");
const http = require("http");

const ORIGINE = path.join(__dirname, "../db/gestionale.db");
const TEMP = path.join(
  fs.mkdtempSync(path.join(os.tmpdir(), "gestionale-pagine-")),
  "test.db",
);
if (fs.existsSync(ORIGINE)) fs.copyFileSync(ORIGINE, TEMP);
process.env.GESTIONALE_DB_PATH = TEMP; // PRIMA di caricare il database

const { Server } = require("socket.io");
const { io: clientSocket } = require("socket.io-client");
const { initDB, queryAll, queryOne } = require("../src/config/database");
const createApp = require("../src/app");
const setupSocketHandlers = require("../src/realtime/socket");
const {
  elencoPercorsi,
  periodicitaAmmesse,
  carica,
} = require("../src/config/percorsi");
const { requestWindows } = require("../src/routes/assistantRoutes/router");
const { analizza } = require("../src/assistant/nlu");

const ANNO = new Date().getFullYear();
const gruppi = new Map();
let ko = 0;
function verifica(gruppo, condizione, nome, dettaglio = "") {
  const g = gruppi.get(gruppo) || { ok: 0, ko: 0 };
  if (condizione) g.ok++;
  else {
    g.ko++;
    ko++;
    console.log(`❌ [${gruppo}] ${nome}  →  ${dettaglio}`);
  }
  gruppi.set(gruppo, g);
}

function http_post(porta, percorso, corpo) {
  requestWindows.clear(); // il limite di 20 richieste/minuto è una protezione vera dell'app: si azzera solo nel test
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
        let t = "";
        res.on("data", (c) => (t += c));
        res.on("end", () =>
          risolvi({ status: res.statusCode, body: t ? JSON.parse(t) : {} }),
        );
      },
    );
    req.on("error", rifiuta);
    req.end(dati);
  });
}

function fraseAssistente(p, nome, periodicita, contabilita) {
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
  const io = new Server(server);
  app.set("io", io);
  setupSocketHandlers(io);
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const porta = server.address().port;
  const socket = clientSocket(`http://127.0.0.1:${porta}`, {
    transports: ["websocket"],
  });
  await new Promise((r) => socket.on("connect", r));

  const chiedi = (evento, payload, risposta) =>
    new Promise((risolvi, rifiuta) => {
      const t = setTimeout(
        () => rifiuta(new Error(`timeout su ${evento}`)),
        15000,
      );
      socket.once(risposta, (d) => {
        clearTimeout(t);
        risolvi(d);
      });
      socket.emit(evento, payload);
    });

  const percorsi = elencoPercorsi();
  const casi = [];
  for (const p of percorsi)
    for (const per of periodicitaAmmesse(p).length
      ? periodicitaAmmesse(p)
      : [null])
      casi.push({ p, per });

  // ── 1) pagina Tipologie: ogni tipologia e ogni sottocategoria del JSON ──
  {
    const r = await chiedi("get:tipologie", {}, "res:tipologie");
    const dati = r.data || [];
    for (const tip of Object.keys(carica().tipologie)) {
      const t = dati.find((x) => x.codice === tip);
      verifica("Tipologie", Boolean(t), `tipologia ${tip} presente`);
      for (const p of percorsi.filter((x) => x.tip === tip))
        verifica(
          "Tipologie",
          Boolean(t?.sottotipologie?.some((s) => s.codice === p.codice)),
          `sottocategoria ${p.codice} presente`,
        );
    }
  }

  // ── 2) creazione dal form e dall'assistente, per tutti i casi ──
  const tipologie = (await chiedi("get:tipologie", {}, "res:tipologie")).data;
  const creati = []; // { p, per, contab, nomeForm, nomeAssist }
  let n = 0;
  for (const { p, per } of casi) {
    n++;
    const contab = n % 2 === 0; // si alternano i due valori della contabilità
    const nomeForm = `Pagina Form ${String(n).padStart(3, "0")}`;
    const nomeAssist = `Pagina Assist ${String(n).padStart(3, "0")}`;
    const tip = tipologie.find((t) => t.codice === p.tip);
    const sotto = tip.sottotipologie.find((s) => s.codice === p.codice);
    // come saveCliente() del form
    const r = await chiedi(
      "create:cliente",
      {
        anno: ANNO,
        nome: nomeForm,
        id_tipologia: tip.id,
        id_sottotipologia: sotto.id,
        col2_value: p.col2_value,
        col3_value: p.col3_value,
        periodicita: p.isForfettario ? "annuale" : per,
        contabilita: contab ? 1 : 0,
      },
      "res:create:cliente",
    );
    verifica(
      "Creazione form",
      r.success,
      `${p.codice}${per ? "·" + per : ""}`,
      r.error,
    );
    // come l'assistente
    const msg = await http_post(porta, "/api/assistant/message", {
      text: fraseAssistente(p, nomeAssist, per, contab),
    });
    const conf = msg.body.proposal
      ? await http_post(porta, "/api/assistant/confirm", {
          token: msg.body.proposal.token,
        })
      : null;
    verifica(
      "Creazione assistente",
      conf?.status === 200,
      `${p.codice}${per ? "·" + per : ""}`,
      msg.body.reply || msg.body.error || conf?.body?.error,
    );
    creati.push({ p, per, contab, nomeForm, nomeAssist });
  }

  const riga = (nome) =>
    queryOne(
      `SELECT c.id, c.contabilita, t.codice tip, st.codice sotto, cc.col2_value, cc.col3_value, cc.periodicita
       FROM clienti c JOIN clienti_config_annuale cc ON cc.id_cliente = c.id AND cc.anno = ?
       LEFT JOIN tipologie_cliente t ON t.id = cc.id_tipologia LEFT JOIN sottotipologie st ON st.id = cc.id_sottotipologia
       WHERE c.nome = ? AND c.attivo = 1`,
      [ANNO, nome],
    );
  for (const c of creati) {
    c.f = riga(c.nomeForm);
    c.a = riga(c.nomeAssist);
    const { f, a } = c;
    const id = `${c.p.codice}${c.per ? "·" + c.per : ""}`;
    verifica("Form = assistente", Boolean(f && a), `${id} entrambi creati`);
    if (f && a)
      verifica(
        "Form = assistente",
        [
          "tip",
          "sotto",
          "col2_value",
          "col3_value",
          "periodicita",
          "contabilita",
        ].every((k) => (f[k] ?? null) === (a[k] ?? null)),
        `${id} stessa classificazione`,
        `form=${JSON.stringify(f)} assistente=${JSON.stringify(a)}`,
      );
  }
  const tutti = creati.flatMap((c) =>
    [c.f, c.a].filter(Boolean).map((r) => ({ ...r, c })),
  );

  // ── 3) «clienti senza adempimenti» prima, applicazione adempimenti, poi di nuovo ──
  {
    const prima =
      (
        await chiedi(
          "get:clienti_senza_adempimenti",
          { anno: ANNO },
          "res:clienti_senza_adempimenti",
        )
      ).data || [];
    verifica(
      "Senza adempimenti",
      tutti.every((t) => prima.some((x) => x.id === t.id)),
      "tutti i nuovi clienti risultano senza adempimenti",
      `${prima.length} trovati su ${tutti.length}`,
    );
    const adp = queryAll("SELECT id FROM adempimenti WHERE attivo = 1").map(
      (x) => x.id,
    );
    const ap = await chiedi(
      "applica:adempimenti_a_clienti",
      { adempimenti_ids: adp, clienti_ids: tutti.map((t) => t.id), anno: ANNO },
      "res:applica:adempimenti_a_clienti",
    );
    verifica(
      "Applica adempimenti",
      ap.success && ap.inseriti > 0,
      "applicazione a tutti i nuovi clienti",
      ap.error,
    );
    const dopo =
      (
        await chiedi(
          "get:clienti_senza_adempimenti",
          { anno: ANNO },
          "res:clienti_senza_adempimenti",
        )
      ).data || [];
    verifica(
      "Senza adempimenti",
      tutti.every((t) => !dopo.some((x) => x.id === t.id)),
      "dopo l'applicazione non risultano più senza adempimenti",
    );
  }

  // periodi attesi per cliente: mensile 12, trimestrale 4, semestrale 2, annuale/testo 1
  const attesi = queryAll(
    "SELECT scadenza_tipo, is_text_only, anno_validita FROM adempimenti WHERE attivo = 1",
  )
    .filter(
      (a) =>
        a.anno_validita == null || String(a.anno_validita) === String(ANNO),
    )
    .reduce(
      (s, a) =>
        s +
        (a.is_text_only
          ? 1
          : a.scadenza_tipo === "mensile"
            ? 12
            : a.scadenza_tipo === "trimestrale"
              ? 4
              : a.scadenza_tipo === "semestrale"
                ? 2
                : 1),
      0,
    );

  // ── 4) pagina Clienti: filtro per percorso esatto, come getFiltriPerRequest() ──
  for (const { p, per } of casi) {
    const comb = {
      tipologia: p.tip,
      col2: p.col2_value,
      col3: p.col3_value,
      periodicita: p.isForfettario ? "annuale" : per,
    };
    const r = await chiedi(
      "get:clienti",
      {
        anno: ANNO,
        filtri_tipologie: { combinazioni: [comb], chiavi_attive: ["x"] },
        search: "",
      },
      "res:clienti",
    );
    const dati = r.data || [];
    const mieiForm = creati.filter(
      (c) => c.p.codice === p.codice && c.per === per,
    );
    const id = `${p.codice}${per ? "·" + per : ""}`;
    verifica(
      "Pagina Clienti (filtro percorso)",
      r.success &&
        mieiForm.every(
          (c) =>
            dati.some((d) => d.nome === c.nomeForm) &&
            dati.some((d) => d.nome === c.nomeAssist),
        ),
      `${id} mostra i clienti del form e dell'assistente`,
      r.error || `${dati.length} risultati`,
    );
    verifica(
      "Pagina Clienti (filtro percorso)",
      dati.every(
        (d) =>
          d.tipologia_codice === comb.tipologia &&
          (d.col2_value ?? null) === comb.col2 &&
          (d.col3_value ?? null) === comb.col3 &&
          (d.periodicita ?? null) === comb.periodicita,
      ),
      `${id} non mostra clienti di altri percorsi`,
      dati
        .filter(
          (d) =>
            (d.col2_value ?? null) !== comb.col2 ||
            (d.col3_value ?? null) !== comb.col3 ||
            (d.periodicita ?? null) !== comb.periodicita,
        )
        .map((d) => d.nome)
        .join(", "),
    );
  }
  {
    const nessuno = await chiedi(
      "get:clienti",
      { anno: ANNO, filtri_tipologie: { nessuno: true }, nessuno: true },
      "res:clienti",
    );
    verifica(
      "Pagina Clienti (filtro percorso)",
      nessuno.success && nessuno.data.length === 0,
      "«nessuno selezionato» → 0 clienti",
    );
    const tuttiR = await chiedi(
      "get:clienti",
      { anno: ANNO, filtri_tipologie: {} },
      "res:clienti",
    );
    verifica(
      "Pagina Clienti (filtro percorso)",
      tuttiR.success &&
        tutti.every((t) => tuttiR.data.some((d) => d.id === t.id)),
      "«tutti selezionati» → tutti i clienti",
    );
  }

  // ── 5) dettaglio cliente, storico, scadenzario, vista globale, sintesi ──
  const globale =
    (
      await chiedi(
        "get:scadenzario_globale",
        { anno: ANNO, filtri: {} },
        "res:scadenzario_globale",
      )
    ).data || [];
  const sintesi =
    (await chiedi("get:sintesi", { anno: ANNO }, "res:sintesi")).data || [];
  for (const t of tutti) {
    const id = `${t.c.p.codice}${t.c.per ? "·" + t.c.per : ""} (${t.id})`;
    const d = (
      await chiedi("get:cliente", { id: t.id, anno: ANNO }, "res:cliente")
    ).data;
    verifica(
      "Dettaglio cliente",
      d &&
        d.tipologia_codice === t.tip &&
        d.sottotipologia_codice === t.sotto &&
        (d.col2_value ?? null) === (t.col2_value ?? null) &&
        (d.col3_value ?? null) === (t.col3_value ?? null) &&
        (d.periodicita ?? null) === (t.periodicita ?? null),
      id,
      JSON.stringify(
        d && {
          tip: d.tipologia_codice,
          sotto: d.sottotipologia_codice,
          c2: d.col2_value,
          c3: d.col3_value,
          per: d.periodicita,
        },
      ),
    );
    const st =
      (await chiedi("get:cliente_storico", { id: t.id }, "res:cliente_storico"))
        .data || [];
    verifica(
      "Storico configurazione",
      st.some((s) => s.anno === ANNO && s.sottotipologia_codice === t.sotto),
      id,
    );
    const sc =
      (
        await chiedi(
          "get:scadenzario",
          { id_cliente: t.id, anno: ANNO, filtri: {} },
          "res:scadenzario",
        )
      ).data || [];
    verifica(
      "Scadenzario cliente",
      sc.length === attesi,
      `${id}: ${attesi} periodi attesi`,
      `trovati ${sc.length}`,
    );
    const nG = globale.filter((x) => x.id_cliente === t.id).length;
    verifica(
      "Vista Globale",
      nG === attesi,
      `${id}: ${attesi} periodi attesi`,
      `trovati ${nG}`,
    );
    const nS = sintesi.filter((x) => x.id_cliente === t.id).length;
    verifica(
      "Sintesi",
      nS === attesi,
      `${id}: ${attesi} periodi attesi`,
      `trovati ${nS}`,
    );
  }

  // ── 6) Dashboard ──
  {
    const r = await chiedi("get:stats", { anno: ANNO }, "res:stats");
    verifica(
      "Dashboard",
      r.success &&
        r.data.totClienti >= tutti.length &&
        r.data.totale >= tutti.length * attesi,
      "statistiche comprendono i nuovi clienti",
      r.error ||
        JSON.stringify(
          r.data && { totClienti: r.data.totClienti, totale: r.data.totale },
        ),
    );
    const a = await chiedi("get:adempimenti", {}, "res:adempimenti");
    verifica(
      "Adempimenti",
      a.success && Array.isArray(a.data) && a.data.length > 0,
      "elenco adempimenti",
      a.error,
    );
  }

  // ── 7) scheda dell'assistente per ogni persona ──
  requestWindows.clear();
  for (const t of tutti) {
    const nome = queryOne("SELECT nome FROM clienti WHERE id = ?", [t.id]).nome;
    const id = `${t.c.p.codice}${t.c.per ? "·" + t.c.per : ""} (${nome})`;
    let o;
    try {
      o = analizza(`Cosa ha fatto ${nome} nel ${ANNO}?`);
    } catch (e) {
      verifica("Scheda assistente", false, id, e.message);
      continue;
    }
    const v = (voce) => o.result?.rows.find((r) => r.voce === voce)?.valore;
    const attesaCol2 = t.c.p.col2Label || "— (non prevista)";
    const attesaCol3 = t.c.p.col3Label || "— (non previsto)";
    const attesaPer = t.c.p.isForfettario
      ? "Annuale"
      : t.c.per
        ? { mensile: "Mensile", trimestrale: "Trimestrale" }[t.c.per]
        : "— (non prevista)";
    // PF senza col2Label non esiste: privato/socio hanno col2Label; SP/SC/ASS no → "— (non prevista)"
    const ok =
      o.result &&
      v("Sottocategoria") === attesaCol2 &&
      v("Regime") === attesaCol3 &&
      v("Periodicità") === attesaPer &&
      /Sì/.test(v("Contabilità")) === Boolean(t.contabilita);
    verifica(
      "Scheda assistente",
      ok,
      id,
      `${v("Sottocategoria")} | ${v("Regime")} | ${v("Periodicità")} | ${v("Contabilità")}`,
    );
    const periodiRiga = (nomeAdp) => {
      const i = o.result?.rows.findIndex((r) => r.voce.startsWith(nomeAdp));
      return i >= 0 ? o.result.rows[i + 1] : null;
    };
    const conta = (riga) =>
      riga ? riga.valore.trim().split(/\s{2,}/).length : 0;
    if (t === tutti[tutti.length - 1] || t.c.p.codice === "SC_ORD")
      verifica(
        "Scheda assistente",
        conta(periodiRiga("Liquidazione IVA Mensile")) === 12 &&
          conta(periodiRiga("Comunicazione LIPE")) === 4 &&
          conta(periodiRiga("IMU")) === 2,
        `${id}: periodi mensile 12 / trimestrale 4 / semestrale 2`,
      );
  }

  for (const [g, x] of gruppi)
    console.log(
      `${x.ko ? "❌" : "✅"} ${g}: ${x.ok} ok${x.ko ? `, ${x.ko} KO` : ""}`,
    );
  socket.close();
  io.close();
  server.close();
  fs.rmSync(path.dirname(TEMP), { recursive: true, force: true });
  console.log(
    ko
      ? `\n${ko} prove non superate`
      : `\nTutte le prove superate (${[...gruppi.values()].reduce((s, g) => s + g.ok, 0)})`,
  );
  process.exit(ko ? 1 : 0);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
