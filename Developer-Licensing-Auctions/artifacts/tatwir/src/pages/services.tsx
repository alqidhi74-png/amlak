import { useState } from "react";
import { useLocation } from "wouter";
import { Screen } from "@/components/shell";
import { VisitorLicenseCatalog } from "@/components/visitor-license-catalog";
import { useAuthSession } from "@/lib/auth";
import { usePrototypeSession } from "@/lib/prototype-session";

function readInitialFilter(): "الكل" | "التراخيص" | "التصاريح" {
  const kind = new URLSearchParams(window.location.search).get("kind");
  if (kind === "license") return "التراخيص";
  if (kind === "permit") return "التصاريح";
  return "الكل";
}

export default function Services() {
  const [, setLocation] = useLocation();
  const session = useAuthSession();
  const prototypeSession = usePrototypeSession();
  const isSignedIn = Boolean(session.data?.user || prototypeSession);
  const [selectedServiceId, setSelectedServiceId] = useState<string | null>(null);

  return (
    <Screen tabs back={isSignedIn ? "/licenses" : "/"} caption="التراخيص والتصاريح">
      <VisitorLicenseCatalog
        initialFilter={readInitialFilter()}
        selectedServiceId={selectedServiceId}
        onSelectedServiceIdChange={setSelectedServiceId}
        onApply={(serviceId) =>
          setLocation(
            isSignedIn
              ? `/services/${serviceId}/apply`
              : `/sign-in?returnTo=${encodeURIComponent(`/services/${serviceId}/apply`)}`,
          )
        }
        applyLabel={isSignedIn ? "ابدأ الخدمة" : "تسجيل الدخول للتقديم"}
      />
    </Screen>
  );
}
