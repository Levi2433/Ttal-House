import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronRight, ChevronLeft, Star, CheckCircle2 } from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "./Medi.css";
import "./Comment.css";

const REVIEWS = [
  {
    id: 1,
    name: "Страница художника",
    role: "Коллега",
    rating: 5,
    text: "Я восхищена профессиональными и человеческими качествами Анны. Остались самые приятные впечатления от сотрудничества. С первых минут общения появилось крайне редкое ощущение «всё будет хорошо». И действительно всё сложилось как нельзя лучше. Из множества моих картин Анна выбрала ту, которая идеально вписалась в интерьер. Надеюсь на дальнейшее сотрудничество!",
  },
  {
    id: 2,
    name: "Татьяна Великодная",
    role: "Заказчик",
    rating: 5,
    text: "У нас, как у заказчиков, было чёткое представление о том, что мы хотим получить в результате: квартира в старом Московском доме, с высокими потолками и лепниной, но современная по функциональности. Команда услышала каждое пожелание и предложила решения, о которых мы даже не думали.",
  },
  {
    id: 3,
    name: "Игорь Соколов",
    role: "Заказчик",
    rating: 5,
    text: "Строили загородный дом «под ключ». Всё прозрачно: сроки, бюджет, этапы. Авторский надзор не давал ни одной мелочи пройти мимо. Результат превзошёл ожидания, в дом хочется возвращаться каждый день.",
  },
  {
    id: 4,
    name: "Марина Кравец",
    role: "Партнёр",
    rating: 5,
    text: "Сотрудничаем уже несколько проектов. Очень сильная команда: тонкое чувство стиля, внимание к деталям и чёткое соблюдение договорённостей. Рекомендую как надёжного партнёра.",
  },
  {
    id: 5,
    name: "Елена Рябова",
    role: "Заказчик",
    rating: 5,
    text: "Заказывали дизайн-проект квартиры. Понравилось, что нас не торопили и подробно объясняли каждое решение. Подбор материалов и мебели был безупречным, а визуализации совпали с реальностью один в один.",
  },
];

const NAME_RE = /^[\p{L}\s'-]+$/u;
const EMPTY = { name: "", phone: "", text: "", rating: 0 };

const initials = (name) => name.trim().charAt(0).toUpperCase();

const validate = (f) => {
  const e = {};
  const n = f.name.trim();
  const d = f.phone.replace(/\D/g, "");
  const t = f.text.trim();
  if (n.length < 2) e.name = "Введите имя (минимум 2 буквы)";
  else if (!NAME_RE.test(n)) e.name = "Имя может содержать только буквы";
  if (d.length < 10 || d.length > 15) e.phone = "Введите корректный номер телефона";
  if (!f.rating) e.rating = "Поставьте оценку";
  if (t.length < 10) e.text = "Отзыв слишком короткий (минимум 10 символов)";
  else if (t.length > 600) e.text = "Максимум 600 символов";
  return e;
};

const loadMine = () => {
  try {
    return JSON.parse(localStorage.getItem("my_reviews")) || [];
  } catch {
    return [];
  }
};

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

export default function Comment() {
  const [carouselRef, carouselSeen] = useInView();
  const [formRef, formSeen] = useInView();
  const trackRef = useRef(null);
  const [edge, setEdge] = useState({ start: true, end: false });
  const [mine, setMine] = useState(loadMine);
  const [form, setForm] = useState(EMPTY);
  const [hover, setHover] = useState(0);
  const [errors, setErrors] = useState({});
  const [shake, setShake] = useState(false);
  const [status, setStatus] = useState("idle");

  const reviews = [...mine, ...REVIEWS];

  const updateEdge = () => {
    const el = trackRef.current;
    if (!el) return;
    setEdge({
      start: el.scrollLeft < 8,
      end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 8,
    });
  };

  useEffect(() => {
    updateEdge();
    window.addEventListener("resize", updateEdge);
    return () => window.removeEventListener("resize", updateEdge);
  }, []);

  useEffect(() => {
    updateEdge();
  }, [mine.length]);

  const go = (dir) => {
    const el = trackRef.current;
    if (!el) return;
    const card = el.querySelector(".comment__card");
    el.scrollBy({ left: dir * ((card ? card.offsetWidth : 420) + 28), behavior: "smooth" });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    const next = name === "phone" ? value.replace(/[^\d+()\-\s]/g, "") : value;
    setForm((f) => ({ ...f, [name]: next }));
    setErrors((er) => ({ ...er, [name]: undefined }));
    if (status === "sent") setStatus("idle");
  };

  const setRating = (n) => {
    setForm((f) => ({ ...f, rating: n }));
    setErrors((er) => ({ ...er, rating: undefined }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const er = validate(form);
    setErrors(er);
    if (Object.keys(er).length) {
      setShake(true);
      setTimeout(() => setShake(false), 600);
      return;
    }
    setStatus("sending");
    setTimeout(() => {
      const review = {
        id: Date.now(),
        name: form.name.trim(),
        role: "Заказчик",
        rating: form.rating,
        text: form.text.trim(),
      };
      const list = [review, ...mine];
      setMine(list);
      localStorage.setItem("my_reviews", JSON.stringify(list));
      setForm(EMPTY);
      setStatus("sent");
      carouselRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      trackRef.current?.scrollTo({ left: 0, behavior: "smooth" });
    }, 900);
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
            <Link to="/media">Медиафайлы</Link>
            <ChevronRight size={14} />
            <span>Отзывы</span>
          </nav>

          <h1 className="section-title medi__title">Отзывы наших клиентов</h1>

          <div ref={carouselRef} className={`comment__carousel ${carouselSeen ? "is-visible" : ""}`}>
            <div className="comment__track" ref={trackRef} onScroll={updateEdge}>
              {reviews.map((r) => (
                <article key={r.id} className="comment__card">
                  <header className="comment__head">
                    <span className="comment__avatar">{initials(r.name)}</span>
                    <div className="comment__who">
                      <b className="comment__name">{r.name}</b>
                      <span className="comment__stars" aria-label={`Оценка: ${r.rating} из 5`}>
                        {Array.from({ length: r.rating }).map((_, i) => (
                          <Star key={i} size={13} fill="currentColor" strokeWidth={0} />
                        ))}
                      </span>
                    </div>
                    <div className="comment__format">
                      Формат сотрудничества
                      <b>{r.role}</b>
                    </div>
                  </header>

                  <p className="comment__text">{r.text}</p>
                </article>
              ))}
            </div>

            <div className="comment__nav">
              <button
                type="button"
                className="comment__arrow"
                aria-label="Назад"
                disabled={edge.start}
                onClick={() => go(-1)}
              >
                <ChevronLeft size={20} />
              </button>
              <button
                type="button"
                className="comment__arrow comment__arrow--fill"
                aria-label="Вперёд"
                disabled={edge.end}
                onClick={() => go(1)}
              >
                <ChevronRight size={20} />
              </button>
            </div>
          </div>

          <section ref={formRef} className={`comment__form-wrap ${formSeen ? "is-visible" : ""}`}>
            <h2 className="comment__form-title">Заказывали проект у нас?</h2>
            <p className="comment__form-sub">
              Оставьте ваш отзыв в форме ниже и мы его опубликуем на нашем сайте
            </p>

            <form className={`comment__form ${shake ? "is-shake" : ""}`} onSubmit={handleSubmit} noValidate>
              <div className="comment__col">
                <label className={`comment__field ${errors.name ? "has-error" : ""}`}>
                  <input
                    className="comment__input"
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder=" "
                    autoComplete="name"
                    maxLength={40}
                  />
                  <span className="comment__label">Ваше имя</span>
                  {errors.name && <small className="comment__err">{errors.name}</small>}
                </label>

                <label className={`comment__field ${errors.phone ? "has-error" : ""}`}>
                  <input
                    className="comment__input"
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder=" "
                    autoComplete="tel"
                    maxLength={18}
                  />
                  <span className="comment__label">Номер телефона</span>
                  {errors.phone && <small className="comment__err">{errors.phone}</small>}
                </label>

                <div className={`comment__rate ${errors.rating ? "has-error" : ""}`} onMouseLeave={() => setHover(0)}>
                  <span>Ваша оценка</span>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      aria-label={`${n} из 5`}
                      className={n <= (hover || form.rating) ? "is-on" : ""}
                      onMouseEnter={() => setHover(n)}
                      onClick={() => setRating(n)}
                    >
                      <Star size={24} fill="currentColor" strokeWidth={0} />
                    </button>
                  ))}
                  {errors.rating && <small className="comment__err">{errors.rating}</small>}
                </div>

                <button type="submit" className="btn-gold comment__submit" disabled={status === "sending"}>
                  {status === "sending" ? <span className="comment__spinner" /> : "Отправить"}
                </button>
              </div>

              <label className={`comment__field comment__field--area ${errors.text ? "has-error" : ""}`}>
                <textarea
                  className="comment__input comment__textarea"
                  name="text"
                  value={form.text}
                  onChange={handleChange}
                  placeholder=" "
                  maxLength={600}
                />
                <span className="comment__label">Ваш отзыв</span>
                <small className="comment__count">{form.text.length} / 600</small>
                {errors.text && <small className="comment__err">{errors.text}</small>}
              </label>
            </form>

            {status === "sent" && (
              <p className="comment__success" role="status">
                <CheckCircle2 size={20} />
                Спасибо! Ваш отзыв отправлен и скоро появится на сайте.
              </p>
            )}
          </section>
        </div>
      </main>

      <Footer />
    </>
  );
}