import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { LicenseApplication } from "./LicenseApplication";

const props = {
  requirements: ["الترخيص البلدي", "كشف حساب بنكي أو بيان مالي"],
  terms: ["أن تكون الشركة ذات قدرة وملاءة مالية"],
  serviceTitle: "ترخيص ممارسة نشاط التطوير العقاري",
  serviceKind: "ترخيص" as const,
  source: "https://gov.om/ar/w/get-real-estate-development-activity-license",
};

async function setupCompleteDocuments() {
  const onSubmit = vi.fn();
  const user = userEvent.setup();
  const view = render(<LicenseApplication {...props} onSubmit={onSubmit} />);
  await user.type(screen.getByRole("textbox", { name: /اسم النشاط أو المشروع/ }), "  نشاط الشركة  ");
  const inputs = screen.getAllByLabelText("إرفاق المستند");
  const files = inputs.map((_, index) => new File(["document"], `document-${index}.pdf`, { type: "application/pdf" }));
  for (const [index, input] of inputs.entries()) {
    await user.upload(input, files[index]);
  }
  return {
    ...view,
    user,
    onSubmit,
    files,
    consent: screen.getByRole("checkbox", { name: /قرأت شروط خدمة/ }),
    send: screen.getByRole("button", { name: /إرسال الطلب/ }),
  };
}

describe("LicenseApplication consent", () => {
  it("starts unchecked and required, with submission disabled", () => {
    render(<LicenseApplication {...props} onSubmit={vi.fn()} />);
    expect(screen.getByRole("checkbox", { name: /قرأت شروط خدمة/ })).not.toBeChecked();
    expect(screen.getByRole("checkbox")).toBeRequired();
    expect(screen.getByRole("button", { name: /إرسال الطلب/ })).toBeDisabled();
    expect(screen.getByText(props.terms[0])).toBeVisible();
  });

  it("blocks a fully documented application without consent, including direct form submission", async () => {
    const { user, onSubmit, consent, send, container } = await setupCompleteDocuments();
    expect(consent).not.toBeChecked();
    expect(send).toBeDisabled();
    await user.click(send);
    // Bypass native constraint validation and the disabled button to exercise
    // the React submit guard as well, not just the HTML required attribute.
    fireEvent.submit(container.querySelector("form")!);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("enables submission only after consent and sends the completed application once", async () => {
    const { user, onSubmit, consent, send, files } = await setupCompleteDocuments();
    await user.click(consent);
    expect(consent).toBeChecked();
    expect(send).toBeEnabled();
    expect(screen.getByText("مكتمل وجاهز للإرسال")).toBeVisible();
    await user.click(send);
    expect(onSubmit).toHaveBeenCalledExactlyOnceWith({
      project: "نشاط الشركة",
      attachments: props.requirements.map((requirement, index) => ({
        requirement, name: files[index].name, size: files[index].size,
      })),
    });
  });

  it("revoking consent disables submission again and guards the submit handler", async () => {
    const { user, onSubmit, consent, send, container } = await setupCompleteDocuments();
    await user.click(consent);
    expect(send).toBeEnabled();
    await user.click(consent);
    expect(consent).not.toBeChecked();
    expect(send).toBeDisabled();
    expect(screen.getByText("أكمل البيانات والمرفقات والموافقة")).toBeVisible();
    await user.click(send);
    fireEvent.submit(container.querySelector("form")!);
    expect(onSubmit).not.toHaveBeenCalled();
    await user.click(consent);
    expect(send).toBeEnabled();
  });
});
