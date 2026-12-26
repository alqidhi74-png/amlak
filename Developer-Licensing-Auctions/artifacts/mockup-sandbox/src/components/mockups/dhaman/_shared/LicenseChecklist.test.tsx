import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { LicenseChecklist } from "./LicenseChecklist";

describe("LicenseChecklist", () => {
  it("prints the selected service's document checklist and fee", async () => {
    const user = userEvent.setup();
    const print = vi.spyOn(window, "print").mockImplementation(() => undefined);
    const { container } = render(
      <LicenseChecklist
        serviceTitle="تصريح عرض عقارات دولية بدون بيع"
        requirements={["السجل التجاري للشركة المنظمة", "إباحة البناء"]}
        fee="٥٠٠ ريال عماني"
      />,
    );

    await user.click(screen.getByRole("button", { name: "طباعة قائمة المرفقات" }));

    expect(print).toHaveBeenCalledOnce();
    const printSheet = container.querySelector(".lcp-print-sheet");
    expect(printSheet?.textContent).toContain("تصريح عرض عقارات دولية بدون بيع");
    expect(printSheet?.textContent).toContain("السجل التجاري للشركة المنظمة");
    expect(printSheet?.textContent).toContain("٥٠٠ ريال عماني");
    print.mockRestore();
  });

  it("prints the official note when the service names no separate attachments", () => {
    const { container } = render(
      <LicenseChecklist
        serviceTitle="تصريح عرض عقارات محلية داخل سلطنة عمان لكل مشروع"
        requirements={[]}
        attachmentNote="لم تحدد صفحة الخدمة أسماء مرفقات منفصلة."
      />,
    );

    expect(container.querySelector(".lcp-print-sheet")?.textContent)
      .toContain("لم تحدد صفحة الخدمة أسماء مرفقات منفصلة.");
  });
});
