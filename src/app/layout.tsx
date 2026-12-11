import type { Metadata } from "next";
import "./globals.css";
import Disclaimer from "@/components/Disclaimer";
import SiteNav from "@/components/SiteNav";

export const metadata: Metadata = {
  title: "SatGuide: SAT Practice & Mock Tests",
  description: "Free SAT-style practice questions, step-by-step solutions and timed mock tests.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <SiteNav />
        {children}
        <Disclaimer />
      </body>
    </html>
  );
}
