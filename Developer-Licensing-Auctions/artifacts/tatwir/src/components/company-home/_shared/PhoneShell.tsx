import type { ReactNode } from "react";

export function PhoneShell({ children, enabled = true }: { children: ReactNode; enabled?: boolean }) {
  if (!enabled) return <>{children}</>;

  return (
    <div className="tatwir-phone-shell" aria-label="الهاتف">
      <span className="tatwir-phone-speaker" aria-hidden="true" />
      <div className="tatwir-phone-viewport">{children}</div>
      <style>{`
        .tatwir-phone-shell {
          position: relative;
          width: min(390px, 100%);
          height: min(844px, 100dvh);
          min-height: 0;
          margin: 0 auto;
          padding: 10px 9px;
          overflow: hidden;
          border: 1px solid #bca875;
          border-radius: 43px;
          background: linear-gradient(145deg, #e8dfce 0%, #697184 4%, #18243a 8%, #101b30 92%, #716345 97%, #e5d9bf 100%);
          box-shadow: 0 22px 54px rgba(17, 29, 48, .25), inset 0 0 0 1px rgba(255,255,255,.24);
        }
        .tatwir-phone-viewport {
          position: relative;
          width: 100%;
          height: 100%;
          min-height: 0;
          overflow: hidden;
          border-radius: 33px;
          background: #f7f1e7;
          isolation: isolate;
        }
        .tatwir-phone-speaker {
          position: absolute;
          z-index: 2;
          top: 4px;
          left: 50%;
          width: 46px;
          height: 3px;
          transform: translateX(-50%);
          border-radius: 4px;
          background: rgba(225, 216, 197, .58);
          box-shadow: 0 1px 2px rgba(0,0,0,.35);
          pointer-events: none;
        }
        @media (max-width: 410px) {
          .tatwir-phone-shell { border-radius: 37px; padding: 9px 8px; }
          .tatwir-phone-viewport { border-radius: 29px; }
        }
      `}</style>
    </div>
  );
}
