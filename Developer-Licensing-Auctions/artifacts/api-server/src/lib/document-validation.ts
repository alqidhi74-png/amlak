import { fileTypeFromBuffer } from "file-type";
import path from "node:path";

export const MAX_DOCUMENT_SIZE = 10 * 1024 * 1024;
const extensions: Record<string, string[]> = {
  "application/pdf": [".pdf"], "image/jpeg": [".jpg", ".jpeg"], "image/png": [".png"],
};
export function validDocumentMetadata(name: string, size: number, mime: string) {
  return size > 0 && size <= MAX_DOCUMENT_SIZE && !!extensions[mime]?.includes(path.extname(name).toLowerCase())
    && name.length <= 180 && !/[\x00-\x1f/\\]/.test(name);
}
export async function validateDocumentBytes(bytes: Buffer, name: string, size: number, mime: string) {
  if (!validDocumentMetadata(name, size, mime) || bytes.length !== size) return false;
  const detected = await fileTypeFromBuffer(bytes).catch(() => undefined);
  if (detected?.mime !== mime) return false;
  if (mime === "application/pdf" && !bytes.subarray(-2048).includes(Buffer.from("%%EOF"))) return false;
  return true;
}
