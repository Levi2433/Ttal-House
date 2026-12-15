/*
  Netlify Function: Contact formadan kelgan xabarni Telegram botga yuboradi.

  Netlify'da Site settings -> Environment variables bo'limiga shularni qo'shing:
    TELEGRAM_BOT_TOKEN   (@BotFather bergan token)
    TELEGRAM_CHAT_ID     (xabar keladigan chat/guruh/kanal ID si)

  Kelajakda boshqa narsalar kerak bo'lsa (email, Google Sheets, CRM...),
  quyidagi "BOSHQA XIZMATLAR" joyiga qo'shasiz va kerakli kalitlarni shu yerdagi
  Environment variables'ga yozasiz. Kalitlar brauzerga chiqmaydi.
*/

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });

/* Telegram HTML rejimi uchun maxsus belgilarni xavfsiz qiladi */
const esc = (s = "") =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/* Server tomonida ham tekshiruv (frontenddagi tekshiruvga ishonib bo'lmaydi) */
function validate({ name, phone, email, message }) {
  if (typeof name !== "string" || name.trim().length < 2 || name.length > 80) return "Некорректное имя";
  const digits = String(phone || "").replace(/\D/g, "");
  if (digits.length < 10 || digits.length > 15) return "Некорректный номер телефона";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(email || "").trim())) return "Некорректный e-mail";
  if (typeof message !== "string" || message.trim().length < 10 || message.length > 1000)
    return "Некорректное сообщение";
  return "";
}

export default async (req) => {
  if (req.method !== "POST") return json({ ok: false, error: "Method not allowed" }, 405);

  let data;
  try {
    data = await req.json();
  } catch {
    return json({ ok: false, error: "Неверный формат запроса" }, 400);
  }

  /* Honeypot: botlar yashirin maydonni to'ldiradi. Jim "muvaffaqiyat" qaytaramiz */
  if (data.website) return json({ ok: true });

  const problem = validate(data);
  if (problem) return json({ ok: false, error: problem }, 400);

  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) {
    console.error("TELEGRAM_BOT_TOKEN yoki TELEGRAM_CHAT_ID Netlify'da sozlanmagan");
    return json({ ok: false, error: "Сервер пока не настроен. Пожалуйста, свяжитесь с нами по телефону." }, 500);
  }

  const text =
    `📩 <b>Новое сообщение с сайта ITAL Project</b>\n\n` +
    `👤 <b>Имя:</b> ${esc(data.name.trim())}\n` +
    `📞 <b>Телефон:</b> ${esc(data.phone.trim())}\n` +
    `✉️ <b>E-mail:</b> ${esc(data.email.trim())}\n\n` +
    `💬 <b>Сообщение:</b>\n${esc(data.message.trim())}`;

  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: "HTML",
        disable_web_page_preview: true,
      }),
    });

    if (!res.ok) {
      console.error("Telegram xatosi:", res.status, await res.text());
      return json({ ok: false, error: "Не удалось отправить сообщение. Попробуйте позже." }, 502);
    }
  } catch (err) {
    console.error("Telegram ulanish xatosi:", err);
    return json({ ok: false, error: "Не удалось отправить сообщение. Попробуйте позже." }, 502);
  }

  /* ===== BOSHQA XIZMATLAR (kerak bo'lganda shu yerga qo'shing) =====
     Masalan: email yuborish (Resend), Google Sheets'ga yozish, CRM'ga yuborish.
     Kalitlar: process.env.SOMETHING_API_KEY
  ================================================================= */

  return json({ ok: true });
};

/* Frontend shu manzilga murojaat qiladi */
export const config = { path: "/api/send-message" };