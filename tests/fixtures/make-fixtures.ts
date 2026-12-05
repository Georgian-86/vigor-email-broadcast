// Regenerates the fixtures in this directory. Run: node tests/fixtures/make-fixtures.ts
// (Node >= 22.18 strips types natively; otherwise use `npx tsx`.)
import ExcelJS from "exceljs";
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const dir = dirname(fileURLToPath(import.meta.url));
const HEADERS = ["Email", "First Name", "Last Name", "Company"];
const ROWS = [
  ["john@acme.com", "John", "Smith", "Acme"],
  ["jane@globex.com", "Jane", "Doe", "Globex"],
  ["info@initech.com", "Bob", "Lumbergh", "Initech"],
];

const csv = (sep: string) =>
  [HEADERS, ...ROWS].map((r) => r.join(sep)).join("\n") + "\n";

writeFileSync(join(dir, "basic.csv"), csv(","));
writeFileSync(join(dir, "semicolon.csv"), csv(";"));
writeFileSync(join(dir, "bom.csv"), "﻿" + csv(","));

// Two empty rows before the header.
const lead = new ExcelJS.Workbook();
const ws1 = lead.addWorksheet("Sheet1");
ws1.addRow([]);
ws1.addRow([]);
ws1.addRow(HEADERS);
ROWS.forEach((r) => ws1.addRow(r));
await lead.xlsx.writeFile(join(dir, "leading-blank.xlsx"));

// Header "Email" merged across A1:B1 (B1 empty), data shifted so column B is empty.
const merged = new ExcelJS.Workbook();
const ws2 = merged.addWorksheet("Sheet1");
ws2.addRow(["Email", null, "First Name", "Last Name", "Company"]);
ws2.mergeCells("A1:B1");
ROWS.forEach((r) => ws2.addRow([r[0], null, r[1], r[2], r[3]]));
await merged.xlsx.writeFile(join(dir, "merged-header.xlsx"));
