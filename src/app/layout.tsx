import type { Metadata, Viewport } from "next";
import { Dela_Gothic_One, Zen_Kaku_Gothic_New } from "next/font/google";
import { SiteNav } from "@/components/site-nav";
import { ThemeProvider } from "@/components/theme-provider";
import { profile } from "@/content/site";
import "./globals.css";

const display = Dela_Gothic_One({ variable: "--font-display", subsets: ["latin"], weight: "400" });
const text = Zen_Kaku_Gothic_New({ variable: "--font-text", subsets: ["latin"], weight: ["400", "500", "700"] });

const title = "Harshit Kudhial, AI/ML engineer and quant researcher";
const description =
  "AI/ML engineer and WorldQuant research consultant. Graph neural networks, RAG systems, trading signals, and merged pull requests in Kubescape and Zephyr RTOS.";

export const metadata: Metadata = {
  metadataBase: new URL(profile.url),
  title: { default: title, template: "%s, Harshit Kudhial" },
  description,
  alternates: { canonical: "/" },
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    apple: "/apple-icon.png",
  },
  openGraph: { title, description, url: "/", siteName: profile.name, type: "website", images: [{ url: "/og.jpg", width: 1200, height: 630 }] },
  twitter: { card: "summary_large_image", title, description, creator: "@harshitnub077", images: ["/og.jpg"] },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#cee7fd" },
    { media: "(prefers-color-scheme: dark)", color: "#000b1b" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${display.variable} ${text.variable}`}>
      <body>
        <ThemeProvider>
          <a href="#main" className="skip">
            Skip to content
          </a>
          <SiteNav />
          <main id="main">{children}</main>
        </ThemeProvider>
      </body>
    </html>
  );
}
