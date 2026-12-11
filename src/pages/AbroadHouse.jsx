import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ZoomIn, CheckCircle2 } from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "./AbroadHouse.css";

/* ====== RASMLAR (onlayn havola; o'zingizniki bilan almashtirsangiz bo'ladi) ======
   DIQQAT: bu yerdagi `id` lar House.jsx dagi HOUSES ro'yxatidagi id lar bilan bir xil bo'lishi kerak. */
const u = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1400&q=80`;

const HOUSES = [
  { id: 1, title: "Кирпичный особняк", img: u("photo-1568605114967-8130f3a36994") },
  { id: 2, title: "Подмосковный Тюдор", img: u("photo-1518780664697-55e3ad937233") },
  { id: 3, title: "Терраса с камином", img: u("photo-1600585154340-be6161a56a0c") },
  { id: 4, title: "Классический особняк", img: u("photo-1512917774080-9991f1c4c750") },
  { id: 5, title: "Дом в берёзовой роще", img: u("photo-1564013799919-ab600027ffc6") },
  { id: 6, title: "Русская баня", img: u("photo-1540555700478-4be289fbecef") },
  { id: 7, title: "Бассейн и спа-зона", img: u("photo-1576013551627-0cc20b96c2a7") },
  { id: 8, title: "Гостиная с кинозалом", img: u("photo-1600210492486-724fe5c67fb0") },
];

function SmartImg({ src, className }) {
  const [ok, setOk] = useState(true);
  if (!ok) return <div className={`${className} ah__fallback`} />;
  return <img className={className} src={src} alt="" loading="lazy" onError={() => setOk(false)} />;
}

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

/* Bosilganda shu uyning o'z sahifasiga (id bo'yicha) o'tadi */
function Tile({ item, order, onOpen }) {
  const [ref, seen] = useInView();

  return (
    <div ref={ref} className={`ah__item ah__item--d${order % 3} ${seen ? "is-visible" : ""}`}>
      <button type="button" className="ah__tile" aria-label={item.title} onClick={() => onOpen(item.id)}>
        <SmartImg className="ah__img" src={item.img} />
        <span className="ah__shade" />
        <span className="ah__caption">
          <span className="ah__zoom">
            <ZoomIn size={20} />
          </span>
          <span className="ah__name">{item.title}</span>
        </span>
      </button>
    </div>
  );
}

export default function AbroadHouse() {
  const navigate = useNavigate();

  /* /abroad-house/:id  →  House.jsx shu id bo'yicha uyni ochadi */
  const openHouse = (id) => navigate(`/abroad-house/${id}`);

  /* ----- Forma ----- */
  const [ctaRef, ctaSeen] = useInView(0.25);
  const [form, setForm] = useState({ name: "", phone: "" });
  const [errors, setErrors] = useState({});
  const [shake, setShake] = useState(false);
  const [status, setStatus] = useState("idle"); /* idle | sending | sent */

  const handleChange = (e) => {
    const { name, value } = e.target;
    const val = name === "phone" ? value.replace(/[^\d+()\-\s]/g, "") : value;
    setForm((f) => ({ ...f, [name]: val }));
    if (errors[name]) setErrors((er) => ({ ...er, [name]: false }));
    if (status === "sent") setStatus("idle");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const er = {
      name: form.name.trim().length < 2,
      phone: form.phone.replace(/\D/g, "").length < 10,
    };
    setErrors(er);

    if (er.name || er.phone) {
      setShake(true);
      setTimeout(() => setShake(false), 600);
      return;
    }

    setStatus("sending");
    /* TODO: bu yerga serverga yuborishni ulang (fetch / Formspree / Telegram bot) */
    setTimeout(() => {
      setStatus("sent");
      setForm({ name: "", phone: "" });
    }, 1000);
  };

  return (
    <>
      <Navbar />

      <main className="ah">
        <div className="ah__blob ah__blob--a" />
        <div className="ah__blob ah__blob--b" />

        <div className="container ah__inner">
          <h1 className="section-title ah__title">Загородные дома</h1>

          <div className="ah__grid">
            {HOUSES.map((h, i) => (
              <Tile key={h.id} item={h} order={i} onOpen={openHouse} />
            ))}
          </div>
        </div>

        {/* ---------- Zayavka bloki ---------- */}
        <section ref={ctaRef} className={`ah__cta ${ctaSeen ? "is-visible" : ""}`}>
          <div className="container ah__cta-inner">
            <h2 className="ah__cta-title">Хотели бы загородный дом?</h2>
            <p className="ah__cta-sub">Оставьте заявку на сайте, и мы вам перезвоним в течение 15 минут</p>

            <form className={`ah__form ${shake ? "is-shake" : ""}`} onSubmit={handleSubmit} noValidate>
              <label className={`ah__field ${errors.name ? "has-error" : ""}`}>
                <input
                  className="ah__input"
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder=" "
                  autoComplete="name"
                />
                <span className="ah__label">Ваше имя</span>
              </label>

              <label className={`ah__field ${errors.phone ? "has-error" : ""}`}>
                <input
                  className="ah__input"
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder=" "
                  autoComplete="tel"
                />
                <span className="ah__label">Номер телефона</span>
              </label>

              <button type="submit" className="btn-gold ah__submit" disabled={status === "sending"}>
                {status === "sending" ? <span className="ah__spinner" /> : "Отправить"}
              </button>
            </form>

            {status === "sent" && (
              <p className="ah__success" role="status">
                <CheckCircle2 size={20} />
                Спасибо! Заявка отправлена, мы перезвоним вам в течение 15 минут.
              </p>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}