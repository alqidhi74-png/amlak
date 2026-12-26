import { useEffect, useState } from "react";
import { LicenseServices } from "./LicenseServices";
import { InvestmentOpportunities } from "./InvestmentOpportunities";
import { PhoneShell } from "./_shared/PhoneShell";
import { TatwirAssistant } from "./_shared/TatwirAssistant";
import { CompanyPortfolio } from "./_shared/CompanyPortfolio";
import { NotificationBell, NotificationCenter, PhoneNoticeBanner } from "./_shared/LicenseFlowUI";

type ServiceKey = "licenses" | "auctions" | null;
const licenseServicePhotos = [
  "/Developer-Licensing-Auctions/artifacts/tatwir/dist/public/images/company-license-residential.jpg",
  "/Developer-Licensing-Auctions/artifacts/tatwir/dist/public/images/company-license-villas.jpg",
  "/Developer-Licensing-Auctions/artifacts/tatwir/dist/public/images/company-license-city.jpg",
];
const investmentServicePhotos = [
  "/Developer-Licensing-Auctions/artifacts/tatwir/dist/public/images/company-investment-coast.jpg",
  "/Developer-Licensing-Auctions/artifacts/tatwir/dist/public/images/company-investment-mountains.jpg",
  "/Developer-Licensing-Auctions/artifacts/tatwir/dist/public/images/company-investment-urban.jpg",
];
const headerPhotos = [
  "/Developer-Licensing-Auctions/artifacts/tatwir/dist/public/images/tatwir-business-district.jpg",
  "/Developer-Licensing-Auctions/artifacts/tatwir/dist/public/images/tatwir-muscat-residences.jpg",
  "/Developer-Licensing-Auctions/artifacts/tatwir/dist/public/images/tatwir-oman-project.jpg",
];

export function CompanyLicenses() {
  const [activeService, setActiveService] = useState<ServiceKey>(null);
  const [activeTab, setActiveTab] = useState("التراخيص");
  const [servicePhotoIndex, setServicePhotoIndex] = useState(0);
  const [headerPhotoIndex, setHeaderPhotoIndex] = useState(0);
  const [previousHeaderPhotoIndex, setPreviousHeaderPhotoIndex] = useState<number | null>(null);
  const [headerPhotoSliding, setHeaderPhotoSliding] = useState(false);
  const [showLicenseHub, setShowLicenseHub] = useState(false);
  const [showInvestment, setShowInvestment] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [openRequestId, setOpenRequestId] = useState<string | null>(null);
  const [openLicenseId, setOpenLicenseId] = useState<string | null>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      setServicePhotoIndex((current) => (current + 1) % licenseServicePhotos.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      setPreviousHeaderPhotoIndex(reduceMotion ? null : headerPhotoIndex);
      setHeaderPhotoSliding(!reduceMotion);
      setHeaderPhotoIndex((current) => (current + 1) % headerPhotos.length);
    }, 5000);
    return () => window.clearTimeout(timer);
  }, [headerPhotoIndex]);

  useEffect(() => {
    if (!headerPhotoSliding) return;
    const timer = window.setTimeout(() => {
      setPreviousHeaderPhotoIndex(null);
      setHeaderPhotoSliding(false);
    }, 1050);
    return () => window.clearTimeout(timer);
  }, [headerPhotoSliding, headerPhotoIndex]);

  if (showLicenseHub) {
    return <PhoneShell><LicenseServices embedded initialRequestId={openRequestId} initialLicenseId={openLicenseId} onBack={() => { setShowLicenseHub(false); setOpenRequestId(null); setOpenLicenseId(null); }} /></PhoneShell>;
  }
  if (showInvestment) {
    return <PhoneShell><InvestmentOpportunities embedded onBack={() => setShowInvestment(false)} /></PhoneShell>;
  }
  const openRequest = (id: string) => { setOpenRequestId(id); setOpenLicenseId(null); setShowLicenseHub(true); setNotificationOpen(false); };
  const openLicense = (id?: string) => { setOpenLicenseId(id ?? null); setOpenRequestId(null); setShowLicenseHub(true); setNotificationOpen(false); };

  const closeDialog = () => setActiveService(null);

  return (
    <PhoneShell>
    <main className="dhaman-screen" dir="rtl" lang="ar">
      <style>{`
        .dhaman-screen {
          --navy: #081b3d;
          --navy-2: #102851;
          --gold: #d6ad58;
          --gold-bright: #f0cf7b;
          --ivory: #f8f3e9;
          --paper: #fffdf8;
          --ink: #14233c;
          --muted: #758095;
          position: relative;
          width: 100%;
          height: 100%;
          min-height: 0;
          display: flex;
          flex-direction: column;
          overflow: hidden;
          color: var(--ink);
          background:
            radial-gradient(ellipse at 92% 37%, rgba(229, 205, 157, .20), transparent 29%),
            linear-gradient(180deg, #f7f1e7 0%, #fbf8f2 49%, #f5efe4 100%);
          font-family: 'IBM Plex Sans Arabic', sans-serif;
          -webkit-font-smoothing: antialiased;
        }
        .dhaman-screen * { box-sizing: border-box; }
        .dhaman-status {
          flex: none;
          height: 32px;
          padding: 8px 24px 0;
          display: flex;
          align-items: center;
          justify-content: space-between;
          position: relative;
          z-index: 2;
          color: #fff9ed;
          background: var(--navy);
          font: 600 11px/1 'IBM Plex Sans Arabic', sans-serif;
          letter-spacing: .02em;
        }
        .dhaman-status-icons { display: flex; gap: 6px; align-items: center; }
        .dhaman-status-icons svg { width: 14px; height: 14px; }
        .dhaman-header {
          flex: none;
          height: 136px;
          padding: 8px 21px 12px;
          position: relative;
          overflow: hidden;
          color: #fffaf1;
          background: #0a1d3d;
        }
        .dhaman-header-image {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          display: block;
          object-fit: cover;
          object-position: center 56%;
          opacity: 1;
          will-change: transform;
        }
        .dhaman-header-image.is-entering {
          z-index: 0;
          animation: dhaman-header-enter 1s cubic-bezier(.22,.61,.36,1) both;
        }
        .dhaman-header-image.is-leaving {
          z-index: 0;
          animation: dhaman-header-leave 1s cubic-bezier(.22,.61,.36,1) both;
        }
        .dhaman-header-scrim {
          position: absolute;
          inset: 0;
          z-index: 1;
          background:
            linear-gradient(90deg, rgba(5,18,40,.20), rgba(8,26,55,.08) 47%, rgba(5,18,40,.20)),
            linear-gradient(180deg, rgba(7,23,49,.35), rgba(7,23,49,.10) 50%, rgba(7,23,49,.55));
          pointer-events: none;
        }
        .dhaman-header::after {
          content: "";
          position: absolute;
          width: 188px;
          height: 180px;
          top: -106px;
          left: -49px;
          border: 1px solid rgba(224, 185, 100, .25);
          border-radius: 50%;
          box-shadow: 0 0 0 10px rgba(224,185,100,.025), 0 0 0 20px rgba(224,185,100,.025);
          pointer-events: none;
        }
        .dhaman-ribbon {
          position: absolute;
          width: 156px;
          height: 45px;
          top: -11px;
          left: -42px;
          transform: rotate(-34deg);
          border-top: 2px solid #f2d485;
          border-bottom: 1px solid rgba(215,171,76,.75);
          opacity: .95;
        }
        .dhaman-header-row {
          position: relative;
          z-index: 2;
          display: flex;
          align-items: center;
          justify-content: space-between;
          height: 46px;
        }
        .dhaman-brand {
          display: flex;
          flex-direction: column;
          align-items: center;
          line-height: 1.12;
        }
        .dhaman-brand-lockup { display: flex; gap: 7px; align-items: center; }
        .dhaman-brand-name {
          font-family: 'Noto Naskh Arabic', serif;
          font-size: 24px;
          font-weight: 700;
          letter-spacing: -.04em;
        }
        .dhaman-brand-sub {
          margin-top: 2px;
          font-size: 9px;
          font-weight: 500;
          color: #e9e2d5;
          letter-spacing: .01em;
        }
        .dhaman-mark {
          display: flex;
          height: 28px;
          gap: 3px;
          align-items: flex-end;
          transform: skewY(-12deg);
        }
        .dhaman-mark i { display: block; width: 7px; border-radius: 2px 2px 0 0; background: linear-gradient(90deg,#b88734,#f2d487); }
        .dhaman-mark i:nth-child(1) { height: 18px; }
        .dhaman-mark i:nth-child(2) { height: 25px; }
        .dhaman-mark i:nth-child(3) { height: 21px; }
        .dhaman-icon-button {
          width: 34px;
          height: 34px;
          padding: 0;
          display: grid;
          place-items: center;
          color: #f6e3b1;
          border: 1px solid rgba(236, 213, 159, .46);
          border-radius: 50%;
          background: rgba(255,255,255,.045);
          cursor: pointer;
          transition: transform .2s ease, background .2s ease;
        }
        .dhaman-icon-button:active { transform: scale(.92); background: rgba(255,255,255,.12); }
        .dhaman-icon-button svg { width: 17px; height: 17px; }
        .dhaman-header-caption {
          position: relative;
          z-index: 2;
          margin-top: 8px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          color: #f1eee7;
          font-size: 11px;
        }
        .dhaman-header-caption strong { color: #f3d58f; font-weight: 600; }
        .dhaman-header-caption > span {
          padding: 3px 9px;
          border: 1px solid rgba(243,213,143,.28);
          border-radius: 7px;
          background: rgba(8,27,61,.54);
          color: #fff;
          font: 700 12px/1.45 'IBM Plex Sans Arabic', sans-serif;
          white-space: nowrap;
          text-shadow: 0 1px 3px rgba(0,0,0,.45);
        }
        .dhaman-content {
          flex: 1;
          min-height: 0;
          overflow-y: auto;
          overscroll-behavior: contain;
          scrollbar-width: none;
          position: relative;
          z-index: 1;
          margin-top: -1px;
           padding: 17px 20px 21px;
        }
        .dhaman-content::-webkit-scrollbar { display: none; }
        .dhaman-welcome {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
           margin-bottom: 16px;
          animation: dhaman-rise .55s both;
        }
        .dhaman-eyebrow {
          display: flex;
          align-items: center;
          gap: 7px;
          color: #8b7549;
          font-size: 10px;
          font-weight: 600;
          letter-spacing: .02em;
        }
        .dhaman-eyebrow::before { content: ""; width: 17px; height: 1px; background: var(--gold); }
        .dhaman-welcome h1 {
          margin: 5px 0 3px;
          color: var(--navy);
          font: 700 31px/1.2 'Noto Naskh Arabic', serif;
          letter-spacing: -.025em;
        }
        .dhaman-developer-name { margin: 0 0 4px; color: var(--navy); font: 700 19px/1.4 'Noto Naskh Arabic', serif; white-space: nowrap; }
        .dhaman-welcome p { margin: 0; color: #737d8d; font-size: 11px; }
        .dhaman-company-seal {
          width: 48px;
          height: 48px;
          display: grid;
          place-items: center;
          border: 1px solid rgba(184, 145, 70, .42);
          border-radius: 16px 16px 16px 5px;
          color: #b58b3e;
          background: linear-gradient(145deg, #fffaf0, #eee2ca);
          box-shadow: 0 4px 14px rgba(30, 39, 56, .07);
        }
        .dhaman-company-seal svg { width: 24px; height: 24px; }
        .dhaman-overview {
          min-height: 65px;
          padding: 11px 14px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          position: relative;
          overflow: hidden;
          border: 1px solid rgba(197, 164, 98, .3);
          border-radius: 14px;
          background: rgba(255,253,248,.78);
          box-shadow: 0 5px 16px rgba(27, 42, 63, .045);
          animation: dhaman-rise .58s .06s both;
        }
        .dhaman-overview::after {
          content: "";
          position: absolute;
          left: 74px;
          top: -42px;
          width: 108px;
          height: 110px;
          border: 1px solid rgba(192, 157, 88, .16);
          border-radius: 50%;
        }
        .dhaman-overview-label { color: #7b8492; font-size: 10px; }
        .dhaman-overview-value { margin-top: 1px; color: var(--navy); font-size: 13px; font-weight: 700; white-space: nowrap; }
        .dhaman-section-heading {
          display: flex;
          align-items: end;
          justify-content: space-between;
          margin: 21px 0 11px;
          animation: dhaman-rise .6s .12s both;
        }
        .dhaman-section-heading h2 {
          margin: 0;
          color: var(--navy);
          font: 700 18px/1.4 'Noto Naskh Arabic', serif;
        }
        .dhaman-section-heading p { margin: 2px 0 0; color: #828a96; font-size: 10px; white-space: nowrap; }
        .dhaman-section-count { color: #9b824d; font: 500 10px/1 'IBM Plex Sans Arabic', sans-serif; }
        .dhaman-service-list { display: grid; gap: 10px; }
        .dhaman-service {
          width: 94%;
          margin-inline: auto;
          min-height: 128px;
          padding: 14px 15px 12px;
          display: flex;
          position: relative;
          overflow: hidden;
          text-align: right;
          border-radius: 17px;
          cursor: pointer;
          transition: transform .22s ease, box-shadow .22s ease, border-color .22s ease;
          animation: dhaman-rise .62s both;
          -webkit-tap-highlight-color: transparent;
        }
        .dhaman-service:active { transform: scale(.985); }
        .dhaman-service:focus-visible { outline: 3px solid rgba(190,148,61,.75); outline-offset: 3px; }
        @media (hover: hover) {
          .dhaman-service:hover { transform: translateY(-2px); }
          .dhaman-service-primary:hover { box-shadow: 0 11px 23px rgba(8,27,61,.22), inset 0 1px 0 rgba(255,255,255,.08); }
          .dhaman-service-secondary:hover { border-color: rgba(177,137,61,.66); box-shadow: 0 10px 21px rgba(35,45,59,.10); }
        }
        .dhaman-service-primary {
          color: #fffaf0;
          border: 1px solid rgba(227, 196, 123, .68);
          background: linear-gradient(112deg, #091b3a 2%, #122e59 79%, #0e254a 100%);
          box-shadow: 0 8px 19px rgba(8, 27, 61, .17), inset 0 1px 0 rgba(255,255,255,.08);
          animation-delay: .18s;
        }
        .dhaman-service-primary::before {
          content: "";
          position: absolute;
          width: 170px;
          height: 90px;
          left: -54px;
          top: -48px;
          transform: rotate(-28deg);
          border-top: 1px solid rgba(241, 208, 127, .82);
          border-bottom: 1px solid rgba(241, 208, 127, .36);
          box-shadow: 0 8px 0 -7px rgba(241,208,127,.3);
        }
        .dhaman-service-primary::after {
          content: "";
          position: absolute;
          width: 126px;
          height: 126px;
          left: 53px;
          bottom: -89px;
          border: 1px solid rgba(236, 199, 119, .14);
          border-radius: 50%;
          box-shadow: 0 0 0 11px rgba(236,199,119,.035), 0 0 0 22px rgba(236,199,119,.025);
        }
        .dhaman-service-secondary {
          min-height: 119px;
          color: var(--navy);
          border: 1px solid rgba(197, 164, 98, .36);
          background: linear-gradient(110deg, rgba(255,253,248,.96), rgba(246,238,220,.93));
          box-shadow: 0 7px 17px rgba(35, 45, 59, .06);
          animation-delay: .24s;
        }
        .dhaman-service-secondary::before {
          content: "";
          position: absolute;
          width: 140px;
          height: 38px;
          left: -45px;
          top: 4px;
          transform: rotate(-33deg);
          border-top: 1px solid rgba(192, 148, 59, .45);
          border-bottom: 1px solid rgba(192, 148, 59, .18);
        }
        .dhaman-service-copy { position: relative; z-index: 1; flex: 1; }
        .dhaman-service-photo {
          position: absolute;
          left: 0;
          top: 0;
          width: 35%;
          height: 100%;
          margin: 0;
          display: block;
          border-radius: 0;
          object-fit: cover;
          object-position: center 55%;
          border: 0;
          opacity: 0;
          clip-path: inset(0 0 0 100%);
          transform: scale(1.16) translateX(12px);
          filter: blur(5px) saturate(.78);
          transition:
            clip-path 1.1s cubic-bezier(.16, 1, .3, 1),
            opacity .65s ease,
            transform 1.35s cubic-bezier(.16, 1, .3, 1),
            filter .9s ease;
          will-change: clip-path, opacity, transform, filter;
          pointer-events: none;
        }
        .dhaman-service-photo.is-active {
          opacity: .9;
          clip-path: inset(0);
          transform: scale(1.025) translateX(0);
          filter: blur(0) saturate(1.08);
        }
        .dhaman-service-copy { padding-left: 37%; }
        .dhaman-service-primary .dhaman-service-photo { object-position: 58% center; }
        .dhaman-service-secondary .dhaman-service-photo { object-position: 64% center; }
        .dhaman-service-secondary .dhaman-service-photo.is-active { opacity: .94; }
        .dhaman-service-topline {
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        .dhaman-service-category { color: #e1c579; font-size: 16px; font-weight: 700; white-space: nowrap; flex-shrink: 0; }
        .dhaman-service-secondary .dhaman-service-category { color: #96733a; }
        .dhaman-service-icon {
          width: 35px;
          height: 35px;
          display: grid;
          place-items: center;
          color: #f1d287;
          border: 1px solid rgba(226, 194, 119, .43);
          border-radius: 11px;
          background: rgba(255,255,255,.06);
        }
        .dhaman-service-secondary .dhaman-service-icon {
          color: #a7813c;
          border-color: rgba(176, 137, 68, .3);
          background: rgba(255,255,255,.52);
        }
        .dhaman-service-icon svg { width: 20px; height: 20px; }
        .dhaman-service h3 {
          margin: 7px 0 1px;
          font: 700 18px/1.32 'Noto Naskh Arabic', serif;
          letter-spacing: -.02em;
        }
        .dhaman-service-primary h3 { font-size: 15px; }
        .dhaman-service-description { color: rgba(245, 239, 224, .74); font-size: 10px; }
        .dhaman-service-secondary .dhaman-service-description { color: #727c8b; }
        .dhaman-service-bottom {
          margin-top: 9px;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        .dhaman-service-meta { display: flex; gap: 8px; align-items: center; color: rgba(251,246,235,.75); font-size: 9px; }
        .dhaman-service-secondary .dhaman-service-meta { color: #7b8290; }
        .dhaman-meta-dot { width: 3px; height: 3px; border-radius: 50%; background: var(--gold); }
        .dhaman-arrow {
          width: 25px;
          height: 25px;
          display: grid;
          place-items: center;
          border-radius: 50%;
          color: var(--navy);
          background: linear-gradient(135deg, #f3dc9b, #c99d4d);
          transition: transform .2s ease;
        }
        .dhaman-service-secondary .dhaman-arrow { color: #fffaf0; background: var(--navy-2); }
        .dhaman-service:hover .dhaman-arrow { transform: translateX(-3px); }
        .dhaman-arrow svg { width: 13px; height: 13px; }
        .dhaman-note {
          margin-top: 18px;
          padding: 0 2px;
          display: flex;
          align-items: center;
          gap: 8px;
          color: #8a8c8d;
          font-size: 9px;
          animation: dhaman-rise .65s .3s both;
        }
        .dhaman-note svg { width: 15px; height: 15px; color: #aa8846; flex: none; }
        .dhaman-footer {
          flex: none;
          position: relative;
          z-index: 3;
          bottom: 0;
          left: 0;
          width: 100%;
          padding: 17px 23px calc(13px + env(safe-area-inset-bottom));
          min-height: 84px;
          display: flex;
          align-items: center;
          justify-content: space-around;
          color: #e8eaf0;
          border-radius: 23px 23px 0 0;
          background: linear-gradient(110deg, #081a39, #102951 70%, #0c2043);
          box-shadow: 0 -7px 22px rgba(15, 30, 53, .14);
        }
        .dhaman-footer::before {
          content: "";
          position: absolute;
          right: 24px;
          top: 0;
          width: 110px;
          height: 2px;
          border-radius: 0 0 4px 4px;
          background: linear-gradient(90deg, transparent, #e4c271, transparent);
        }
        .dhaman-tab {
          min-width: 67px;
          padding: 4px 7px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 4px;
          border: 0;
          color: #d8dce4;
          background: transparent;
          font: 500 9px/1.2 'IBM Plex Sans Arabic', sans-serif;
          cursor: pointer;
          transition: color .2s ease, transform .2s ease;
        }
        .dhaman-tab:active { transform: scale(.94); }
        .dhaman-tab svg { width: 19px; height: 19px; }
        .dhaman-tab-active { color: #f1d48f; }
        .dhaman-tab-active::before {
          content: "";
          position: absolute;
          width: 42px;
          height: 25px;
          margin-top: -3px;
          border-radius: 10px;
          background: rgba(213, 174, 93, .11);
        }
        .dhaman-tab span, .dhaman-tab svg { position: relative; z-index: 1; }
        .dhaman-home-indicator {
          position: absolute;
          left: 50%;
          bottom: 4px;
          width: 104px;
          height: 3px;
          transform: translateX(-50%);
          border-radius: 4px;
          background: rgba(255,255,255,.82);
        }
        .dhaman-dialog-backdrop {
          position: absolute;
          inset: 0;
          z-index: 10;
          display: grid;
          align-items: end;
          background: rgba(6, 20, 43, .42);
          animation: dhaman-fade .18s ease both;
          overflow-y: auto;
          overscroll-behavior: contain;
        }
        .dhaman-dialog {
          max-height: calc(100% - 20px);
          overflow-y: auto;
          width: 100%;
          padding: 10px 23px calc(27px + env(safe-area-inset-bottom));
          border-radius: 23px 23px 0 0;
          background: var(--paper);
          box-shadow: 0 -10px 30px rgba(3, 17, 39, .18);
          animation: dhaman-sheet .25s ease both;
        }
        .dhaman-dialog-handle { width: 37px; height: 4px; margin: 0 auto 18px; border-radius: 5px; background: #d8d3c9; }
        .dhaman-dialog-kicker { color: #9a7b40; font-size: 10px; }
        .dhaman-dialog h2 { margin: 3px 0 6px; color: var(--navy); font: 700 21px/1.45 'Noto Naskh Arabic', serif; }
        .dhaman-dialog p { margin: 0 0 18px; color: #737d8b; font-size: 12px; line-height: 1.8; }
        .dhaman-dialog-action {
          width: 100%;
          min-height: 44px;
          border: 1px solid #c49b50;
          border-radius: 12px;
          color: #fff9ec;
          background: var(--navy);
          font: 600 12px 'IBM Plex Sans Arabic', sans-serif;
          cursor: pointer;
        }
        @media (prefers-reduced-motion: reduce) {
          .dhaman-screen *, .dhaman-screen *::before, .dhaman-screen *::after {
            animation-duration: .01ms !important;
            transition-duration: .01ms !important;
          }
        }
        @keyframes dhaman-rise { from { opacity: 0; transform: translateY(9px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes dhaman-fade { from { opacity: 0; } to { opacity: 1; } }
        @keyframes dhaman-sheet { from { opacity: .7; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes dhaman-header-enter { from { transform: translateX(100%); } to { transform: translateX(0); } }
        @keyframes dhaman-header-leave { from { transform: translateX(0); } to { transform: translateX(-100%); } }
        @media (max-height: 760px) {
          .dhaman-content { padding-top: 12px; }
          .dhaman-welcome { margin-bottom: 11px; }
          .dhaman-section-heading { margin-top: 16px; }
          .dhaman-service { min-height: 118px; }
          .dhaman-service-secondary { min-height: 108px; }
        }
      `}</style>

      <div className="dhaman-status" aria-label="حالة الجهاز">
        <span>٩:٤١</span>
        <div className="dhaman-status-icons" aria-hidden="true">
          <svg viewBox="0 0 16 16" fill="none"><path d="M2 12V9m4 3V6m4 6V3m4 9V1.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" /></svg>
          <svg viewBox="0 0 18 16" fill="none"><path d="M2 5.5C5.7 2.2 12.3 2.2 16 5.5M4.5 8c2.2-2 6.8-2 9 0M7.2 10.7c.5-.5 3.1-.5 3.6 0M9 13.1h.01" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
          <svg viewBox="0 0 22 14" fill="none"><rect x="1" y="2" width="17" height="10" rx="2" stroke="currentColor" strokeWidth="1.4"/><path d="M20 5v4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/><rect x="3" y="4" width="11" height="6" rx="1" fill="currentColor"/></svg>
        </div>
      </div>

      <header className="dhaman-header">
        {previousHeaderPhotoIndex !== null && headerPhotoSliding && (
          <img className="dhaman-header-image is-leaving" src={headerPhotos[previousHeaderPhotoIndex]} alt="" aria-hidden="true" />
        )}
        <img
          className={`dhaman-header-image${headerPhotoSliding ? " is-entering" : ""}`}
          src={headerPhotos[headerPhotoIndex]}
          alt=""
          aria-hidden="true"
        />
        <span className="dhaman-header-scrim" aria-hidden="true" />
        <span className="dhaman-ribbon" aria-hidden="true" />
        <div className="dhaman-header-row">
          <button className="dhaman-icon-button" aria-label="الملف الشخصي" onClick={() => setActiveTab("حسابي")}>
            <svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="8" r="3.5" stroke="currentColor" strokeWidth="1.6"/><path d="M5 20c.7-3.1 3.2-4.7 7-4.7s6.3 1.6 7 4.7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>
          </button>
          <div className="dhaman-brand" aria-label="إعمار للتطوير والاستثمار العقاري">
            <div className="dhaman-brand-lockup">
              <span className="dhaman-brand-name">إعمار</span>
              <span className="dhaman-mark" aria-hidden="true"><i/><i/><i/></span>
            </div>
            <span className="dhaman-brand-sub">للتطوير والاستثمار العقاري</span>
          </div>
          <NotificationBell onOpen={() => setNotificationOpen(true)} />
        </div>
        <div className="dhaman-header-caption"><span>بوابة أعمال إعمار</span><strong>مسقط، سلطنة عُمان</strong></div>
      </header>

      <section className="dhaman-content" aria-label="الخدمات والمحفظة العقارية">
        <div className="dhaman-welcome">
          <div>
            <div className="dhaman-eyebrow">حساب الشركة</div>
            <h1>مرحباً</h1>
            <div className="dhaman-developer-name">سما للتطوير العقاري</div>
            <p>كل ما يخص أعمالكم العقارية، في مكان واحد.</p>
          </div>
          <div className="dhaman-company-seal" aria-hidden="true">
            <svg viewBox="0 0 28 28" fill="none"><path d="M5 22V11l9-6 9 6v11M3 22h22M9 22v-6h10v6M11 12h.01M17 12h.01" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/><path d="M14 5V2m-2 2h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
          </div>
        </div>
        <div className="dhaman-overview">
          <div>
            <div className="dhaman-overview-label">الحساب المؤسسي</div>
            <div className="dhaman-overview-value">سما للتطوير العقاري</div>
          </div>
        </div>

        <div className="dhaman-section-heading">
          <div>
            <h2>خدمات الشركة</h2>
            <p>اختر الخدمة التي ترغب بمتابعتها</p>
          </div>
        </div>

        <div className="dhaman-service-list">
          <button className="dhaman-service dhaman-service-primary" onClick={() => setShowLicenseHub(true)} aria-label="فتح متابعة التراخيص">
            <div className="dhaman-service-copy">
              {licenseServicePhotos.map((src, index) => (
                <img key={src} className={`dhaman-service-photo${index === servicePhotoIndex ? " is-active" : ""}`} src={src} alt="" aria-hidden="true" />
              ))}
              <div className="dhaman-service-topline">
                <span className="dhaman-service-category">خدمات التراخيص</span>
                <span className="dhaman-service-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none"><path d="M7 3.5h7l4 4V20a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 6 20V5a1.5 1.5 0 0 1 1-1.5Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/><path d="M14 3.8V8h4M9 12h6M9 15h6M9 18h3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
                </span>
              </div>
              <h3>متابعة التراخيص</h3>
               <div className="dhaman-service-description">متابعة الطلبات وإضافة ترخيص جديد</div>
              <div className="dhaman-service-bottom">
                <div className="dhaman-service-meta"><span>طلبات الشركة</span><i className="dhaman-meta-dot"/><span>محدّث الآن</span></div>
                <span className="dhaman-arrow" aria-hidden="true"><svg viewBox="0 0 20 20" fill="none"><path d="m12 4-6 6 6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg></span>
              </div>
            </div>
          </button>

          <button className="dhaman-service dhaman-service-secondary" onClick={() => setShowInvestment(true)} aria-label="فتح المزادات وحق الانتفاع">
            <div className="dhaman-service-copy">
              {investmentServicePhotos.map((src, index) => (
                <img key={src} className={`dhaman-service-photo${index === servicePhotoIndex ? " is-active" : ""}`} src={src} alt="" aria-hidden="true" />
              ))}
              <div className="dhaman-service-topline">
                <span className="dhaman-service-category">الفرص الاستثمارية</span>
                <span className="dhaman-service-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none"><path d="m4 18 6-6m-2-2 4 4M13 5l6 6M11 7l6 6M4 21h16M7 18l-2-2M19 11l2-2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/><path d="m10 4 2-2 8 8-2 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                </span>
              </div>
              <h3>المزادات وحق الانتفاع</h3>
              <div className="dhaman-service-description">اطّلع على الفرص المتاحة للشركات</div>
              <div className="dhaman-service-bottom">
                <div className="dhaman-service-meta"><span>أراضٍ وفرص جديدة</span></div>
                <span className="dhaman-arrow" aria-hidden="true"><svg viewBox="0 0 20 20" fill="none"><path d="m12 4-6 6 6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg></span>
              </div>
            </div>
          </button>
        </div>

        <CompanyPortfolio variant="summary" onOpenLicenses={() => openLicense()} />

        <div className="dhaman-note">
          <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M10 2.5 17 5v4.6c0 4.2-2.8 6.7-7 8.9-4.2-2.2-7-4.7-7-8.9V5l7-2.5Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round"/><path d="m7 10 2 2 4-4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg>
          <span>تُدار خدمات الشركة وفق الأنظمة المعتمدة في سلطنة عُمان.</span>
        </div>
      </section>

      <TatwirAssistant bottomOffset={88} showScrollHint={false} />
      <PhoneNoticeBanner onOpenRequest={openRequest} onOpenLicense={openLicense} />
      {notificationOpen && <NotificationCenter onClose={() => setNotificationOpen(false)} onOpenRequest={openRequest} onOpenLicense={openLicense} />}
      <nav className="dhaman-footer" aria-label="التنقل الرئيسي">
        {[
          { label: "الرئيسية", icon: <svg viewBox="0 0 24 24" fill="none"><path d="m3.5 10 8.5-7 8.5 7v10a1 1 0 0 1-1 1h-5.5v-6h-4v6H4.5a1 1 0 0 1-1-1V10Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"/></svg> },
          { label: "التراخيص", icon: <svg viewBox="0 0 24 24" fill="none"><path d="M7 3.5h7l4 4V20a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 6 20V5a1.5 1.5 0 0 1 1-1.5Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"/><path d="M14 4v4h4M9 12h6M9 16h6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg> },
          { label: "حسابي", icon: <svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="8" r="3.5" stroke="currentColor" strokeWidth="1.6"/><path d="M5 20c.7-3.1 3.2-4.7 7-4.7s6.3 1.6 7 4.7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg> },
        ].map((tab) => (
          <button key={tab.label} className={`dhaman-tab ${activeTab === tab.label ? "dhaman-tab-active" : ""}`} onClick={() => setActiveTab(tab.label)} aria-current={activeTab === tab.label ? "page" : undefined}>
            {tab.icon}<span>{tab.label}</span>
          </button>
        ))}
        <span className="dhaman-home-indicator" aria-hidden="true" />
      </nav>

      {activeService && (
        <div className="dhaman-dialog-backdrop" onClick={closeDialog} role="presentation">
          <section className="dhaman-dialog" role="dialog" aria-modal="true" aria-labelledby="dhaman-dialog-title" onClick={(event) => event.stopPropagation()}>
            <div className="dhaman-dialog-handle" />
            <div className="dhaman-dialog-kicker">بوابة أعمال إعمار</div>
            <h2 id="dhaman-dialog-title">{activeService === "licenses" ? "متابعة التراخيص" : "المزادات وحق الانتفاع"}</h2>
            <p>{activeService === "licenses" ? "يمكنكم متابعة طلبات التراخيص المرتبطة بحساب الشركة والاطلاع على آخر تحديثاتها." : "استعرضوا الفرص العقارية والمزادات وحقوق الانتفاع المتاحة للمنشآت."}</p>
            <button className="dhaman-dialog-action" onClick={closeDialog}>حسناً</button>
          </section>
        </div>
      )}
    </main>
      </PhoneShell>
  );
}
