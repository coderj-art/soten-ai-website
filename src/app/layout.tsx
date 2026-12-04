import type { Metadata, Viewport } from "next";
import { Familjen_Grotesk, Hanken_Grotesk } from "next/font/google";
import "./globals.css";

const display = Familjen_Grotesk({ subsets: ["latin"], variable: "--display" });
const body = Hanken_Grotesk({ subsets: ["latin"], variable: "--body" });
const description = "AI operating systems, lead generation and lead response, built around how your business already works.";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3217")),
  title: "Soten | AI systems for your business",
  description,
  openGraph: { title: "Soten | AI systems for your business", description, type: "website" },
};
export const viewport: Viewport = { themeColor: "#1f2be0" };

export default function Root({ children }: { children: React.ReactNode }) {
  return <html lang="en-GB" className={`${display.variable} ${body.variable}`}><body>{children}</body></html>;
}
