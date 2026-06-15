/* =====================================================================
   ПЕРВОЕ АВТОСТЕКЛО — логика сайта
   ===================================================================== */

/* ┌───────────────────────────────────────────────────────────────────┐
   │  НАСТРОЙКА TELEGRAM-БОТА                                            │
   │  Вставьте сюда токен бота и chat_id, куда приходят заявки.          │
   │                                                                    │
   │  1) Токен: получите у @BotFather (выглядит как 123456:AAE...).      │
   │  2) chat_id: напишите боту, затем откройте                         │
   │     https://api.telegram.org/bot<ТОКЕН>/getUpdates и найдите        │
   │     "chat":{"id": ... } — это и есть chat_id                       │
   │     (для группы/канала id обычно отрицательный, напр. -100123...).  │
   └───────────────────────────────────────────────────────────────────┘ */
const TELEGRAM_BOT_TOKEN = "ВСТАВЬТЕ_ТОКЕН_БОТА";   // <-- сюда токен
const TELEGRAM_CHAT_ID   = "ВСТАВЬТЕ_CHAT_ID";       // <-- сюда chat_id
/* ───────────────────────────────────────────────────────────────────── */


/* ===== Марки и модели авто (выпадающие списки) ===== */
const CARS = {
  "LADA (ВАЗ)": ["Granta","Vesta","Largus","Niva Legend","Niva Travel","XRAY","Kalina","Priora","2107","2110","2114"],
  "Toyota": ["Camry","Corolla","RAV4","Land Cruiser","Land Cruiser Prado","Highlander","Avensis","Hilux"],
  "Hyundai": ["Solaris","Creta","Tucson","Santa Fe","Elantra","Accent","ix35","Getz"],
  "Kia": ["Rio","Sportage","Ceed","Optima","Sorento","Cerato","Soul","Picanto"],
  "Renault": ["Logan","Sandero","Duster","Kaptur","Megane","Arkana","Fluence"],
  "Volkswagen": ["Polo","Tiguan","Passat","Golf","Jetta","Touareg","Caddy"],
  "Nissan": ["Almera","Qashqai","X-Trail","Juke","Note","Teana","Murano"],
  "Ford": ["Focus","Mondeo","Kuga","Fiesta","Transit","Explorer","Cargo"],
  "Chevrolet": ["Niva","Lacetti","Cruze","Aveo","Cobalt","Captiva","Lanos"],
  "Skoda": ["Octavia","Rapid","Kodiaq","Superb","Fabia","Yeti","Karoq"],
  "BMW": ["3 серия","5 серия","7 серия","X3","X5","X6","X1"],
  "Mercedes-Benz": ["C-класс","E-класс","S-класс","GLC","GLE","GLA","Sprinter"],
  "Audi": ["A3","A4","A6","Q3","Q5","Q7","A5"],
  "Mazda": ["3","6","CX-5","CX-7","CX-30","2"],
  "Mitsubishi": ["Lancer","Outlander","ASX","Pajero","Pajero Sport","L200"],
  "Honda": ["Civic","Accord","CR-V","Pilot","Fit"],
  "Geely": ["Coolray","Atlas","Tugella","Monjaro","Emgrand"],
  "Chery": ["Tiggo 4","Tiggo 7 Pro","Tiggo 8 Pro","Arrizo 8"],
  "Haval": ["Jolion","F7","F7x","Dargo","H9"],
  "UAZ (УАЗ)": ["Patriot","Hunter","Pickup","Profi","Buhanka"],
  "GAZ (ГАЗ)": ["Gazelle Next","Gazelle Business","Sobol","Volga"],
  "Opel": ["Astra","Insignia","Corsa","Zafira","Mokka"],
  "Peugeot": ["308","408","3008","Partner","Boxer"],
  "Citroen": ["C4","C5","Berlingo","Jumper"],
  "Lexus": ["RX","NX","ES","LX","GX"],
  "Land Rover": ["Range Rover","Range Rover Sport","Discovery","Evoque","Freelander"],
  "Volvo": ["XC60","XC90","S60","S90","XC40"],
  "Suzuki": ["Vitara","Grand Vitara","SX4","Jimny"],
  "Subaru": ["Forester","Outback","XV","Impreza"],
  "Datsun": ["on-DO","mi-DO"],
  "Daewoo": ["Nexia","Matiz","Gentra"],
  "Iveco": ["Daily","Stralis"],
  "MAN": ["TGS","TGX"],
  "КАМАЗ": ["5490","65115","43118"]
};

/* ===== DOM ===== */
const $ = (s, ctx = document) => ctx.querySelector(s);

document.addEventListener("DOMContentLoaded", () => {
  initYear();
  initHeader();
  initBurger();
  initReveal();
  initCarSelects();
  initServiceButtons();
  initForm();
});

/* Год в подвале */
function initYear(){
  const y = $("#year");
  if (y) y.textContent = new Date().getFullYear();
}

/* Фон шапки при скролле */
function initHeader(){
  const header = $("#siteHeader");
  const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 20);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
}

/* Бургер-меню */
function initBurger(){
  const burger = $("#burger");
  const nav = $("#nav");
  if (!burger || !nav) return;
  const toggle = (open) => {
    const isOpen = open ?? !nav.classList.contains("open");
    nav.classList.toggle("open", isOpen);
    burger.classList.toggle("open", isOpen);
    burger.setAttribute("aria-expanded", String(isOpen));
  };
  burger.addEventListener("click", () => toggle());
  nav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => toggle(false)));
}

/* Анимация появления при прокрутке */
function initReveal(){
  const items = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)){
    items.forEach(i => i.classList.add("in"));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting){
        e.target.classList.add("in");
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  items.forEach(i => io.observe(i));
}

/* Выпадающие списки марок/моделей */
function initCarSelects(){
  const brandInput = $("#brand");
  const brandList  = $("#brandList");
  const modelInput = $("#model");
  const modelList  = $("#modelList");
  if (!brandInput || !brandList) return;

  // Марки
  Object.keys(CARS).sort().forEach(brand => {
    const opt = document.createElement("option");
    opt.value = brand;
    brandList.appendChild(opt);
  });

  // Модели по выбранной марке (с возможностью ввести вручную)
  const fillModels = () => {
    const brand = brandInput.value.trim();
    modelList.innerHTML = "";
    const key = Object.keys(CARS).find(b => b.toLowerCase() === brand.toLowerCase());
    if (key){
      CARS[key].forEach(model => {
        const opt = document.createElement("option");
        opt.value = model;
        modelList.appendChild(opt);
      });
    }
  };
  brandInput.addEventListener("input", () => { modelInput.value = ""; fillModels(); });
  brandInput.addEventListener("change", fillModels);
}

/* Кнопки "Записаться" в карточках услуг -> подставляют услугу в форму */
function initServiceButtons(){
  document.querySelectorAll("[data-service]").forEach(btn => {
    btn.addEventListener("click", () => {
      const service = btn.getAttribute("data-service");
      const select = $("#service");
      if (select){
        [...select.options].forEach(o => { if (o.value === service) select.value = service; });
      }
    });
  });
}

/* ===== Форма заявки + отправка в Telegram ===== */
function initForm(){
  const form = $("#requestForm");
  const success = $("#formSuccess");
  const submitBtn = $("#submitBtn");
  if (!form) return;

  // Лёгкая маска телефона
  const phone = $("#phone");
  phone.addEventListener("input", () => {
    let d = phone.value.replace(/\D/g, "");
    if (d.startsWith("8")) d = "7" + d.slice(1);
    if (d.startsWith("9")) d = "7" + d;
    d = d.slice(0, 11);
    let out = "+7";
    if (d.length > 1) out += " (" + d.slice(1, 4);
    if (d.length >= 4) out += ") " + d.slice(4, 7);
    if (d.length >= 7) out += "-" + d.slice(7, 9);
    if (d.length >= 9) out += "-" + d.slice(9, 11);
    phone.value = out;
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    // Валидация обязательных полей
    let ok = true;
    ["name", "phone", "brand"].forEach(id => {
      const el = $("#" + id);
      const valid = el.value.trim().length > 1;
      el.classList.toggle("invalid", !valid);
      if (!valid) ok = false;
    });
    if (!ok){
      form.querySelector(".invalid")?.focus();
      return;
    }

    const data = {
      name:    $("#name").value.trim(),
      phone:   $("#phone").value.trim(),
      email:   $("#email").value.trim(),
      brand:   $("#brand").value.trim(),
      model:   $("#model").value.trim(),
      service: $("#service").value.trim(),
      comment: $("#comment").value.trim()
    };

    submitBtn.disabled = true;
    submitBtn.textContent = "Отправляем…";

    const sent = await sendToTelegram(data);

    submitBtn.disabled = false;
    submitBtn.textContent = "Отправить заявку";

    if (sent){
      form.querySelectorAll("input, select, textarea").forEach(el => { el.value = ""; });
      success.hidden = false;
      success.scrollIntoView({ behavior: "smooth", block: "center" });
      setTimeout(() => { success.hidden = true; }, 9000);
    } else {
      alert("Не удалось отправить заявку. Позвоните нам: +7 (929) 770-06-47");
    }
  });
}

/* Отправка сообщения в Telegram через Bot API */
async function sendToTelegram(d){
  const text =
    "🚗 <b>Новая заявка — Первое автостекло</b>\n\n" +
    "👤 <b>Имя:</b> " + esc(d.name) + "\n" +
    "📞 <b>Телефон:</b> " + esc(d.phone) + "\n" +
    (d.email   ? "✉️ <b>Email:</b> " + esc(d.email) + "\n" : "") +
    "🏷️ <b>Марка:</b> " + esc(d.brand) + "\n" +
    (d.model   ? "🔧 <b>Модель:</b> " + esc(d.model) + "\n" : "") +
    (d.service ? "🛠️ <b>Услуга:</b> " + esc(d.service) + "\n" : "") +
    (d.comment ? "💬 <b>Комментарий:</b> " + esc(d.comment) + "\n" : "") +
    "\n🕒 " + new Date().toLocaleString("ru-RU");

  // Если токен не настроен — не падаем, показываем успех, но предупреждаем в консоль
  if (TELEGRAM_BOT_TOKEN.includes("ВСТАВЬТЕ") || TELEGRAM_CHAT_ID.includes("ВСТАВЬТЕ")){
    console.warn("Telegram не настроен: укажите TELEGRAM_BOT_TOKEN и TELEGRAM_CHAT_ID в assets/js/script.js");
    console.info("Текст заявки:\n", text.replace(/<\/?b>/g, ""));
    return true; // чтобы можно было протестировать форму до настройки бота
  }

  try{
    const res = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: TELEGRAM_CHAT_ID,
        text,
        parse_mode: "HTML",
        disable_web_page_preview: true
      })
    });
    const json = await res.json();
    return json.ok === true;
  } catch(err){
    console.error("Ошибка отправки в Telegram:", err);
    return false;
  }
}

/* Экранирование HTML для Telegram */
function esc(s){
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
