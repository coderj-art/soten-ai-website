import type { Metadata, Viewport } from "next";
import { Familjen_Grotesk, Hanken_Grotesk } from "next/font/google";
import "./globals.css";

const display = Familjen_Grotesk({ subsets: ["latin"], variable: "--display" });
const body = Hanken_Grotesk({ subsets: ["latin"], variable: "--body" });
const description = "We put what your business knows in one place your team can ask. Then we can fix the job that eats the most of your week.";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3217")),
  title: "Sōten | Every question shouldn't have to come through you",
  description,
  openGraph: { title: "Sōten | Every question shouldn't have to come through you", description, type: "website" },
};
export const viewport: Viewport = { themeColor: "#3d5570" };

export default function Root({ children }: { children: React.ReactNode }) {
  return <html lang="en-GB" className={`${display.variable} ${body.variable}`}><body>{children}</body></html>;
}
