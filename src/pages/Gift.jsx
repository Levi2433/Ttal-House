import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronRight, X } from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "./Medi.css";
import "./Gift.css";

/* ====== RASMLAR (onlayn havola; o'zingizniki bilan almashtirsangiz bo'ladi) ====== */
const u = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=75`;

const AWARDS = [
  {
    id: 1,
    title: "Лауреат конкурса «AQUA ПРЕСТИЖ», 2011",
    text: "За проект бассейна в ЖК «Монолит», МО, Новая Рига",
    img: u("photo-1576013551627-0cc20b96c2a7"),
  },
  {
    id: 2,
    title: "Диплом Союза Архитекторов",
    text: "За проект бассейна в ЖК «Монолит», МО, Новая Рига",
    img: u("photo-1540555700478-4be289fbecef"),
  },
  {
    id: 3,
    title: "Диплом Союза Архитекторов России «Архи-конкурс 2011», 3-е место в номинации «Лучший интерьер»",
    text: "За проект интерьера квартиры «Московский Модерн XXI века»",
    img: u("photo-1618221195710-dd6b41faaea6"),
  },
  {
    id: 4,
    title: "Диплом профессионального клуба «Высокий дизайн»",
    text: "За проект интерьера квартиры «Московский Модерн XXI века»",
    img: u("photo-1600607687939-ce8a6c25118c"),
  },
  {
    id: 5,
    title:
      "Диплом номинанта открытого всероссийского конкурса от Совета экспертов интерьерного дизайна и архитектурной среды",
    text: "За дизайн интерьера офиса «Зевс» в Москва-сити, Башня Санкт-Петербург",
    img: u("photo-1497366216548-37526070297c"),
  },
  {
    id: 6,
    title: "«Пять звезд» в номинации трейд-стендов на выставке «Moscow Flower Show 2018»",
    text: "За проект сада «Садовые Подмостки» в рамках Московского международного фестиваля садов и цветов",
    img: u("photo-1416879595882-3373a0480b5b"),
  },
];

/* Rasm yuklanmasa chiroyli gradient ko'rsatadi */
function SmartImg({ src, className }) {
  const [ok, setOk] = useState(true);
  if (!ok) return <div className={`${className} gift__fallback`} />;
  return <img className={className} src={src} alt="" loading="lazy" onError={() => setOk(false)} />;
}

/* Element ekranga kirganda true bo'ladi */
function useInView(threshold = 0.2) {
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

function AwardRow({ item, index, onOpen }) {
  const [ref, seen] = useInView();

  return (
    <article ref={ref} className={`gift__row ${seen ? "is-visible" : ""}`}>
      <div className="gift__thumb">
        <SmartImg className="gift__img" src={item.img} />
        <span className="gift__num">{String(index + 1).padStart(2, "0")}</span>
      </div>

      <div className="gift__info">
        <h2 className="gift__name">{item.title}</h2>
        <p className="gift__desc">{item.text}</p>
        <button type="button" className="btn-gold gift__btn" onClick={() => onOpen(item)}>
          Подробнее
        </button>
      </div>
    </article>
  );
}

export default function Gift() {
  const [active, setActive] = useState(null);

  /* Modal: Escape bilan yopiladi, sahifa scroll bo'lmaydi */
  useEffect(() => {
    if (!active) return;
    const onKey = (e) => e.key === "Escape" && setActive(null);
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [active]);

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
            <Link to="/media">Медиафайлы</Link>
            <ChevronRight size={14} />
            <span>Награды</span>
          </nav>

          <h1 className="section-title medi__title">Наши награды</h1>

          <div className="gift__list">
            {AWARDS.map((a, i) => (
              <AwardRow key={a.id} item={a} index={i} onOpen={setActive} />
            ))}
          </div>
        </div>
      </main>

      {active && (
        <div className="gift__modal" role="dialog" aria-modal="true" onClick={() => setActive(null)}>
          <div className="gift__dialog" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="gift__close" aria-label="Закрыть" onClick={() => setActive(null)}>
              <X size={20} />
            </button>
            <SmartImg className="gift__dialog-img" src={active.img} />
            <div className="gift__dialog-body">
              <h3 className="gift__dialog-title">{active.title}</h3>
              <p className="gift__dialog-text">{active.text}</p>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </>
  );
}