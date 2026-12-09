import "server-only";

import type { FileUIPart, UIMessage } from "ai";
import readXlsxFile from "read-excel-file/node";

import { parseCsv } from "@/lib/activations/agency/parse";
import {
  ASSISTANT_IMAGE_BUCKET,
  assistantImagePathOf,
  isAssistantSheetType,
} from "@/lib/assistant/image-rules";
import { assistant } from "@/lib/i18n/fr/assistant";
import type { createClient } from "@/lib/supabase/server";

/**
 * Tables joined to a question to PO (.xlsx, .csv; docs/ASSISTANT.md
 * § 2 quinquies). The server reads each one with the member's session (RLS:
 * their own only), once per request, as tab-separated text: the same text
 * goes to the model, framed as the user's data (never instructions, never
 * in the system prompt), and to what the user wrote (`userTexts`), so an
 * amount PO copies from a cell passes `verbatim.quote`.
 */

type Supabase = Awaited<ReturnType<typeof createClient>>;
type Part = UIMessage["parts"][number];

/** `body`: the table as text; null when it could not be read. */
export type SheetText = { name: string; body: string | null };
/** Keyed by the file's address in the app. */
export type SheetTexts = Map<string, SheetText>;

const t = assistant.sheets;

// Bounds of what one table gives the model.
const MAX_ROWS = 300;
const MAX_CHARS = 30_000;
const MAX_CELL = 300;

export const isSheetPart = (part: Part): part is FileUIPart =>
  part.type === "file" && isAssistantSheetType(part.mediaType);

const isCsv = (part: FileUIPart) => part.mediaType === "text/csv";

/** 1234.5 → « 1234,5 »: the decimal comma `parseSaidEuros` reads, no
 * thousands separator, float noise rounded off (0.1 + 0.2). */
function numberText(value: number): string {
  if (!Number.isFinite(value)) return "";
  const text = Number.isInteger(value)
    ? String(value)
    : String(Number(value.toFixed(6)));
  return text.replace(".", ",");
}

/** One cell on one line: a date as AAAA-MM-JJ, a number as above. */
function cellText(value: unknown): string {
  if (value === null || value === undefined) return "";
  if (value instanceof Date)
    return Number.isNaN(value.getTime())
      ? ""
      : value.toISOString().slice(0, 10);
  if (typeof value === "number") return numberText(value);
  if (typeof value === "boolean") return value ? t.yes : t.no;
  return String(value).replace(/\s+/g, " ").trim().slice(0, MAX_CELL);
}

type Grid = { name: string | null; rows: string[][] };

/** A row without its empty cells at the end; empty rows are dropped. */
function trimRow(row: string[]): string[] {
  let end = row.length;
  while (end > 0 && row[end - 1] === "") end--;
  return row.slice(0, end);
}

/** Each non-empty sheet under its name, a row a line, cells separated by
 * tabs; past MAX_ROWS rows or MAX_CHARS characters, cut and said so. */
function tabulate(grids: Grid[]): string {
  const lines: string[] = [];
  let rows = 0;
  let chars = 0;
  let cut = false;
  const push = (line: string) => {
    if (chars + line.length + 1 > MAX_CHARS) return false;
    lines.push(line);
    chars += line.length + 1;
    return true;
  };
  for (const grid of grids) {
    const filled = grid.rows.map(trimRow).filter((row) => row.length > 0);
    if (filled.length === 0) continue;
    if (grid.name !== null && !push(t.sheet(grid.name))) {
      cut = true;
      break;
    }
    for (const row of filled) {
      if (rows >= MAX_ROWS || !push(row.join("\t"))) {
        cut = true;
        break;
      }
      rows++;
    }
    if (cut) break;
  }
  if (cut) lines.push(t.cut);
  return lines.join("\n");
}

/** A CSV's text: UTF-8 (its BOM removed), else Windows-1252, the encoding
 * French Excel saves a CSV in. */
function decodeText(buffer: Buffer): string {
  let text: string;
  try {
    text = new TextDecoder("utf-8", { fatal: true }).decode(buffer);
  } catch {
    text = new TextDecoder("windows-1252").decode(buffer);
  }
  return text.replace(/^﻿/, "");
}

async function gridsOf(part: FileUIPart, buffer: Buffer): Promise<Grid[]> {
  if (isCsv(part))
    return [
      {
        name: null,
        rows: parseCsv(decodeText(buffer)).map((row) => row.map(cellText)),
      },
    ];
  const sheets = await readXlsxFile(buffer);
  return sheets.map((sheet) => ({
    name: cellText(sheet.sheet),
    rows: sheet.data.map((row) => row.map(cellText)),
  }));
}

/**
 * Every table the questions hold, read once: the file downloaded with the
 * member's session, then parsed. A file gone or unreadable is kept with no
 * body (said so to the model, never an error of the request).
 */
export async function readSheets(
  supabase: Supabase,
  messages: UIMessage[],
): Promise<SheetTexts> {
  const parts = new Map<string, FileUIPart>();
  for (const message of messages)
    if (message.role === "user")
      for (const part of message.parts)
        if (isSheetPart(part)) parts.set(part.url, part);

  const bucket = supabase.storage.from(ASSISTANT_IMAGE_BUCKET);
  const read = async (part: FileUIPart): Promise<SheetText> => {
    const name = part.filename || t.fallbackName;
    const path = assistantImagePathOf(part.url);
    if (!path) return { name, body: null };
    try {
      const { data, error } = await bucket.download(path);
      if (error || !data) return { name, body: null };
      const buffer = Buffer.from(await data.arrayBuffer());
      return { name, body: tabulate(await gridsOf(part, buffer)) };
    } catch (error) {
      console.error("[assistant] table not read:", error);
      return { name, body: null };
    }
  };
  const entries = await Promise.all(
    [...parts.values()].map(
      async (part) => [part.url, await read(part)] as const,
    ),
  );
  return new Map(entries);
}

/** What the model reads in place of the file: the table framed as the
 * user's data, or why there is none. */
export function sheetForModel(sheet: SheetText): string {
  if (sheet.body === null) return t.unreadable(sheet.name);
  return t.context(sheet.name, sheet.body || t.empty);
}

/** The tables' text, counted as written by the user (`verbatim.quote`). */
export function sheetUserTexts(sheets: SheetTexts): string[] {
  return [...sheets.values()].flatMap((sheet) =>
    sheet.body ? [sheet.body] : [],
  );
}
