import Papa from "papaparse";
import ExcelJS from "exceljs";
import JSZip from "jszip";
import { MAX_IMPORT_BYTES } from "@/lib/import/limits";

export type ImportErrorCode = "too_large" | "too_many_rows" | "unsupported_type" | "no_header";

export class ImportError extends Error {
  constructor(public readonly code: ImportErrorCode, message?: string) {
    super(message ?? code);
    this.name = "ImportError";
  }
}

export const MAX_BYTES = MAX_IMPORT_BYTES;
export const MAX_ROWS = 5000;

export type ParsedSheet = { headers: string[]; rows: Record<string, string>[] };

/** Async because exceljs reads workbooks asynchronously. */
export async function parseSheet(buf: Buffer, filename: string): Promise<ParsedSheet> {
  const ext = filename.toLowerCase().match(/\.([a-z0-9]+)$/)?.[1];
  if (ext !== "csv" && ext !== "xlsx") {
    throw new ImportError("unsupported_type", "Unsupported file type. Save the file as .xlsx or .csv");
  }
  if (buf.length > MAX_BYTES) throw new ImportError("too_large", "File is larger than 3 MB");
  const matrix = ext === "csv" ? parseCsv(buf) : await parseXlsx(buf);
  return toSheet(matrix);
}

function parseCsv(buf: Buffer): string[][] {
  const text = buf.toString("utf8").replace(/^﻿/, "");
  const res = Papa.parse<string[]>(text, { delimiter: "", skipEmptyLines: "greedy" });
  return res.data.map((r) => r.map((c) => String(c ?? "").trim()));
}

const MAX_UNCOMPRESSED_BYTES = 50 * 1024 * 1024;
const MAX_COLUMNS = 200;

const TOO_BIG = "File expands to more than 50 MB";

/**
 * Reject zip bombs before exceljs inflates anything (final review I3). Fails closed:
 * 1. every entry must declare a finite, non-negative uncompressed size, and the declared total
 *    must be within MAX_UNCOMPRESSED_BYTES;
 * 2. declared sizes can lie, so every entry is then actually inflated (streamed, discarded)
 *    against a running byte budget, stopping as soon as the budget is exceeded.
 * exceljs reads the same bytes with the same library afterwards, so it inflates no more than this.
 */
export async function assertSafeZip(buf: Buffer): Promise<void> {
  let zip: JSZip;
  try {
    zip = await JSZip.loadAsync(buf);
  } catch {
    throw new ImportError("unsupported_type", "Could not read the file. Save the file as .xlsx or .csv");
  }
  const entries: JSZip.JSZipObject[] = [];
  let declared = 0;
  zip.forEach((_path, entry) => {
    if (entry.dir) return; // folders (often synthesised by JSZip) carry no data exceljs reads
    // JSZip has no public API for the declared uncompressed size.
    const size = (entry as unknown as { _data?: { uncompressedSize?: unknown } })._data?.uncompressedSize;
    if (typeof size !== "number" || !Number.isFinite(size) || size < 0) {
      throw new ImportError("too_large", "File has an entry without a valid size");
    }
    declared += size;
    entries.push(entry);
  });
  if (declared > MAX_UNCOMPRESSED_BYTES) throw new ImportError("too_large", TOO_BIG);

  const budget = { left: MAX_UNCOMPRESSED_BYTES };
  for (const entry of entries) await inflateWithinBudget(entry, budget);
}

// Runtime API of JSZipObject that its typings omit (jszip lib/zipObject.js).
type InternalStream = {
  on(event: "data", cb: (chunk: Uint8Array) => void): InternalStream;
  on(event: "error", cb: (e: unknown) => void): InternalStream;
  on(event: "end", cb: () => void): InternalStream;
  pause(): InternalStream;
  resume(): InternalStream;
};

function inflateWithinBudget(entry: JSZip.JSZipObject, budget: { left: number }): Promise<void> {
  return new Promise((resolve, reject) => {
    let settled = false;
    const finish = (err?: Error) => {
      if (settled) return;
      settled = true;
      if (err) reject(err);
      else resolve();
    };
    const stream = (entry as unknown as { internalStream(t: "uint8array"): InternalStream }).internalStream(
      "uint8array",
    );
    stream
      .on("data", (chunk: Uint8Array) => {
        if (settled) return;
        budget.left -= chunk.length;
        if (budget.left < 0) {
          stream.pause(); // stop inflating; the paused stream is dropped
          finish(new ImportError("too_large", TOO_BIG));
        }
      })
      .on("error", () =>
        finish(new ImportError("unsupported_type", "Could not read the file. Save the file as .xlsx or .csv")),
      )
      .on("end", () => finish())
      .resume();
  });
}

async function parseXlsx(buf: Buffer): Promise<string[][]> {
  await assertSafeZip(buf);
  const wb = new ExcelJS.Workbook();
  try {
    await wb.xlsx.load(buf as unknown as ArrayBuffer);
  } catch {
    throw new ImportError("unsupported_type", "Could not read the file. Save the file as .xlsx or .csv");
  }
  const ws = wb.worksheets[0];
  if (!ws) return [];
  const out: string[][] = [];
  let width = 0; // columns to read: bounded by the header row, never by sheet dimensions
  let headerSeen = false;
  let dataRows = 0;
  ws.eachRow({ includeEmpty: false }, (row) => {
    if (!headerSeen) {
      let last = 0;
      row.eachCell({ includeEmpty: false }, (cell, c) => {
        if (cellText(cell) !== "") last = Math.max(last, c);
      });
      if (last === 0) return;
      headerSeen = true;
      width = Math.min(last, MAX_COLUMNS);
    }
    const cells: string[] = [];
    for (let c = 1; c <= width; c++) cells.push(cellText(row.getCell(c)));
    if (out.length > 0) {
      if (cells.every((x) => x === "")) return;
      if (++dataRows > MAX_ROWS) throw new ImportError("too_many_rows", `More than ${MAX_ROWS} rows`);
    }
    out.push(cells);
  });
  return out;
}

// Non-master cells of a merged range echo the master's value; treat as empty.
function cellText(cell: ExcelJS.Cell): string {
  return cell.isMerged && cell.master.address !== cell.address ? "" : cellToString(cell.value);
}

function cellToString(v: ExcelJS.CellValue): string {
  if (v === null || v === undefined) return "";
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  if (typeof v === "object") {
    if ("richText" in v) return v.richText.map((t) => t.text).join("").trim();
    if ("result" in v) return v.result === undefined ? "" : cellToString(v.result as ExcelJS.CellValue);
    if ("hyperlink" in v) return String(v.text ?? "").trim();
    if ("error" in v) return "";
    return "";
  }
  return String(v).trim();
}

function toSheet(matrix: string[][]): ParsedSheet {
  const isEmpty = (r: string[]) => r.every((c) => c === "");
  const h = matrix.findIndex((r) => !isEmpty(r));
  if (h === -1) throw new ImportError("no_header", "No header row found");
  const headerRow = matrix[h];
  // Keep only columns with a header (drops empty merged/padding columns).
  const cols = headerRow.map((name, i) => ({ name, i })).filter((c) => c.name !== "");
  const headers = cols.map((c) => c.name);
  const rows: Record<string, string>[] = [];
  for (const r of matrix.slice(h + 1)) {
    if (isEmpty(r)) continue;
    const rec: Record<string, string> = {};
    for (const c of cols) rec[c.name] ??= r[c.i] ?? "";
    rows.push(rec);
    if (rows.length > MAX_ROWS) throw new ImportError("too_many_rows", `More than ${MAX_ROWS} rows`);
  }
  return { headers, rows };
}

type Field = "email" | "first_name" | "last_name" | "company";

const PATTERNS: Record<Field, RegExp> = {
  email: /^(e[\s_-]?mail|email[\s_-]?address|e[\s_-]?mail[\s_-]?address|work[\s_-]?email)$/,
  first_name: /^(first[\s_-]?name|firstname|given[\s_-]?name|forename)$/,
  last_name: /^(last[\s_-]?name|lastname|surname|family[\s_-]?name)$/,
  company: /^(company([\s_-]?name)?|organi[sz]ation([\s_-]?name)?|organi[sz]ation|employer|account[\s_-]?name)$/,
};

export function suggestMapping(headers: string[]): Partial<Record<Field, string>> {
  const out: Partial<Record<Field, string>> = {};
  for (const f of Object.keys(PATTERNS) as Field[]) {
    const hit = headers.find((h) => PATTERNS[f].test(h.trim().toLowerCase()));
    if (hit !== undefined) out[f] = hit;
  }
  return out;
}
