import type { Metadata, Viewport } from "next";
import { Cairo } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import BottomNav from "@/components/BottomNav";
import Footer from "@/components/Footer";
import { LanguageProvider } from "@/components/LanguageProvider";

const cairo = Cairo({ subsets: ["arabic", "latin"], variable: "--font-cairo" });

export const metadata: Metadata = {
  title: "Oskar TV | أوسكار تيفي",
  description: "مسلسلات، أفلام، أنمي، مصارعة، مباريات، وقنوات مباشرة",
};

export const viewport: Viewport = {
  themeColor: "#0f0f11",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <body className={cairo.variable + " antialiased"}>
        <LanguageProvider>
          <Header />
          <main className="pt-14">{children}</main>
          <Footer />
          <BottomNav />
        </LanguageProvider>
      </body>
    </html>
  );
}
