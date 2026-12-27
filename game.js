"use strict";

/* ================= Telegram Mini App (если открыто в Telegram) ================= */
const tg = (window.Telegram && window.Telegram.WebApp) ? window.Telegram.WebApp : null;
if (tg) {
  try { tg.ready(); } catch (e) {}
  try { tg.expand(); } catch (e) {}
  try { if (tg.setHeaderColor) tg.setHeaderColor("#0b6e99"); } catch (e) {}
}
function haptic(kind) {
  try {
    if (tg && tg.HapticFeedback) tg.HapticFeedback.impactOccurred(kind || "medium");
  } catch (e) {}
}

/* ================= Данные ================= */
const RARITY = {
  common:    { label: "Обычная",   rank: 0, biteMs: 2600 },
  uncommon:  { label: "Необычная", rank: 1, biteMs: 2200 },
  rare:      { label: "Редкая",    rank: 2, biteMs: 1800 },
  epic:      { label: "Эпическая", rank: 3, biteMs: 1500 },
  legendary: { label: "Легендарная", rank: 4, biteMs: 1200 }
};

const SPECIES = [
  { id: "plotva",    name: "Плотва",          sprite: "fish_grey.png",           filter: "", rarity: "common",    price: [8, 16],    weight: [0.08, 0.4],  xp: 6 },
  { id: "ukleyka",   name: "Уклейка",         sprite: "fish_blue.png",           filter: "brightness(1.25)", rarity: "common", price: [6, 12], weight: [0.03, 0.15], xp: 5 },
  { id: "karas",     name: "Карась",          sprite: "fish_brown.png",          filter: "", rarity: "common",    price: [10, 20],   weight: [0.1, 0.7],   xp: 6 },
  { id: "okun",      name: "Окунь",           sprite: "fish_green.png",          filter: "", rarity: "uncommon",  price: [18, 36],   weight: [0.1, 0.8],   xp: 10 },
  { id: "krasnoperka", name: "Краснопёрка",   sprite: "fish_red.png",            filter: "", rarity: "uncommon",  price: [20, 40],   weight: [0.15, 0.6],  xp: 11 },
  { id: "lin",       name: "Линь",            sprite: "fish_green.png",          filter: "hue-rotate(-35deg) brightness(.82)", rarity: "uncommon", price: [22, 45], weight: [0.3, 1.4], xp: 12 },
  { id: "golavl",    name: "Голавль",         sprite: "fish_green.png",          filter: "hue-rotate(48deg) saturate(1.35)", rarity: "uncommon", price: [25, 50], weight: [0.3, 1.2], xp: 13 },
  { id: "leshch",    name: "Лещ",             sprite: "fish_blue.png",           filter: "hue-rotate(18deg) brightness(1.12)", rarity: "rare", price: [35, 72], weight: [0.5, 2.5], xp: 16 },
  { id: "sudak",     name: "Судак",           sprite: "fish_grey_long_b.png",    filter: "brightness(1.08)", rarity: "rare", price: [50, 105], weight: [0.6, 3.0], xp: 20 },
  { id: "karp",      name: "Карп",            sprite: "fish_orange.png",         filter: "", rarity: "rare", price: [60, 125], weight: [0.8, 4.0], xp: 22 },
  { id: "shchuka",   name: "Щука",            sprite: "fish_grey_long_a.png",    filter: "hue-rotate(68deg) saturate(1.3)", rarity: "rare", price: [65, 135], weight: [0.8, 5.0], xp: 24 },
  { id: "bychok",    name: "Бычок",           sprite: "fish_pink.png",           filter: "brightness(.92)", rarity: "common", price: [9, 18], weight: [0.05, 0.3], xp: 6 },
  { id: "stavrida",  name: "Ставрида",        sprite: "fish_blue.png",           filter: "brightness(1.22) saturate(.7)", rarity: "uncommon", price: [24, 48], weight: [0.1, 0.5], xp: 12 },
  { id: "kambala",   name: "Камбала",         sprite: "fish_grey.png",           filter: "hue-rotate(185deg) saturate(1.15)", rarity: "uncommon", price: [28, 55], weight: [0.3, 1.1], xp: 13 },
  { id: "morskoy_okun", name: "Морской окунь", sprite: "fish_red.png",           filter: "brightness(1.12) saturate(1.45)", rarity: "epic", price: [90, 190], weight: [0.5, 2.2], xp: 32 },
  { id: "som",       name: "Сом",             sprite: "fish_grey_long_a.png",    filter: "brightness(.6) saturate(.65)", rarity: "epic", price: [110, 240], weight: [2.0, 9.0], xp: 36 },
  { id: "prizrak",   name: "Призрачный карп", sprite: "fish_green_skeleton.png", filter: "brightness(1.2) drop-shadow(0 0 6px rgba(120,255,180,.65))", rarity: "epic", price: [160, 320], weight: [1.0, 4.5], xp: 45 },
  { id: "zolotaya",  name: "Золотая рыба",    sprite: "fish_orange.png",         filter: "sepia(.55) saturate(3.2) brightness(1.12) hue-rotate(-8deg) drop-shadow(0 0 7px rgba(255,190,40,.75))", rarity: "legendary", price: [450, 950], weight: [0.8, 2.6], xp: 90 },
  { id: "drevnyaya", name: "Древняя рыба",    sprite: "fish_blue_skeleton.png",  filter: "drop-shadow(0 0 7px rgba(130,200,255,.7))", rarity: "legendary", price: [700, 1500], weight: [1.5, 5.0], xp: 130 }
];
const SPECIES_BY_ID = Object.fromEntries(SPECIES.map(s => [s.id, s]));

const LOCATIONS = [
  {
    id: "pond", name: "Пруд у дома", icon: "🌳", level: 1, x: 18, y: 76,
    desc: "Тихий пруд за домом. Ловится мелочь, но клюёт часто — хорошее место для новичка.",
    fish: [["plotva",26],["ukleyka",22],["karas",24],["okun",16],["krasnoperka",9],["lin",3]]
  },
  {
    id: "river", name: "Река", icon: "🏞️", level: 2, x: 42, y: 58,
    desc: "Быстрое течение и глубокие омуты. Здесь уже встречаются лещ, судак и первый сом.",
    fish: [["plotva",12],["ukleyka",6],["golavl",20],["okun",14],["leshch",18],["sudak",12],["karp",13],["som",5]]
  },
  {
    id: "lake", name: "Глубокое озеро", icon: "🌊", level: 4, x: 66, y: 44,
    desc: "Большая вода и крупные экземпляры. Щука и сом здесь совсем не редкость.",
    fish: [["lin",14],["okun",10],["leshch",12],["sudak",14],["karp",20],["shchuka",18],["som",12]]
  },
  {
    id: "pier", name: "Морской причал", icon: "⚓", level: 6, x: 86, y: 68,
    desc: "Соленый воздух, чайки и морская рыба. Камбага и морской окунь — на глубине у свай.",
    fish: [["bychok",26],["stavrida",24],["kambala",18],["morskoy_okun",14],["karas",6],["zolotaya",2]]
  },
  {
    id: "secret", name: "Тайное озеро", icon: "✨", level: 8, x: 52, y: 18,
    desc: "Место, которое не отмечено на обычных картах. Говорят, в нём живут призрачная и золотая рыбы.",
    fish: [["okun",16],["karp",18],["shchuka",16],["som",12],["prizrak",20],["zolotaya",8],["drevnyaya",10]]
  }
];
const LOCATION_BY_ID = Object.fromEntries(LOCATIONS.map(l => [l.id, l]));

const RODS = [
  { id: "bamboo", name: "Бамбуковая удочка", icon: "🎋", price: 0, bonus: 0, desc: "Надёжная классика. Редкая рыба — как повезёт." },
  { id: "carbon", name: "Углеродная удочка", icon: "🎣", price: 600, bonus: 0.12, desc: "Чувствительнее и дальше забрасывает: +12% к шансу редкой рыбы." },
  { id: "pro", name: "Профессиональная", icon: "🏆", price: 2500, bonus: 0.25, desc: "Для серьёзной рыбалки: +25% к шансу редкой рыбы." },
  { id: "champion", name: "Чемпионская", icon: "👑", price: 8000, bonus: 0.4, desc: "Удочка мечты: +40% к шансу редкой и легендарной рыбы." }
];

/* ================= Состояние ================= */
const SAVE_KEY = "klevoe-mesto-v1";
function defaultState() {
  return {
    coins: 30, level: 1, xp: 0,
    locationId: "pond", rodId: "bamboo", ownedRods: ["bamboo"],
    collection: {}, totalCatches: 0
  };
}
let state = defaultState();
try {
  const saved = JSON.parse(localStorage.getItem(SAVE_KEY) || "null");
  if (saved && typeof saved === "object") state = Object.assign(defaultState(), saved);
} catch (e) {}

function save() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch (e) {}
}
function xpNeed(level) { return 80 + (level - 1) * 60; }
function currentRod() { return RODS.find(r => r.id === state.rodId) || RODS[0]; }
function discoveredCount() {
  return SPECIES.filter(s => state.collection[s.id] && state.collection[s.id].count > 0).length;
}

/* ================= DOM ================= */
const $ = id => document.getElementById(id);
const els = {
  coins: $("coinsValue"), level: $("levelValue"), xpFill: $("xpFill"), xpText: $("xpText"),
  playerName: $("playerName"),
  scene: $("scene"), ambient: $("ambientFish"), bobber: $("bobber"), ripple: $("ripple"),
  biteBanner: $("biteBanner"), jumpWrap: $("jumpWrap"), jumpFish: $("jumpFish"),
  locationBadge: $("locationBadge"),
  castBtn: $("castBtn"), reelBtn: $("reelBtn"), status: $("statusText"),
  catches: $("catchesValue"), collectionStat: $("collectionValue"),
  mapNodes: $("mapNodes"), traveler: $("traveler"), locationInfo: $("locationInfo"),
  collectionGrid: $("collectionGrid"), collectionSummary: $("collectionSummary"),
  rodList: $("rodList"),
  catchModal: $("catchModal"), catchImg: $("catchImg"), catchName: $("catchName"),
  catchDetails: $("catchDetails"), catchReward: $("catchReward"), catchRarity: $("catchRarity"),
  toast: $("toast")
};

if (tg && tg.initDataUnsafe && tg.initDataUnsafe.user) {
  const u = tg.initDataUnsafe.user;
  const full = [u.first_name, u.last_name].filter(Boolean).join(" ").trim();
  if (full) els.playerName.textContent = full;
}

/* ================= Утилиты ================= */
let toastTimer = null;
function toast(text, ms) {
  els.toast.textContent = text;
  els.toast.classList.remove("hidden");
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toast.classList.add("hidden"), ms || 2600);
}
function rand(min, max) { return min + Math.random() * (max - min); }
function randInt(min, max) { return Math.round(rand(min, max)); }
function spriteUrl(species) { return "assets/fish/" + species.sprite; }

function renderTop() {
  els.coins.textContent = state.coins;
  els.level.textContent = state.level;
  const need = xpNeed(state.level);
  els.xpFill.style.width = Math.min(100, Math.round(state.xp * 100 / need)) + "%";
  els.xpText.textContent = state.xp + " / " + need;
  els.catches.textContent = state.totalCatches;
  els.collectionStat.textContent = discoveredCount() + "/" + SPECIES.length;
}

/* ================= Рыбалка ================= */
let phase = "idle"; // idle | casting | waiting | bite | caught
let pendingSpecies = null;
let biteTimer = null, biteWindowTimer = null, jumpTimer = null;
let pendingUnlocks = [];

function setStatus(text) { els.status.textContent = text; }

function syncMainButton() {
  if (!tg || !tg.MainButton) return;
  try {
    if (currentScreen !== "fishing") { tg.MainButton.hide(); return; }
    if (phase === "idle") { tg.MainButton.setText("🎣 Закинуть удочку"); tg.MainButton.show(); }
    else if (phase === "bite") { tg.MainButton.setText("💨 Тяни!"); tg.MainButton.show(); }
    else tg.MainButton.hide();
  } catch (e) {}
}

function weightedPick(table) {
  let total = 0;
  for (const entry of table) total += entry[1];
  let roll = Math.random() * total;
  for (const entry of table) {
    roll -= entry[1];
    if (roll <= 0) return SPECIES_BY_ID[entry[0]];
  }
  return SPECIES_BY_ID[table[0][0]];
}

function chooseFish() {
  const loc = LOCATION_BY_ID[state.locationId];
  let best = weightedPick(loc.fish);
  const bonus = currentRod().bonus;
  if (bonus > 0 && RARITY[best.rarity].rank === 0) {
    for (let i = 0; i < 3; i++) {
      if (Math.random() > bonus) break;
      const again = weightedPick(loc.fish);
      if (RARITY[again.rarity].rank >= RARITY[best.rarity].rank) best = again;
      if (RARITY[best.rarity].rank > 0) break;
    }
  }
  return best;
}

function hideFishingFx() {
  els.bobber.classList.add("hidden");
  els.bobber.classList.remove("biting");
  els.ripple.classList.add("hidden");
  els.biteBanner.classList.add("hidden");
  els.jumpWrap.classList.add("hidden");
}

function setPhaseIdle(statusText) {
  phase = "idle";
  pendingSpecies = null;
  if (biteTimer) clearTimeout(biteTimer);
  if (biteWindowTimer) clearTimeout(biteWindowTimer);
  biteTimer = biteWindowTimer = null;
  hideFishingFx();
  els.castBtn.classList.remove("hidden");
  els.reelBtn.classList.add("hidden");
  els.castBtn.disabled = false;
  if (statusText) setStatus(statusText);
  syncMainButton();
}

function cast() {
  if (phase !== "idle") return;
  phase = "casting";
  pendingSpecies = chooseFish();
  els.castBtn.classList.add("hidden");
  setStatus("Закидываем удочку… 🎣");
  syncMainButton();

  const xPct = rand(20, 68);
  const yPct = rand(54, 60);
  els.bobber.classList.remove("hidden");
  els.bobber.classList.add("biting");
  els.bobber.style.left = "88%";
  els.bobber.style.top = "48%";
  // следующий кадр — запускаем «полёт» поплавка к точке
  requestAnimationFrame(() => requestAnimationFrame(() => {
    els.bobber.style.left = xPct + "%";
    els.bobber.style.top = yPct + "%";
  }));

  biteTimer = setTimeout(() => {
    els.ripple.style.left = xPct + "%";
    els.ripple.style.top = yPct + "%";
    els.ripple.classList.remove("hidden");
    phase = "waiting";
    setStatus("Поплавок на воде. Ждём поклёвки… 🤫");
    biteTimer = setTimeout(startBite, rand(1600, 3800));
  }, 500);
}

function startBite() {
  if (phase !== "waiting") return;
  phase = "bite";
  els.bobber.classList.add("biting");
  els.biteBanner.classList.remove("hidden");
  els.reelBtn.classList.remove("hidden");
  setStatus("КЛЮНУЛО! Быстро жми «Тяни!» 💨");
  haptic("medium");
  syncMainButton();
  const windowMs = RARITY[pendingSpecies.rarity].biteMs;
  biteWindowTimer = setTimeout(() => {
    if (phase === "bite") {
      setPhaseIdle("Рыба ушла… Попробуй ещё раз! 🐟");
      toast("Рыба сорвалась 😕");
    }
  }, windowMs);
}

function addXp(amount) {
  state.xp += amount;
  let need = xpNeed(state.level);
  while (state.xp >= need) {
    state.xp -= need;
    state.level += 1;
    LOCATIONS.forEach(loc => {
      if (loc.level === state.level) pendingUnlocks.push(loc.name);
    });
    need = xpNeed(state.level);
  }
}

function reelSuccess() {
  if (phase !== "bite" || !pendingSpecies) return;
  if (biteWindowTimer) clearTimeout(biteWindowTimer);
  biteWindowTimer = null;
  phase = "caught";
  const species = pendingSpecies;
  hideFishingFx();
  els.reelBtn.classList.add("hidden");
  syncMainButton();

  els.jumpFish.src = spriteUrl(species);
  els.jumpFish.style.filter = (species.filter ? species.filter + " " : "") + "drop-shadow(0 12px 12px rgba(0,40,60,.35))";
  els.jumpWrap.classList.remove("hidden");
  haptic("heavy");

  const weight = Math.round(rand(species.weight[0], species.weight[1]) * 100) / 100;
  const weightRatio = (weight - species.weight[0]) / Math.max(0.01, species.weight[1] - species.weight[0]);
  const coinsGain = Math.max(1, Math.round(rand(species.price[0], species.price[1]) * (0.8 + weightRatio * 0.5)));

  const prevEntry = state.collection[species.id];
  const isNew = !prevEntry || prevEntry.count === 0;
  state.collection[species.id] = {
    count: (prevEntry ? prevEntry.count : 0) + 1,
    best: Math.max(prevEntry ? prevEntry.best : 0, weight)
  };
  state.totalCatches += 1;
  state.coins += coinsGain;
  pendingUnlocks = [];
  addXp(species.xp);
  save();
  renderTop();

  jumpTimer = setTimeout(() => {
    els.jumpWrap.classList.add("hidden");
    const loc = LOCATION_BY_ID[state.locationId];
    els.catchImg.src = spriteUrl(species);
    els.catchImg.style.filter = species.filter || "";
    els.catchRarity.textContent = RARITY[species.rarity].label;
    els.catchRarity.className = "rarity-badge " + species.rarity;
    els.catchName.textContent = species.name;
    els.catchDetails.textContent = "Вес: " + weight.toFixed(2) + " кг • " + loc.name + (isNew ? "\n✨ Новый вид в коллекции!" : "");
    els.catchReward.textContent = "+" + coinsGain + " 🪙  •  +" + species.xp + " ⭐ опыта";
    els.catchModal.classList.remove("hidden");
    phase = "idle";
    pendingSpecies = null;
    els.castBtn.classList.remove("hidden");
    els.castBtn.disabled = false;
    setStatus("Отличный улов! Нажми «Закинуть удочку» ещё раз 🎣");
    syncMainButton();
  }, 850);
}

function cancelCast() {
  if (biteTimer) clearTimeout(biteTimer);
  if (biteWindowTimer) clearTimeout(biteWindowTimer);
  if (jumpTimer) clearTimeout(jumpTimer);
  biteTimer = biteWindowTimer = jumpTimer = null;
  phase = "idle";
  pendingSpecies = null;
  hideFishingFx();
  els.castBtn.classList.remove("hidden");
  els.reelBtn.classList.add("hidden");
  els.castBtn.disabled = false;
  setStatus("Удочка смотана. Нажми «Закинуть удочку» 🎣");
  syncMainButton();
}

function primaryAction() {
  if (phase === "idle") cast();
  else if (phase === "bite") reelSuccess();
}

els.castBtn.addEventListener("click", cast);
els.reelBtn.addEventListener("click", reelSuccess);
$("catchCloseBtn").addEventListener("click", () => {
  els.catchModal.classList.add("hidden");
  if (pendingUnlocks.length) {
    toast("⭐ Новый уровень! Открыто: " + pendingUnlocks.join(", ") + ". Загляни на карту 🗺️", 4200);
    pendingUnlocks = [];
  }
});

/* ================= Окружающие рыбы ================= */
function spawnAmbient() {
  els.ambient.innerHTML = "";
  const loc = LOCATION_BY_ID[state.locationId];
  const speciesIds = [...new Set(loc.fish.map(e => e[0]))];
  // перемешать и взять до 6 видов
  speciesIds.sort(() => Math.random() - 0.5);
  speciesIds.slice(0, 6).forEach(id => {
    const sp = SPECIES_BY_ID[id];
    const img = document.createElement("img");
    img.className = "ambient-fish";
    img.src = spriteUrl(sp);
    img.alt = "";
    img.style.filter = sp.filter || "";
    const size = sp.rarity === "legendary" ? rand(74, 96) : rand(44, 82);
    img.style.width = size + "px";
    img.style.height = size + "px";
    img.style.top = rand(4, 62) + "%";
    img.style.left = "0";
    const duration = rand(15, 30);
    const rtl = Math.random() < 0.5;
    img.style.animation = (rtl ? "swim-rtl " : "swim-ltr ") + duration + "s linear infinite";
    img.style.animationDelay = (-rand(0, duration)).toFixed(1) + "s";
    els.ambient.appendChild(img);
  });
}

function applyLocation() {
  const loc = LOCATION_BY_ID[state.locationId];
  els.scene.dataset.location = loc.id;
  els.locationBadge.textContent = "📍 " + loc.name;
  spawnAmbient();
}

/* ================= Карта ================= */
let selectedLocationId = state.locationId;
let traveling = false;

function renderMap() {
  els.mapNodes.innerHTML = "";
  LOCATIONS.forEach(loc => {
    const locked = state.level < loc.level;
    const isCurrent = state.locationId === loc.id;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "map-node" + (locked ? " locked" : "") + (isCurrent ? " current" : "") + (selectedLocationId === loc.id ? " selected" : "");
    btn.style.left = loc.x + "%";
    btn.style.top = loc.y + "%";
    btn.setAttribute("aria-label", loc.name);
    btn.innerHTML =
      '<span class="map-pin">' + loc.icon + "</span>" +
      (locked ? '<span class="lock-badge">🔒</span>' : "") +
      '<span class="map-label">' + loc.name + "</span>" +
      (isCurrent ? '<span class="here-badge">ВЫ ЗДЕСЬ</span>' : "");
    btn.addEventListener("click", () => {
      if (traveling) return;
      selectedLocationId = loc.id;
      haptic("light");
      renderMap();
      renderLocationInfo(loc);
    });
    els.mapNodes.appendChild(btn);
  });

  const cur = LOCATION_BY_ID[state.locationId];
  els.traveler.style.left = cur.x + "%";
  els.traveler.style.top = cur.y + "%";
  renderLocationInfo(LOCATION_BY_ID[selectedLocationId]);
}

function renderLocationInfo(loc) {
  const locked = state.level < loc.level;
  const isCurrent = state.locationId === loc.id;
  const fishNames = [...new Set(loc.fish.map(e => SPECIES_BY_ID[e[0]].name))];
  const chips = fishNames.map(n => '<span class="fish-chip">🐟 ' + n + "</span>").join("");

  let action = "";
  if (locked) {
    action = '<button class="primary-btn" type="button" disabled>🔒 Откроется на уровне ' + loc.level + "</button>";
  } else if (isCurrent) {
    action = '<button class="primary-btn" type="button" disabled>📍 Ты уже здесь</button>';
  } else {
    action = '<button class="primary-btn" type="button" id="travelBtn">🧭 Отправиться сюда</button>';
  }

  els.locationInfo.innerHTML =
    "<h3>" + loc.icon + " " + loc.name + "</h3>" +
    "<p>" + loc.desc + "</p>" +
    '<div class="fish-chips">' + chips + "</div>" +
    action;

  const travelBtn = $("travelBtn");
  if (travelBtn) travelBtn.addEventListener("click", () => travelTo(loc));
}

function travelTo(loc) {
  if (traveling || state.locationId === loc.id) return;
  traveling = true;
  const from = LOCATION_BY_ID[state.locationId];
  const traveler = els.traveler;
  traveler.classList.remove("hidden");
  traveler.style.left = from.x + "%";
  traveler.style.top = from.y + "%";
  haptic("medium");
  setStatus("В пути…");

  const anim = traveler.animate(
    [
      { left: from.x + "%", top: from.y + "%" },
      { left: loc.x + "%", top: loc.y + "%" }
    ],
    { duration: 1300, easing: "ease-in-out", fill: "forwards" }
  );

  const finish = () => {
    state.locationId = loc.id;
    selectedLocationId = loc.id;
    save();
    traveling = false;
    traveler.classList.add("hidden");
    if (anim) anim.cancel();
    applyLocation();
    renderMap();
    toast("📍 Ты прибыл: " + loc.name, 2600);
    showScreen("fishing");
    setStatus("Новое место! Нажми «Закинуть удочку» 🎣");
  };
  if (anim && anim.finished) anim.finished.then(finish).catch(finish);
  else setTimeout(finish, 1350);
}

/* ================= Коллекция и магазин ================= */
function renderCollection() {
  const found = discoveredCount();
  els.collectionSummary.textContent = "Поймано видов: " + found + " из " + SPECIES.length;
  els.collectionGrid.innerHTML = "";
  SPECIES.forEach(sp => {
    const entry = state.collection[sp.id];
    const discovered = entry && entry.count > 0;
    const card = document.createElement("div");
    card.className = "collection-card" + (discovered ? "" : " unknown");
    const img = document.createElement("img");
    img.src = spriteUrl(sp);
    img.alt = discovered ? sp.name : "";
    if (discovered) img.style.filter = sp.filter || "";
    card.appendChild(img);

    const name = document.createElement("div");
    name.className = "c-name";
    name.textContent = discovered ? sp.name : "???";
    card.appendChild(name);

    const meta = document.createElement("div");
    meta.className = "c-meta";
    meta.textContent = discovered
      ? RARITY[sp.rarity].label + "\n×" + entry.count + " • лучший " + entry.best.toFixed(2) + " кг"
      : RARITY[sp.rarity].label + "\nещё не поймана";
    meta.style.whiteSpace = "pre-line";
    card.appendChild(meta);
    els.collectionGrid.appendChild(card);
  });
}

function renderShop() {
  els.rodList.innerHTML = "";
  RODS.forEach(rod => {
    const owned = state.ownedRods.includes(rod.id);
    const equipped = state.rodId === rod.id;
    const card = document.createElement("div");
    card.className = "rod-card";

    const icon = document.createElement("div");
    icon.className = "rod-icon";
    icon.textContent = rod.icon;
    card.appendChild(icon);

    const info = document.createElement("div");
    info.className = "rod-info";
    info.innerHTML = '<div class="r-name">' + rod.name + '</div><div class="r-desc">' + rod.desc + "</div>";
    card.appendChild(info);

    const btn = document.createElement("button");
    btn.type = "button";
    if (equipped) {
      btn.className = "rod-btn equipped";
      btn.textContent = "Выбрана";
      btn.disabled = true;
    } else if (owned) {
      btn.className = "rod-btn";
      btn.textContent = "Выбрать";
      btn.addEventListener("click", () => {
        state.rodId = rod.id;
        save(); renderShop(); haptic("light");
        toast("🎣 Выбрана удочка: " + rod.name);
      });
    } else {
      btn.className = "rod-btn";
      btn.textContent = "🪙 " + rod.price;
      if (state.coins < rod.price) btn.disabled = true;
      btn.addEventListener("click", () => {
        if (state.coins < rod.price) return;
        state.coins -= rod.price;
        state.ownedRods.push(rod.id);
        state.rodId = rod.id;
        save(); renderTop(); renderShop(); haptic("heavy");
        toast("🎉 Куплена удочка: " + rod.name);
      });
    }
    card.appendChild(btn);
    els.rodList.appendChild(card);
  });
}

$("resetBtn").addEventListener("click", () => {
  let ok = true;
  try { ok = window.confirm("Сбросить весь прогресс игры?"); } catch (e) {}
  if (!ok) return;
  state = defaultState();
  selectedLocationId = state.locationId;
  save();
  pendingUnlocks = [];
  applyLocation();
  renderTop(); renderMap(); renderCollection(); renderShop();
  setPhaseIdle("Прогресс сброшен. Нажми «Закинуть удочку» 🎣");
  toast("Прогресс сброшен");
});

/* ================= Навигация ================= */
let currentScreen = "fishing";
function showScreen(name) {
  if (name !== "fishing" && (phase === "casting" || phase === "waiting" || phase === "bite")) {
    cancelCast();
  }
  currentScreen = name;
  document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
  $("screen-" + name).classList.add("active");
  document.querySelectorAll(".tab").forEach(t => t.classList.toggle("active", t.dataset.screen === name));
  if (name === "map") renderMap();
  if (name === "collection") renderCollection();
  if (name === "shop") renderShop();
  if (tg && tg.BackButton) {
    try { if (name === "fishing") tg.BackButton.hide(); else tg.BackButton.show(); } catch (e) {}
  }
  syncMainButton();
  window.scrollTo(0, 0);
}
document.querySelectorAll(".tab").forEach(tab => {
  tab.addEventListener("click", () => { haptic("light"); showScreen(tab.dataset.screen); });
});
$("mapQuickBtn").addEventListener("click", () => showScreen("map"));

/* ================= Инициализация ================= */
if (tg) {
  try {
    tg.MainButton.onClick(primaryAction);
    if (tg.BackButton) tg.BackButton.onClick(() => showScreen("fishing"));
  } catch (e) {}
}

applyLocation();
renderTop();
renderMap();
renderCollection();
renderShop();
syncMainButton();
