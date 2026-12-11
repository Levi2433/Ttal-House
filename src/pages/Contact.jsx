import { useEffect, useRef, useState } from "react";
import { Phone, Send, Mail, Copy, Check, ArrowUpRight, User, MessageSquare, AlertTriangle } from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { sendMessage } from "../api/sendMessage";
import "./Contact.css";

/* ====== ALOQA MA'LUMOTLARI (shu yerdan o'zgartirasiz) ====== */
const PHONE_VIEW = "+998 99 103 23 53";
const PHONE_LINK = "+998991032353";
const TELEGRAM_URL = "https://t.me/leviackerman7652";
const TELEGRAM_HANDLE = "@leviackerman7652";
const INSTAGRAM_USER = "a.izzatilla2";
const EMAIL = "italproekt@gmail.com";

/* Instagram logotipi (lucide'ning yangi versiyalarida brend ikonkalari yo'q) */
function InstaIcon({ size = 24 }) {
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

const CHANNELS = [
  {
    key: "phone",
    label: "Телефон",
    value: PHONE_VIEW,
    href: `tel:${PHONE_LINK}`,
    copy: PHONE_VIEW,
    icon: <Phone size={24} strokeWidth={1.6} />,
  },
  {
    key: "telegram",
    label: "Telegram",
    value: TELEGRAM_HANDLE,
    note: "В этом канале вы получаете важные новости сайта",
    href: TELEGRAM_URL,
    external: true,
    icon: <Send size={24} strokeWidth={1.6} />,
  },
  {
    key: "instagram",
    label: "Instagram",
    value: `@${INSTAGRAM_USER}`,
    href: `https://instagram.com/${INSTAGRAM_USER}`,
    external: true,
    icon: <InstaIcon />,
  },
  {
    key: "email",
    label: "E-mail",
    value: EMAIL,
    href: `mailto:${EMAIL}`,
    copy: EMAIL,
    icon: <Mail size={24} strokeWidth={1.6} />,
  },
];

/* ====== TEKSHIRUV (validation) ====== */
const VALIDATORS = {
  name: (v) => {
    const s = v.trim();
    if (!s) return "Введите ваше имя";
    if (s.length < 2) return "Имя слишком короткое (минимум 2 символа)";
    if (/\d/.test(s)) return "Имя не должно содержать цифры";
    return "";
  },
  phone: (v) => {
    const digits = v.replace(/\D/g, "");
    if (!v.trim()) return "Введите номер телефона";
    if (digits.length < 10 || digits.length > 15) return "Введите корректный номер (10–15 цифр)";
    return "";
  },
  email: (v) => {
    const s = v.trim();
    if (!s) return "Введите e-mail";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s)) return "Введите корректный e-mail, например name@mail.com";
    return "";
  },
  message: (v) => {
    const s = v.trim();
    if (!s) return "Напишите ваше сообщение";
    if (s.length < 10) return "Сообщение слишком короткое (минимум 10 символов)";
    if (v.length > MAX_MESSAGE) return `Сообщение слишком длинное (максимум ${MAX_MESSAGE} символов)`;
    return "";
  },
};

const MAX_MESSAGE = 1000;
const FIELDS = ["name", "phone", "email", "message"];
const EMPTY = { name: "", phone: "", email: "", message: "", website: "" }; /* website = honeypot */

const validateAll = (values) =>
  FIELDS.reduce((acc, f) => ({ ...acc, [f]: VALIDATORS[f](values[f]) }), {});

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

export default function Contact() {
  const [formWrapRef, formSeen] = useInView();
  const formRef = useRef(null);

  const [values, setValues] = useState(EMPTY);
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [shake, setShake] = useState(false);
  const [status, setStatus] = useState("idle"); /* idle | sending | sent */
  const [serverError, setServerError] = useState("");
  const [copied, setCopied] = useState("");

  const errors = validateAll(values);
  const showError = (f) => (touched[f] || submitted) && errors[f];
  const isValid = (f) => touched[f] && !errors[f] && values[f].trim() !== "";

  /* ----- Maydonlar ----- */
  const handleChange = (e) => {
    const { name, value } = e.target;
    const next = name === "phone" ? value.replace(/[^\d+()\-\s]/g, "") : value;
    setValues((v) => ({ ...v, [name]: next }));
    if (serverError) setServerError("");
  };

  const handleBlur = (e) => setTouched((t) => ({ ...t, [e.target.name]: true }));

  /* ----- Yuborish ----- */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitted(true);

    const errs = validateAll(values);
    if (Object.values(errs).some(Boolean)) {
      setShake(true);
      setTimeout(() => setShake(false), 600);
      requestAnimationFrame(() => {
        formRef.current?.querySelector('[aria-invalid="true"]')?.focus();
      });
      return;
    }

    setStatus("sending");
    setServerError("");

    try {
      await sendMessage({
        name: values.name.trim(),
        phone: values.phone.trim(),
        email: values.email.trim(),
        message: values.message.trim(),
        website: values.website /* honeypot: odamda bo'sh bo'ladi */,
      });
      setStatus("sent");
      setValues(EMPTY);
      setTouched({});
      setSubmitted(false);
    } catch (err) {
      setStatus("idle");
      setServerError(err.message);
    }
  };

  const reset = () => setStatus("idle");

  /* ----- Nusxalash ----- */
  const handleCopy = async (key, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      setTimeout(() => setCopied(""), 1700);
    } catch {
      /* clipboard mavjud emas: jim o'tkazib yuboramiz */
    }
  };

  return (
    <>
      <Navbar />

      <main className="contact">
        <div className="contact__blob contact__blob--a" />
        <div className="contact__blob contact__blob--b" />
        <span className="contact__watermark" aria-hidden="true">
          ITAL
        </span>

        <div className="container contact__grid">
          {/* ---------- Chap: aloqa kanallari ---------- */}
          <div className="contact__info">
            <h1 className="section-title contact__title">Свяжитесь с нами</h1>
            <p className="contact__lead">
              Выберите удобный способ связи или оставьте сообщение в форме, и мы ответим вам в ближайшее время.
            </p>

            <ul className="contact__channels">
              {CHANNELS.map((c) => (
                <li key={c.key} className={`contact__card contact__card--${c.key}`}>
                  <a
                    className="contact__link"
                    href={c.href}
                    {...(c.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  >
                    <span className="contact__icon">
                      <span className="contact__icon-glyph">{c.icon}</span>
                    </span>

                    <span className="contact__texts">
                      <span className="contact__label">{c.label}</span>
                      <span className="contact__value">{c.value}</span>
                      {c.note && <span className="contact__note">{c.note}</span>}
                    </span>

                    {c.external && <ArrowUpRight size={18} className="contact__out" />}
                  </a>

                  {c.copy && (
                    <button
                      type="button"
                      className={`contact__copy ${copied === c.key ? "is-copied" : ""}`}
                      aria-label={`Скопировать: ${c.label}`}
                      onClick={() => handleCopy(c.key, c.copy)}
                    >
                      {copied === c.key ? <Check size={16} /> : <Copy size={16} />}
                      <span className="contact__tip">{copied === c.key ? "Скопировано" : "Копировать"}</span>
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* ---------- O'ng: forma ---------- */}
          <div ref={formWrapRef} className={`contact__formwrap ${formSeen ? "is-visible" : ""}`}>
            <span className="contact__deco contact__deco--1" aria-hidden="true" />
            <span className="contact__deco contact__deco--2" aria-hidden="true" />

            <div className="contact__panel">
              {status === "sent" ? (
                <div className="contact__done" role="status">
                  <div className="contact__sparks" aria-hidden="true">
                    {Array.from({ length: 8 }).map((_, i) => (
                      <span key={i} />
                    ))}
                  </div>

                  <svg className="contact__check" viewBox="0 0 64 64" aria-hidden="true">
                    <circle cx="32" cy="32" r="28" pathLength="1" />
                    <path d="M19 33l9 9 17-19" pathLength="1" />
                  </svg>

                  <h2 className="contact__done-title">Сообщение отправлено!</h2>
                  <p className="contact__done-text">
                    Ваше сообщение успешно отправлено. Мы обязательно свяжемся с вами.
                  </p>
                  <button type="button" className="btn-gold contact__done-btn" onClick={reset}>
                    Отправить ещё
                  </button>
                </div>
              ) : (
                <form
                  ref={formRef}
                  className={`contact__form ${shake ? "is-shake" : ""}`}
                  onSubmit={handleSubmit}
                  noValidate
                >
                  <h2 className="contact__form-title">Напишите нам</h2>
                  <p className="contact__form-sub">Все поля обязательны для заполнения</p>

                  {/* Honeypot: odam ko'rmaydi, botlar to'ldiradi */}
                  <input
                    className="contact__hp"
                    type="text"
                    name="website"
                    value={values.website}
                    onChange={handleChange}
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden="true"
                  />

                  <div className="contact__row">
                    <Field
                      name="name"
                      label="Ваше имя"
                      icon={<User size={18} />}
                      value={values.name}
                      error={showError("name")}
                      valid={isValid("name")}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      autoComplete="name"
                    />
                    <Field
                      name="phone"
                      type="tel"
                      label="Номер телефона"
                      icon={<Phone size={18} />}
                      value={values.phone}
                      error={showError("phone")}
                      valid={isValid("phone")}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      autoComplete="tel"
                    />
                  </div>

                  <Field
                    name="email"
                    type="email"
                    label="E-mail"
                    icon={<Mail size={18} />}
                    value={values.email}
                    error={showError("email")}
                    valid={isValid("email")}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    autoComplete="email"
                  />

                  <Field
                    name="message"
                    area
                    label="Ваше сообщение"
                    icon={<MessageSquare size={18} />}
                    value={values.message}
                    error={showError("message")}
                    valid={isValid("message")}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    counter={`${values.message.length} / ${MAX_MESSAGE}`}
                    overLimit={values.message.length > MAX_MESSAGE}
                  />

                  {serverError && (
                    <p className="contact__server-error" role="alert">
                      <AlertTriangle size={18} />
                      {serverError}
                    </p>
                  )}

                  <button type="submit" className="btn-gold contact__submit" disabled={status === "sending"}>
                    {status === "sending" ? (
                      <span className="contact__spinner" />
                    ) : (
                      <>
                        Отправить
                        <Send size={18} className="contact__plane" />
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}

/* Bitta maydon: suzuvchi label, ikonka, xato va "to'g'ri" belgisi */
function Field({ name, label, icon, type = "text", area, value, error, valid, counter, overLimit, ...rest }) {
  const Tag = area ? "textarea" : "input";
  const errId = `${name}-error`;

  return (
    <div className={`contact__field ${area ? "contact__field--area" : ""} ${error ? "has-error" : ""} ${valid ? "is-valid" : ""}`}>
      <div className="contact__box">
        <span className="contact__ficon">{icon}</span>

        <Tag
          className={`contact__input ${area ? "contact__textarea" : ""}`}
          name={name}
          value={value}
          placeholder=" "
          aria-invalid={error ? "true" : "false"}
          aria-describedby={error ? errId : undefined}
          {...(area ? {} : { type })}
          {...rest}
        />
        <span className="contact__flabel">{label}</span>
        <span className="contact__tick" aria-hidden="true">
          <Check size={16} />
        </span>
      </div>

      <div className="contact__meta">
        <p id={errId} className="contact__error" role="alert">
          {error}
        </p>
        {counter && <span className={`contact__counter ${overLimit ? "is-over" : ""}`}>{counter}</span>}
      </div>
    </div>
  );
}