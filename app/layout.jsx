import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
<<<<<<< HEAD
import LayoutWrapper from "@/app/components/LayoutWrapper";
=======
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
import BottomNav from "@/app/components/BottomNav";
>>>>>>> 5139790592b6a2fc29523d7afdc61061cdf13d5d
import Snowfall from "@/app/components/Snowfall";

const SITE_URL = "https://engflix.uz";
const SITE_TITLE = "ENGFLIX — Watch English Movies to Learn English";
const SITE_DESCRIPTION =
  "Watch curated HD movies in original English with subtitles — ingliz tilidagi filmlar subtitr bilan.";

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
    default: SITE_TITLE,
    template: "%s | ENGFLIX",
  },
  description: SITE_DESCRIPTION,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    siteName: "ENGFLIX",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: "/",
    images: [{ url: "/engflix-logo.png", alt: "ENGFLIX" }],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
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
        className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-screen flex flex-col bg-[var(--background)] text-[var(--foreground)] selection:bg-[var(--lime)] selection:text-[var(--lime-ink)]`}
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />
        <Snowfall />
<<<<<<< HEAD
        <LayoutWrapper>{children}</LayoutWrapper>
=======
        <Header />
        <div className="flex-1 pb-16 md:pb-0">{children}</div>
        <BottomNav />
        <Footer />
>>>>>>> 5139790592b6a2fc29523d7afdc61061cdf13d5d
      </body>
    </html>
  );
}
