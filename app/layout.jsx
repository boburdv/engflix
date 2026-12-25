import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Header from "./components/Header";
import Footer from "./components/Footer";
import BottomNav from "./components/BottomNav";
import Snowfall from "./components/Snowfall";

const SITE_URL = "https://engflix.uz";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "ENGFLIX — Watch English Movies to Learn English",
    template: "%s | ENGFLIX",
  },
  description:
    "Watch curated HD movies in original English with subtitles — ingliz tilidagi filmlar subtitr bilan.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    siteName: "ENGFLIX",
    title: "ENGFLIX — Watch English Movies to Learn English",
    description:
      "Watch curated HD movies in original English with subtitles — ingliz tilidagi filmlar subtitr bilan.",
    url: "/",
    images: [
      {
        url: "/engflix-logo.png",
        alt: "ENGFLIX",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "ENGFLIX — Watch English Movies to Learn English",
    description:
      "Watch curated HD movies in original English with subtitles — ingliz tilidagi filmlar subtitr bilan.",
    images: ["/engflix-logo.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "ENGFLIX",
  url: SITE_URL,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-screen flex flex-col bg-[var(--background)] text-[var(--foreground)] selection:bg-[var(--lime)] selection:text-[#0c0e11]`}
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />
        <Snowfall />
        <Header />
        <div className="flex-1 pb-16 md:pb-0">{children}</div>
        <BottomNav />
        <Footer />
      </body>
    </html>
  );
}
