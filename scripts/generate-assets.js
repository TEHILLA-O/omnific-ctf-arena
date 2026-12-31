import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(root, "..", "assets");

function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) {
    crc ^= byte;
    for (let i = 0; i < 8; i += 1) {
      const mask = -(crc & 1);
      crc = (crc >>> 1) ^ (0xedb88320 & mask);
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function zipStore(files) {
  const locals = [];
  const centrals = [];
  let offset = 0;

  for (const file of files) {
    const name = Buffer.from(file.name, "utf8");
    const data = Buffer.from(file.data, "utf8");
    const crc = crc32(data);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0, 6);
    local.writeUInt16LE(0, 8);
    local.writeUInt16LE(0, 10);
    local.writeUInt16LE(0, 12);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(data.length, 18);
    local.writeUInt32LE(data.length, 22);
    local.writeUInt16LE(name.length, 26);
    local.writeUInt16LE(0, 28);
    const localFull = Buffer.concat([local, name, data]);
    locals.push(localFull);

    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(20, 4);
    central.writeUInt16LE(20, 6);
    central.writeUInt16LE(0, 8);
    central.writeUInt16LE(0, 10);
    central.writeUInt16LE(0, 12);
    central.writeUInt16LE(0, 14);
    central.writeUInt32LE(crc, 16);
    central.writeUInt32LE(data.length, 20);
    central.writeUInt32LE(data.length, 24);
    central.writeUInt16LE(name.length, 28);
    central.writeUInt16LE(0, 30);
    central.writeUInt16LE(0, 32);
    central.writeUInt16LE(0, 34);
    central.writeUInt16LE(0, 36);
    central.writeUInt32LE(0, 38);
    central.writeUInt32LE(offset, 42);
    centrals.push(Buffer.concat([central, name]));
    offset += localFull.length;
  }

  const centralDir = Buffer.concat(centrals);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(0, 4);
  end.writeUInt16LE(0, 6);
  end.writeUInt16LE(files.length, 8);
  end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(centralDir.length, 12);
  end.writeUInt32LE(offset, 16);
  end.writeUInt16LE(0, 20);
  return Buffer.concat([...locals, centralDir, end]);
}

function createRotaWorkbook() {
  return zipStore([
    {
      name: "[Content_Types].xml",
      data: `<?xml version="1.0" encoding="UTF-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>
</Types>`,
    },
    {
      name: "_rels/.rels",
      data: `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>
</Relationships>`,
    },
    {
      name: "xl/workbook.xml",
      data: `<?xml version="1.0" encoding="UTF-8"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets><sheet name="Rota" sheetId="1" r:id="rId1"/></sheets>
</workbook>`,
    },
    {
      name: "xl/_rels/workbook.xml.rels",
      data: `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
</Relationships>`,
    },
    {
      name: "xl/worksheets/sheet1.xml",
      data: `<?xml version="1.0" encoding="UTF-8"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetData>
    <row r="1"><c r="A1" t="inlineStr"><is><t>Name</t></is></c><c r="B1" t="inlineStr"><is><t>Shift</t></is></c></row>
    <row r="2"><c r="A2" t="inlineStr"><is><t>Priya Shah</t></is></c><c r="B2" t="inlineStr"><is><t> early </t></is></c></row>
    <row r="3"><c r="A3" t="inlineStr"><is><t>Owen Clarke</t></is></c><c r="B3" t="inlineStr"><is><t> late </t></is></c></row>
  </sheetData>
</worksheet>`,
    },
    {
      name: "docProps/core.xml",
      data: `<?xml version="1.0" encoding="UTF-8"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <dc:title>Staff rota</dc:title>
  <dc:creator>OMNIFIC{sheet_author_meta}</dc:creator>
  <cp:lastModifiedBy>bakery-office</cp:lastModifiedBy>
</cp:coreProperties>`,
    },
  ]);
}

function createInvoiceMail() {
  const attachment = Buffer.from("Invoice 1842\nAmount due: 480.00\nOMNIFIC{lookalike_invoice}\n", "utf8").toString(
    "base64",
  );
  return [
    "From: Accounts <accounts@northquay-bakery.co.uk.example>",
    "Reply-To: billing@nq-payments.example",
    "To: orders@northquaybakery.example",
    "Subject: Urgent invoice 1842 overdue",
    "MIME-Version: 1.0",
    'Content-Type: multipart/mixed; boundary="nqbound"',
    "",
    "--nqbound",
    "Content-Type: text/plain; charset=utf-8",
    "",
    "Please pay today or supply will pause.",
    "",
    "--nqbound",
    'Content-Type: text/plain; name="invoice.txt"',
    "Content-Transfer-Encoding: base64",
    'Content-Disposition: attachment; filename="invoice.txt"',
    "",
    attachment,
    "--nqbound--",
    "",
  ].join("\n");
}

function createTillLog() {
  const lines = [];
  for (let i = 0; i < 12; i += 1) {
    lines.push(`2026-03-12T02:${String(10 + i).padStart(2, "0")}:11Z 203.0.113.44 LOGIN clerk FAIL`);
  }
  lines.push("2026-03-12T02:23:02Z 203.0.113.44 LOGIN clerk SUCCESS note=OMNIFIC{brute_force_login}");
  lines.push("2026-03-12T02:24:18Z 198.51.100.12 LOGIN manager SUCCESS");
  lines.push("");
  return lines.join("\n");
}

function createHuntLog() {
  const lines = [];
  for (let i = 0; i < 40; i += 1) {
    lines.push(`2026-03-12T${String(8 + Math.floor(i / 6)).padStart(2, "0")}:${String((i * 7) % 60).padStart(2, "0")}:00Z GET /menu 200`);
  }
  lines.push("2026-03-12T19:41:12Z POST /admin/export/orders 200 note=OMNIFIC{hunt_the_long_log}");
  lines.push("2026-03-12T19:42:01Z GET /health 200");
  lines.push("");
  return lines.join("\n");
}

fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, "rota.xlsx"), createRotaWorkbook());
fs.writeFileSync(path.join(outDir, "invoice-mail.eml"), createInvoiceMail());
fs.writeFileSync(
  path.join(outDir, "invoice.txt"),
  "Invoice 1842\nAmount due: 480.00\nOMNIFIC{lookalike_invoice}\n",
);
fs.writeFileSync(path.join(outDir, "till-login.log"), createTillLog());
fs.writeFileSync(
  path.join(outDir, "bucket-policy.json"),
  JSON.stringify(
    {
      Version: "2012-10-17",
      Statement: [
        {
          Sid: "PublicRead",
          Effect: "Allow",
          Principal: "*",
          Action: "s3:GetObject",
          Resource: "arn:aws:s3:::nqbakery-invoices/*",
          Note: "OMNIFIC{open_cloud_policy}",
        },
      ],
    },
    null,
    2,
  ),
);
fs.writeFileSync(
  path.join(outDir, "cloud-keys.txt"),
  "access_key=FAKE_TRAINING_KEY\nsecret=FAKE_TRAINING_SECRET\nnote=OMNIFIC{leaked_cloud_key}\n",
);
fs.writeFileSync(
  path.join(outDir, "spray.log"),
  [
    "2026-03-12T03:01:00Z 203.0.113.90 LOGIN clerk FAIL password=Summer1",
    "2026-03-12T03:01:04Z 203.0.113.90 LOGIN baker FAIL password=Summer1",
    "2026-03-12T03:01:08Z 203.0.113.90 LOGIN manager FAIL password=Summer1",
    "2026-03-12T03:01:12Z 203.0.113.90 LOGIN accounts FAIL password=Summer1",
    "2026-03-12T03:01:16Z 203.0.113.90 LOGIN priya SUCCESS password=Summer1 note=OMNIFIC{spray_found_reuse}",
    "",
  ].join("\n"),
);
fs.writeFileSync(
  path.join(outDir, "mfa.log"),
  [
    "2026-03-12T04:10:00Z PUSH priya DENY",
    "2026-03-12T04:10:20Z PUSH priya DENY",
    "2026-03-12T04:10:40Z PUSH priya DENY",
    "2026-03-12T04:11:00Z PUSH priya DENY",
    "2026-03-12T04:11:20Z PUSH priya APPROVE note=OMNIFIC{mfa_push_fatigue}",
    "",
  ].join("\n"),
);
fs.writeFileSync(path.join(outDir, "day.log"), createHuntLog());
fs.writeFileSync(
  path.join(outDir, "invoice-viewer.txt"),
  "TRAINING SAMPLE ONLY. This is not malware.\nstrings:\nopen invoice\nwrite temp file\nhidden note: OMNIFIC{harmless_sample_note}\n",
);
fs.writeFileSync(
  path.join(outDir, "pocket-strings.txt"),
  "North Quay Bakery\norder now\napi_token=OMNIFIC{mobile_hidden_token}\nversion 1.2\n",
);
fs.writeFileSync(
  path.join(outDir, "harbour-phish.eml"),
  [
    "From: Harbour Lane Cycles <accounts@harbour-lane-secure.example>",
    "To: maya@harbourlanecycles.example",
    "Subject: Staff login check",
    "X-Training-Flag: OMNIFIC{harbour_first_phish}",
    "",
    "Please confirm your staff login today.",
    "Open https://harbour-lane-secure.example/login",
    "",
  ].join("\n"),
);
fs.writeFileSync(
  path.join(outDir, "harbour-orders.log"),
  [
    "2026-04-02T09:12:00Z maya VIEW orders",
    "2026-04-02T11:40:00Z maya VIEW stock",
    "2026-04-02T18:05:00Z unknown EXPORT customer-orders note=OMNIFIC{customer_order_export}",
    "",
  ].join("\n"),
);
console.log("Wrote lab assets to", outDir);
