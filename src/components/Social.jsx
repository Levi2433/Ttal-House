import { useEffect, useRef, useState } from "react";
import { Layers, Clapperboard, ArrowUpRight } from "lucide-react";
import "./Social.css";

/* Instagram sahifangiz havolasi */
const INSTAGRAM_URL = "https://instagram.com/";

/* ====== RASMLAR (onlayn havola; o'zingizniki bilan almashtirsangiz bo'ladi) ====== */
const u = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=600&q=75`;

/* type: "album" (bir nechta rasm), "reel" (video), yoki bo'sh */
const POSTS = [
  { id: 1, img: u("photo-1576013551627-0cc20b96c2a7"), type: "album" },
  { id: 2, img: u("photo-1482192505345-5655af888cc4"), type: "reel" },
  { id: 3, img: u("photo-1556911220-bff31c812dba"), type: "" },
  { id: 4, img: u("photo-1449844908441-8829872d2607"), type: "album" },
  { id: 5, img: u("photo-1600607687939-ce8a6c25118c"), type: "reel" },
  { id: 6, img: u("photo-1523217582562-09d0def993a6"), type: "" },
  { id: 7, img: u("photo-1480074568708-e7b720bb3f09"), type: "reel" },
  { id: 8, img: u("photo-1548013146-72479768bada"), type: "reel" },
];

/* Instagram logotipi (lucide'ning yangi versiyalarida brend ikonkalari yo'q) */
function InstaIcon({ size = 30 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="2" y="2" width="20" height="20" rx="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  );
}

/* Rasm yuklanmasa chiroyli gradient ko'rsatadi */
function SmartImg({ src, className }) {
  const [ok, setOk] = useState(true);
  if (!ok) return <div className={`${className} social__fallback`} />;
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
      { threshold: 0.12 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return [ref, seen];
}

export default function Social() {
  const [ref, seen] = useReveal();

  return (
    <section id="media" ref={ref} className={`social ${seen ? "is-visible" : ""}`}>
      <div className="container">
        <h2 className="section-title social__title">
          Присоединяйтесь к нам
          <br />в Instagram
        </h2>

        <div className="social__grid">
          {POSTS.map((p) => (
            <a
              key={p.id}
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="social__tile"
              aria-label="Открыть Instagram"
            >
              <SmartImg className="social__img" src={p.img} />

              {p.type === "album" && <Layers size={16} className="social__type" />}
              {p.type === "reel" && <Clapperboard size={16} className="social__type" />}

              <span className="social__hover">
                <InstaIcon />
              </span>
            </a>
          ))}
        </div>

        <div className="social__more">
          <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="btn-gold social__btn">
            Присоединиться
            <ArrowUpRight size={16} />
          </a>
        </div>
      </div>
    </section>
  );
}