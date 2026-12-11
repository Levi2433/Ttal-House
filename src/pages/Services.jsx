import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { X, CheckCircle2 } from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "./About.css"; /* Tablar (О нас / Услуги) stillari shu yerda */
import "./Services.css";

/* ====== RASMLAR (onlayn havola; o'zingizniki bilan almashtirsangiz bo'ladi) ====== */
const u = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=800&q=75`;

const SERVICES = [
  {
    id: 1,
    text: "Выездная консультация на участок перед покупкой земельного участка",
    price: "20 000 р.",
    img: u("photo-1500382017468-9049fed747ef"),
  },
  {
    id: 2,
    text: "Разберу готовый проект. Онлайн консультация более 1 часа",
    price: "15 000 р.",
    img: u("photo-1573497019940-1c28c88b4f3e"),
  },
  {
    id: 3,
    text: "Разберу готовый проект. Консультация с выездом на участок",
    price: "30 000 р.",
    img: u("photo-1503387762-592deb58ef4e"),
  },
  {
    id: 4,
    text: "Дизайн проекта интерьера",
    price: "от 6500 р/м²",
    img: u("photo-1618221195710-dd6b41faaea6"),
  },
  {
    id: 5,
    text: "Архитектурный проект",
    price: "от 6500 р/м²",
    img: u("photo-1487958449943-2429e8be8625"),
  },
];

/* Rasm yuklanmasa chiroyli gradient ko'rsatadi */
function SmartImg({ src, className }) {
  const [ok, setOk] = useState(true);
  if (!ok) return <div className={`${className} svc__fallback`} />;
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

function ServiceCard({ item, order, onRequest }) {
  const [ref, seen] = useInView();

  return (
    <article ref={ref} className={`svc__card svc__card--d${order % 3} ${seen ? "is-visible" : ""}`}>
      <div className="svc__media">
        <SmartImg className="svc__img" src={item.img} />
        <span className="svc__shine" />
      </div>

      <p className="svc__text">{item.text}</p>
      <p className="svc__price">{item.price}</p>

      <button type="button" className="btn-gold svc__btn" onClick={() => onRequest(item)}>
        Оставить заявку
      </button>
    </article>
  );
}

export default function Services() {
  const [target, setTarget] = useState(null); /* tanlangan xizmat (modal) */
  const [form, setForm] = useState({ name: "", phone: "" });
  const [errors, setErrors] = useState({});
  const [shake, setShake] = useState(false);
  const [status, setStatus] = useState("idle"); /* idle | sending | sent */

  const close = () => {
    setTarget(null);
    setStatus("idle");
    setErrors({});
    setForm({ name: "", phone: "" });
  };

  /* Modal: Escape bilan yopiladi, sahifa scroll bo'lmaydi */
  useEffect(() => {
    if (!target) return;
    const onKey = (e) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [target]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    const next = name === "phone" ? value.replace(/[^\d+()\-\s]/g, "") : value;
    setForm((f) => ({ ...f, [name]: next }));
    if (errors[name]) setErrors((er) => ({ ...er, [name]: false }));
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
    setTimeout(() => setStatus("sent"), 1000);
  };

  return (
    <>
      <Navbar />

      <main className="svc">
        <div className="svc__blob svc__blob--a" />
        <div className="svc__blob svc__blob--b" />

        <div className="container svc__inner">
          {/* ---------- Tablar ---------- */}
          <div className="about__tabs">
            <Link to="/about" className="about__tab">
              О нас
            </Link>
            <Link to="/services" className="about__tab is-active" aria-current="page">
              Услуги
            </Link>
          </div>

          <h1 className="section-title svc__title">Наши услуги</h1>

          <div className="svc__grid">
            {SERVICES.map((s, i) => (
              <ServiceCard key={s.id} item={s} order={i} onRequest={setTarget} />
            ))}
          </div>
        </div>
      </main>

      {/* ---------- Zayavka modali ---------- */}
      {target && (
        <div className="svc__modal" role="dialog" aria-modal="true" onClick={close}>
          <div className="svc__dialog" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="svc__close" aria-label="Закрыть" onClick={close}>
              <X size={20} />
            </button>

            {status === "sent" ? (
              <div className="svc__done">
                <CheckCircle2 size={64} strokeWidth={1.4} className="svc__done-icon" />
                <h3 className="svc__done-title">Заявка отправлена!</h3>
                <p className="svc__done-text">Мы свяжемся с вами в ближайшее время.</p>
                <button type="button" className="btn-gold svc__done-btn" onClick={close}>
                  Закрыть
                </button>
              </div>
            ) : (
              <form className={`svc__form ${shake ? "is-shake" : ""}`} onSubmit={handleSubmit} noValidate>
                <h3 className="svc__form-title">Оставить заявку</h3>
                <p className="svc__form-service">{target.text}</p>
                <p className="svc__form-price">{target.price}</p>

                <label className={`svc__field ${errors.name ? "has-error" : ""}`}>
                  <input
                    className="svc__input"
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder=" "
                    autoComplete="name"
                  />
                  <span className="svc__label">Ваше имя</span>
                </label>

                <label className={`svc__field ${errors.phone ? "has-error" : ""}`}>
                  <input
                    className="svc__input"
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder=" "
                    autoComplete="tel"
                  />
                  <span className="svc__label">Номер телефона</span>
                </label>

                <button type="submit" className="btn-gold svc__submit" disabled={status === "sending"}>
                  {status === "sending" ? <span className="svc__spinner" /> : "Отправить"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      <Footer />
    </>
  );
}