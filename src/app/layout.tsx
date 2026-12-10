import type { Metadata } from "next";
import "./globals.css";
import BottomNav from "@/components/BottomNav";

export const metadata: Metadata = {
  title: "Oskar TV | أوسكار تيفي",
  description: "مسلسلات، أفلام، أنمي، مصارعة، مباريات، وقنوات مباشرة",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl">
      <body className="antialiased">
        {children}
        <BottomNav />
      </body>
    </html>
  );
}