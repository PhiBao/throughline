import type { Metadata } from "next";
import { IBM_Plex_Mono, Instrument_Sans, Newsreader } from "next/font/google";
import "./globals.css";

const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-newsreader",
  display: "swap",
});

const instrument = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-instrument",
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-plex-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://throughline-one-delta.vercel.app"),
  title: { default: "Throughline", template: "%s · Throughline" },
  description:
    "The client memory that makes every advisor meeting start where the last one ended. Built on Meko for ContextCon 2026.",
  openGraph: {
    title: "Throughline",
    description: "Every client meeting starts where the last one ended.",
    type: "website",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Throughline - client memory for financial advisors" }],
  },
  twitter: { card: "summary_large_image", title: "Throughline", images: ["/og.png"] },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body
        className={`${newsreader.variable} ${instrument.variable} ${plexMono.variable}`}
      >
        {children}
      </body>
    </html>
  );
}
