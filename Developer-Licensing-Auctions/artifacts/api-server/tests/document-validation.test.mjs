import { test } from "node:test";
import assert from "node:assert/strict";
import { validDocumentMetadata, validateDocumentBytes } from "../src/lib/document-validation.ts";

test("file metadata rejects executable extensions, traversal, empty and oversized files", () => {
  for (const [name, size, mime] of [
    ["x.exe", 12, "application/pdf"], ["../x.pdf", 12, "application/pdf"],
    ["x.pdf", 0, "application/pdf"], ["x.pdf", 10485761, "application/pdf"],
    ["x.pdf", 12, "text/html"], ["x\n.pdf", 12, "application/pdf"],
  ]) assert.equal(validDocumentMetadata(name, size, mime), false);
  assert.equal(validDocumentMetadata("مرفق.PDF", 100, "application/pdf"), true);
});
test("server rejects disguised content and size mismatch", async () => {
  const html = Buffer.from("<html>not a PDF</html>");
  assert.equal(await validateDocumentBytes(html, "x.pdf", html.length, "application/pdf"), false);
  const pdf = Buffer.from("%PDF-1.4\n1 0 obj<</Type/Catalog>>endobj\n%%EOF");
  assert.equal(await validateDocumentBytes(pdf, "x.pdf", pdf.length, "application/pdf"), true);
  assert.equal(await validateDocumentBytes(pdf, "x.pdf", pdf.length + 1, "application/pdf"), false);
  assert.equal(await validateDocumentBytes(pdf, "x.png", pdf.length, "image/png"), false);
  const truncated = Buffer.from("%PDF-1.4\n1 0 obj");
  assert.equal(await validateDocumentBytes(truncated, "x.pdf", truncated.length, "application/pdf"), false);
});
