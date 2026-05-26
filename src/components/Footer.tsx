// Footer.tsx
import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";

export function Footer() {
  const { t } = useTranslation();
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="mx-auto grid max-w-7xl gap-12 px-6 py-16 md:grid-cols-2 lg:grid-cols-4 lg:px-10">
        <div className="flex flex-col">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-gold text-black font-bold">
              S
            </div>
            <div className="font-display text-2xl font-extrabold">{t("logo.name")}</div>
          </div>
          <div className="mt-2 text-[10px] font-bold uppercase tracking-[0.2em] text-primary-foreground/60">
            {t("logo.title")}
          </div>
          <p className="mt-6 max-w-xs text-sm leading-relaxed text-primary-foreground/70">
            © {currentYear} Smartlink. <br />
            {t("footer.rights")}
          </p>
          <a
            href="https://smartlinklanguageservices.com"
            target="_blank"
            rel="noreferrer"
            className="mt-3 text-xs font-semibold text-primary-foreground/80 underline underline-offset-4 hover:text-white"
          >
            smartlinklanguageservices.com
          </a>
        </div>
        <nav aria-labelledby="footer-nav">
          <h4 id="footer-nav" className="text-xs font-bold uppercase tracking-widest">{t("footer.nav")}</h4>
          <ul className="mt-6 space-y-3 text-sm text-primary-foreground/70">
            <li><Link to="/services" className="transition-colors hover:text-white">{t("nav.services")}</Link></li>
            <li><Link to="/about" className="transition-colors hover:text-white">{t("nav.about")}</Link></li>
            <li><Link to="/contact" className="transition-colors hover:text-white">{t("nav.contact")}</Link></li>
            <li><Link to="/quote" className="transition-colors hover:text-white">{t("nav.quote")}</Link></li>
          </ul>
        </nav>
        <div>
          <h4 className="text-xs font-bold uppercase tracking-widest">{t("footer.contact")}</h4>
          <address className="mt-6 not-italic space-y-3 text-sm text-primary-foreground/70">
            <p>123 Rue de la Traduction,<br />75008 Paris, France</p>
            <div className="flex flex-col space-y-1">
              <a href="tel:+33123456789" className="transition-colors hover:text-white">+33 1 23 45 67 89</a>
              <a href="mailto:hello@smartlinklanguageservices.com" className="transition-colors hover:text-white">hello@smartlinklanguageservices.com</a>
            </div>
            <a href="https://google.com" target="_blank" rel="noreferrer" className="inline-block mt-2 text-xs font-bold underline underline-offset-4 hover:text-white">
              {t("footer.get_directions")}
            </a>
          </address>
        </div>
        <div>
          <h4 className="text-xs font-bold uppercase tracking-widest">{t("footer.legal")}</h4>
          <ul className="mt-6 space-y-3 text-sm text-primary-foreground/70">
            <li><Link to="/privacy" className="transition-colors hover:text-white">{t("footer.privacy")}</Link></li>
            <li><Link to="/terms" className="transition-colors hover:text-white">{t("footer.terms")}</Link></li>
            <li><Link to="/cookies" className="transition-colors hover:text-white">{t("footer.cookies")}</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}