import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { LicenseServices } from "./LicenseServices";
import { CompanyPortfolio } from "./_shared/CompanyPortfolio";
import { NotificationCenter } from "./_shared/LicenseFlowUI";
import * as licenseFlow from "./_shared/license-flow";

const services = [
  {
    title: "ترخيص ممارسة تطوير عقاري",
    term: "أن تكون لدى الشركة القدرة والملاءة المالية.",
    source: "https://gov.om/ar/w/get-real-estate-development-activity-license",
    documentCount: 1,
  },
  {
    title: "ترخيص مشروع تطوير عقاري مع إباحة بناء",
    term: "يصدر من الخدمة خطاب فتح حساب الضمان الخاص بالمشروع موجّهًا إلى البنوك والمؤسسات التمويلية.",
    source: "https://gov.om/ar/w/get-real-estate-development-project-license",
    documentCount: 13,
  },
  {
    title: "تصريح الإعلان عن عقارات محلية داخل سلطنة عمان",
    term: "يجب الحصول على ترخيص مشروع تطوير عقاري وفتح حساب ضمان لدى مصرف مرخص.",
    source: "https://gov.om/ar/w/get-a-permit-to-advertise-local-properties-within-the-sultanate-of-oman",
    documentCount: 1,
  },
];

describe("LicenseServices service-specific consent", () => {
  it.each(services.map((service, index) => ({
    from: service, to: services[(index + 1) % services.length],
  })))("resets consent and displays the new terms when switching from $from.title to $to.title", async ({ from, to }) => {
    const user = userEvent.setup();
    // Submission stays inside the prototype. Observe the boundary without
    // mutating the shared demo store or triggering notification timers.
    const submit = vi.spyOn(licenseFlow, "submitLicenseRequest");
    const initialRequests = licenseFlow.getLicenseFlowSnapshot().requests.length;
    const { container } = render(<LicenseServices embedded />);
    await user.click(screen.getByRole("button", { name: "طلب ترخيص جديد" }));
    await user.click(screen.getByRole("button", { name: new RegExp(from.title) }));

    const consent = screen.getByRole("checkbox");
    expect(consent).not.toBeChecked();
    await user.type(screen.getByRole("textbox", { name: /اسم النشاط أو المشروع/ }), "مشروع الشركة");
    const inputs = screen.getAllByLabelText("إرفاق المستند");
    expect(inputs).toHaveLength(from.documentCount);
    for (const input of inputs) {
      await user.upload(input, new File(["document"], "attachment.pdf", { type: "application/pdf" }));
    }
    const send = screen.getByRole("button", { name: /إرسال الطلب/ });
    expect(send).toBeDisabled();
    fireEvent.submit(container.querySelector("form")!);
    expect(submit).not.toHaveBeenCalled();
    await user.click(consent);
    expect(send).toBeEnabled();
    expect(screen.getAllByText(from.term).length).toBeGreaterThan(0);

    await user.click(screen.getByRole("button", { name: "قائمة الخدمات" }));
    await user.click(screen.getByRole("button", { name: new RegExp(to.title) }));
    const newConsent = screen.getByRole("checkbox", {
      name: `قرأت شروط خدمة «${to.title}» المنشورة أعلاه وأوافق عليها.`,
    });
    expect(newConsent).not.toBeChecked();
    expect(screen.getByRole("textbox", { name: /اسم النشاط أو المشروع/ })).toHaveValue("");
    expect(screen.getAllByLabelText("إرفاق المستند")).toHaveLength(to.documentCount);
    const terms = screen.getByRole("region", { name: "الشروط والأحكام" });
    expect(within(terms).getByText(to.term)).toBeVisible();
    expect(within(terms).queryByText(from.term)).not.toBeInTheDocument();
    expect(within(terms).getByRole("link", { name: /المصدر الرسمي/ })).toHaveAttribute("href", to.source);

    // Complete the NEW service so its missing consent is the only blocker.
    await user.type(screen.getByRole("textbox", { name: /اسم النشاط أو المشروع/ }), "مشروع جديد");
    for (const input of screen.getAllByLabelText("إرفاق المستند")) {
      await user.upload(input, new File(["new document"], "new-attachment.pdf", { type: "application/pdf" }));
    }
    expect(screen.getByRole("button", { name: /إرسال الطلب/ })).toBeDisabled();
    fireEvent.submit(container.querySelector("form")!);
    expect(submit).not.toHaveBeenCalled();
    expect(licenseFlow.getLicenseFlowSnapshot().requests).toHaveLength(initialRequests);
    await user.click(newConsent);
    expect(screen.getByRole("button", { name: /إرسال الطلب/ })).toBeEnabled();
    await user.click(newConsent);
    expect(screen.getByRole("button", { name: /إرسال الطلب/ })).toBeDisabled();

    // Revisiting an already accepted service must also start unchecked.
    await user.click(screen.getByRole("button", { name: "قائمة الخدمات" }));
    await user.click(screen.getByRole("button", { name: new RegExp(from.title) }));
    expect(screen.getByRole("checkbox")).not.toBeChecked();
    expect(screen.getAllByText(from.term).length).toBeGreaterThan(0);
  });
});

describe("Tatwir's published licensing catalog", () => {
  it("shows all eight listed services and excludes bank and company registration", async () => {
    const user = userEvent.setup();
    render(<LicenseServices embedded />);
    await user.click(screen.getByRole("button", { name: "طلب ترخيص جديد" }));

    expect(screen.getAllByRole("button", { name: /عرض المتطلبات والتفاصيل/ })).toHaveLength(8);
    for (const title of [
      "ترخيص مشروع تطوير عقاري",
      "ترخيص مشروع تطوير عقاري (حساب الضمان)",
      "ترخيص ممارسة تطوير عقاري",
      "ترخيص مشروع تطوير عقاري مع إباحة بناء",
      "تصريح عرض عقارات دولية بدون بيع",
      "تصريح عرض عقارات دولية داخل سلطنة عمان لكل مشروع",
      "تصريح عرض عقارات محلية داخل سلطنة عمان لكل مشروع",
      "تصريح الإعلان عن عقارات محلية داخل سلطنة عمان",
    ]) {
      expect(screen.getByText(title)).toBeVisible();
    }
    expect(screen.queryByText("تسجيل الشركات و المؤسسات")).not.toBeInTheDocument();
    expect(screen.queryByText("تسجيل البنوك و المؤسسات التمويلية")).not.toBeInTheDocument();
  });

  it("orders the practice license, project licenses, then permits", async () => {
    const user = userEvent.setup();
    render(<LicenseServices embedded />);
    await user.click(screen.getByRole("button", { name: "طلب ترخيص جديد" }));

    const serviceButtons = screen.getAllByRole("button", { name: /عرض المتطلبات والتفاصيل/ });
    const titles = serviceButtons.map((button) => within(button).getByRole("heading", { level: 3 }).textContent);
    expect(titles).toEqual([
      "ترخيص ممارسة تطوير عقاري",
      "ترخيص مشروع تطوير عقاري",
      "ترخيص مشروع تطوير عقاري (حساب الضمان)",
      "ترخيص مشروع تطوير عقاري مع إباحة بناء",
      "تصريح عرض عقارات دولية بدون بيع",
      "تصريح عرض عقارات دولية داخل سلطنة عمان لكل مشروع",
      "تصريح عرض عقارات محلية داخل سلطنة عمان لكل مشروع",
      "تصريح الإعلان عن عقارات محلية داخل سلطنة عمان",
    ]);
  });

  it("requires only the municipal license attachment for the practice license", async () => {
    const user = userEvent.setup();
    render(<LicenseServices embedded />);
    await user.click(screen.getByRole("button", { name: "طلب ترخيص جديد" }));
    await user.click(screen.getByRole("button", { name: /ترخيص ممارسة تطوير عقاري/ }));

    const requirements = screen.getByRole("region", { name: "الاشتراطات والمرفقات" });
    expect(within(requirements).getAllByText("الترخيص البلدي للنشاط.").length).toBeGreaterThan(0);
    expect(within(requirements).queryByText(/السجل التجاري مضافًا إليه نشاط التطوير العقاري/)).not.toBeInTheDocument();
    expect(within(requirements).queryByText(/بيان مالي من مكتب تدقيق حسابات/)).not.toBeInTheDocument();
    expect(screen.getAllByLabelText("إرفاق المستند")).toHaveLength(1);
  });

  it("shows Tatwir's published description, requirements, and fee for escrow service", async () => {
    const user = userEvent.setup();
    render(<LicenseServices embedded />);
    await user.click(screen.getByRole("button", { name: "طلب ترخيص جديد" }));
    await user.click(screen.getByRole("button", { name: /ترخيص مشروع تطوير عقاري \(حساب الضمان\)/ }));

    expect(screen.getByRole("heading", { name: "ترخيص مشروع تطوير عقاري (حساب الضمان)" })).toBeVisible();
    const details = screen.getByRole("region", { name: "تفاصيل الخدمة الرسمية" });
    expect(within(details).getByText(/هو ترخيص يطلبه المطور العقاري المعتمد/)).toBeVisible();
    expect(within(details).getAllByText(/سند الملكية والرسم المساحي المحدث/)[0]).toBeVisible();
    expect(within(details).getAllByText("٢٠٠ ريال عماني")[0]).toBeVisible();
    expect(within(details).queryByRole("link", { name: /صفحة الخدمة في منصة تطوير/ })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "إرفاق المستندات" })).not.toBeInTheDocument();
  });

  it("shows the full project license requirements without linking to Tatwir", async () => {
    const user = userEvent.setup();
    const { container } = render(<LicenseServices embedded />);
    await user.click(screen.getByRole("button", { name: "طلب ترخيص جديد" }));
    const serviceButtons = screen.getAllByRole("button", { name: /عرض المتطلبات والتفاصيل/ });
    await user.click(serviceButtons[1]);

    expect(screen.getByText(/تمكنك هذه الخدمة من الحصول على ترخيص/)).toBeVisible();
    expect(within(screen.getByRole("region", { name: "الاشتراطات والمرفقات" })).getAllByText("سند الملكية")[0]).toBeVisible();
    expect(screen.getAllByText("٢٦٢ ريالًا عمانيًا")[0]).toBeVisible();
    expect(container.querySelectorAll('a[href*="tatwir.om"]')).toHaveLength(0);
  });

  it.each([
    { index: 4, title: "تصريح عرض عقارات دولية بدون بيع", text: /السجل التجاري للشركة المنظمة/, fee: "٥٠٠ ريال عماني" },
    { index: 5, title: "تصريح عرض عقارات دولية داخل سلطنة عمان لكل مشروع", text: "جميع المستندات المتعلقة بالعقار معتمدة من سفارة سلطنة عمان في دولة العقار.", fee: "١٠٬٠٠٠ ريال عماني" },
    { index: 6, title: "تصريح عرض عقارات محلية داخل سلطنة عمان لكل مشروع", text: "لم تحدد صفحة الخدمة أو نموذجها المنشور أسماء مرفقات منفصلة.", fee: "٥٠٠ ريال عماني" },
  ])("shows published conditions and attachment information for $title", async ({ index, title, text, fee }) => {
    const user = userEvent.setup();
    const { container } = render(<LicenseServices embedded />);
    await user.click(screen.getByRole("button", { name: "طلب ترخيص جديد" }));
    const serviceButtons = screen.getAllByRole("button", { name: /عرض المتطلبات والتفاصيل/ });
    await user.click(serviceButtons[index]);

    expect(screen.getByRole("heading", { name: title })).toBeVisible();
    expect(screen.getAllByText(text)[0]).toBeVisible();
    expect(screen.getAllByText(fee)[0]).toBeVisible();
    expect(container.querySelectorAll('a[href*="tatwir.om"]')).toHaveLength(0);
  });
});

describe("company project and license portfolio", () => {
  it("shows owned projects, their issued licenses, and upcoming renewal dates", () => {
    render(<CompanyPortfolio variant="full" />);

    expect(screen.getByRole("heading", { name: "المشاريع المملوكة" })).toBeVisible();
    expect(screen.getByRole("heading", { name: "التراخيص السابقة" })).toBeVisible();
    expect(screen.getAllByText("مجمع الواحة السكني").length).toBeGreaterThan(0);
    expect(screen.getAllByText("واجهة الباطنة التجارية").length).toBeGreaterThan(0);
    expect(screen.getAllByText("ترخيص مشروع تطوير عقاري مع إباحة بناء").length).toBeGreaterThan(0);
    expect(screen.getAllByRole("status")).toHaveLength(2);
  });

  it("opens the matching license when a renewal notification is selected", async () => {
    const user = userEvent.setup();
    const notice = licenseFlow.getLicenseFlowSnapshot().notices.find(item => item.kind === "renewal" && item.licenseId === "permit-waterfront");
    expect(notice).toBeDefined();
    const onOpenLicense = vi.fn();
    render(<NotificationCenter onClose={vi.fn()} onOpenRequest={vi.fn()} onOpenLicense={onOpenLicense} />);

    await user.click(screen.getByRole("button", { name: /تصريح الإعلان عن عقارات محلية/ }));

    expect(onOpenLicense).toHaveBeenCalledWith("permit-waterfront");
  });
});

describe("display permit application flows", () => {
  const displayPermits = [
    {
      index: 4,
      title: "تصريح عرض عقارات دولية بدون بيع",
      requirementCount: 8,
      firstTerm: "تُقدّم المستندات المطلوبة معتمدة من دولة العقار.",
    },
    {
      index: 5,
      title: "تصريح عرض عقارات دولية داخل سلطنة عمان لكل مشروع",
      requirementCount: 1,
      firstTerm: "يكون العقار مكتمل البناء وصادرًا له جميع التراخيص والاشتراطات اللازمة من دولة العقار.",
    },
    {
      index: 6,
      title: "تصريح عرض عقارات محلية داخل سلطنة عمان لكل مشروع",
      requirementCount: 0,
      firstTerm: "يكون العقار خاضعًا لنظام حساب الضمان للبيع على الخارطة.",
    },
  ];

  it.each(displayPermits)("opens an in-app application for $title", async ({ index, title, requirementCount, firstTerm }) => {
    const user = userEvent.setup();
    const { container } = render(<LicenseServices embedded />);
    await user.click(screen.getByRole("button", { name: "طلب ترخيص جديد" }));
    const serviceButtons = screen.getAllByRole("button", { name: /عرض المتطلبات والتفاصيل/ });
    await user.click(serviceButtons[index]);

    expect(screen.getByRole("heading", { name: title })).toBeVisible();
    expect(screen.getByRole("button", { name: "طباعة قائمة المرفقات" })).toBeVisible();
    expect(screen.getByRole("button", { name: "ابدأ تقديم الطلب" })).toBeVisible();
    expect(screen.getByRole("region", { name: "الشروط والأحكام" })).toHaveTextContent(firstTerm);
    expect(screen.queryAllByLabelText("إرفاق المستند")).toHaveLength(requirementCount);
    expect(container.querySelectorAll('a[href*="tatwir.om"]')).toHaveLength(0);
    await user.click(screen.getByRole("button", { name: "ابدأ تقديم الطلب" }));
    expect(screen.getByRole("textbox", { name: /اسم النشاط أو المشروع/ })).toBeVisible();
  });
});

describe("international property display submission", () => {
  it("submits the service using its eight published attachments and without a Tatwir link", async () => {
    const user = userEvent.setup();
    render(<LicenseServices embedded />);
    await user.click(screen.getByRole("button", { name: "طلب ترخيص جديد" }));
    const serviceButtons = screen.getAllByRole("button", { name: /عرض المتطلبات والتفاصيل/ });
    await user.click(serviceButtons[4]);
    await user.type(screen.getByRole("textbox", { name: /اسم النشاط أو المشروع/ }), "معرض مسقط العقاري");

    for (const [index, input] of screen.getAllByLabelText("إرفاق المستند").entries()) {
      await user.upload(input, new File(["document"], `attachment-${index}.pdf`, { type: "application/pdf" }));
    }
    await user.click(screen.getByRole("checkbox", { name: /قرأت شروط خدمة/ }));
    await user.click(screen.getByRole("button", { name: /إرسال الطلب/ }));

    expect(screen.getByRole("heading", { name: "تم إرسال الطلب" })).toBeVisible();
    expect(screen.getByText(/عدد المرفقات: 8/)).toBeVisible();
  });
});
