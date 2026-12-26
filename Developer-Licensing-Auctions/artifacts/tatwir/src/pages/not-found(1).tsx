import { Link } from "wouter";
import { Screen, SealIcon } from "@/components/shell";

export default function NotFound() {
  return (
    <Screen back="/">
      <div className="ls-empty" style={{ marginTop: 20 }}>
        <SealIcon />
        <h3>الصفحة غير موجودة</h3>
        <p>ربما تغيّر الرابط أو لم يعد متاحاً.</p>
      </div>
      <Link href="/" className="ls-primary" data-testid="link-home">العودة إلى الرئيسية</Link>
    </Screen>
  );
}
