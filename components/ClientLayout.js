// ClientLayout.jsx
"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import TPOMLoader from "@/components/Loader";
import NavbarWrapper from "@/components/layout/NavbarWrapper";
import FooterWrapper from "@/components/layout/Footerwrapper";
import { LoaderContext } from "@/context/LoaderContext";

export default function ClientLayout({ children }) {
  const [done, setDone] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    const raf = requestAnimationFrame(() => {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    });
    return () => cancelAnimationFrame(raf);
  }, [pathname]);

  return (
    <>
      {!done && (
        <TPOMLoader logoSrc="/tpom-logo.webp" onComplete={() => setDone(true)} />
      )}
      <LoaderContext.Provider value={done}>
        <div style={{
          visibility: done ? "visible" : "hidden",
          opacity: done ? 1 : 0,
          transition: "opacity 0.4s ease",
          pointerEvents: done ? "auto" : "none",
        }}>
          <NavbarWrapper />
          <main>{children}</main>
          <FooterWrapper />
        </div>
      </LoaderContext.Provider>
    </>
  );
}
