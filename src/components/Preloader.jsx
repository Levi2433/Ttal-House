import { useEffect, useLayoutEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import "./Preloader.css";

const MIN = 1400;
const MAX = 9000;

const pending = () =>
  [...document.images].filter((i) => {
    if (i.getBoundingClientRect().top > window.innerHeight * 1.5) return false;
    i.loading = "eager";
    return !i.complete;
  });

const waitImages = (isOff) =>
  new Promise((res) => {
    let calm = 0;
    const t = setInterval(() => {
      if (isOff()) return clearInterval(t);
      calm = pending().length ? 0 : calm + 1;
      if (calm >= 3) {
        clearInterval(t);
        res();
      }
    }, 120);
  });

export default function Preloader() {
  const { pathname } = useLocation();
  const [phase, setPhase] = useState("show");

  useLayoutEffect(() => {
    setPhase("show");
  }, [pathname]);

  useEffect(() => {
    let off = false;
    let hideTimer;
    const t0 = Date.now();
    const loaded =
      document.readyState === "complete"
        ? Promise.resolve()
        : new Promise((r) => window.addEventListener("load", r, { once: true }));
    const finish = () => {
      if (off) return;
      off = true;
      hideTimer = setTimeout(() => setPhase("hide"), Math.max(0, MIN - (Date.now() - t0)));
    };
    Promise.all([loaded, document.fonts ? document.fonts.ready : null, waitImages(() => off)]).then(finish);
    const max = setTimeout(finish, MAX);
    return () => {
      off = true;
      clearTimeout(max);
      clearTimeout(hideTimer);
    };
  }, [pathname]);

  useEffect(() => {
    if (phase === "show") {
      document.body.style.overflow = "hidden";
      window.scrollTo(0, 0);
    }
    if (phase === "hide") {
      document.body.style.overflow = "";
      const t = setTimeout(() => setPhase("gone"), 900);
      return () => clearTimeout(t);
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [phase]);

  if (phase === "gone") return null;

  return (
    <div className={`pl ${phase === "hide" ? "pl--out" : ""}`} role="status" aria-live="polite">
      <div className="pl__box">
        <div className="pl__stage">
          <span className="pl__ring" />
          <span className="pl__ring pl__ring--2" />
          <svg className="pl__house" viewBox="0 0 100 100" fill="none">
            <path pathLength="1" d="M12 52 L50 18 L88 52" />
            <path pathLength="1" d="M22 44 V82 H78 V44" />
            <path pathLength="1" d="M43 82 V60 H57 V82" />
            <path pathLength="1" d="M29 54 H37 V62 H29Z M63 54 H71 V62 H63Z" />
            <path pathLength="1" d="M66 30 V22 H72 V35" />
          </svg>
        </div>
        <p className="pl__brand">ITAL PROJECT</p>
        <p className="pl__text">
          Пожалуйста, подождите секунду<i>.</i><i>.</i><i>.</i>
        </p>
        <div className="pl__bar"><span /></div>
      </div>
    </div>
  );
}