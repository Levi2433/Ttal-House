/*
  Contact formadan xabarni serverga yuboradi.

  Ishlash tartibi:
  - Production (Netlify): POST /api/send-message  ->  netlify/functions/send-message.mjs  ->  Telegram
  - `npm run dev` (oddiy Vite): server yo'q, shuning uchun DEMO rejim: yuborilgandek ko'rsatadi
    va ma'lumotni konsolga chiqaradi. Haqiqiy sinash uchun `netlify dev` ishlating.

  Boshqa manzil ishlatmoqchi bo'lsangiz: .env ga VITE_CONTACT_ENDPOINT=https://... yozing.
  DIQQAT: VITE_ bilan boshlangan o'zgaruvchilar brauzerga ochiq chiqadi, shuning uchun
  token yoki parolni HECH QACHON VITE_ bilan yozmang. Ular faqat Netlify funksiyasida bo'ladi.
*/

const ENDPOINT = import.meta.env.VITE_CONTACT_ENDPOINT || "/api/send-message.mjs";
const DEMO = import.meta.env.DEV && !import.meta.env.VITE_CONTACT_ENDPOINT;

export async function sendMessage(payload) {
  if (DEMO) {
    console.info("[DEMO] Xabar yuborilmadi (dev rejim). Ma'lumot:", payload);
    await new Promise((r) => setTimeout(r, 1100));
    return { ok: true, demo: true };
  }

  let res;
  try {
    res = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new Error("Нет соединения с сервером. Проверьте интернет и попробуйте ещё раз.");
  }

  let data = null;
  try {
    data = await res.json();
  } catch {
    /* javob JSON emas */
  }

  if (!res.ok || !data?.ok) {
    throw new Error(
      data?.error || "Не удалось отправить сообщение. Попробуйте позже или свяжитесь с нами другим способом."
    );
  }

  return data;
}