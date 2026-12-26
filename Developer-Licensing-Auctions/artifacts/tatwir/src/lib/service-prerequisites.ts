export const SERVICE_APPLICATION_ORDER = [
  "practice",
  "project",
  "advertising",
  "local-display",
  "escrow-license",
  "international-display",
  "international-no-sale",
  "banks-financing-registration",
  "companies-institutions-registration",
] as const;

export type ServiceSubmissionEvidence = {
  serviceId: string;
  submitted: boolean;
  status?: string;
  requestHref?: string;
};

export type ServicePrerequisite = {
  serviceId: string;
  request?: ServiceSubmissionEvidence;
};

export function getPrototypeRequestSubmissionEvidence(request: {
  id: string;
  serviceId: string;
  status: string;
}): ServiceSubmissionEvidence[] {
  const isDraft = request.status === "مسودة";
  return [{
    serviceId: request.serviceId,
    submitted: !isDraft,
    status: request.status,
    requestHref: isDraft
      ? `/services/${encodeURIComponent(request.serviceId)}/apply?draftId=${encodeURIComponent(request.id)}`
      : `/applications/${encodeURIComponent(request.id)}`,
  }];
}

export function getPreviousServiceId(serviceId: string): string | undefined {
  const index = SERVICE_APPLICATION_ORDER.indexOf(serviceId as (typeof SERVICE_APPLICATION_ORDER)[number]);
  return index > 0 ? SERVICE_APPLICATION_ORDER[index - 1] : undefined;
}

export function getPreviousServiceIds(serviceId: string): string[] {
  const index = SERVICE_APPLICATION_ORDER.indexOf(serviceId as (typeof SERVICE_APPLICATION_ORDER)[number]);
  return index > 0 ? SERVICE_APPLICATION_ORDER.slice(0, index) : [];
}

export function getUnsubmittedPreviousServices(
  serviceId: string,
  evidence: readonly ServiceSubmissionEvidence[],
): ServicePrerequisite[] {
  return getPreviousServiceIds(serviceId).flatMap((previousServiceId) => {
    const previousRequests = evidence.filter((item) => item.serviceId === previousServiceId);
    if (previousRequests.some((item) => item.submitted)) return [];
    const request = previousRequests[0];
    return [{ serviceId: previousServiceId, ...(request ? { request } : {}) }];
  });
}
