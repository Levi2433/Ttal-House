import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "./About.css";

/* ====== RASMLAR (onlayn havola; o'zingizniki bilan almashtirsangiz bo'ladi) ====== */
const u = (id, w = 900) => `https://i.ibb.co/qYKCY332/image.png${id}?auto=format&fit=crop&w=${w}&q=75`;

const IMG = {
  founders: u("photo-1581579438747-1dc8d17bbce4"),
  interior: u("photo-1618220179428-22790b461013", 700),
};

/* ====== MATNLAR ====== */
const TEXT = [
  "ItalProject основали Петр и Анна Насоновы. Это семейный бизнес. Название бюро родилось не случайно. Любовь к Италии, ее традициям и культуре, искусству и мастерству лежит в основе наших проектов",
  "В настоящий момент архитектурное бюро ItalProject занимается проектированием для частных заказчиков в сегменте элитной недвижимости",
  "Вы можете увидеть наши реализованные проекты в КП на Новой Риге: в поселках Монтевиль, Мэдисон-Парк, Монолит, Абрамцево, Гавриково",
  "Мы ведем наши проекты от эскиза до реализации. Мы умеем услышать пожелания наших заказчиков и воплотить их в жизнь",
];

const STATS = [
  { to: 1996, suffix: " г.", label: "было образовано архитектурное бюро", plain: true },
  { to: 20000, suffix: " м²", label: "площадь реализованных проектов" },
  { to: 5, suffix: "", label: "постоянных экспертов в команде" },
];

const QUOTE = [
  "Индустрия частного загородного строительства не стоит на месте.",
  "Она постоянно развивается.",
  "Поэтому мы своевременно изучаем новые технологии и материалы и применяем их в жизнь.",
  "Мы готовы предложить вам полный комплекс услуг, связанных с воплощением проекта в жизнь и выступить в качестве их представителей во время строительства, отделки и оснащения",
];

/* Rasm yuklanmasa chiroyli gradient ko'rsatadi */
function SmartImg({ src, className }) {
  const [ok, setOk] = useState(true);
  if (!ok) return <div className={`${className} about__fallback`} />;
  return <img className={className} src={src} alt="" loading="lazy" onError={() => setOk(false)} />;
}

/* Element ekranga kirganda true bo'ladi */
function useInView(threshold = 0.25) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);

  return [ref, seen];
}

/* Raqam 0 dan sanab chiqadi */
function CountUp({ to, run, suffix, plain }) {
  const [n, setN] = useState(0);

  useEffect(() => {
    if (!run) return;
    const duration = 1800;
    let start = null;
    let raf;
    const tick = (t) => {
      if (start === null) start = t;
      const p = Math.min((t - start) / duration, 1);
      setN(Math.round(to * (1 - Math.pow(1 - p, 4))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [run, to]);

  const shown = plain ? String(n) : n.toLocaleString("ru-RU");
  return (
    <span className="about__stat-num">
      {shown}
      {suffix}
    </span>
  );
}

export default function About() {
  const [statsRef, statsSeen] = useInView();
  const [quoteRef, quoteSeen] = useInView(0.3);

  return (
    <>
      <Navbar />

      <main className="about">
        <div className="about__blob about__blob--a" />
        <div className="about__blob about__blob--b" />

        <div className="container about__inner">
          {/* ---------- Tablar ---------- */}
          <div className="about__tabs">
            <Link to="/about" className="about__tab is-active" aria-current="page">
              О нас
            </Link>
            <Link to="/services" className="about__tab">
              Услуги
            </Link>
          </div>

          <h1 className="section-title about__title">Строим дома мечты</h1>

          {/* ---------- Asosiy qism ---------- */}
          <div className="about__grid">
            <figure className="about__photo">
              <SmartImg className="about__photo-img" src={IMG.founders} />
            </figure>

            <div className="about__text">
              {TEXT.map((t, i) => (
                <p key={i} className="about__p">
                  {t}
                </p>
              ))}
            </div>

            <figure className="about__photo about__photo--small">
              <SmartImg className="about__photo-img" src={IMG.interior} />
            </figure>
          </div>

          {/* ---------- Statistika ---------- */}
          <div ref={statsRef} className={`about__stats ${statsSeen ? "is-visible" : ""}`}>
            {STATS.map((s) => (
              <div className="about__stat" key={s.label}>
                <CountUp to={s.to} run={statsSeen} suffix={s.suffix} plain={s.plain} />
                <span className="about__stat-label">{s.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* ---------- Tez ko'rinadigan iqtibos ---------- */}
        <section ref={quoteRef} className={`about__quote ${quoteSeen ? "is-visible" : ""}`}>
          <span className="about__quote-mark" aria-hidden="true">
            “
          </span>
          <p className="about__quote-text">
            {QUOTE.map((q, i) => (
              <span key={i} className="about__quote-part">
                {q}{" "}
              </span>
            ))}
          </p>
        </section>
      </main>

      <Footer />
    </>
  );
}