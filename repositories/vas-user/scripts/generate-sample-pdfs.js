/**
 * Development script: generate sample PDFs for document viewer testing.
 * Run: node scripts/generate-sample-pdfs.js
 */

const fs = require("fs");
const path = require("path");

async function main() {
  let PDFDocument, StandardFonts;
  try {
    const pdfLib = await import("pdf-lib");
    PDFDocument = pdfLib.PDFDocument;
    StandardFonts = pdfLib.StandardFonts;
  } catch (e) {
    console.error("Install pdf-lib first: npm install pdf-lib");
    process.exit(1);
  }

  const outDir = path.join(process.cwd(), "public", "sample-documents");
  fs.mkdirSync(outDir, { recursive: true });

  // ASCII-only (Helvetica/WinAnsi); Japanese would require embedding a CJK font
  const content = {
    "baibai-keiyakusho.pdf": {
      title: "Baibai Keiyakusho (Sample)",
      sections: [
        "Property Info",
        "Contract Info",
        "",
        "Property: Sample Property",
        "Address: Tokyo, Shinjuku",
        "Contract Price: JPY 85,000,000",
        "Seller: Sample Corp",
        "Buyer: Test User",
        "Contract Date: 2025-03-01",
        "Deposit: JPY 5,000,000",
        "Balance: JPY 80,000,000",
      ],
    },
    "baikai-keiyakusho.pdf": {
      title: "Baikai Keiyakusho (Sample)",
      sections: [
        "Property Info",
        "Contract Info",
        "",
        "Property: Sample Property",
        "Address: Tokyo, Shinjuku",
        "Contract Price: JPY 85,000,000",
        "Seller: Sample Corp",
        "Buyer: Test User",
        "Contract Date: 2025-03-01",
        "Deposit: JPY 5,000,000",
        "Balance: JPY 80,000,000",
      ],
    },
    "juyou-jikou-setsumeisho.pdf": {
      title: "Juyou Jikou Setsumeisho (Sample)",
      sections: [
        "Property Info",
        "Contract Info",
        "",
        "Property: Sample Property",
        "Address: Tokyo, Shinjuku",
        "Contract Price: JPY 85,000,000",
        "Seller: Sample Corp",
        "Buyer: Test User",
        "Contract Date: 2025-03-01",
        "Deposit: JPY 5,000,000",
        "Balance: JPY 80,000,000",
      ],
    },
    "payment-agreement.pdf": {
      title: "Payment Agreement (Sample)",
      sections: [
        "Property Info",
        "Contract Info",
        "",
        "Property: Sample Property",
        "Address: Tokyo, Shinjuku",
        "Contract Price: JPY 85,000,000",
        "Seller: Sample Corp",
        "Buyer: Test User",
        "Contract Date: 2025-03-01",
        "Deposit: JPY 5,000,000",
        "Balance: JPY 80,000,000",
      ],
    },
    "settlement-detail.pdf": {
      title: "Settlement Detail (Sample)",
      sections: [
        "Property Info",
        "Contract Info",
        "",
        "Property: Sample Property",
        "Address: Tokyo, Shinjuku",
        "Contract Price: JPY 85,000,000",
        "Seller: Sample Corp",
        "Buyer: Test User",
        "Contract Date: 2025-03-01",
        "Deposit: JPY 5,000,000",
        "Balance: JPY 80,000,000",
      ],
    },
  };

  for (const [filename, { title, sections }] of Object.entries(content)) {
    const doc = await PDFDocument.create();
    const font = await doc.embedFont(StandardFonts.Helvetica);
    const page = doc.addPage([595, 842]);
    const lineHeight = 20;
    let y = 800;

    let currentPage = page;
    currentPage.drawText(title, { x: 50, y, size: 18, font });
    y -= lineHeight * 1.5;

    for (const line of sections) {
      if (y < 80) {
        currentPage = doc.addPage([595, 842]);
        y = 800;
      }
      currentPage.drawText(line, { x: 50, y, size: 11, font });
      y -= lineHeight;
    }

    const pdfBytes = await doc.save();
    const outPath = path.join(outDir, filename);
    fs.writeFileSync(outPath, pdfBytes);
    console.log("Wrote", outPath);
  }

  console.log("Done. Sample PDFs in public/sample-documents/");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
