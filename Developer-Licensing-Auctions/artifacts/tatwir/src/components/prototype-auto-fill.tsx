import { useEffect, useState, type RefObject } from "react";
import { Sparkles } from "lucide-react";

const demoText: Record<string, string> = {
  "input-practice-address": "مسقط - الخوض (عنوان تجريبي)",
  "input-practice-phone": "91234567",
  "input-practice-email": "demo@example.com",
  "input-practice-website": "https://example.com",
  "input-practice-office-phone": "24123456",
  "input-project-phase-units": "10",
  "input-local-display-organizer-name": "شركة تجريبية لتنظيم المعارض",
  "input-local-display-organizer-register": "1234567",
  "input-local-display-chamber-number": "1234567",
};

const demoFiles = 'input[type="file"][data-testid^="input-practice-file-"],input[type="file"][data-testid^="input-project-file-"],input[type="file"][data-testid^="input-file-attachment-"],input[type="file"][data-testid="input-advertising-marketing-pdf"]';
const demoChoices = [
  'input[type="radio"][data-testid^="radio-local-display-method-"]',
  'input[type="checkbox"][data-testid^="checkbox-advertising-method-"]',
  'input[type="checkbox"][data-testid^="checkbox-local-display-unit-"]',
];

function demoDate(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

function demoTextValue(input: HTMLInputElement | HTMLTextAreaElement, workspace: HTMLElement) {
  const id = input.dataset.testid || "";
  if (Object.prototype.hasOwnProperty.call(demoText, id)) return demoText[id];
  const phase = id.match(/^input-project-phase-(name|start|end|cost)-(\d+)$/);
  if (!phase) return "";
  const index = Number(phase[2]);
  if (phase[1] === "name") {
    const names = workspace.querySelectorAll<HTMLInputElement>('[data-testid^="input-project-phase-name-"]');
    return Number(names[names.length - 1]?.dataset.testid?.split("-").pop()) === index ? "إتمام البناء" : "المرحلة " + index;
  }
  if (phase[1] === "start") return demoDate((index - 1) * 90 + 1);
  if (phase[1] === "end") {
    const start = workspace.querySelector<HTMLInputElement>('[data-testid="input-project-phase-start-' + index + '"]')?.value;
    const base = demoDate(index * 90);
    return start && start > base ? start : base;
  }
  return "100000";
}

function makeDemoPdf(input: HTMLInputElement) {
  const message = "BT /F1 22 Tf 55 740 Td (DEMO ONLY - NOT AN OFFICIAL DOCUMENT) Tj 0 -34 Td /F1 12 Tf (Sample attachment for the Amlak prototype.) Tj ET";
  const objects = ["<< /Type /Catalog /Pages 2 0 R >>", "<< /Type /Pages /Kids [3 0 R] /Count 1 >>", "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>", "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>", "<< /Length " + message.length + " >>\nstream\n" + message + "\nendstream"];
  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  objects.forEach((object, index) => {
    offsets.push(pdf.length);
    pdf += (index + 1) + " 0 obj\n" + object + "\nendobj\n";
  });
  const xref = pdf.length;
  pdf += "xref\n0 " + offsets.length + "\n0000000000 65535 f \n";
  offsets.slice(1).forEach(offset => { pdf += String(offset).padStart(10, "0") + " 00000 n \n"; });
  pdf += "trailer\n<< /Size " + offsets.length + " /Root 1 0 R >>\nstartxref\n" + xref + "\n%%EOF\n";
  const name = (input.dataset.testid || "attachment").replace(/^input-/, "").replace(/[^a-zA-Z0-9_-]/g, "-");
  return new File([pdf], "DEMO-" + name + ".pdf", { type: "application/pdf" });
}

function demoFieldOptions(workspace: HTMLElement) {
  const selects = Array.from(workspace.querySelectorAll<HTMLSelectElement>('select[data-testid^="select-practice-"],select[data-testid^="select-project-"],select[data-testid^="select-advertising-"],select[data-testid^="select-local-display-"],.local-display-location-grid select')).filter(el => !el.disabled && !el.value && Array.from(el.options).some(opt => opt.value && !opt.disabled));
  const texts = Array.from(workspace.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input:not([type="file"]):not([type="checkbox"]):not([type="radio"]):not([type="hidden"]),textarea')).filter(el => !el.disabled && !el.readOnly && !el.value.trim() && Boolean(demoTextValue(el, workspace)));
  const choices = demoChoices.flatMap(selector => {
    const list = Array.from(workspace.querySelectorAll<HTMLInputElement>(selector)).filter(el => !el.disabled);
    return list.length && !list.some(el => el.checked) ? [list[0]] : [];
  });
  const files = Array.from(workspace.querySelectorAll<HTMLInputElement>(demoFiles)).filter(el => !el.disabled && !el.files?.length && !el.closest(".att-row.is-ready,.att-row.is-uploading"));
  return { selects, texts, choices, files };
}

function nextDemoFrame() {
  return new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
}

async function fillDemoWorkspace(workspace: HTMLElement) {
  let count = 0;
  // Select controls in order, waiting for React to expose dependent choices.
  for (let pass = 0; pass < 12 && workspace.isConnected; pass++) {
    const first = demoFieldOptions(workspace).selects[0];
    if (!first) break;
    const option = Array.from(first.options).find(opt => opt.value && !opt.disabled);
    if (!option) break;
    const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value")?.set;
    setter?.call(first, option.value);
    first.dispatchEvent(new Event("change", { bubbles: true }));
    count++;
    await nextDemoFrame();
    if (!first.value) break;
  }
  if (!workspace.isConnected) return count;
  for (const el of demoFieldOptions(workspace).texts) {
    if (!el.isConnected || el.value.trim()) continue;
    const value = demoTextValue(el, workspace);
    if (!value) continue;
    const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto, "value")?.set?.call(el, value);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    count++;
    await nextDemoFrame();
  }
  for (const el of demoFieldOptions(workspace).choices) {
    if (!el.isConnected || el.checked) continue;
    el.click();
    count++;
    await nextDemoFrame();
  }
  for (const el of demoFieldOptions(workspace).files) {
    if (!el.isConnected || el.closest(".att-row.is-ready,.att-row.is-uploading")) continue;
    const data = new DataTransfer();
    data.items.add(makeDemoPdf(el));
    el.files = data.files;
    el.dispatchEvent(new Event("change", { bubbles: true }));
    count++;
    await nextDemoFrame();
  }
  return count;
}

// Available only in the locally simulated application journey.
export function PrototypeAutoFill({ contentRef, location }: { contentRef: RefObject<HTMLElement | null>; location: string }) {
  const [available, setAvailable] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  function readWorkspace() {
    return contentRef.current?.querySelector<HTMLElement>(".att-workspace") ?? null;
  }
  function refresh() {
    const workspace = readWorkspace();
    const options = workspace ? demoFieldOptions(workspace) : null;
    setAvailable(Boolean(options && (options.selects.length || options.texts.length || options.choices.length || options.files.length)));
  }
  useEffect(() => {
    const content = contentRef.current;
    if (!content) return;
    refresh();
    const observer = new MutationObserver(refresh);
    observer.observe(content, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "disabled", "value", "checked"] });
    content.addEventListener("input", refresh);
    content.addEventListener("change", refresh);
    return () => {
      observer.disconnect();
      content.removeEventListener("input", refresh);
      content.removeEventListener("change", refresh);
    };
  }, [contentRef, location]);
  useEffect(() => {
    if (!status) return;
    const timer = window.setTimeout(() => setStatus(""), 2600);
    return () => window.clearTimeout(timer);
  }, [status]);
  async function autofill() {
    const workspace = readWorkspace();
    if (!workspace || busy) return;
    setBusy(true);
    setStatus("");
    try {
      const count = await fillDemoWorkspace(workspace);
      setStatus(count ? "تمت التعبئة التلقائية للعرض" : "لا توجد حقول فارغة قابلة للتعبئة");
    } catch {
      setStatus("تعذّر إكمال التعبئة، يمكنك إرفاق الملف يدويًا");
    } finally {
      setBusy(false);
      refresh();
    }
  }
  if (!available && !busy && !status) return null;
  return (
    <div className="dev-demofill-wrap">
      {(available || busy) && <button type="button" className="dev-demofill" disabled={busy} onClick={autofill} data-testid="button-demo-autofill"><Sparkles size={15} aria-hidden="true" />{busy ? "جارٍ التعبئة..." : "تعبئة تلقائية"}</button>}
      {status && <span className="dev-demofill-status" role="status">{status}</span>}
    </div>
  );
}
