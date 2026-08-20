"use client";

import { ArrowUp } from "@phosphor-icons/react";
import { useEffect, useState } from "react";

export default function ScrollToTop() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 400);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!show) return null;

  return (
    <button
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      className="fixed bottom-20 right-5 z-50 w-12 h-12 rounded-full bg-[#1E67FC] text-white flex items-center justify-center hover:bg-[#0F53D6] transition-all cursor-pointer"
      aria-label="Scroll to top"
    >
      <ArrowUp size={20} weight="bold" />
    </button>
  );
}
