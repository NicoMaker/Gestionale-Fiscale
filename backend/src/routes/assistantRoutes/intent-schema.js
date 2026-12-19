const { z } = require("zod");
const {
  pageOptions,
  requestWindows,
  RATE_WINDOW_MS,
  RATE_LIMIT,
} = require("./router");

const intentSchema = z
  .object({
    kind: z.enum(["reply", "navigate", "search", "report", "prepare_action"]),
    reply: z.string().max(700),
    page: z.enum(pageOptions).nullable(),
    entity: z
      .enum([
        "clienti",
        "configurazioni",
        "scadenze",
        "adempimenti",
        "appunti",
        "note",
        "tipologie",
        "sottotipologie",
        "cestino",
      ])
      .nullable(),
    searchTerm: z.string().max(160).nullable(),
    year: z.number().int().min(2000).max(2100).nullable(),
    status: z
      .enum(["da_fare", "in_corso", "completato", "text_only"])
      .nullable(),
    activeOnly: z.boolean().nullable(),
    operation: z
      .enum([
        "create_client",
        "create_note",
        "create_document",
        "create_adempimento",
        "assign_adempimento",
        "complete_note",
        "delete_client",
        "delete_note",
        "delete_document",
        "delete_adempimento",
        "delete_assignment",
        "restore_trash",
        "restore_all_trash",
        "delete_trash_item",
        "empty_trash",
      ])
      .nullable(),
    targetId: z.number().int().positive().nullable(),
    targetName: z.string().max(120).nullable(),
    categoryName: z.string().max(100).nullable(),
    adempimentoName: z.string().max(140).nullable(),
    noteTitle: z.string().max(160).nullable(),
    content: z.string().max(4000).nullable(),
    dueDate: z.string().max(10).nullable(),
    priority: z.enum(["bassa", "media", "alta"]).nullable(),
    documentType: z.enum(["studio", "cliente"]).nullable(),
    adempimentoType: z
      .enum(["annuale", "semestrale", "trimestrale", "mensile"])
      .nullable(),
    subcategoryCode: z.string().max(40).nullable(),
    clientPeriodicity: z.enum(["mensile", "trimestrale", "annuale"]).nullable(),
    hasAccounting: z.boolean().nullable(),
    adempimentoKind: z
      .enum(["standard", "contabilita", "checkbox", "testo", "rate"])
      .nullable(),
  })
  .strict();

function limitRequests(req, res, next) {
  const now = Date.now();
  const key = req.ip || req.socket.remoteAddress || "unknown";
  const recent = (requestWindows.get(key) || []).filter(
    (time) => now - time < RATE_WINDOW_MS,
  );
  if (recent.length >= RATE_LIMIT) {
    return res
      .status(429)
      .json({ error: "Hai raggiunto il limite temporaneo. Riprova tra poco." });
  }
  recent.push(now);
  requestWindows.set(key, recent);
  if (requestWindows.size > 2000) {
    for (const [ip, times] of requestWindows) {
      if (!times.some((time) => now - time < RATE_WINDOW_MS))
        requestWindows.delete(ip);
    }
  }
  next();
}

function requireSameOrigin(req, res, next) {
  const origin = req.get("origin");
  if (!origin)
    return res.status(403).json({ error: "Richiesta non consentita." });
  const host = req.get("x-forwarded-host") || req.get("host");
  const protocol = (req.get("x-forwarded-proto") || req.protocol || "http")
    .split(",")[0]
    .trim();
  try {
    if (new URL(origin).origin !== `${protocol}://${host}`) {
      return res.status(403).json({ error: "Richiesta non consentita." });
    }
  } catch {
    return res.status(403).json({ error: "Richiesta non consentita." });
  }
  next();
}

function normalize(value) {
  return String(value || "")
    .trim()
    .toLocaleLowerCase("it-IT");
}

module.exports = { intentSchema, limitRequests, requireSameOrigin, normalize };
