#!/usr/bin/env node
/**
 * Бот «2 в 1» для игры «Клёвое место».
 *
 * Бот — точка входа в игру: по /start присылает кнопку «🎣 Играть»,
 * которая открывает Telegram Mini App (эту игру, размещённую по HTTPS).
 *
 * Запуск:
 *   BOT_TOKEN=123456:AA... WEBAPP_URL=https://твой-домен-игры/ node bot/bot.mjs
 *
 * BOT_TOKEN — токен бота от @BotFather.
 * WEBAPP_URL — публичный HTTPS-адрес игры (например, GitHub Pages этого репозитория).
 *
 * Зависимостей нет: используется встроенный fetch (нужен Node.js 18+).
 */

const TOKEN = process.env.BOT_TOKEN || "";
const WEBAPP_URL = process.env.WEBAPP_URL || "";

if (!TOKEN) {
  console.error("Не задан BOT_TOKEN. Создай бота у @BotFather и передай токен в переменной окружения.");
  process.exit(1);
}
if (!WEBAPP_URL || !/^https:\/\//i.test(WEBAPP_URL)) {
  console.error("Не задан WEBAPP_URL или он не HTTPS. Укажи публичный HTTPS-адрес размещённой игры.");
  process.exit(1);
}

const API = `https://api.telegram.org/bot${TOKEN}`;
let stopped = false;
let offset = 0;

async function api(method, payload) {
  const res = await fetch(`${API}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload || {})
  });
  const data = await res.json().catch(() => ({}));
  if (!data.ok) {
    throw new Error(method + ": " + (data.description || res.status));
  }
  return data.result;
}

function playKeyboard() {
  return {
    inline_keyboard: [
      [{ text: "🎣 Играть", web_app: { url: WEBAPP_URL } }]
    ]
  };
}

async function handleMessage(msg) {
  const chatId = msg.chat && msg.chat.id;
  const text = (msg.text || "").trim();
  if (!chatId || !text) return;

  if (text.startsWith("/start") || text.startsWith("/play")) {
    await api("sendMessage", {
      chat_id: chatId,
      text: "🎣 Добро пожаловать в «Клёвое место»!\n\nНажми «Играть» — откроется рыбалка прямо в Telegram: карта путешествий, 5 мест ловли, 19 видов рыб. Прогресс пока хранится на устройстве.",
      reply_markup: playKeyboard()
    });
  } else if (text.startsWith("/help")) {
    await api("sendMessage", {
      chat_id: chatId,
      text: "❓ Команды:\n/start — открыть игру\n/help — эта справка\n\nВ игре: кнопка «Закинуть удочку» → ждём поклёвку → жмём «Тяни!» как можно быстрее. Новые места открываются на карте по уровням."
    });
  } else {
    await api("sendMessage", {
      chat_id: chatId,
      text: "Напиши /start, и я пришлю кнопку игры 🎣",
      reply_markup: playKeyboard()
    });
  }
}

async function main() {
  const me = await api("getMe", {});
  console.log("Бот запущен: @" + me.username);

  // Ставим кнопку-меню бота «Играть» (если Telegram разрешит для этого бота).
  try {
    await api("setChatMenuButton", {
      menu_button: { type: "web_app", text: "🎣 Играть", web_app: { url: WEBAPP_URL } }
    });
    console.log("Кнопка-меню «Играть» установлена.");
  } catch (e) {
    console.log("Кнопку-меню поставить не удалось (не страшно): " + e.message);
  }

  while (!stopped) {
    try {
      const updates = await api("getUpdates", {
        offset,
        timeout: 30,
        allowed_updates: ["message"]
      });
      for (const upd of updates) {
        offset = upd.update_id + 1;
        if (upd.message) await handleMessage(upd.message);
      }
    } catch (e) {
      console.error("Ошибка polling:", e.message);
      if (/409|Conflict/i.test(e.message)) {
        console.error("Подсказка: где-то уже запущен второй экземпляр бота или стоит webhook. Останови другой запуск / сними webhook.");
      }
      await new Promise(r => setTimeout(r, 3000));
    }
  }
}

process.on("SIGINT", () => { stopped = true; console.log("Останавливаю бота…"); process.exit(0); });
process.on("SIGTERM", () => { stopped = true; process.exit(0); });

main().catch(e => {
  console.error("Не удалось запустить бота:", e.message);
  process.exit(1);
});
