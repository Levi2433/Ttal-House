import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import "./Work.css";

/* ====== RASMLAR (onlayn havola; o'zingizniki bilan almashtirsangiz bo'ladi) ====== */
const u = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=75`;

/* to: bosilganda ochiladigan sahifa yo'li (App.jsx dagi <Route path=...> bilan bir xil bo'lsin) */
const SERVICES = [
  { id: 1, title: "Загородный дом", img: u("photo-1518780664697-55e3ad937233"), to: "/abroad-house" },
  /* Quyidagi ikkitasining sahifasi tayyor bo'lgach, `to` ni o'zgartiring */
  { id: 2, title: "Квартира", img: u("photo-1586023492125-27b2c045efd7"), to: "/services" },
  { id: 3, title: "Нежилые помещения", img: u("photo-1497366216548-37526070297c"), to: "/services" },
];

/* Rasm yuklanmasa chiroyli gradient ko'rsatadi */
function SmartImg({ src, className }) {
  const [ok, setOk] = useState(true);
  if (!ok) return <div className={`${className} work__fallback`} />;
  return <img className={className} src={src} alt="" loading="lazy" onError={() => setOk(false)} />;
}

/* Ekranga kirganda animatsiyani boshlaydi */
function useReveal() {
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
      { threshold: 0.15 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return [ref, seen];
}

export default function Work() {
  const [ref, seen] = useReveal();

  /* Sichqoncha bilan yengil 3D burilish */
  const handleMove = (e) => {
    const card = e.currentTarget;
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    card.style.setProperty("--rx", x.toFixed(3));
    card.style.setProperty("--ry", y.toFixed(3));
  };

  const handleLeave = (e) => {
    e.currentTarget.style.setProperty("--rx", 0);
    e.currentTarget.style.setProperty("--ry", 0);
  };

  return (
    <section id="projects" ref={ref} className={`work ${seen ? "is-visible" : ""}`}>
      <div className="container">
        <h2 className="section-title work__title">Наши услуги</h2>

        <div className="work__grid">
          {SERVICES.map((s) => (
            <article
              key={s.id}
              className="work__card"
              onMouseMove={handleMove}
              onMouseLeave={handleLeave}
            >
              <SmartImg className="work__bg" src={s.img} />
              <div className="work__shade" />

              <div className="work__content">
                <h3 className="work__name">{s.title}</h3>
                <Link to={s.to} className="btn-gold work__btn">
                  Посмотреть
                  <ArrowUpRight size={16} />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}