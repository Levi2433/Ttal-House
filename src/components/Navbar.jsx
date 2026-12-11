import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import "./Navbar.css";

const LINKS = [
  { label: "Наши проекты", to: "/#projects", id: "projects" },
  { label: "Медиа", to: "/media", route: "media" },
  { label: "О нас", to: "/about", route: "about" },
  { label: "Контакты", to: "/contact", id: "contacts" },
];


const ROUTE_GROUPS = {
  media: ["/media", "/publication", "/gift", "/comment"],
  about: ["/about", "/services"],
};

export default function Navbar() {
  const { pathname } = useLocation();
  const isHome = pathname === "/";

  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [spy, setSpy] = useState("projects");

  /* Scroll bo'lganda fon paydo bo'ladi */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* Bosh sahifada qaysi bo'limda ekanligini kuzatadi (scrollspy) */
  useEffect(() => {
    if (!isHome) return;
    const targets = LINKS.filter((l) => l.id)
      .map((l) => document.getElementById(l.id))
      .filter(Boolean);
    if (!targets.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setSpy(e.target.id);
        });
      },
      { rootMargin: "-40% 0px -50% 0px" }
    );
    targets.forEach((t) => io.observe(t));
    return () => io.disconnect();
  }, [isHome]);

  /* Sahifa almashganda menyu yopiladi */
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  /* Mobil menyu ochiqligida sahifa scroll bo'lmaydi */
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const isActive = (l) =>
    l.route
      ? ROUTE_GROUPS[l.route].some((r) => pathname.startsWith(r))
      : isHome && spy === l.id;

  /* Bosh sahifadan boshqa sahifalarda oq fon uchun to'q rangli navbar */
  const light = !isHome;

  return (
    <header
      className={`navbar ${light ? "navbar--light" : ""} ${scrolled ? "is-scrolled" : ""} ${
        open ? "is-open" : ""
      }`}
    >
      <div className="container navbar__inner">
        <Link to="/" className="navbar__logo" aria-label="ITAL Project">
          <span className="navbar__logo-word">ITAL</span>
          <span className="navbar__logo-sub">P R O J E C T</span>
        </Link>

        <nav className="navbar__menu" aria-label="Главное меню">
          {LINKS.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className={`navbar__link ${isActive(l) ? "is-active" : ""}`}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <button
          type="button"
          className="navbar__burger"
          aria-label="Меню"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X size={26} /> : <Menu size={26} />}
        </button>
      </div>
    </header>
  );
}