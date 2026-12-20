import type { Metadata, Viewport } from "next";
import { Manrope, Onest, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { AppProvider } from "@/components/AppProvider";
import { FloatingHeader } from "@/components/FloatingHeader";
import { VerifyPhoneModal } from "@/components/VerifyPhoneModal";
import { SubmitRequestModal } from "@/components/SubmitRequestModal";
import { CompareModal } from "@/components/CompareModal";
import { StoryCardModal } from "@/components/StoryCardModal";
import { ToastHost } from "@/components/ToastHost";
import { Footer } from "@/components/Footer";

const manrope = Manrope({
  subsets: ["latin", "cyrillic", "cyrillic-ext"],
  weight: ["600", "700", "800"],
  variable: "--font-manrope",
  display: "swap",
});

const onest = Onest({
  subsets: ["latin", "cyrillic", "cyrillic-ext"],
  weight: ["400", "500", "600"],
  variable: "--font-onest",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin", "cyrillic", "cyrillic-ext"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-mono",
  display: "swap",
});

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

export const metadata: Metadata = {
  metadataBase: new URL("https://myky-dev.github.io"),
  title: "Askar Auto — Официальный каталог автомобилей | Бишкек • Ош",
  description:
    "Проверенные автомобили в наличии и в пути из Дубая, Кореи, США и Китая. Официальные филиалы Askar Auto в Бишкеке и Оше.",
  manifest: `${basePath}/manifest.webmanifest`,
  referrer: "strict-origin-when-cross-origin",
  openGraph: {
    type: "website",
    locale: "ru_RU",
    siteName: "Askar Auto",
    title: "Askar Auto — Официальный каталог автомобилей",
    description:
      "Проверенные авто в наличии и в пути из Дубая, Кореи, США и Китая. Бишкек • Ош.",
    images: [
      {
        url: `${basePath}/images/cars/camry-80/front.webp`,
        width: 1280,
        height: 800,
        alt: "Askar Auto — Toyota Camry 80 Hybrid",
      },
    ],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F3F4F6" },
    { media: "(prefers-color-scheme: dark)", color: "#090A0D" },
  ],
};

const themeInitScript = `
(function() {
  try {
    var saved = localStorage.getItem('askar_avto_theme');
    if (saved === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ru"
      suppressHydrationWarning
      className={`${manrope.variable} ${onest.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="antialiased selection:bg-black/10 dark:selection:bg-white/15">
        <div aria-hidden="true" className="studio-backdrop">
          <div className="studio-cyclorama" />
          <div className="studio-grid" />
          <div className="studio-grain" />
        </div>
        <AppProvider>
          <div className="min-h-dvh flex flex-col">
            <FloatingHeader />
            <main className="flex-1 w-full">{children}</main>
            <Footer />
          </div>
          <VerifyPhoneModal />
          <SubmitRequestModal />
          <CompareModal />
          <StoryCardModal />
          <ToastHost />
        </AppProvider>
      </body>
    </html>
  );
}
