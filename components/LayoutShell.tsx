"use client";

import { usePathname } from "next/navigation";
import Header from "@/components/header";
import Footer from "@/components/Footer";

export default function LayoutShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || "";
  const isStudio = pathname.startsWith("/studio");

  if (isStudio) {
    return (
      <div className="wj-studio-shell">
        <style>{studioCss}</style>
        <Header />
        <div className="wj-studio-body">{children}</div>
      </div>
    );
  }

  return (
    <>
      <Header />
      {children}
      <Footer />
    </>
  );
}

const studioCss = `
.wj-studio-shell {
  display: flex;
  flex-direction: column;
  height: 100dvh;
  overflow: hidden;
}
.wj-studio-body {
  flex: 1 1 auto;
  min-height: 0;
  height: calc(100dvh - 80px);
  position: relative;
  overflow: hidden;
}
.wj-studio-body > div,
.wj-studio-body #sanity {
  height: 100% !important;
  max-height: 100% !important;
}
`;