import { useMemo, useState } from "react";
import { useLocation } from "wouter";
import { Screen } from "@/components/shell";
import { VisitorLicenseCatalog } from "@/components/visitor-license-catalog";
import { useAuthSession } from "@/lib/auth";
import { usePrototypeSession } from "@/lib/prototype-session";
import { getListApplicationsQueryKey, useListApplications } from "@workspace/api-client-react";
import {
  getPrototypeRequestSubmissionEvidence,
  getUnsubmittedPreviousServices,
  type ServiceSubmissionEvidence,
} from "@/lib/service-prerequisites";
import { useDeveloperPrototypeState } from "@/lib/developer-prototype-store";
import { visitorLicenseServices } from "@/components/visitor-license-catalog";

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
  const developerState = useDeveloperPrototypeState();
  const isSignedIn = Boolean(session.data?.user || prototypeSession);
  const [selectedServiceId, setSelectedServiceId] = useState<string | null>(null);
  const applicationsQuery = useListApplications({
    query: {
      queryKey: getListApplicationsQueryKey(),
      enabled: Boolean(session.data?.user && !prototypeSession),
      staleTime: 0,
      refetchOnMount: "always",
    },
  });
  const submissionEvidence: ServiceSubmissionEvidence[] = useMemo(() => {
    if (prototypeSession) {
      return [
        ...developerState.requests.flatMap(getPrototypeRequestSubmissionEvidence),
        ...prototypeSession.applications.map((application) => ({
          serviceId: application.serviceId,
          submitted: true,
          status: application.status,
          requestHref: "/licenses",
        })),
      ];
    }
    return (applicationsQuery.data ?? []).map((application) => ({
      serviceId: application.serviceId,
      submitted: true,
      status: application.status,
      requestHref: `/applications/${encodeURIComponent(application.id)}`,
    }));
  }, [applicationsQuery.data, developerState.requests, prototypeSession]);
  const prerequisitesByService = useMemo(
    () => Object.fromEntries(visitorLicenseServices.map((service) => [
      service.id,
      getUnsubmittedPreviousServices(service.id, submissionEvidence),
    ])),
    [submissionEvidence],
  );

  return (
    <Screen tabs back={isSignedIn ? "/licenses" : "/"} caption="التراخيص والتصاريح">
      <VisitorLicenseCatalog
        initialFilter={readInitialFilter()}
        selectedServiceId={selectedServiceId}
        onSelectedServiceIdChange={setSelectedServiceId}
        prerequisitesByService={prerequisitesByService}
        prerequisiteCheckEnabled={isSignedIn}
        prerequisiteCheckLoading={Boolean(session.data?.user && !prototypeSession && applicationsQuery.isFetching)}
        prerequisiteCheckError={Boolean(session.data?.user && !prototypeSession && applicationsQuery.isError)}
        onRetryPrerequisiteCheck={() => applicationsQuery.refetch()}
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
