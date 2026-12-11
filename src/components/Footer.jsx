import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Phone, Mail, Pin, ArrowUp } from "lucide-react";
import "./Footer.css";

/* ====== MA'LUMOTLAR ====== */
const PHONE_VIEW = "+ 7 (499) 409-16-12";
const PHONE_LINK = "+74994091612";
const EMAIL = "italproekt@gmail.com";
const DESIGNER = "Linar";

const INFO_LINKS = [
  { label: "Загородные дома", to: "/#projects" },
  { label: "Квартиры", to: "/#projects" },
  { label: "Нежилые помещения", to: "/#projects" },
  { label: "Медиафайлы", to: "/media" },
  { label: "О компании", to: "/about" },
];

/* Brend ikonkalari (lucide'ning yangi versiyalarida yo'q, shuning uchun o'zimiz chizdik) */
function Svg({ children }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

const SOCIALS = [
  {
    name: "Facebook",
    href: "https://facebook.com/",
    icon: (
      <Svg>
        <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
      </Svg>
    ),
  },
  {
    name: "YouTube",
    href: "https://youtube.com/",
    icon: (
      <Svg>
        <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z" />
        <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02" />
      </Svg>
    ),
  },
  {
    name: "Pinterest",
    href: "https://pinterest.com/",
    icon: <Pin size={18} strokeWidth={1.8} />,
  },
  {
    name: "Instagram",
    href: "https://instagram.com/",
    icon: (
      <Svg>
        <rect x="2" y="2" width="20" height="20" rx="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
      </Svg>
    ),
  },
];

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
      { threshold: 0.2 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return [ref, seen];
}

export default function Footer() {
  const [ref, seen] = useReveal();

  const scrollTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  return (
    <footer id="contacts" ref={ref} className={`footer ${seen ? "is-visible" : ""}`}>
      <div className="footer__glow" />

      <div className="container footer__inner">
        <div className="footer__top">
          <Link to="/" className="footer__logo" aria-label="ITAL Project">
            <span className="footer__logo-word">ITAL</span>
            <span className="footer__logo-sub">P R O J E C T</span>
          </Link>

          <div className="footer__col">
            <h4 className="footer__heading">Информация</h4>
            <ul className="footer__list">
              {INFO_LINKS.map((l) => (
                <li key={l.label}>
                  <Link to={l.to} className="footer__link">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer__col">
            <h4 className="footer__heading">Контакты</h4>
            <ul className="footer__list footer__list--contacts">
              <li>
                <a href={`tel:${PHONE_LINK}`} className="footer__contact">
                  <Phone size={18} strokeWidth={1.5} />
                  {PHONE_VIEW}
                </a>
              </li>
              <li>
                <a href={`mailto:${EMAIL}`} className="footer__contact">
                  <Mail size={18} strokeWidth={1.5} />
                  {EMAIL}
                </a>
              </li>
            </ul>
          </div>

          <div className="footer__col">
            <h4 className="footer__heading">Соц. сети</h4>
            <div className="footer__socials">
              {SOCIALS.map((s) => (
                <a
                  key={s.name}
                  href={s.href}
                  className="footer__social"
                  aria-label={s.name}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {s.icon}
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="footer__bottom">
          <a href="#" className="footer__policy">
            Политика конфиденциальности
          </a>

          <button type="button" className="footer__up" aria-label="Наверх" onClick={scrollTop}>
            <ArrowUp size={18} />
          </button>

          <span className="footer__designer">designed by {DESIGNER}</span>
        </div>
      </div>
    </footer>
  );
}