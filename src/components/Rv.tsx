"use client";
import { useEffect } from "react";

export default function Rv() {
  useEffect(() => {
    const els = document.querySelectorAll("[data-rv], .br");
    const io = new IntersectionObserver((es) => {
      for (const e of es) if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }, { rootMargin: "0px 0px -12% 0px" });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return null;
}
