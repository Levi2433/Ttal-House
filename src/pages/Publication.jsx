import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronRight, ArrowUpRight } from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "./Medi.css";
import "./Publication.css";

/* ====== RASMLAR (onlayn havola; o'zingizniki bilan almashtirsangiz bo'ladi) ====== */
const u = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=75`;

/* cat: "Журналы" | "Интернет" | "Книги"   url: maqola havolasi */
const PUBLICATIONS = [
  {
    id: 1,
    cat: "Журналы",
    source: "Журнал о дизайне интерьера",
    year: "2012",
    title: "Интерьер квартиры «Московский Модерн XXI века»",
    text: "Подробный разбор проекта: планировочные решения, подбор материалов и авторская мебель.",
    img: u("photo-1586075010923-2dd4570fb338"),
    url: "#",
  },
  {
    id: 2,
    cat: "Интернет",
    source: "Архитектурный портал",
    year: "2013",
    title: "Бассейн в ЖК «Монолит»: свет, камень и вода",
    text: "История создания спа-зоны, получившей награды профессиональных конкурсов.",
    img: u("photo-1504711434969-e33886168f5c"),
    url: "#",
  },
  {
    id: 3,
    cat: "Книги",
    source: "Ежегодник «Лучшие интерьеры»",
    year: "2014",
    title: "Загородный дом: от эскиза до новоселья",
    text: "Проект дома «под ключ» вошёл в ежегодный сборник лучших работ российских студий.",
    img: u("photo-1544716278-ca5e3f4abd8c"),
    url: "#",
  },
  {
    id: 4,
    cat: "Журналы",
    source: "Журнал о загородной жизни",
    year: "2016",
    title: "Сад «Садовые Подмостки»: пять звёзд на выставке",
    text: "Как дизайн сада превратился в победителя в номинации трейд-стендов.",
    img: u("photo-1457369804613-52c61a468e7d"),
    url: "#",
  },
  {
    id: 5,
    cat: "Интернет",
    source: "Интернет-издание о недвижимости",
    year: "2018",
    title: "Офис «Зевс» в Москва-сити: пространство для команды",
    text: "Интервью с автором проекта о том, как создаётся офис, в котором приятно работать.",
    img: u("photo-1495446815901-a7297e633e8d"),
    url: "#",
  },
  {
    id: 6,
    cat: "Книги",
    source: "Каталог проектов студии",
    year: "2020",
    title: "Элитная недвижимость «под ключ»: наш подход",
    text: "Этапы работы, роли специалистов и принципы, по которым мы ведём проекты.",
    img: u("photo-1524995997946-a1c2e315a42f"),
    url: "#",
  },
];

const FILTERS = ["Все", "Журналы", "Интернет", "Книги"];

/* Rasm yuklanmasa chiroyli gradient ko'rsatadi */
function SmartImg({ src, className }) {
  const [ok, setOk] = useState(true);
  if (!ok) return <div className={`${className} pub__fallback`} />;
  return <img className={className} src={src} alt="" loading="lazy" onError={() => setOk(false)} />;
}

/* Element ekranga kirganda true bo'ladi */
function useInView(threshold = 0.15) {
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

function Card({ item, order }) {
  const [ref, seen] = useInView();

  return (
    <article
      ref={ref}
      className={`pub__card pub__card--d${order % 3} ${seen ? "is-visible" : ""}`}
    >
      <div className="pub__media">
        <SmartImg className="pub__img" src={item.img} />
        <span className="pub__year">{item.year}</span>
      </div>

      <div className="pub__body">
        <span className="pub__source">{item.source}</span>
        <h2 className="pub__name">{item.title}</h2>
        <p className="pub__text">{item.text}</p>

        <a className="pub__link" href={item.url} target="_blank" rel="noopener noreferrer">
          Читать
          <ArrowUpRight size={16} />
        </a>
      </div>
    </article>
  );
}

export default function Publication() {
  const [filter, setFilter] = useState("Все");
  const list = filter === "Все" ? PUBLICATIONS : PUBLICATIONS.filter((p) => p.cat === filter);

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
            <span>Публикации</span>
          </nav>

          <h1 className="section-title medi__title">Публикации о нас</h1>

          <div className="pub__filters" role="tablist" aria-label="Фильтр публикаций">
            {FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                role="tab"
                aria-selected={filter === f}
                className={`pub__chip ${filter === f ? "is-active" : ""}`}
                onClick={() => setFilter(f)}
              >
                {f}
              </button>
            ))}
          </div>

          {/* key filter o'zgarganda kartalar qaytadan animatsiya bilan chiqadi */}
          <div className="pub__grid" key={filter}>
            {list.map((p, i) => (
              <Card key={p.id} item={p} order={i} />
            ))}
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}