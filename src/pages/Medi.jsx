import { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronRight, ArrowUpRight, Star } from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "./Medi.css";

/* ====== RASMLAR (onlayn havola; o'zingizniki bilan almashtirsangiz bo'ladi) ====== */
const u = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=75`;

/* to: router yo'li (Gift.jsx, Publication.jsx, Comment.jsx sahifalariga olib boradi) */
const ITEMS = [
  { id: "gift", title: "Награды", to: "/gift", img: u("photo-1618221195710-dd6b41faaea6") },
  { id: "publication", title: "Публикации", to: "/publication", img: u("photo-1450101499163-c8848c66ca85") },
  { id: "comment", title: "Отзывы", to: "/comment", review: true },
];

/* Rasm yuklanmasa chiroyli gradient ko'rsatadi */
function SmartImg({ src, className }) {
  const [ok, setOk] = useState(true);
  if (!ok) return <div className={`${className} medi__fallback`} />;
  return <img className={className} src={src} alt="" loading="lazy" onError={() => setOk(false)} />;
}

/* "Отзывы" kartasi uchun sharhlar kartasi ko'rinishi (rasm kerak emas) */
function ReviewMock() {
  return (
    <div className="medi__review" aria-hidden="true">
      <div className="medi__review-head">
        Отзывы о
        <b>ItalProject</b>
      </div>
      <div className="medi__review-stars">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star key={i} size={26} fill="currentColor" strokeWidth={0} />
        ))}
      </div>
      <span className="medi__review-line" />
      <span className="medi__review-line medi__review-line--short" />
      <span className="medi__review-line" />
      <span className="medi__review-line medi__review-line--short" />
    </div>
  );
}

export default function Medi() {
  /* Sichqoncha bilan yengil 3D burilish */
  const handleMove = (e) => {
    const card = e.currentTarget;
    const r = card.getBoundingClientRect();
    card.style.setProperty("--rx", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
    card.style.setProperty("--ry", ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
  };

  const handleLeave = (e) => {
    e.currentTarget.style.setProperty("--rx", 0);
    e.currentTarget.style.setProperty("--ry", 0);
  };

  return (
    <>
      <Navbar />

      <main className="medi">
        <div className="medi__blob medi__blob--a" />
        <div className="medi__blob medi__blob--b" />

        <div className="container medi__inner">
          <nav className="medi__crumbs" aria-label="Breadcrumb">
            <Link to="/">Главная</Link>
            <ChevronRight size={14} />
            <span>Медиафайлы</span>
          </nav>

          <h1 className="section-title medi__title">Медиафайлы</h1>

          <div className="medi__grid">
            {ITEMS.map((it) => (
              <Link
                key={it.id}
                to={it.to}
                className="medi__card"
                onMouseMove={handleMove}
                onMouseLeave={handleLeave}
              >
                {it.review ? <ReviewMock /> : <SmartImg className="medi__bg" src={it.img} />}
                <span className="medi__shade" />

                <span className="medi__content">
                  <span className="medi__name">{it.title}</span>
                  <span className="btn-gold medi__btn">
                    Посмотреть
                    <ArrowUpRight size={16} />
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}