import type { Metadata } from "next";
import "./globals.css";
import { Instrument_Serif } from "next/font/google";

const serif = Instrument_Serif({ weight: "400", subsets: ["latin"], variable: "--serif" });

export const metadata: Metadata = {
  title: "OneBrain",
  description: "One memory for every AI you use. Free, open source, on Supabase.",
  openGraph: {
    title: "OneBrain",
    description: "One memory for every AI you use. Free, open source, on Supabase.",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={serif.variable}>
      <body>{children}</body>
    </html>
  );
}
