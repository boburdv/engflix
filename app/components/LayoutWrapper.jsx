"use client";

import { usePathname } from "next/navigation";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
import BottomNav from "@/app/components/BottomNav";

export default function LayoutWrapper({ children }) {
  const pathname = usePathname();
  const isAuthPage = pathname.startsWith("/auth");

  return (
    <>
      {!isAuthPage && <Header />}
      <div className={`flex-1 ${isAuthPage ? "" : "pb-16 md:pb-0"}`}>
        {children}
      </div>
      {!isAuthPage && <BottomNav />}
      {!isAuthPage && <Footer />}
    </>
  );
}
