import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "StaySphere | Curated Journeys",
  description: "Bespoke small group and single trip requests by Nomichi.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body 
        className="antialiased bg-[#FFFBF5]" 
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}