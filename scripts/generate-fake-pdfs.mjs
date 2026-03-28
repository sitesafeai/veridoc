/**
 * Generates two sample PDFs for testing Shipment Error Detection AI.
 * Run: npm run generate:pdfs
 */
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(__dirname, "..", "fixtures");

function drawLines(page, font, lines, startY, size = 11, lineHeight = 14) {
  let y = startY;
  for (const line of lines) {
    page.drawText(line, {
      x: 50,
      y,
      size,
      font,
      color: rgb(0.1, 0.1, 0.1),
      maxWidth: 500,
    });
    y -= lineHeight;
  }
}

async function main() {
  fs.mkdirSync(outDir, { recursive: true });

  const invoiceLines = [
    "GLOBAL TRADE CO. — COMMERCIAL INVOICE",
    "Invoice No: INV-2026-0420",
    "Date: March 28, 2026",
    "Ship To: Example Retail LLC, 100 Market St, USA",
    "",
    "Description                    Qty    Unit USD    Line Total USD",
    "----------------------------------------------------------------",
    "Cotton T-Shirt                 100    12.50       1,250.00",
    "Denim Jeans                     50    45.00       2,250.00",
    "Canvas Sneakers                 30    60.00       1,800.00",
    "",
    "SUBTOTAL:                                              5,300.00",
    "TOTAL VALUE (USD):                                   5,300.00",
    "Currency: USD",
  ];

  const packingLines = [
    "GLOBAL TRADE CO. — PACKING LIST",
    "Packing List No: PL-2026-0420",
    "Shipment Ref: SH-998877",
    "Cartons: 3 — Gross Weight: 120 kg",
    "",
    "Description                    Qty    Unit USD    Line Total USD",
    "----------------------------------------------------------------",
    "Cotton T-Shirt                  90    12.50       1,125.00",
    "Denim Jeans                     50    45.00       2,250.00",
    "Leather Boots                   10    80.00         800.00",
    "",
    "TOTAL VALUE (USD):                                   4,175.00",
    "Currency: USD",
  ];

  const invoiceDoc = await PDFDocument.create();
  const invPage = invoiceDoc.addPage([595.28, 841.89]);
  const font = await invoiceDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await invoiceDoc.embedFont(StandardFonts.HelveticaBold);
  invPage.drawText(invoiceLines[0], { x: 50, y: 780, size: 14, font: fontBold, color: rgb(0, 0, 0.4) });
  drawLines(invPage, font, invoiceLines.slice(1), 760, 10, 13);

  const invPath = path.join(outDir, "fake-commercial-invoice.pdf");
  fs.writeFileSync(invPath, await invoiceDoc.save());

  const packDoc = await PDFDocument.create();
  const packPage = packDoc.addPage([595.28, 841.89]);
  packPage.drawText(packingLines[0], { x: 50, y: 780, size: 14, font: fontBold, color: rgb(0, 0.35, 0) });
  drawLines(packPage, font, packingLines.slice(1), 760, 10, 13);

  const packPath = path.join(outDir, "fake-packing-list.pdf");
  fs.writeFileSync(packPath, await packDoc.save());

  console.log("Wrote:");
  console.log(" ", invPath);
  console.log(" ", packPath);
  console.log("");
  console.log("Upload these in the app: Commercial Invoice = first file, Packing List = second.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
