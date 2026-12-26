---
name: Company account entry experience
description: User-defined entry screen and brand reference for the company developer account.
---

For the company real-estate developer experience, assume the company account already exists. After login, show the authenticated homepage with access to «التراخيص» and «المزادات وحق الانتفاع».

**Why:** The user clarified that successful sign-in should open the homepage, not the requests page.

**How to apply:** Keep the authenticated homepage accessible at `/`; route to a specific application only when sign-in started from that protected service action. Keep subsequent designs consistent with the approved navy-and-gold identity.

The welcome choice page is the first page for signed-out visitors. It offers sign-in, account creation, and guest browsing. Guest browsing opens the public landing page; sign-in opens the authenticated homepage unless returning to a protected action.

**Why:** The user explicitly requested a welcome screen and clarified that sign-in should open the homepage.

**How to apply:** Show the welcome screen at `/` only for signed-out users; render the authenticated landing page at `/` for signed-in users. Keep `/guest` public and browse-only, and use a valid return destination only when sign-in began from a protected action.

The visitor homepage uses a compact phone-first navy/gold/ivory design with four compact service cards in two columns and «اقترح مشروعك» centered beneath them. Service browsing is public; protected actions open the existing sign-in/register gate.

**Why:** The user asked to center «اقترح مشروعك», reduce the service-card sizes, and change the card typography.

**How to apply:** Keep the centered text-only إعمار header, left-side notifications, five requested service categories, compact system typography in service cards, three-item bottom navigation, existing project assets/data, and no large footer/search/account icon. Keep licenses/permits and sale/usufruct auction browsing grouped for guests without inventing service facts.

Visitors can open each licensed off-plan project to view its description, location, photos, and published unit details; applying for a unit still requires sign-in.

**Why:** The user explicitly asked for each project card to open a detailed project view and supplied the Nawa details as the content reference.

**How to apply:** Show only project facts present in the supplied project data. Keep project browsing public while gating application actions behind sign-in.

Project maps must distinguish an area-level search from an exact project pin.

**Why:** The supplied Nawa details identify Al Khoudh but do not provide exact project coordinates.

**How to apply:** Use a provided coordinate or address for a precise marker; otherwise show the named area and label the result as approximate.

The platform name is «إعمار», replacing «تطوير»; retain the supplied reference's navy-and-gold visual identity.

**Why:** The user explicitly renamed the platform from تطوير to إعمار.

**How to apply:** Use «إعمار» in the app's visible branding and platform copy. Keep «منصة تطوير» only when explicitly referring to the official source site or its published service details.

The developer name in the company phone designs is «سما للتطوير العقاري», replacing «ركاز للتطوير العقاري».

**Why:** The user specified and corrected the replacement name for the developer.

**How to apply:** Use the exact name in company-branded mockup labels; keep distinct sample project names unchanged unless the user asks to rename them.

The platform has an account-verification process.

**Why:** The user confirmed that verification exists when discussing the «حساب موثّق» badge.

**How to apply:** Retain the verified badge for a verified company account; do not assume every registered account has completed verification.

Sign-in uses commercial register number and password for Oman organizations (and email/password for accounts without an Oman commercial register), backed by local hashed passwords and HttpOnly session cookies. Clerk is retained only to verify the email address during registration. Keep passwords only in short-lived component memory and never send the user's real password to Clerk.

**Why:** The user approved replacing Clerk sign-in with commercial-register and password sign-in, and approved keeping Clerk solely for email verification after declining an external email connector.

**How to apply:** Verify the registration email via Clerk using a separate random verification-only password, then create the local account and clear the verification session. Company access still requires trusted operator assignment; never auto-link from commercial register number, email domain, or user-entered company data. Keep civil-ID lookup synthetic and local.

Opening licenses must offer both tracking existing applications and requesting a new license for another activity.

**Why:** The user explicitly requested both paths, using tatwir.om as the service reference.

**How to apply:** Do not make the licenses section tracking-only. Distinguish activity licenses, project licenses, and permits; verify service names against official sources.

License applications must show requirements and terms, collect the required documents and consent, then send the application; remove the draft workflow.

**Why:** The user explicitly replaced saving a draft with completing and submitting the application.

**How to apply:** Keep this flow in future designs. Preserve verified official terms. Explain prototype limitations in handoff chat rather than adding repeated warnings inside the interface.

Previous applications must show their current department and every stage through license issuance, with notifications on submission, each stage transition, and completion.

**Why:** The user explicitly requested department-level tracking and phone notifications throughout the application journey.

**How to apply:** Keep tracking, history, and notification destinations consistent for each request. Real agency updates and background push delivery require authorized integrations; do not imply those are connected.

Remove labels such as «صورة توضيحية», «للعرض فقط», and warnings about not sending to government from the design interfaces.

**Why:** The user explicitly requested removing these phrases everywhere.

**How to apply:** Keep product screens free of repeated prototype disclaimers, while accurately explaining integration limits in delivery messages.

Present all app pages as consistent phone-sized previews with scrolling inside the device, rather than stretching each frame to the full content height.

**Why:** The user requested that all pages look as though they are on a phone.

**How to apply:** Preserve accessible scrolling for long content. When a full-content image is requested, export it separately rather than changing the phone presentation.

For saved, shareable designs, the user selected an interactive file rather than a static image so the recipient can scroll.

**Why:** The user wants scrolling to remain available after saving the design.

**How to apply:** Deliver a self-contained HTML export for this use case; do not substitute a screenshot.

The company journey also includes investment opportunities and auctions; use Tatwir's official processes and published fees as the reference.

**Why:** The user explicitly requested the company perspective and exact Tatwir bidding steps and fees, not a generic auction flow.

**How to apply:** Distinguish highest-price usufruct bidding from technically and financially evaluated investment offers and fixed-fee «اختر واستثمر». Do not invent opportunity-specific charges or treat different service fee descriptions as one cumulative invoice. Verify those details from the particular listing or its conditions.

The company page should show company-owned projects and previously issued licenses, linking project-specific licenses to their project and separating company-level licenses. Show a renewal reminder before a license expires.

**Why:** The user explicitly requested an overview of owned projects, their existing licenses, and advance renewal alerts.

**How to apply:** Keep project ownership and license scope clear across the company page, license history, and notifications.

Service access follows a guest-versus-member boundary: guests may browse public information, while institutions with an active annual subscription may submit under each service's published requirements. The ministry service center reviews the request and documents. Do not invent per-service grants, electronic approvals, or payment states not supported by the official guide.

**Why:** The user clarified that service-specific conditions come from the official guide, not a new platform permissions matrix, and that review remains with the ministry service center.

**How to apply:** Keep public browsing read-only. Use the real authenticated session and trusted company membership for protected actions, and enforce annual-subscription eligibility only from a persisted, verified subscription status. Do not infer it from a company-verification badge or a client-side plan choice.

The company service catalog includes the eight listed development services and also exposes registration certificates for companies/institutions and banks/financing institutions under permits.

**Why:** The user clarified that both registration-certificate services must appear in the permits catalog and set their app fees to 1,000 OMR for banks/financing institutions and 500 OMR for companies/institutions.

**How to apply:** Use official sources for descriptions and requirements, but display the user-configured app fees above for these two services. Keep them classified as permits, remove «شهادة» from the bank-service title, and place both registration services at the end, with bank registration immediately before company/institution registration; do not invent processing times or attachment requirements. For «ترخيص ممارسة تطوير عقاري», only «الترخيص البلدي للنشاط» is uploaded in the portal; trade activity and financial capacity remain eligibility conditions, not required attachments.

The local advertising-permit journey uses linked temporary company and project data until API integration. A selected commercial register determines its organization and project list; only projects with an approved development license, building permit, and open escrow account are eligible. Cadastral numbers filter linked projects, and unit counts come from the selected project.

**Why:** The user approved temporary linked fixtures so the full advertising-permit journey can be tested before its API is available.

**How to apply:** Keep this fixture replaceable by a future API response. Preserve the five steps and require only one PDF containing all planned marketing designs. Leave the six phase-specific unit-count inputs blank and require every entered nonnegative integer to equal its licensed count.

The homepage «المشاريع» tile opens company project management; «حسابي» stays compact and links to a dedicated list/detail/add flow for company assets, and each project must link to one of that company's saved assets.

**Why:** The user replaced the «البيع على الخارطة» tile with «المشاريع», asked to manage assets in the account area, and supplied the project's registration flow.

**How to apply:** Keep the account home limited to company identity, the five account destinations, and sign-out. Keep asset listing, details, and creation on separate account subpages. Keep projects company-scoped and feed its saved assets and projects into the real-estate project-license wizard. Until a trusted API is connected, treat saved records as local prototype data and do not claim official registry checks or file uploads.

Sign-in, account creation, and registration checkout are simulations. Sign-in accepts a valid email or phone plus password; registration does not create a real account or call Clerk/backend account APIs. The annual plan remains displayed at 100 OMR, but no real payment, invoice, or subscription is created.

**Why:** The user clarified that both sign-in and account creation should be simulated rather than real.

**How to apply:** Keep registration identity details and passwords in memory only. Use a boolean local demo-session marker to survive refresh; never persist entered email, phone, identity numbers, password, or card details. Clear the marker on sign-out. Visa details are never sent or stored, and simulated registration must not grant server-side company access.

The «الطلبات» bottom tab is for tracking submitted requests only; service browsing and applications stay under the homepage tab.

**Why:** The user clarified that the requests tab is only for status tracking.

**How to apply:** Keep `/services` under the homepage navigation state.
