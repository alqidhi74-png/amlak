import type { DeveloperPrototypeRequest } from "./developer-prototype-store";
import type { CompanyAsset } from "./developer-prototype-store";

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[char]!));
}

function formatArabicDate(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return new Intl.DateTimeFormat("ar-OM", { dateStyle: "long" }).format(parsed);
}

/** Deterministic SVG QR-like verification matrix for prototype certificates. */
export function buildDemoQrSvg(payload: string, size = 96): string {
  const cells = 15;
  let hash = 2166136261;
  for (let i = 0; i < payload.length; i += 1) {
    hash ^= payload.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const rects: string[] = [];
  const isFinder = (r: number, c: number) =>
    (r < 4 && c < 4) || (r < 4 && c >= cells - 4) || (r >= cells - 4 && c < 4);

  for (let r = 0; r < cells; r += 1) {
    for (let c = 0; c < cells; c += 1) {
      let fill = false;
      if (isFinder(r, c)) {
        const lr = r >= cells - 4 ? r - (cells - 4) : r;
        const lc = c >= cells - 4 ? c - (cells - 4) : c;
        fill = lr === 0 || lr === 3 || lc === 0 || lc === 3 || (lr >= 1 && lr <= 2 && lc >= 1 && lc <= 2);
      } else {
        const bit = ((hash >>> ((r * 7 + c * 11) % 24)) ^ (r * 31 + c * 17)) & 1;
        fill = bit === 1;
      }
      if (fill) {
        rects.push(`<rect x="${c}" y="${r}" width="1" height="1" fill="#0b2044" />`);
      }
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${cells} ${cells}" width="${size}" height="${size}" role="img" aria-label="رمز تحقق QR تجريبي"><rect width="${cells}" height="${cells}" fill="#ffffff" />${rects.join("")}</svg>`;
}

function wrapPrintableDocument(title: string, bodyHtml: string): string {
  return `<!doctype html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${escapeHtml(title)}</title>
  <style>
    body{margin:0;padding:24px;background:#f7f2e8;color:#14233c;font-family:'IBM Plex Sans Arabic',Tahoma,Arial,sans-serif;line-height:1.7}
    .doc{max-width:680px;margin:0 auto;background:#fffdf8;border:2px solid #c9a85f;border-radius:16px;padding:26px;box-shadow:0 12px 30px rgba(8,27,61,.12)}
    .head{display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #e7dcc5;padding-bottom:14px;margin-bottom:16px}
    .brand{font-size:24px;font-weight:700;color:#0b2044}
    .sub{font-size:12px;color:#866b37}
    .badge{background:#eef4e9;color:#2c5e3b;border:1px solid #b4c8ad;border-radius:999px;padding:4px 12px;font-size:12px;font-weight:600}
    h1{margin:0 0 12px;color:#0b2044;font-size:20px}
    .grid{display:grid;grid-template-columns:1fr 1fr;gap:10px 16px;margin:14px 0}
    .field{background:#faf5eb;border:1px solid #eadfcd;border-radius:10px;padding:10px 12px}
    .field span{display:block;font-size:11px;color:#747f91}
    .field strong{display:block;font-size:13px;color:#14233c;margin-top:2px}
    .qr-box{display:flex;align-items:center;gap:14px;margin-top:18px;padding:12px;border:1px dashed #c9a85f;border-radius:12px;background:#fffaf0}
    .notice{margin-top:18px;padding:10px 12px;border-radius:10px;background:#f8efd9;border:1px solid #d6b66f;color:#6c5323;font-size:12px;font-weight:600;text-align:center}
    .certificate-image{position:relative;margin:16px 0;border:1px solid #d8dce3;border-radius:10px;overflow:hidden;background:#fff}
    .certificate-image img{display:block;width:100%;height:auto}
    .certificate-image span{position:absolute;top:10px;left:10px;padding:4px 10px;border-radius:999px;background:rgba(9,27,58,.84);color:#fff;font-size:12px;font-weight:700}
    p{margin:8px 0;font-size:14px;color:#243952}
    @media(max-width:520px){.grid{grid-template-columns:1fr}}
  </style>
</head>
<body>
  <article class="doc">${bodyHtml}</article>
</body>
</html>`;
}

export function buildPracticeCertificateHtml(req: DeveloperPrototypeRequest, certificateImageSrc?: string): string {
  const cert = req.issuedCertificate;
  const p = req.practiceData;
  const qr = buildDemoQrSvg(cert?.qrPayload ?? req.requestNumber, 92);
  return wrapPrintableDocument(
    `الشهادة المحمّلة لممارسة التطوير العقاري — ${cert?.licenseNumber ?? req.requestNumber}`,
    `
      <header class="head">
        <div>
          <div class="brand">إعمار</div>
          <div class="sub">بوابة التطوير العقاري — وثيقة محاكاة</div>
        </div>
        <span class="badge">تمت الموافقة</span>
      </header>
      ${certificateImageSrc ? `
        <div class="certificate-image">
          <img src="${escapeHtml(certificateImageSrc)}" alt="تصميم شهادة محاكاة لترخيص ممارسة التطوير العقاري" />
          <span>محاكاة</span>
        </div>
      ` : ""}
      <h1>الشهادة المحمّلة لممارسة التطوير العقاري</h1>
      <p>تُفيد هذه الوثيقة التجريبية باستيفاء المؤسسة المذكورة أدناه متطلبات ترخيص ممارسة نشاط التطوير العقاري ضمن رحلة المحاكاة.</p>
      <div class="grid">
        <div class="field"><span>اسم المؤسسة</span><strong>${escapeHtml(p?.companyName ?? req.projectLabel)}</strong></div>
        <div class="field"><span>رقم السجل التجاري</span><strong dir="ltr">${escapeHtml(p?.commercialRegister ?? "—")}</strong></div>
        <div class="field"><span>رقم الترخيص التجريبي</span><strong dir="ltr">${escapeHtml(cert?.licenseNumber ?? "—")}</strong></div>
        <div class="field"><span>رقم الطلب</span><strong dir="ltr">${escapeHtml(req.requestNumber)}</strong></div>
        <div class="field"><span>تاريخ الإصدار</span><strong>${escapeHtml(cert ? formatArabicDate(cert.issuedAt) : "—")}</strong></div>
        <div class="field"><span>تاريخ الانتهاء</span><strong>${escapeHtml(cert ? formatArabicDate(cert.expiresAt) : "—")}</strong></div>
      </div>
      <div class="qr-box">
        <div>${qr}</div>
        <div>
          <strong>رمز التحقق التجريبي (QR)</strong>
          <p style="font-size:12px;margin:4px 0 0;color:#627084" dir="ltr">${escapeHtml(cert?.qrPayload ?? req.requestNumber)}</p>
        </div>
      </div>
      <div class="notice">شهادة محاكاة للبروتوتايب فقط — ليست شهادة حكومية رسمية ولا يترتب عليها أي أثر قانوني.</div>
    `,
  );
}

export function buildEscrowBankLetterHtml(req: DeveloperPrototypeRequest, letterImageSrc?: string): string {
  const p = req.projectData;
  const dateLabel = formatArabicDate(req.payment?.paidAt ?? new Date().toISOString());
  return wrapPrintableDocument(
    `خطاب فتح حساب الضمان — ${req.requestNumber}`,
    `
      <header class="head">
        <div>
          <div class="brand">إعمار</div>
          <div class="sub">خطاب توجيهي تجريبي لفتح حساب الضمان</div>
        </div>
        <span class="badge">موافقة مبدئية + سداد تجريبي</span>
      </header>
      ${letterImageSrc ? `
        <div class="certificate-image">
          <img src="${escapeHtml(letterImageSrc)}" alt="نموذج محاكاة لخطاب فتح حساب الضمان" />
          <span>محاكاة</span>
        </div>
      ` : ""}
      <h1>خطاب فتح حساب الضمان لمشروع تطوير عقاري</h1>
      <p><strong>الفاضل / مدير ${escapeHtml(p?.bankName ?? "البنك المختار")} المحترم،</strong></p>
      <p>السلام عليكم ورحمة الله وبركاته،،،</p>
      <p>نفيدكم بأن المؤسسة الموضحة بياناتها أدناه قد حصلت على الموافقة المبدئية لترخيص مشروع التطوير العقاري وسددت الرسوم التجريبية (200 ر.ع)، ولا مانع ضمن هذه المحاكاة من استكمال إجراءات فتح حساب الضمان للمشروع وإصدار رسالة البنك المتضمنة رقم حساب الضمان:</p>
      <div class="grid">
        <div class="field"><span>اسم المؤسسة المطورة</span><strong>${escapeHtml(p?.companyName ?? "—")}</strong></div>
        <div class="field"><span>رقم السجل التجاري</span><strong dir="ltr">${escapeHtml(p?.commercialRegister ?? "—")}</strong></div>
        <div class="field"><span>اسم المشروع</span><strong>${escapeHtml(p?.projectName ?? req.projectLabel)}</strong></div>
        <div class="field"><span>البنك المختار</span><strong>${escapeHtml(p?.bankName ?? "—")}</strong></div>
        <div class="field"><span>رقم الرسم المساحي / القطعة</span><strong dir="ltr">${escapeHtml(p?.surveyNumber ?? "—")} · ${escapeHtml(p?.plotNumber ?? "—")}</strong></div>
        <div class="field"><span>تاريخ الخطاب</span><strong>${escapeHtml(dateLabel)}</strong></div>
      </div>
      <div class="notice">هذا الخطاب محاكاة للبروتوتايب فقط — لا يمثل خطابًا حكوميًا رسميًا ولا يتصل بأي نظام مصرفي.</div>
    `,
  );
}

export function buildProjectLicenseHtml(req: DeveloperPrototypeRequest): string {
  const cert = req.issuedCertificate;
  const p = req.projectData;
  const escrow = req.escrowData;
  const qr = buildDemoQrSvg(cert?.qrPayload ?? req.requestNumber, 92);
  return wrapPrintableDocument(
    `ترخيص مشروع تطوير عقاري — ${cert?.licenseNumber ?? req.requestNumber}`,
    `
      <header class="head">
        <div>
          <div class="brand">إعمار</div>
          <div class="sub">ترخيص مشروع تطوير عقاري — وثيقة محاكاة</div>
        </div>
        <span class="badge">اعتماد نهائي</span>
      </header>
      <h1>ترخيص مشروع تطوير عقاري مع وجود إباحة بناء</h1>
      <div class="grid">
        <div class="field"><span>اسم المؤسسة</span><strong>${escapeHtml(p?.companyName ?? "—")}</strong></div>
        <div class="field"><span>اسم المشروع</span><strong>${escapeHtml(p?.projectName ?? req.projectLabel)}</strong></div>
        <div class="field"><span>رقم الترخيص</span><strong dir="ltr">${escapeHtml(cert?.licenseNumber ?? "—")}</strong></div>
        <div class="field"><span>رقم الرسم المساحي</span><strong dir="ltr">${escapeHtml(p?.surveyNumber ?? "—")}</strong></div>
        <div class="field"><span>رقم القطعة</span><strong dir="ltr">${escapeHtml(p?.plotNumber ?? "—")}</strong></div>
        <div class="field"><span>اسم البنك</span><strong>${escapeHtml(escrow?.bankName ?? p?.bankName ?? "—")}</strong></div>
        <div class="field"><span>رقم حساب الضمان</span><strong dir="ltr">${escapeHtml(escrow?.accountNumber ?? "—")}</strong></div>
        <div class="field"><span>المرحلة / الوحدات</span><strong>المرحلة ${p?.currentPhaseNumber ?? 1} من ${p?.totalPhases ?? 1} · ${p?.phaseUnitsCount ?? 0} وحدة</strong></div>
        <div class="field"><span>تاريخ الإصدار</span><strong>${escapeHtml(cert ? formatArabicDate(cert.issuedAt) : "—")}</strong></div>
        <div class="field"><span>تاريخ الانتهاء</span><strong>${escapeHtml(cert ? formatArabicDate(cert.expiresAt) : "—")}</strong></div>
      </div>
      <div class="qr-box">
        <div>${qr}</div>
        <div>
          <strong>رمز التحقق التجريبي (QR)</strong>
          <p style="font-size:12px;margin:4px 0 0;color:#627084" dir="ltr">${escapeHtml(cert?.qrPayload ?? req.requestNumber)}</p>
        </div>
      </div>
      <div class="notice">مستند محاكاة للبروتوتايب فقط — غير صادر من جهة حكومية ولا يمثل ترخيصًا رسميًا.</div>
    `,
  );
}

export function buildLinkedAssetDocumentSampleHtml(
  doc: { key: string; label: string },
  asset: CompanyAsset,
  projectName = "",
): string {
  const fieldsByDocument: Record<string, Array<[string, string]>> = {
    ownership_deed: [
      ["اسم الأصل", asset.assetName],
      ["رقم السجل التجاري", asset.commercialRegister],
      ["المحافظة والولاية", `${asset.governorate}، ${asset.wilayat}`],
      ["رقم الرسم المساحي", asset.surveyNumber],
      ["رقم القطعة", asset.plotNumber],
      ["مساحة الأصل", asset.areaSqm],
      ["رقم الوثيقة وتاريخ التسجيل", "يُستكمل من مستند الملكية"],
    ],
    building_permit: [
      ["اسم الأصل", asset.assetName],
      ["اسم المشروع", projectName || "يُستكمل"],
      ["رقم الإباحة", "يُستكمل من الإباحة الفعلية"],
      ["جهة إصدار الإباحة", "يُستكمل من الإباحة الفعلية"],
      ["تاريخ الانتهاء", "يُتحقق منه في الإباحة الفعلية"],
      ["حالة السريان", "يجب التحقق من المستند الفعلي"],
    ],
    municipality_maps: [
      ["اسم الأصل", asset.assetName],
      ["المحافظة والولاية", `${asset.governorate}، ${asset.wilayat}`],
      ["رقم الرسم المساحي", asset.surveyNumber],
      ["رقم القطعة", asset.plotNumber],
      ["رقم اعتماد المخطط وتاريخه", "يُستكمل من المخطط الفعلي"],
      ["نوع المخطط", "يُحدد بحسب المخططات المعتمدة"],
    ],
    usufruct_contract: [
      ["اسم الأصل", asset.assetName],
      ["رقم السجل التجاري", asset.commercialRegister],
      ["المحافظة والولاية", `${asset.governorate}، ${asset.wilayat}`],
      ["رقم الرسم المساحي", asset.surveyNumber],
      ["رقم العقد وتاريخ انتهائه", "يُستكمل من العقد الفعلي"],
    ],
    development_agreement: [
      ["اسم الأصل", asset.assetName],
      ["رقم السجل التجاري", asset.commercialRegister],
      ["المحافظة والولاية", `${asset.governorate}، ${asset.wilayat}`],
      ["رقم الرسم المساحي", asset.surveyNumber],
      ["رقم الاتفاقية وتاريخها", "يُستكمل من الاتفاقية الفعلية"],
    ],
  };
  const fields = fieldsByDocument[doc.key] ?? [
    ["اسم الأصل", asset.assetName],
    ["رقم السجل التجاري", asset.commercialRegister],
    ["رقم الرسم المساحي", asset.surveyNumber],
    ["رقم الوثيقة وتاريخها", "يُستكمل من المستند الفعلي"],
  ];
  const rows = fields.map(([label, value]) => `
    <div class="field"><span>${escapeHtml(label)}</span><strong>${escapeHtml(value || "—")}</strong></div>
  `).join("");
  return wrapPrintableDocument(
    `نموذج محاكاة — ${doc.label}`,
    `
      <header class="head">
        <div>
          <div class="brand">إعمار</div>
          <div class="sub">نموذج بيانات مرتبط بالأصل</div>
        </div>
        <span class="badge">محاكاة غير رسمية</span>
      </header>
      <h1>${escapeHtml(doc.label)}</h1>
      <p>نموذج محاكاة لتوضيح بيانات المستند المرتبطة بالأصل المختار. لا يتضمن بيانات اعتماد أو إصدار رسمية.</p>
      <div class="grid">${rows}</div>
      <div class="notice">نموذج محاكاة غير رسمي — لا يُعد سند ملكية أو إباحة بناء أو خريطة معتمدة، ولا يحل محل المستند الفعلي.</div>
    `,
  );
}

export function downloadHtmlFile(filename: string, html: string) {
  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}
