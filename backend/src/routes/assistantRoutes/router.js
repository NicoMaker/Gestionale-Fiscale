const express = require("express");
const { z } = require("zod");

const router = express.Router();

const MODEL = "anthropic/claude-sonnet-5.5";

const SEARCH_PAGE_SIZE = 100;

const searchMoreSchema = z
  .object({
    entity: z.enum([
      "clienti",
      "configurazioni",
      "scadenze",
      "adempimenti",
      "appunti",
      "note",
      "tipologie",
      "sottotipologie",
      "cestino",
    ]),
    searchTerm: z.string().max(160).nullable().optional(),
    year: z.number().int().min(2000).max(2100).nullable().optional(),
    status: z
      .enum(["da_fare", "in_corso", "completato", "text_only"])
      .nullable()
      .optional(),
    activeOnly: z.boolean().nullable().optional(),
    offset: z.number().int().min(0).max(1000000),
  })
  .strict();

const pendingActions = new Map();

const requestWindows = new Map();

const ACTION_TTL_MS = 2 * 60 * 1000;

const RATE_LIMIT = 20;

const RATE_WINDOW_MS = 60 * 1000;

const RESTORABLE_TRASH_TABLES = new Set([
  "clienti",
  "adempimenti",
  "appunti",
  "pagina_bianca",
  "adempimenti_cliente",
]);

const pageOptions = [
  "dashboard",
  "clienti",
  "scadenzario",
  "scadenzario_globale",
  "sintesi",
  "adempimenti",
  "tipologie",
  "appunti",
  "pagina_bianca",
  "cestino",
  "scorciatoie",
];

module.exports = { router, MODEL, SEARCH_PAGE_SIZE, searchMoreSchema, pendingActions, requestWindows, ACTION_TTL_MS, RATE_LIMIT, RATE_WINDOW_MS, RESTORABLE_TRASH_TABLES, pageOptions };
