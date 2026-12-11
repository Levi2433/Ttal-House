import { useEffect, useState } from "react";
import { Routes, useLocation } from "react-router-dom";
import "./AnimatedRoutes.css";

/* Parda yopilish/ochilish vaqtlari (ms). CSS dagi animatsiya vaqtlari bilan mos */
const COVER_MS = 600;
const REVEAL_MS = 750;

export default function AnimatedRoutes({ children }) {
  const location = useLocation();
  const [displayed, setDisplayed] = useState(location);
  const [phase, setPhase] = useState("idle"); /* idle | cover | reveal */

  /* Sahifa o'zgarganda: parda yopiladi -> sahifa almashadi -> parda ochiladi */
  useEffect(() => {
    if (location.pathname === displayed.pathname) {
      if (location !== displayed) setDisplayed(location); /* faqat #hash o'zgargan */
      return;
    }

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setDisplayed(location);
      return;
    }

    setPhase("cover");
    const t1 = setTimeout(() => {
      setDisplayed(location);
      setPhase("reveal");
    }, COVER_MS);
    const t2 = setTimeout(() => setPhase("idle"), COVER_MS + REVEAL_MS);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [location]);

  /* Yangi sahifa chiqqach: #hash bo'lsa shu joyga, aks holda eng tepaga */
  useEffect(() => {
    if (displayed.hash) {
      const el = document.querySelector(displayed.hash);
      if (el) {
        const t = setTimeout(() => el.scrollIntoView({ behavior: "smooth" }), 80);
        return () => clearTimeout(t);
      }
    }
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [displayed]);

  return (
    <>
      <Routes location={displayed}>{children}</Routes>

      <div className={`curtain curtain--${phase}`} aria-hidden="true">
        <div className="curtain__panel curtain__panel--gold" />
        <div className="curtain__panel curtain__panel--dark">
          <span className="curtain__logo">ITAL</span>
          <span className="curtain__sub">P R O J E C T</span>
        </div>
      </div>
    </>
  );
}