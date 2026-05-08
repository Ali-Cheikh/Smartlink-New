import { useTranslation } from "react-i18next";

const CERTIFICATIONS = [
  { name: "Ministry of Justice – Tunisia", src: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='100' viewBox='0 0 200 80'%3E%3Crect width='220' height='100' fill='%23f3f3f3' rx='8'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='sans-serif' font-size='12' fill='%23333'%3EMinistry of Justice%3C/text%3E%3C/svg%3E" },
  { name: "ISO 17100 Certified", src: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='100' viewBox='0 0 200 80'%3E%3Crect width='220' height='100' fill='%23f3f3f3' rx='8'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='sans-serif' font-size='12' fill='%23333'%3EISO 17100%3C/text%3E%3C/svg%3E" },
  { name: "ATA Corporate Member", src: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='100' viewBox='0 0 200 80'%3E%3Crect width='220' height='100' fill='%23f3f3f3' rx='8'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='sans-serif' font-size='12' fill='%23333'%3EATA Member%3C/text%3E%3C/svg%3E" },
  { name: "Chamber of Sworn Translators", src: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='100' viewBox='0 0 200 80'%3E%3Crect width='220' height='100' fill='%23f3f3f3' rx='8'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='sans-serif' font-size='12' fill='%23333'%3EChamber Logo%3C/text%3E%3C/svg%3E" },
  { name: "Notary Public Seal", src: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='100' viewBox='0 0 200 80'%3E%3Crect width='220' height='100' fill='%23f3f3f3' rx='8'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='sans-serif' font-size='12' fill='%23333'%3ENotary Public%3C/text%3E%3C/svg%3E" },
  { name: "Embassy of France", src: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='100' viewBox='0 0 200 80'%3E%3Crect width='220' height='100' fill='%23f3f3f3' rx='8'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='sans-serif' font-size='12' fill='%23333'%3EFrench Embassy%3C/text%3E%3C/svg%3E" },
  { name: "British Council Partner", src: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='100' viewBox='0 0 200 80'%3E%3Crect width='220' height='100' fill='%23f3f3f3' rx='8'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='sans-serif' font-size='12' fill='%23333'%3EBritish Council%3C/text%3E%3C/svg%3E" },
];

export function Carousel() {
  const { i18n } = useTranslation();
  const isRTL = i18n.language === "ar";
  const allLogos = [...CERTIFICATIONS, ...CERTIFICATIONS];

  return (
    <div className="relative w-full overflow-hidden py-6">
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-surface-low to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-surface-low to-transparent" />
      <div
        className={`flex gap-10 ${isRTL ? "animate-scroll-rtl" : "animate-scroll-ltr"}`}
        style={{ width: "max-content" }}
      >
        {allLogos.map((cert, idx) => (
          <div
            key={idx}
            className="flex h-24 w-48 shrink-0 items-center justify-center rounded-2xl bg-surface-lowest shadow-soft transition-all hover:shadow-elegant hover:scale-105"
          >
            <img src={cert.src} alt={cert.name} className="max-h-full max-w-full object-contain" loading="lazy" />
          </div>
        ))}
      </div>
      <style>{`
        @keyframes scroll-ltr { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
        @keyframes scroll-rtl { 0% { transform: translateX(-50%); } 100% { transform: translateX(0); } }
        .animate-scroll-ltr { animation: scroll-ltr 30s linear infinite; }
        .animate-scroll-rtl { animation: scroll-rtl 30s linear infinite; }
        .animate-scroll-ltr:hover,
        .animate-scroll-rtl:hover { animation-play-state: paused; }
      `}</style>
    </div>
  );
}