import type { Metadata, Viewport } from "next";
import { Mona_Sans } from "next/font/google";
import { Shell } from "@/components/shell";
import { profile } from "@/content/site";
import "./globals.css";

// Variable in weight and width; the width axis is what the scroll animations pull on
const mona = Mona_Sans({ variable: "--font-mona", subsets: ["latin"], axes: ["wdth"] });

const title = "Harshit Kudhial, AI/ML engineer and quant researcher";
const description =
  "AI/ML engineer and WorldQuant research consultant. Graph neural networks, RAG systems, trading signals, and merged pull requests in Kubescape and Zephyr RTOS.";

export const metadata: Metadata = {
  metadataBase: new URL(profile.url),
  title: { default: title, template: "%s, Harshit Kudhial" },
  description,
  alternates: { canonical: "/" },
  icons: { icon: [{ url: "/icon.svg", type: "image/svg+xml" }], apple: "/apple-icon.png" },
  openGraph: { title, description, url: "/", siteName: profile.name, type: "website", images: [{ url: "/og.jpg", width: 1200, height: 630 }] },
  twitter: { card: "summary_large_image", title, description, creator: "@harshitnub077", images: ["/og.jpg"] },
};

export const viewport: Viewport = { themeColor: "#000000", colorScheme: "dark" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={mona.variable}>
      <body>
        <a href="#main" className="skip">
          Skip to content
        </a>
        <Shell />
        <main id="main">{children}</main>
      </body>
    </html>
  );
}
