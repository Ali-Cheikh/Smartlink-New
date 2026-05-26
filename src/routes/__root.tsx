import { Outlet, Link, createRootRoute } from "@tanstack/react-router";
import "../i18n";
import { DirectionProvider } from "@/components/DirectionProvider";
import { CookieConsentBanner } from "@/components/CookieConsentBanner";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

import appCss from "../styles.css?url";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-surface px-4">
      <div className="max-w-md text-center">
        <h1 className="font-display text-7xl font-extrabold text-primary">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-gradient-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Smartlink Language Services" },
      {
        name: "description",
        content:
          "Smartlink Language Services — international translation and interpreting services specialized in English, French, and Arabic.",
      },
      { name: "author", content: "Smartlink Language Services" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=Inter:wght@400;500;600;700&family=Noto+Sans+Arabic:wght@400;500;600;700;800&display=swap",
      },
    ],
  }),
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
});

function RootComponent() {
  return (
    <DirectionProvider>
      <div className="flex min-h-screen flex-col bg-surface">
        <Navbar />
        <main className="flex-1">
          <Outlet />
        </main>
        <Footer />
        <CookieConsentBanner />
      </div>
    </DirectionProvider>
  );
}
