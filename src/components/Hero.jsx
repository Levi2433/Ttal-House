import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import "./Hero.css";

/* ====== RASMLAR (onlayn havola; o'zingizniki bilan almashtirsangiz bo'ladi) ====== */
const u = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1800&q=80`;

const SLIDES = [
  u("photo-1568605114967-8130f3a36994"),
  u("photo-1564013799919-ab600027ffc6"),
  u("photo-1512917774080-9991f1c4c750"),
  u("photo-1600585154340-be6161a56a0c"),
  u("photo-1600596542815-ffad4c1539a9"),
  u("photo-1613490493576-7fde63acd811"),
];


const DELAY = 6000;

export default function Hero() {
  const [index, setIndex] = useState(0);


  useEffect(() => {
    const t = setTimeout(() => setIndex((i) => (i + 1) % SLIDES.length), DELAY);
    return () => clearTimeout(t);
  }, [index]);

  return (
    <section id="home" className="hero">
      <div className="hero__slides" aria-hidden="true">
        {SLIDES.map((src, i) => (
          <div key={src} className={`hero__slide ${i === index ? "is-active" : ""}`}>
            <img
              className="hero__img"
              src={src}
              alt=""
              loading={i === 0 ? "eager" : "lazy"}
              onError={(e) => e.currentTarget.classList.add("is-broken")}
            />
          </div>
        ))}
      </div>

      <div className="hero__shade" />
      <div className="hero__glow" />

      <div className="container hero__inner">
        <h1 className="hero__title">
          <span className="hero__line">
            <span className="hero__word hero__word--1">Проектирование</span>{" "}
            <span className="hero__word hero__word--2">элитной</span>
          </span>
          <span className="hero__line">
            <span className="hero__word hero__word--3">недвижимости</span>{" "}
            <span className="hero__word hero__word--4">«под</span>{" "}
            <span className="hero__word hero__word--5">ключ»</span>
          </span>
        </h1>

        <div className="hero__cta">
          <p className="hero__cta-text">
            Запишитесь на бесплатную
            <br />
            онлайн консультацию
          </p>
          <a href="#contacts" className="btn-gold hero__btn">
            Записаться
            <ArrowRight size={18} className="hero__btn-icon" />
          </a>
        </div>
      </div>

      <div className="hero__dots" role="tablist" aria-label="Слайды">
        {SLIDES.map((_, i) => (
          <button
            key={i}
            type="button"
            role="tab"
            aria-selected={i === index}
            aria-label={`Слайд ${i + 1}`}
            className={`hero__dot ${i === index ? "is-active" : ""}`}
            onClick={() => setIndex(i)}
          />
        ))}
      </div>
    </section>
  );
}