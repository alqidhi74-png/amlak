import { FormEvent, useEffect, useRef, useState } from "react";

type Message = { from: "assistant" | "user"; text: string };

const prompts = ["متطلبات الترخيص", "كيف أتابع الطلب؟", "طلب ترخيص جديد"];

function answerFor(question: string, context: "licenses" | "investments") {
  const q = question.trim();
  if (context === "investments") {
    if (/رسوم|رسم|ضريب|اشتراك|تأمين|ضمان/.test(q)) return "بحسب وصف الخدمة الرسمي: ١٠٥ ر.ع رسم تقديم طلب مزايدة حق الانتفاع، و١٠٥ ر.ع رسم تسجيل المنصة في خدمة الفرص الاستثمارية، بينما صفحة «اختر واستثمر» تنشر اشتراكاً سنوياً ١٠٠ ر.ع مضافاً إليه الضريبة. ليست فاتورة مجمّعة، ولا يُكرّر الاشتراك على العضو الساري. مبالغ التأمين والحجز وأجرة الانتفاع وشروط الاسترداد تُراجع في كراسة كل فرصة.";
    if (/تتبع|تابع|حالة|متابعة|مشاركات/.test(q)) return "افتحوا «مشاركاتي» للاطلاع على مرجع كل مشاركة ومراحلها. للمزايدة موافقات تمتد حتى إصدار عقد الانتفاع؛ تسجيل المشاركة لا يعني الترسية أو الموافقة.";
    if (/فرق|اختلاف|مزاد|مزايد|انتفاع|فرص|استثمر/.test(q)) return "المزايدة الإلكترونية لحق الانتفاع تُحسم بأعلى سعر بعد انتهاء المزايدة ثم استكمال الموافقات. الفرص الاستثمارية المحددة تُفاضل بين العروض بالتقييم الفني والمالي معاً. أما «اختر واستثمر» فيتيح أراضي برسوم انتفاع ثابتة وفق إعلان كل قطعة.";
    if (/متطلب|مستند|شرط|شروط|جدوى|عضوي|تقديم/.test(q)) return "تُراجع عضوية الشركات والسجل التجاري وشروط الخدمة المحددة. تتطلب «اختر واستثمر» دراسة جدوى. للفرص الاستثمارية شروط مساهمة عُمانية أو خليجية، وتختلف النسبة في مناطق حظر التملك. افتحوا تفاصيل الفرصة لقراءة النص والمصدر الرسمي؛ بقية المرفقات حسب كراسة الطرح.";
    return "لا أستطيع تأكيد تفاصيل هذه الفرصة دون إعلانها وكراسة شروطها. افتحوا «قراءة وصف الخدمة الرسمي» أو منصة تطوير للتحقق.";
  }
  if (/متطلب|مستند|أوراق|وثائق|ترخيص ممارسة|نشاط التطوير/i.test(q)) {
    return "للاطلاع على ترخيص ممارسة نشاط التطوير العقاري، تشمل المتطلبات الترخيص البلدي وكشف حساب بنكي أو بياناً مالياً. وقد تختلف المتطلبات بحسب الحالة؛ تحقّقوا من صفحة الخدمة لدى Gov.om والجهة المختصة.";
  }
  if (/تتبع|تابع|حالة|متابعة|رقم الطلب/i.test(q)) {
    return "افتحوا بطاقة الطلب في صفحة التراخيص للاطلاع على القسم الحالي، المرحلة التالية، وسجل جميع المراحل. تصل تحديثات الطلب إلى مركز الإشعارات داخل المنصة.";
  }
  if (/جديد|تقديم|طلب ترخيص|ابدأ|أضيف/i.test(q)) {
    return "لبدء طلب جديد، افتحوا «طلب ترخيص جديد»، اختاروا الخدمة وراجعوا متطلباتها وشروطها. أرفقوا المستندات ووافقوا على الشروط ثم اختاروا «إرسال الطلب».";
  }
  if (/مشروع|على الخارطة|ملكية|خارطة/i.test(q)) {
    return "تعرض صفحة ترخيص مشروع تطوير عقاري مع إباحة بناء متطلبات مرجعية تشمل سند الملكية أو عقد الانتفاع، والموافقة المبدئية والخرائط. هذه قائمة إرشادية وليست حصراً؛ يرجى مراجعة صفحة الخدمة الرسمية للتأكد.";
  }
  return "لا أستطيع تأكيد هذه المعلومة؛ يرجى مراجعة صفحة الخدمة الرسمية أو التواصل مع الجهة المختصة.";
}

export function TatwirAssistant({ bottomOffset = 12, showScrollHint = true, context = "licenses" }: { bottomOffset?: number; showScrollHint?: boolean; context?: "licenses" | "investments" } = {}) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const root = useRef<HTMLElement>(null);
  const thread = useRef<HTMLDivElement>(null);
  const [hasMore, setHasMore] = useState(false);

  const scrollArea = () => root.current?.closest("main")?.querySelector<HTMLElement>(".dhaman-content, .ls-main, .ld-main, .lt-main, .inv-scroll");
  useEffect(() => {
    const area = scrollArea();
    if (!area) return;
    const update = () => setHasMore(area.scrollHeight - area.clientHeight - area.scrollTop > 16);
    update();
    area.addEventListener("scroll", update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(area);
    for (const child of area.children) observer.observe(child);
    return () => { area.removeEventListener("scroll", update); observer.disconnect(); };
  }, []);
  useEffect(() => {
    thread.current?.scrollTo({ top: thread.current.scrollHeight, behavior: "smooth" });
  }, [messages, open]);

  const ask = (question: string) => {
    const text = question.trim();
    if (!text) return;
    setMessages((current) => [...current, { from: "user", text }, { from: "assistant", text: answerFor(text, context) }]);
    setInput("");
  };
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    ask(input);
  };

  return (
    <aside ref={root} className="tatwir-assist" dir="rtl" aria-label="مساعد تطوير الذكي">
      {open && (
        <section className="tatwir-assist-panel" role="dialog" aria-modal="false" aria-labelledby="tatwir-assist-title">
          <header className="tatwir-assist-head">
            <span className="tatwir-assist-mark" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><path d="M12 3v3m0 12v3M3 12h3m12 0h3M5.64 5.64l2.12 2.12m8.48 8.48 2.12 2.12m0-12.72-2.12 2.12m-8.48 8.48-2.12 2.12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/><circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.5"/></svg></span>
            <div><strong id="tatwir-assist-title">مساعد تطوير الذكي</strong><small>مساعدة إرشادية لخدمات الشركة</small></div>
            <button type="button" className="tatwir-assist-close" aria-label="إغلاق المساعد" onClick={() => setOpen(false)}><svg viewBox="0 0 20 20" fill="none"><path d="m5 5 10 10M15 5 5 15" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/></svg></button>
          </header>
          <div ref={thread} className="tatwir-assist-thread" aria-live="polite">
            {messages.length === 0 ? <p className="tatwir-assist-welcome">{context === "investments" ? "مرحباً بكم. اسألوا عن مسارات الاستثمار أو الرسوم أو متابعة مشاركاتكم." : "أهلاً بكم. اسألوا عن متطلبات الترخيص أو طريقة متابعة الطلب."}</p> : messages.map((message, index) => <p key={`${index}-${message.from}`} className={`tatwir-assist-message ${message.from}`}>{message.text}</p>)}
          </div>
          <div className="tatwir-assist-chips" aria-label="أسئلة مقترحة">
            {(context === "investments" ? ["ما الفرق بين المسارات؟", "رسوم المشاركة", "متابعة مشاركاتي"] : prompts).map((prompt) => <button type="button" key={prompt} onClick={() => ask(prompt)}>{prompt}</button>)}
          </div>
          <form className="tatwir-assist-form" onSubmit={submit}>
            <label className="tatwir-assist-sr" htmlFor="tatwir-assist-input">اكتبوا سؤالكم</label>
            <input id="tatwir-assist-input" value={input} onChange={(event) => setInput(event.target.value)} placeholder="اكتبوا سؤالكم هنا…" autoComplete="off"/>
            <button type="submit" aria-label="إرسال السؤال" disabled={!input.trim()}><svg viewBox="0 0 20 20" fill="none"><path d="m3 10 14-7-4 14-3.5-5L3 10Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round"/><path d="m9.5 12 4-4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/></svg></button>
          </form>
        </section>
      )}
      <div className="tatwir-assist-controls">
        {showScrollHint && hasMore && !open && <button type="button" className="tatwir-scroll-more" onClick={() => scrollArea()?.scrollBy({ top: 310, behavior: "smooth" })} aria-label="مرّر لأسفل لمشاهدة بقية المحتوى">المزيد بالأسفل <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="m5 8 5 5 5-5M10 3v10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg></button>}
        <button type="button" className="tatwir-assist-launcher" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
          <span className="tatwir-assist-launch-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><path d="m12 3 2.4 6.6L21 12l-6.6 2.4L12 21l-2.4-6.6L3 12l6.6-2.4L12 3Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/><path d="m20 2 .6 1.4L22 4l-1.4.6L20 6l-.6-1.4L18 4l1.4-.6L20 2Z" fill="currentColor"/></svg></span>
          <span><strong>مساعد تطوير الذكي</strong><small>{open ? "إغلاق المحادثة" : "كيف أقدر أساعدك؟"}</small></span>
        </button>
      </div>
      <style>{`
        .tatwir-assist{position:absolute;z-index:8;right:12px;bottom:${bottomOffset}px;left:12px;height:min(520px,calc(100% - ${bottomOffset + 20}px));margin:0;display:flex;flex-direction:column;justify-content:flex-end;pointer-events:none;font-family:'IBM Plex Sans Arabic',sans-serif}
        .tatwir-assist *{box-sizing:border-box}
        .tatwir-assist-launcher{width:100%;min-height:64px;flex:none;padding:10px 13px;display:flex;align-items:center;gap:11px;text-align:right;border:1px solid rgba(198,161,84,.54);border-radius:15px;color:#fff9ec;background:linear-gradient(112deg,#0a1d3e,#17345e);box-shadow:0 7px 17px rgba(8,27,61,.13);font-family:inherit;cursor:pointer;transition:transform .2s,background .2s;pointer-events:auto}
        .tatwir-assist-launcher:active{transform:scale(.99)}
        .tatwir-assist-launcher>span:nth-child(2){display:grid;gap:2px;flex:1}.tatwir-assist-launcher strong{font-size:12px;font-weight:700}.tatwir-assist-launcher small{color:#d3d9e2;font-size:9px}
        .tatwir-assist-launch-icon{width:37px;height:37px;display:grid;place-items:center;border:1px solid rgba(234,205,132,.48);border-radius:12px;color:#f0d48e;background:rgba(255,255,255,.06)}.tatwir-assist-launch-icon svg{width:20px;height:20px}
        .tatwir-assist-chevron{width:26px;height:26px;display:grid;place-items:center;border-radius:50%;color:#142746;background:#e8ca7c;font-size:16px}
        .tatwir-assist-panel{position:relative;display:flex;flex:none;flex-direction:column;height:min(470px, calc(100% - 76px));max-height:470px;margin-bottom:9px;overflow:hidden;border:1px solid rgba(197,164,98,.38);border-radius:17px;background:#fffdf8;box-shadow:0 10px 28px rgba(8,27,61,.13);animation:tatwir-assist-in .22s ease both;pointer-events:auto}
        .tatwir-assist-controls{display:flex;align-items:center;justify-content:space-between;gap:8px;flex:none;min-height:52px}
        .tatwir-assist-launcher{width:auto;min-height:52px;margin-right:auto;padding:7px 10px 7px 14px;gap:8px;border-radius:28px;border-color:#d9bc79;background:linear-gradient(120deg,#081b3d,#203f68);box-shadow:0 5px 16px rgba(8,27,61,.2),inset 0 1px rgba(255,255,255,.12)}
        .tatwir-assist-launcher strong{font-size:11px;white-space:nowrap}
        .tatwir-assist-launcher small{font-size:9px;color:#e7d6ad}
        .tatwir-assist-launch-icon{width:34px;height:34px;border-radius:50%;color:#10284a;background:linear-gradient(135deg,#fff0bd,#d3aa52);border:0;box-shadow:0 2px 6px rgba(0,0,0,.12)}
        .tatwir-scroll-more{display:flex;align-items:center;gap:4px;padding:8px 10px;min-height:44px;border:1px solid #dfd0b2;border-radius:22px;color:#725b2e;background:rgba(255,253,247,.97);box-shadow:0 3px 10px rgba(8,27,61,.07);font:600 10px 'IBM Plex Sans Arabic',sans-serif;cursor:pointer;pointer-events:auto}
        .tatwir-scroll-more svg{width:17px;height:17px}
         .tatwir-phone-viewport :is(.dhaman-content,.ls-main,.ld-main,.lt-main,.inv-scroll){touch-action:pan-y;overflow-y:auto!important;scrollbar-width:thin!important;scrollbar-color:#c1a56b transparent;-webkit-overflow-scrolling:touch;padding-bottom:90px;scroll-padding-bottom:90px}
         .tatwir-phone-viewport :is(.dhaman-content,.ls-main,.ld-main,.lt-main,.inv-scroll)::-webkit-scrollbar{display:block!important;width:4px}
         .tatwir-phone-viewport :is(.dhaman-content,.ls-main,.ld-main,.lt-main,.inv-scroll)::-webkit-scrollbar-thumb{border-radius:6px;background:#c1a56b}
        .tatwir-assist-head{padding:12px 13px;display:flex;align-items:center;gap:9px;color:#fff8e8;background:linear-gradient(110deg,#091b3a,#17345e)}
        .tatwir-assist-mark{width:32px;height:32px;display:grid;place-items:center;border:1px solid rgba(231,204,135,.45);border-radius:10px;color:#efd38c}.tatwir-assist-mark svg{width:18px;height:18px}
        .tatwir-assist-head>div{display:grid;gap:2px;flex:1}.tatwir-assist-head strong{font-size:12px}.tatwir-assist-head small{color:#d1d9e5;font-size:9px}
        .tatwir-assist-close{width:30px;height:30px;display:grid;place-items:center;border:1px solid rgba(255,255,255,.25);border-radius:9px;color:#fff8e8;background:transparent;cursor:pointer}.tatwir-assist-close svg{width:15px;height:15px}
        .tatwir-assist-thread{flex:1;min-height:52px;max-height:none;padding:11px 12px;display:flex;flex-direction:column;gap:8px;overflow-y:auto;overscroll-behavior:contain}
        .tatwir-assist-welcome{margin:0;color:#6e7887;font-size:10px;line-height:1.8}
        .tatwir-assist-message{max-width:91%;margin:0;padding:8px 10px;border-radius:11px;font-size:10px;line-height:1.8}
        .tatwir-assist-message.assistant{align-self:flex-start;border:1px solid #e8dfce;color:#43516a;background:#f8f5ed}
        .tatwir-assist-message.user{align-self:flex-end;color:#fffaf0;background:#19365e}
        .tatwir-assist-chips{padding:0 11px 10px;display:flex;flex-wrap:wrap;gap:6px}
        .tatwir-assist-chips button{padding:6px 9px;border:1px solid rgba(185,148,71,.36);border-radius:18px;color:#745f38;background:#fbf7ed;font:500 9px 'IBM Plex Sans Arabic',sans-serif;cursor:pointer}
        .tatwir-assist-form{margin:0 11px 11px;padding:4px;display:flex;gap:6px;border:1px solid #dfd3b8;border-radius:12px;background:#fff}
        .tatwir-assist-form input{min-width:0;flex:1;padding:7px;border:0;outline:0;color:#1b2c49;background:transparent;font:10px 'IBM Plex Sans Arabic',sans-serif}
        .tatwir-assist-form input:focus-visible{outline:2px solid #c4a253;outline-offset:1px;border-radius:5px}
        .tatwir-assist-form button{width:31px;height:31px;display:grid;place-items:center;border:0;border-radius:9px;color:#fff8e8;background:#102851;cursor:pointer}.tatwir-assist-form button:disabled{opacity:.45;cursor:not-allowed}.tatwir-assist-form button svg{width:17px;height:17px}
        .tatwir-assist-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
        @keyframes tatwir-assist-in{from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:translateY(0)}}
        @media(max-height:600px){.tatwir-assist-panel{height:calc(100% - 74px)}.tatwir-assist-chips{max-height:65px;overflow-y:auto}}
        @media(prefers-reduced-motion:reduce){.tatwir-assist *{animation-duration:.01ms!important;transition-duration:.01ms!important}}
      `}</style>
    </aside>
  );
}
