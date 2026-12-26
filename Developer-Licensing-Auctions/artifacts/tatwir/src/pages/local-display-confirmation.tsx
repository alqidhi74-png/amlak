import { CheckCircle2, ClipboardList, Home } from "lucide-react";
import { Link, useParams } from "wouter";
import { Screen } from "@/components/shell";
import { usePrototypeSession } from "@/lib/prototype-session";

export default function LocalDisplayConfirmation() {
  const { id = "" } = useParams<{ id: string }>();
  const prototypeSession = usePrototypeSession();
  const application = prototypeSession?.applications.find(
    (item) => item.id === id && item.serviceId === "local-display",
  );
  const updated = new URLSearchParams(window.location.search).get("updated") === "1";

  return (
    <Screen tabs back="/licenses" scrollKey="local-display-confirmation">
      <main className="local-display-confirmation" dir="rtl">
        {application ? (
          <>
            <div className="local-display-confirmation-mark" aria-hidden="true"><CheckCircle2 size={32} /></div>
            <h1>{updated ? "تمت إعادة إرسال الطلب" : "تم تقديم طلبك بنجاح"}</h1>
            <p className="local-display-confirmation-lead">
              {updated ? "تم تحديث بيانات الطلب وإعادته للمتابعة داخل تطوير." : "تم تسجيل محاكاة السداد وحُفظ الطلب داخل تطوير."}
            </p>
            <section className="local-display-confirmation-summary" aria-label="ملخص الطلب">
              <div><span>رقم الطلب</span><strong dir="ltr">{application.reference}</strong></div>
              <div><span>الخدمة</span><strong>{application.title}</strong></div>
              <div><span>المشروع</span><strong>{application.project}</strong></div>
              <div><span>تاريخ التقديم</span><strong>{application.submittedAt}</strong></div>
              <div><span>الحالة</span><strong className="local-display-confirmation-status">قيد المراجعة</strong></div>
              <div><span>مدة البت في الطلب</span><strong>يومان</strong></div>
            </section>
            <div className="local-display-confirmation-actions">
              <Link href="/licenses" className="ls-primary"><ClipboardList size={16} />متابعة الطلب</Link>
              <Link href="/" className="th-secondary-btn"><Home size={16} />العودة للرئيسية</Link>
            </div>
          </>
        ) : (
          <>
            <h1>تعذّر العثور على الطلب</h1>
            <p className="local-display-confirmation-lead">قد تكون جلسة التجربة قد انتهت. افتح قائمة الطلبات لمتابعة الطلبات المتاحة.</p>
            <Link href="/licenses" className="ls-primary"><ClipboardList size={16} />الانتقال إلى طلباتي</Link>
          </>
        )}
        <style>{`
          .local-display-confirmation{display:flex;flex-direction:column;align-items:center;gap:12px;max-width:520px;margin:18px auto;padding:18px 14px;text-align:center;color:#132a46}
          .local-display-confirmation-mark{display:grid;place-items:center;width:62px;height:62px;border:1px solid #c9d8c7;border-radius:50%;background:#edf5e9;color:#42734a}
          .local-display-confirmation h1{margin:0;font-size:19px}
          .local-display-confirmation-lead{max-width:340px;margin:0;color:#697586;font-size:12px;line-height:1.8}
          .local-display-confirmation-summary{display:grid;gap:0;width:100%;margin-top:3px;padding:5px 12px;border:1px solid #e7dcc5;border-radius:14px;background:#fffdf8;text-align:right}
          .local-display-confirmation-summary div{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;padding:10px 0;border-bottom:1px solid #f0eadd;font-size:11px}
          .local-display-confirmation-summary div:last-child{border-bottom:0}
          .local-display-confirmation-summary span{flex:0 0 auto;color:#7b8491}
          .local-display-confirmation-summary strong{color:#243952;text-align:left;overflow-wrap:anywhere}
          .local-display-confirmation-summary .local-display-confirmation-status{color:#7b672b}
          .local-display-confirmation-actions{display:grid;grid-template-columns:1fr 1fr;gap:8px;width:100%;margin-top:5px}
          .local-display-confirmation-actions a{display:flex;align-items:center;justify-content:center;gap:7px;text-decoration:none}
          @media(max-width:360px){.local-display-confirmation-actions{grid-template-columns:1fr}}
        `}</style>
      </main>
    </Screen>
  );
}
