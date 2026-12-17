import { createHash } from "node:crypto";

// A blank one-page PDF with Standard Security revision 2, solely for rejection QA.
// Fixed public passwords are fixture data, not credentials or recommended encryption.
export function encryptedBlankPdf() {
  const padding = Buffer.from(
    "28bf4e5e4e758a4164004e56fffa01082e2e00b6d0683e802f0ca9fe6453697a",
    "hex",
  );
  const md5 = (bytes) => createHash("md5").update(bytes).digest();
  const padded = (value) =>
    Buffer.concat([Buffer.from(value), padding]).subarray(0, 32);
  function rc4(key, data) {
    const state = Array.from({ length: 256 }, (_, i) => i);
    let j = 0;
    for (let i = 0; i < 256; i++) {
      j = (j + state[i] + key[i % key.length]) % 256;
      [state[i], state[j]] = [state[j], state[i]];
    }
    let i = 0;
    j = 0;
    return Buffer.from(
      data.map((byte) => {
        i = (i + 1) % 256;
        j = (j + state[i]) % 256;
        [state[i], state[j]] = [state[j], state[i]];
        return byte ^ state[(state[i] + state[j]) % 256];
      }),
    );
  }
  const id = md5(Buffer.from("SpiffyTool Phase 5.8 synthetic blank PDF"));
  const owner = rc4(
    md5(padded("qa-owner")).subarray(0, 5),
    padded("qa-password"),
  );
  const permissions = Buffer.alloc(4);
  permissions.writeInt32LE(-4);
  const key = md5(
    Buffer.concat([padded("qa-password"), owner, permissions, id]),
  ).subarray(0, 5);
  const user = rc4(key, padding);
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 300 300] /Resources <<>> >>",
    `<< /Filter /Standard /V 1 /R 2 /O <${owner.toString("hex")}> /U <${user.toString("hex")}> /P -4 >>`,
  ];
  let pdf = "%PDF-1.4\n";
  const offsets = [];
  for (const [index, object] of objects.entries()) {
    offsets.push(Buffer.byteLength(pdf));
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
  }
  const xref = Buffer.byteLength(pdf);
  pdf += "xref\n0 5\n0000000000 65535 f \n";
  for (const offset of offsets)
    pdf += `${String(offset).padStart(10, "0")} 00000 n \n`;
  pdf += `trailer\n<< /Size 5 /Root 1 0 R /Encrypt 4 0 R /ID [<${id.toString("hex")}> <${id.toString("hex")}>] >>\nstartxref\n${xref}\n%%EOF\n`;
  return Buffer.from(pdf);
}
