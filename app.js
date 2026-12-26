(() => {
  const STORAGE_KEY = "goals_2027_v2";
  const tg = window.Telegram && window.Telegram.WebApp ? window.Telegram.WebApp : null;
  const hasCloud = Boolean(tg && tg.CloudStorage && tg.isVersionAtLeast && tg.isVersionAtLeast("6.9"));
  let state = null;

  const STYLES = ["custom", "dusk", "dose", "garden", "terrazzo"];
  const SKIN_BG = {
    custom:   { light: "#f2f4f2", dark: "#080c0a" },
    dusk:     { light: "#f2f0eb", dark: "#11131a" },
    dose:     { light: "#f7f5ef", dark: "#101715" },
    garden:   { light: "#f3efdf", dark: "#0c140f" },
    terrazzo: { light: "#f4f2ec", dark: "#0b0a09" },
  };

  function resolveTheme(pref) {
    if (pref === "light" || pref === "dark") return pref;
    if (tg && (tg.colorScheme === "light" || tg.colorScheme === "dark")) return tg.colorScheme;
    if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) return "dark";
    return "light";
  }

  function applyStyle(styleName, themePref) {
    const sk = STYLES.includes(styleName) ? styleName : "custom";
    if (sk === "dose") delete document.documentElement.dataset.skin;
    else document.documentElement.dataset.skin = sk;
    const mode = resolveTheme(themePref || (state ? state.theme : "auto"));
    const bgHex = (SKIN_BG[sk] && SKIN_BG[sk][mode]) || "#f2f4f2";
    const meta = document.getElementById("themeColorMeta");
    if (meta) meta.setAttribute("content", bgHex);
    if (tg) {
      try { tg.setHeaderColor(bgHex); tg.setBackgroundColor(bgHex); } catch (_) {}
    }
  }

  function applyTheme(pref) {
    const mode = resolveTheme(pref);
    document.documentElement.dataset.theme = mode;
    applyStyle(state ? state.style : "custom", pref);
  }

  if (tg) {
    tg.ready();
    tg.expand();
    applyTheme("auto");
    try {
      if (tg.onEvent) {
        tg.onEvent("themeChanged", () => {
          if (state && (state.theme || "auto") === "auto") applyTheme("auto");
        });
      }
    } catch (_) {}
  } else {
    applyTheme("auto");
  }
  if (window.matchMedia) {
    const schemeMq = window.matchMedia("(prefers-color-scheme: light)");
    const onScheme = () => {
      if (state && (state.theme || "auto") === "auto") applyTheme("auto");
    };
    if (schemeMq.addEventListener) schemeMq.addEventListener("change", onScheme);
    else if (schemeMq.addListener) schemeMq.addListener(onScheme);
  }

  function haptic(type = "light") {
    try {
      if (tg && tg.HapticFeedback) {
        if (type === "success") tg.HapticFeedback.notificationOccurred("success");
        else tg.HapticFeedback.impactOccurred(type);
      }
    } catch (_) {}
  }

  const CHECK_SVG = `<svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 8.5 6.5 11.5 12.5 4.5"/></svg>`;
  const CLOSE_SVG = `<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M12 4 4 12M4 4l8 8"/></svg>`;
  const EDIT_SVG = `<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M11.2 2.4a1.4 1.4 0 0 1 2 2L5.6 12l-2.8.8.8-2.8 7.6-7.6Z"/></svg>`;
  const PLUS_SVG = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>`;
  const reducedMotionMq = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  function prefersReducedMotion() {
    return Boolean(reducedMotionMq && reducedMotionMq.matches);
  }

  function shakeInput(el) {
    if (!el || prefersReducedMotion()) return;
    el.classList.remove("input-shake");
    void el.offsetWidth;
    el.classList.add("input-shake");
    setTimeout(() => el.classList.remove("input-shake"), 380);
  }

  function spawnHabitStar(targetEl) {
    if (prefersReducedMotion()) return;
    const rect = targetEl.getBoundingClientRect();
    const star = document.createElement("div");
    star.className = "habit-star-fx";
    star.style.left = `${rect.left + rect.width / 2}px`;
    star.style.top = `${rect.top + rect.height / 2}px`;
    document.body.appendChild(star);

    const anim = star.animate(
      [
        { transform: "translate3d(0, -6px, 0) scale(0.05) rotate(0deg)", opacity: 0, offset: 0 },
        { transform: "translate3d(0, -18px, 0) scale(0.78) rotate(22deg)", opacity: 1, offset: 0.34 },
        { transform: "translate3d(0, -20px, 0) scale(0.74) rotate(32deg)", opacity: 1, offset: 0.62 },
        { transform: "translate3d(0, -28px, 0) scale(0.42) rotate(58deg)", opacity: 0, offset: 1 },
      ],
      {
        duration: 1050,
        delay: 110,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        fill: "both",
      }
    );
    anim.onfinish = () => star.remove();
    anim.oncancel = () => star.remove();
  }

  function spawnBurstStars(targetEl) {
    if (prefersReducedMotion()) return;
    let rect = targetEl.getBoundingClientRect();
    try {
      const range = document.createRange();
      range.selectNodeContents(targetEl);
      const textRect = range.getBoundingClientRect();
      if (textRect && textRect.width > 0 && textRect.height > 0) rect = textRect;
    } catch (_) {}
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const specs = [
      { dx: -28, dy: -16, s: 0.56, rot: -26, delay: 60,  peak: 0.72 },
      { dx: 0,   dy: -22, s: 0.50, rot: 14,  delay: 95,  peak: 0.66 },
      { dx: 26,  dy: -14, s: 0.54, rot: 28,  delay: 120, peak: 0.70 },
      { dx: 28,  dy: 14,  s: 0.48, rot: 34,  delay: 145, peak: 0.62 },
      { dx: -2,  dy: 20,  s: 0.46, rot: -16, delay: 165, peak: 0.60 },
      { dx: -26, dy: 14,  s: 0.52, rot: -30, delay: 110, peak: 0.66 },
    ];
    specs.forEach(({ dx, dy, s, rot, delay, peak }) => {
      const star = document.createElement("div");
      star.className = "habit-star-fx";
      star.style.left = `${cx}px`;
      star.style.top = `${cy}px`;
      document.body.appendChild(star);

      const anim = star.animate(
        [
          { transform: "translate3d(0, 0, 0) scale(0.08) rotate(0deg)", opacity: 0, offset: 0 },
          { transform: `translate3d(${dx * 0.75}px, ${dy * 0.75}px, 0) scale(${s}) rotate(${rot}deg)`, opacity: peak, offset: 0.34 },
          { transform: `translate3d(${dx * 0.9}px, ${dy * 0.9}px, 0) scale(${s * 0.92}) rotate(${rot * 1.3}deg)`, opacity: peak, offset: 0.62 },
          { transform: `translate3d(${dx * 1.35}px, ${dy * 1.35}px, 0) scale(${s * 0.48}) rotate(${rot * 1.8}deg)`, opacity: 0, offset: 1 },
        ],
        {
          duration: 1050,
          delay,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          fill: "both",
        }
      );
      anim.onfinish = () => star.remove();
      anim.oncancel = () => star.remove();
    });
  }
  function spawnGoalCelebrate(targetEl) {
    if (!targetEl || prefersReducedMotion()) return;
    const rect = targetEl.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const count = 12;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
      const dist = 34 + Math.random() * 34;
      const dx = Math.cos(angle) * dist;
      const dy = Math.sin(angle) * dist - 14;
      const s = 0.42 + Math.random() * 0.42;
      const rot = (Math.random() > 0.5 ? 1 : -1) * (25 + Math.random() * 55);
      const delay = Math.random() * 140;
      const peak = 0.65 + Math.random() * 0.3;

      const star = document.createElement("div");
      star.className = "habit-star-fx";
      star.style.left = `${cx}px`;
      star.style.top = `${cy}px`;
      document.body.appendChild(star);

      const anim = star.animate(
        [
          { transform: "translate3d(0, 0, 0) scale(0.08) rotate(0deg)", opacity: 0, offset: 0 },
          { transform: `translate3d(${dx * 0.72}px, ${dy * 0.72}px, 0) scale(${s}) rotate(${rot * 0.6}deg)`, opacity: peak, offset: 0.32 },
          { transform: `translate3d(${dx * 0.92}px, ${dy * 0.92}px, 0) scale(${s * 0.9}) rotate(${rot}deg)`, opacity: peak * 0.95, offset: 0.58 },
          { transform: `translate3d(${dx * 1.28}px, ${dy * 1.28 + 8}px, 0) scale(${s * 0.35}) rotate(${rot * 1.4}deg)`, opacity: 0, offset: 1 },
        ],
        {
          duration: 1080 + Math.random() * 200,
          delay,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          fill: "both",
        }
      );
      anim.onfinish = () => star.remove();
      anim.oncancel = () => star.remove();
    }
  }

  function animateOdometer(el, fromVal, toVal) {
    if (!el) return;
    const toRounded = Math.round(Number(toVal || 0));
    const fromRounded = Math.round(Number(fromVal || 0));
    const formatted = toRounded.toLocaleString(locale()) + " " + cur();
    const toDigitsStr = String(Math.abs(toRounded));
    const fromDigitsStr = String(Math.abs(fromRounded));
    const chars = Array.from(formatted);
    const totalToDigits = chars.filter((ch) => ch >= "0" && ch <= "9").length;
    if (!totalToDigits) {
      el.textContent = formatted;
      return;
    }

    // Find the first digit index (left-to-right) where the number actually changed
    let firstChanged = 0;
    if (toDigitsStr.length === fromDigitsStr.length) {
      firstChanged = toDigitsStr.length;
      for (let i = 0; i < toDigitsStr.length; i++) {
        if (toDigitsStr[i] !== fromDigitsStr[i]) {
          firstChanged = i;
          break;
        }
      }
    }

    // Nothing changed numerically
    if (firstChanged >= totalToDigits) {
      el.textContent = formatted;
      return;
    }

    el.innerHTML = "";
    const strips = [];
    let digitIdx = 0;
    let spinOrder = 0;

    chars.forEach((ch) => {
      if (ch >= "0" && ch <= "9") {
        const shouldSpin = digitIdx >= firstChanged;
        if (!shouldSpin) {
          const fixed = document.createElement("span");
          fixed.className = "odo-sep";
          fixed.textContent = ch;
          el.appendChild(fixed);
        } else {
          const target = Number(ch);
          const startDigit = (toDigitsStr.length === fromDigitsStr.length)
            ? Number(fromDigitsStr[digitIdx] || 0)
            : 0;

          const delta = ((target - startDigit) + 10) % 10;
          const totalSteps = delta;
          if (totalSteps === 0) {
            const fixed = document.createElement("span");
            fixed.className = "odo-sep";
            fixed.textContent = ch;
            el.appendChild(fixed);
          } else {
            const col = document.createElement("span");
            col.className = "odo-col";
            const strip = document.createElement("span");
            strip.className = "odo-strip";

            const frag = document.createDocumentFragment();
            for (let i = 0; i <= totalSteps; i++) {
              const cell = document.createElement("span");
              cell.className = "odo-digit";
              cell.textContent = String((startDigit + i) % 10);
              frag.appendChild(cell);
            }
            strip.appendChild(frag);
            col.appendChild(strip);
            el.appendChild(col);

            strips.push({ strip, totalSteps, order: spinOrder });
            spinOrder++;
          }
        }
        digitIdx++;
      } else {
        const sep = document.createElement("span");
        sep.className = "odo-sep";
        sep.textContent = ch;
        el.appendChild(sep);
      }
    });

    if (!strips.length) {
      el.textContent = formatted;
      return;
    }

    const maxDone = 560 + (strips.length - 1) * 90;
    strips.forEach(({ strip, totalSteps, order }) => {
      const duration = 560 + order * 90;
      const cellHeight = 1.125;
      strip.animate(
        [
          { transform: "translate3d(0, 0em, 0)" },
          { transform: `translate3d(0, ${-(totalSteps * cellHeight)}em, 0)` },
        ],
        {
          duration,
          easing: "cubic-bezier(0.32, 0.72, 0, 1)",
          fill: "forwards",
        }
      );
    });

    clearTimeout(animateOdometer._t);
    animateOdometer._t = setTimeout(() => {
      if (el.isConnected) el.textContent = formatted;
    }, maxDone + 80);
  }

  let pendingCapitalAnim = null;
  let animHabitKey = null;
  let histViewMonth = (() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  })();

  function dateIsoLocal(dt) {
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, "0");
    const d = String(dt.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function currentWeekDates() {
    const now = new Date();
    const dow = (now.getDay() + 6) % 7; // Mon=0..Sun=6
    const mon = new Date(now.getFullYear(), now.getMonth(), now.getDate() - dow);
    const out = [];
    for (let i = 0; i < 7; i++) {
      const dt = new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + i);
      out.push(dateIsoLocal(dt));
    }
    return out;
  }

  function ensureHabitHistory(h) {
    if (!h.history || typeof h.history !== "object") h.history = {};
    if (!Array.isArray(h.days)) h.days = [0, 0, 0, 0, 0, 0, 0];
    const wDates = currentWeekDates();
    const hasAnyHist = Object.keys(h.history).length > 0;
    if (!hasAnyHist) {
      wDates.forEach((iso, i) => {
        if (h.days[i]) h.history[iso] = 1;
      });
    } else {
      wDates.forEach((iso, i) => {
        h.days[i] = h.history[iso] ? 1 : 0;
      });
    }
    return h.history;
  }

  function calcHabitStreak(h) {
    const hist = ensureHabitHistory(h);
    const now = new Date();
    let cursor = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    if (!hist[dateIsoLocal(cursor)]) {
      cursor.setDate(cursor.getDate() - 1);
    }
    let streak = 0;
    while (hist[dateIsoLocal(cursor)]) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    }
    return streak;
  }

  function renderHabitHistory() {
    const d = t();
    const { year, month } = histViewMonth;
    const labelEl = document.getElementById("histMonthLabel");
    if (labelEl) {
      const dt = new Date(year, month, 1);
      labelEl.textContent = dt.toLocaleDateString(locale(), { month: "long", year: "numeric" });
    }
    const body = document.getElementById("habitHistoryBody");
    if (!body) return;

    const todayIso = dateIsoLocal(new Date());
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDow = (new Date(year, month, 1).getDay() + 6) % 7; // Mon=0..Sun=6

    let totalPossible = 0;
    let totalDone = 0;
    let bestStreak = 0;

    const now = new Date();
    const isCurrentMonth = year === now.getFullYear() && month === now.getMonth();
    const isFutureMonth = year > now.getFullYear() || (year === now.getFullYear() && month > now.getMonth());
    const elapsedDays = isFutureMonth ? 0 : (isCurrentMonth ? now.getDate() : daysInMonth);

    const cardsHtml = state.habits.map((h) => {
      const hist = ensureHabitHistory(h);
      const streak = calcHabitStreak(h);
      if (streak > bestStreak) bestStreak = streak;

      let hDone = 0;
      const cells = [];
      for (let e = 0; e < firstDow; e++) {
        cells.push(`<div class="hist-cell-empty"></div>`);
      }
      for (let day = 1; day <= daysInMonth; day++) {
        const iso = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
        const isOn = Boolean(hist[iso]);
        const isToday = iso === todayIso;
        const isFuture = iso > todayIso;
        if (isOn) hDone++;
        cells.push(
          `<button class="hist-day ${isOn ? "on" : ""} ${isToday ? "today" : ""} ${isFuture ? "future" : ""}" data-hist-toggle="${h.id}:${iso}" aria-label="${iso}">${day}</button>`
        );
      }
      // Always pad to 6 rows (42 cells) so the modal height never jumps across months
      while (cells.length < 42) {
        cells.push(`<div class="hist-cell-empty"></div>`);
      }

      totalDone += hDone;
      totalPossible += elapsedDays;
      const hPct = elapsedDays > 0 ? Math.round((hDone / elapsedDays) * 100) : 0;

      return `
        <div class="hist-habit-card">
          <div class="hist-habit-head">
            <span class="hist-habit-title">${escapeHtml(h.title)}</span>
            <span class="hist-habit-meta mono">${hDone} / ${elapsedDays} · ${hPct}%</span>
          </div>
          <div class="hist-dow-row">
            ${d.weekDays.map((w) => `<div class="hist-dow">${w}</div>`).join("")}
          </div>
          <div class="hist-grid">${cells.join("")}</div>
        </div>`;
    }).join("");

    const pctEl = document.getElementById("histMonthPctVal");
    const doneEl = document.getElementById("histDaysDoneVal");
    const streakEl = document.getElementById("histStreakVal");
    if (pctEl) pctEl.textContent = `${totalPossible > 0 ? Math.round((totalDone / totalPossible) * 100) : 0}%`;
    if (doneEl) doneEl.textContent = String(totalDone);
    if (streakEl) streakEl.textContent = `${bestStreak} ${d.histStreakUnit}`;

    body.innerHTML = state.habits.length
      ? cardsHtml
      : `<div class="empty-state">${escapeHtml(d.histNoHabits)}</div>`;
  }

  const WIDGET_CATALOG = [
    {
      id: "capital",
      title: "Копилка и цели по деньгам",
      desc: "Баланс, быстрые кнопки и прогресс финансовых целей",
      icon: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/><path d="M6 15h4"/></svg>`,
    },
    {
      id: "chart",
      title: "График роста капитала",
      desc: "Линия накоплений по датам из журнала",
      icon: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17l6-6 4 4 8-8"/><path d="M17 7h4v4"/></svg>`,
    },
    {
      id: "focus",
      title: "Следующие шаги",
      desc: "Три ближайшие незакрытые цели с отметками",
      icon: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="m9 11 3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>`,
    },
    {
      id: "categories",
      title: "Прогресс по категориям",
      desc: "Сводка выполнения целей по каждой сфере",
      icon: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M4 6h16M4 12h10M4 18h14"/></svg>`,
    },
    {
      id: "habits",
      title: "Трекер привычек",
      desc: "Недельная сетка отметок Пн–Вс",
      icon: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>`,
    },
    {
      id: "countdown",
      title: "Обратный отсчёт",
      desc: "Сколько дней осталось до вашей важной даты",
      icon: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>`,
    },
  ];

  const I18N = window.I18N;
  const DEFAULT_CAT_KEYS = ["finance", "career", "projects", "health", "growth", "travel", "relationships", "purchases"];
  const CURRENCIES = ["$", "€", "₴", "₽", "zł", "£"];
  const CUR_CODES = { "$": "USD", "€": "EUR", "₴": "UAH", "₽": "RUB", "zł": "PLN", "£": "GBP" };
  const QUICK_PRESETS = {
    "$":  [10, 20, 50],
    "€":  [10, 20, 50],
    "£":  [10, 20, 50],
    "zł": [50, 100, 200],
    "₴":  [100, 500, 1000],
    "₽":  [500, 1000, 2000],
  };
  const RATES_KEY = "goals_2027_fx_v1";
  const DEFAULT_RATES = { USD: 1, EUR: 0.92, UAH: 41.5, RUB: 95, PLN: 4.05, GBP: 0.79 };
  let fxRates = { ...DEFAULT_RATES };
  let fxUpdatedAt = 0;

  function loadFxRates() {
    try {
      const cached = JSON.parse(localStorage.getItem(RATES_KEY) || "null");
      if (cached && cached.rates && cached.ts) {
        fxRates = { ...DEFAULT_RATES, ...cached.rates };
        fxUpdatedAt = cached.ts;
      }
    } catch (_) {}
    // Refresh once every 24h from free CORS endpoint (no key, no server)
    if (Date.now() - fxUpdatedAt > 86400000) {
      fetch("https://open.er-api.com/v6/latest/USD")
        .then((r) => r.json())
        .then((data) => {
          if (data && data.result === "success" && data.rates) {
            const picked = {};
            Object.values(CUR_CODES).forEach((code) => {
              if (data.rates[code]) picked[code] = data.rates[code];
            });
            fxRates = { ...DEFAULT_RATES, ...picked };
            fxUpdatedAt = Date.now();
            try { localStorage.setItem(RATES_KEY, JSON.stringify({ rates: fxRates, ts: fxUpdatedAt })); } catch (_) {}
            render();
          }
        })
        .catch(() => {});
    }
  }

  function convertAmount(amount, fromSym, toSym) {
    const val = Number(amount || 0);
    if (!fromSym || fromSym === toSym) return val;
    const fCode = CUR_CODES[fromSym] || "USD";
    const tCode = CUR_CODES[toSym] || "USD";
    const inUsd = val / (fxRates[fCode] || 1);
    return inUsd * (fxRates[tCode] || 1);
  }

  function depositAmountInMain(d) {
    const origCur = d.currency || cur();
    return convertAmount(d.amount, origCur, cur());
  }

  function activeLang() {
    if (state && state.lang && state.lang !== "auto" && I18N.SUPPORTED_LANGS.includes(state.lang)) {
      return state.lang;
    }
    return I18N.detectTelegramLang();
  }

  function t() {
    return I18N.DICT[activeLang()] || I18N.DICT.en;
  }

  function locale() {
    return I18N.LOCALES[activeLang()] || "en-US";
  }

  function isCapitalCat(cat) {
    return I18N.CATEGORY_KEYS[String(cat || "").trim()] === "finance";
  }

  function catDisplayName(cat) {
    const key = I18N.CATEGORY_KEYS[String(cat || "").trim()];
    if (key && t().cats[key]) return t().cats[key];
    return String(cat || "");
  }

  function defaultCatList() {
    return DEFAULT_CAT_KEYS.map((k) => t().cats[k]);
  }

  // Clean public start: empty widget slots so every user builds their own dashboard
  function getDefaultState() {
    const autoLang = I18N.detectTelegramLang();
    const dict = I18N.DICT[autoLang] || I18N.DICT.en;
    return {
      lang: "auto",
      style: "custom",
      theme: "auto",
      currency: I18N.defaultCurrencyForLang(autoLang),
      widgets: ["capital"],
      categories: DEFAULT_CAT_KEYS.map((k) => dict.cats[k]),
      deposits: [],
      goals: dict.defaultGoals.map((g) => ({
        id: g.id,
        cat: dict.cats[g.catKey],
        title: g.title,
        current: g.current,
        target: g.target,
        unit: g.unit,
        done: g.done,
      })),
      habits: [
        { id: "h1", title: dict.defaultHabitTitle, days: [0, 0, 0, 0, 0, 0, 0] },
      ],
      countdown: { label: dict.defaultCountdownLabel, date: "2027-01-01" },
    };
  }

  function getCleanState() {
    const keepLang = state && state.lang ? state.lang : "auto";
    const dict = t();
    return {
      lang: keepLang,
      style: state && STYLES.includes(state.style) ? state.style : "custom",
      theme: state && state.theme ? state.theme : "auto",
      currency: state && state.currency ? state.currency : I18N.defaultCurrencyForLang(activeLang()),
      widgets: [],
      categories: DEFAULT_CAT_KEYS.map((k) => dict.cats[k]),
      deposits: [],
      goals: [],
      habits: [],
      countdown: { label: dict.defaultCountdownLabel, date: "2027-01-01" },
    };
  }

  state = getDefaultState();
  let activeFilter = "__all__";
  let editingGoalId = null;
  let editingDepositId = null;
  let lastAddedGoalId = null;
  let lastAddedDepositId = null;

  function normalizeState(s) {
    const lang = (s.lang === "auto" || I18N.SUPPORTED_LANGS.includes(s.lang)) ? s.lang : "auto";
    const style = STYLES.includes(s.style) ? s.style : "custom";
    const theme = ["auto", "light", "dark"].includes(s.theme) ? s.theme : "auto";
    const dict = I18N.DICT[lang === "auto" ? I18N.detectTelegramLang() : lang] || I18N.DICT.en;
    const baseCats = DEFAULT_CAT_KEYS.map((k) => dict.cats[k]);
    const goals = Array.isArray(s.goals) ? s.goals : [];
    const rawCats = Array.isArray(s.categories) && s.categories.length ? s.categories : baseCats;
    const cats = Array.from(new Set([
      ...rawCats.map((c) => String(c || "").trim()).filter(Boolean),
      ...goals.map((g) => String(g.cat || "").trim()).filter(Boolean),
    ]));
    return {
      lang,
      style,
      theme,
      currency: CURRENCIES.includes(s.currency) ? s.currency : "$",
      widgets: Array.isArray(s.widgets) ? s.widgets : [],
      categories: cats.length ? cats : baseCats,
      deposits: Array.isArray(s.deposits) ? s.deposits : [],
      goals,
      habits: Array.isArray(s.habits) ? s.habits : [],
      countdown: s.countdown && s.countdown.date ? s.countdown : { label: dict.defaultCountdownLabel, date: "2027-01-01" },
    };
  }

  function getAllCategories() {
    const fromState = Array.isArray(state.categories) ? state.categories : defaultCatList();
    const fromGoals = state.goals.map((g) => g.cat).filter(Boolean);
    return Array.from(new Set([...fromState, ...fromGoals]));
  }

  function populateCategorySelect(selected) {
    const sel = document.getElementById("goalCategory");
    const customWrap = document.getElementById("customCategoryWrap");
    const customInput = document.getElementById("goalCategoryCustom");
    if (!sel) return;
    const cats = getAllCategories();
    sel.innerHTML = cats.map((c) => {
      const display = catDisplayName(c);
      const label = isCapitalCat(c) ? display + t().catFinanceHintSuffix : display;
      return `<option value="${escapeHtml(c)}">${escapeHtml(label)}</option>`;
    }).join("")
      + `<option value="__custom__">${escapeHtml(t().catCustomOption)}</option>`;
    if (selected && cats.includes(selected)) sel.value = selected;
    else if (cats.length) sel.value = cats[0];
    if (customWrap) customWrap.style.display = "none";
    if (customInput) customInput.value = "";
    updateCategoryHint();
  }

  const lastPlaceholderByCat = {};
  let lastNotePlaceholder = "";

  function pickNextPlaceholder(list, lastVal) {
    if (!Array.isArray(list) || !list.length) return "";
    if (list.length === 1) return list[0];
    const pool = list.filter((x) => x !== lastVal);
    return pool[Math.floor(Math.random() * pool.length)] || list[0];
  }

  function updateGoalPlaceholders(catValue) {
    const titleEl = document.getElementById("goalTitle");
    const targetEl = document.getElementById("goalTarget");
    if (!titleEl) return;
    const d = t();
    const key = catValue === "__custom__"
      ? "general"
      : (I18N.CATEGORY_KEYS[String(catValue || "").trim()] || "general");
    const map = d.goalPlaceholders || {};
    const list = map[key] || map.general || [d.placeholderGoal];
    const picked = pickNextPlaceholder(list, lastPlaceholderByCat[key]);
    lastPlaceholderByCat[key] = picked;
    titleEl.placeholder = picked;
    if (targetEl) {
      if (key === "finance") {
        const c = cur();
        targetEl.placeholder = (c === "₽" || c === "₴") ? "50000" : (c === "zł" ? "5000" : "1000");
      } else {
        targetEl.placeholder = "10";
      }
    }
  }

  function updateCategoryHint() {
    const sel = document.getElementById("goalCategory");
    const hint = document.getElementById("catHint");
    if (!sel || !hint) return;
    hint.style.display = isCapitalCat(sel.value) ? "block" : "none";
    updateGoalPlaceholders(sel.value);
  }

  const MODAL_AMOUNT_CHIPS = {
    "$":  [10, 25, 50, 100],
    "€":  [10, 25, 50, 100],
    "£":  [10, 25, 50, 100],
    "zł": [50, 100, 250, 500],
    "₴":  [200, 500, 1000, 2000],
    "₽":  [500, 1000, 2000, 5000],
  };
  let doneCollapsed = false;
  try { doneCollapsed = localStorage.getItem("goals_done_collapsed") === "1"; } catch (_) {}

  function renderDepositAmountChips() {
    const wrap = document.getElementById("depAmountChips");
    const sel = document.getElementById("depCurrency");
    if (!wrap) return;
    const c = (sel && sel.value) || cur();
    const list = MODAL_AMOUNT_CHIPS[c] || [10, 25, 50, 100];
    wrap.innerHTML = list.map((amt) =>
      `<button type="button" class="dep-chip mono" data-add-dep-amt="${amt}">+${amt.toLocaleString(locale())} ${c}</button>`
    ).join("");
  }

  function updateQuickGoalPlaceholder() {
    const inp = document.getElementById("quickGoalInput");
    if (!inp) return;
    const d = t();
    const catName = activeFilter !== "__all__" ? activeFilter : (getAllCategories()[0] || "");
    const key = I18N.CATEGORY_KEYS[String(catName || "").trim()] || "general";
    const map = d.goalPlaceholders || {};
    const list = map[key] || map.general || [d.placeholderGoal];
    inp.placeholder = list[0];
    inp.setAttribute("aria-label", d.quickGoalAria);
    const btn = document.getElementById("quickGoalSubmitBtn");
    if (btn) btn.setAttribute("aria-label", d.quickGoalAddAria);
  }

  function applyStaticI18n() {
    const d = t();
    document.documentElement.lang = activeLang();
    document.title = d.appTitle;

    const setText = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    const setPh = (id, val) => { const el = document.getElementById(id); if (el) el.placeholder = val; };

    setText("appBrand", d.appTitle);
    const helpBtn = document.getElementById("helpBtn");
    if (helpBtn) { helpBtn.setAttribute("aria-label", d.helpAria); helpBtn.setAttribute("title", d.helpAria); }
    const menuBtn = document.getElementById("menuBtn");
    if (menuBtn) { menuBtn.setAttribute("aria-label", d.settings); menuBtn.setAttribute("title", d.settings); }

    setText("lblStatYear", d.statYearProgress);
    setText("lblStatGoals", d.statGoals);
    setText("lblStatWidgets", d.statWidgets);
    setText("lblGoalsTitle", d.goalsTitle);
    setText("openGoalModalBtn", d.btnAdd);
    setText("lblCapitalTitle", d.capitalTitle);
    setText("openDepositModalBtn", d.btnDeposit);
    setText("lblStatRecords", d.statRecords);
    setText("lblStatAvg", d.statAvgStep);
    setText("lblStatTotal", d.statTotal);
    setText("navLblOverview", d.navOverview);
    setText("navLblGoals", d.navGoals);
    setText("navLblCapital", d.navCapital);

    setText("widgetPickerTitle", d.widgetPickerTitle);
    setText("widgetPickerSub", d.widgetPickerSub);

    setText("depModalTitle", d.depositModalTitle);
    setText("depAmountLabel", d.labelAmount);
    setText("depModalChipsHint", d.depModalChipsHint);
    setText("depNoteLabel", d.labelNote);
    setPh("depNote", d.placeholderNote);
    setText("depDateLabel", d.labelDate);
    setText("depSaveBtn", d.btnSave);

    setText("goalTitleLabel", d.labelName);
    setPh("goalTitle", d.placeholderGoal);
    setText("goalCatLabel", d.labelCategory);
    setText("catHint", d.catHint);
    setText("goalCustomCatLabel", d.labelCustomCat);
    setPh("goalCategoryCustom", d.placeholderCustomCat);
    setText("goalTargetLabel", d.labelTargetNum);
    setText("goalUnitLabel", d.labelUnit);
    setPh("goalUnit", d.placeholderUnit);
    setText("goalSaveBtn", d.btnSave);

    setText("habitModalTitle", d.habitModalTitle);
    setText("habitTitleLabel", d.labelName);
    setPh("habitTitle", d.placeholderHabit);
    setText("habitSaveBtn", d.btnAddHabit);

    setText("habitHistoryTitle", d.habitHistoryTitle);
    setText("lblHistMonthPct", d.histMonthPct);
    setText("lblHistDaysDone", d.histDaysDone);
    setText("lblHistStreak", d.histStreak);

    setText("cdModalTitle", d.countdownModalTitle);
    setText("cdLabelText", d.labelEvent);
    setPh("cdLabel", d.placeholderEvent);
    setText("cdDateText", d.labelDate);
    setText("cdSaveBtn", d.btnSave);

    setText("menuModalTitle", d.settings);
    setText("lblSettingsGrpAppearance", d.settingsGroupAppearance);
    setText("lblSettingsGrpData", d.settingsGroupData);
    setText("lblSettingsGrpActions", d.settingsGroupActions);
    setText("lblSettingsStyle", d.labelStyle);
    setText("lblSettingsTheme", d.labelTheme);
    setText("lblSettingsLang", d.labelLanguage);
    setText("lblSettingsCurrency", d.labelMainCurrency);
    setText("lblSettingsRates", d.labelRates);
    setText("lblSettingsStorage", d.labelStorage);
    setText("settingsStorageNote", d.storageNote);
    setText("exportBtn", d.btnExport);
    setText("resetDemoBtn", d.btnResetDemo);
    setText("resetCleanBtn", d.btnResetClean);

    setText("helpModalTitle", d.helpTitle);
    setText("helpOverviewTitle", d.helpOverviewTitle);
    setText("helpOverviewDesc", d.helpOverviewDesc);
    setText("helpGoalsTitle", d.helpGoalsTitle);
    setText("helpGoalsDesc", d.helpGoalsDesc);
    setText("helpCapitalTitle", d.helpCapitalTitle);
    setText("helpCapitalDesc", d.helpCapitalDesc);
    setText("helpQuickNote", d.helpQuickNote);
    setText("helpOkBtn", d.helpBtnOk);

    const styleSel = document.getElementById("settingsStyleSelect");
    if (styleSel) {
      const optMap = { custom: d.styleCustom, dusk: d.styleDusk, dose: d.styleDose, garden: d.styleGarden, terrazzo: d.styleTerrazzo };
      Object.entries(optMap).forEach(([val, txt]) => {
        const opt = styleSel.querySelector(`option[value="${val}"]`);
        if (opt && txt) opt.textContent = txt;
      });
      styleSel.value = STYLES.includes(state.style) ? state.style : "custom";
    }
    const themeSel = document.getElementById("settingsThemeSelect");
    if (themeSel) {
      const optAuto = themeSel.querySelector('option[value="auto"]');
      const optLight = themeSel.querySelector('option[value="light"]');
      const optDark = themeSel.querySelector('option[value="dark"]');
      if (optAuto) optAuto.textContent = d.themeAuto;
      if (optLight) optLight.textContent = d.themeLight;
      if (optDark) optDark.textContent = d.themeDark;
      themeSel.value = state.theme || "auto";
    }
    applyTheme(state.theme || "auto");

    const langSel = document.getElementById("settingsLanguageSelect");
    if (langSel) {
      const autoOpt = langSel.querySelector('option[value="auto"]');
      if (autoOpt) autoOpt.textContent = d.langAuto;
      langSel.value = state.lang || "auto";
    }
    document.querySelectorAll("[data-close]").forEach((btn) => btn.setAttribute("aria-label", d.close));
  }

  function loadState(cb) {
    if (hasCloud) {
      tg.CloudStorage.getItem(STORAGE_KEY, (err, val) => {
        if (!err && val) {
          try { state = normalizeState(JSON.parse(val)); } catch (_) {}
        }
        cb();
      });
    } else {
      const val = localStorage.getItem(STORAGE_KEY);
      if (val) {
        try { state = normalizeState(JSON.parse(val)); } catch (_) {}
      }
      cb();
    }
  }

  function saveState() {
    const raw = JSON.stringify(state);
    try { localStorage.setItem(STORAGE_KEY, raw); } catch (_) {}
    if (hasCloud) {
      try { tg.CloudStorage.setItem(STORAGE_KEY, raw, () => {}); } catch (_) {}
    }
  }

  function getCapital() {
    return Math.round(state.deposits.reduce((s, d) => s + depositAmountInMain(d), 0) * 100) / 100;
  }

  function cur() {
    return state.currency || "$";
  }

  function fmtEur(n) {
    return Math.round(Number(n || 0)).toLocaleString(locale()) + " " + cur();
  }

  function fmtDateRu(iso) {
    if (!iso) return "";
    const [y, m, d] = iso.split("-");
    return `${d}.${m}.${y}`;
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  function goalProgress(g, cap, depCount) {
    if (g.auto === "capital") {
      const p = Math.min(1, cap / (g.target || 1));
      return { cur: cap, tgt: g.target, pct: p, done: p >= 1 };
    }
    if (g.auto === "deposits") {
      const p = Math.min(1, depCount / (g.target || 1));
      return { cur: depCount, tgt: g.target, pct: p, done: p >= 1 };
    }
    if (g.target && g.target > 0) {
      const cur = g.done ? g.target : Math.min(g.target, Math.max(0, Number(g.current || 0)));
      const p = Math.min(1, cur / g.target);
      return { cur, tgt: g.target, pct: p, done: Boolean(g.done || p >= 1) };
    }
    return { cur: g.done ? 1 : 0, tgt: 1, pct: g.done ? 1 : 0, done: Boolean(g.done) };
  }

  function showToast(msg, action) {
    const el = document.getElementById("toast");
    el.innerHTML = "";
    const txt = document.createElement("span");
    txt.textContent = msg;
    el.appendChild(txt);
    if (action && action.label && typeof action.onClick === "function") {
      el.classList.add("has-action");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "toast-action-btn";
      btn.textContent = action.label;
      btn.addEventListener("click", () => {
        clearTimeout(showToast._t);
        el.classList.remove("show", "has-action");
        action.onClick();
      });
      el.appendChild(btn);
    } else {
      el.classList.remove("has-action");
    }
    el.classList.add("show");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => {
      el.classList.remove("show", "has-action");
    }, action ? 4200 : 1800);
  }

  function updateCountdown() {
    const now = new Date();
    const target = new Date("2027-01-01T00:00:00");
    const end2027 = new Date("2028-01-01T00:00:00");
    const badge = document.getElementById("countdownBadge");
    if (now < target) {
      badge.textContent = t().countdownBefore(Math.ceil((target - now) / 86400000));
    } else if (now < end2027) {
      badge.textContent = t().countdownDuring(Math.ceil((end2027 - now) / 86400000));
    } else {
      badge.textContent = t().countdownDone;
    }
  }

  function buildChartSvg() {
    const sorted = [...state.deposits].sort((a, b) => a.date.localeCompare(b.date));
    if (sorted.length === 0) {
      return { delta: "+0 " + cur(), html: `<div class="empty-state">${escapeHtml(t().emptyChart)}</div>` };
    }
    const byDate = {};
    sorted.forEach((d) => { byDate[d.date] = (byDate[d.date] || 0) + depositAmountInMain(d); });
    const dates = Object.keys(byDate).sort();
    let acc = 0;
    const pts = dates.map((dt) => { acc += byDate[dt]; return { date: dt, value: Math.round(acc) }; });

    const W = 440, H = 168, padL = 36, padR = 16, padT = 18, padB = 26;
    const iw = W - padL - padR, ih = H - padT - padB;
    const rawMax = Math.max(100, ...pts.map((p) => p.value));
    const maxV = Math.ceil(rawMax / 100) * 100;

    const coords = pts.map((p, i) => ({
      x: pts.length === 1 ? padL + iw / 2 : padL + (i / (pts.length - 1)) * iw,
      y: padT + ih - (p.value / maxV) * ih,
      ...p,
    }));

    const lineD = coords.length === 1
      ? `M ${padL} ${coords[0].y.toFixed(1)} L ${W - padR} ${coords[0].y.toFixed(1)}`
      : coords.map((c, i) => `${i === 0 ? "M" : "L"} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(" ");

    const areaD = coords.length === 1
      ? `${lineD} L ${W - padR} ${padT + ih} L ${padL} ${padT + ih} Z`
      : `${lineD} L ${coords[coords.length - 1].x.toFixed(1)} ${padT + ih} L ${coords[0].x.toFixed(1)} ${padT + ih} Z`;

    const gridLines = [0, 0.5, 1].map((f) => {
      const y = padT + ih - f * ih;
      return `
        <line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="var(--border)" stroke-width="1" stroke-dasharray="${f === 0 ? "none" : "3 4"}"/>
        <text x="${padL - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" fill="var(--text-muted)" font-family="var(--font-outlier)" font-size="10.5">${Math.round(maxV * f)}</text>`;
    }).join("");

    const pointsMarkup = coords.map((c, i) => {
      const isLast = i === coords.length - 1;
      return `
        ${isLast ? `<circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="8" fill="var(--accent)" fill-opacity="0.18"/>` : ""}
        <circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="${isLast ? 4 : 2.8}" fill="${isLast ? "var(--accent)" : "var(--surface)"}" stroke="var(--accent)" stroke-width="2"/>
        <text x="${c.x.toFixed(1)}" y="${H - 6}" text-anchor="middle" fill="var(--text-muted)" font-family="var(--font-outlier)" font-size="10.5">${c.date.slice(8, 10)}.${c.date.slice(5, 7)}</text>`;
    }).join("");

    return {
      delta: "+" + fmtEur(acc),
      html: `
        <svg viewBox="0 0 ${W} ${H}">
          <defs>
            <linearGradient id="graphFade" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" style="stop-color:var(--accent);stop-opacity:0.22"/>
              <stop offset="100%" style="stop-color:var(--accent);stop-opacity:0"/>
            </linearGradient>
          </defs>
          ${gridLines}
          <path d="${areaD}" fill="url(#graphFade)" />
          <path d="${lineD}" fill="none" stroke="var(--accent)" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round"/>
          ${pointsMarkup}
        </svg>`,
    };
  }

  const UP_SVG = `<svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10l4-4 4 4"/></svg>`;
  const DOWN_SVG = `<svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6l4 4 4-4"/></svg>`;

  function renderWidgetHtml(id, cap, depCount, overall) {
    const d = t();
    const wIdx = state.widgets.indexOf(id);
    const moveBtns = state.widgets.length > 1
      ? `<button class="move-btn" data-move-widget="${id}:up" ${wIdx <= 0 ? "disabled" : ""} aria-label="Up">${UP_SVG}</button><button class="move-btn" data-move-widget="${id}:down" ${wIdx >= state.widgets.length - 1 ? "disabled" : ""} aria-label="Down">${DOWN_SVG}</button>`
      : "";
    const ctrls = `<div class="widget-ctrl-group">${moveBtns}<button class="del-btn" data-remove-widget="${id}" aria-label="${escapeHtml(d.ariaRemoveWidget)}">${CLOSE_SVG}</button></div>`;

    if (id === "capital") {
      const capGoals = state.goals.filter((g) => g.auto === "capital" && g.target > 0).sort((a, b) => a.target - b.target);
      const topCapTarget = capGoals.length ? capGoals[capGoals.length - 1].target : 0;
      const capRingPct = topCapTarget > 0 ? Math.min(100, (cap / topCapTarget) * 100) : 0;
      const msHtml = capGoals.length
        ? capGoals.map((g, idx) => {
            const p = Math.min(100, (cap / g.target) * 100);
            return `
              <div class="ms-item">
                <div class="ms-top">
                  <span class="ms-name">${escapeHtml(g.title)}</span>
                  <span class="ms-num mono">${fmtEur(cap)} / ${fmtEur(g.target)} · ${Math.round(p)}%</span>
                </div>
                <div class="bar-track"><div class="bar-fill ${idx === 0 ? "lead" : ""}" style="width:${p.toFixed(1)}%"></div></div>
              </div>`;
          }).join("")
        : `<div class="ms-empty"><span>${escapeHtml(d.emptyCapGoals)}</span><button class="text-link" data-open-cap-goal="1">${escapeHtml(d.btnAdd)}</button></div>`;
      const circ = 163.36;
      return `
        <section class="card capital-card" data-widget-id="${id}">
          <div class="widget-top-bar">
            <div class="card-sub">${escapeHtml(d.capToday)}</div>
            ${ctrls}
          </div>
          <div class="capital-top" style="margin-top:-6px">
            <button type="button" class="cap-jump-btn" data-jump="capital">
              <div class="capital-figure mono">${fmtEur(cap)}</div>
            </button>
            <button type="button" class="ring-compact cap-jump-btn" data-jump="capital" aria-label="${escapeHtml(d.navCapital)}">
              <svg class="progress-ring" viewBox="0 0 64 64" aria-hidden="true">
                <circle class="ring-bg" cx="32" cy="32" r="26" />
                <circle class="ring-fg" cx="32" cy="32" r="26" style="stroke-dashoffset:${(circ * (1 - capRingPct / 100)).toFixed(2)}" />
              </svg>
              <span class="ring-dot mono">${Math.round(capRingPct)}%</span>
            </button>
          </div>
          <div class="quick-row">
            ${(QUICK_PRESETS[cur()] || [10, 20, 50]).map((amt) =>
              `<button class="ctrl-btn" data-quick="${amt}">+${amt.toLocaleString(locale())} ${cur()}</button>`
            ).join("")}
            <button class="ctrl-btn primary" data-open-deposit="1">${escapeHtml(d.btnOther)}</button>
          </div>
          <div class="quick-hint">${escapeHtml(d.quickAddHint)}</div>
          <div class="milestones">${msHtml}</div>
        </section>`;
    }

    if (id === "chart") {
      const ch = buildChartSvg();
      return `
        <section class="card chart-card" data-widget-id="${id}">
          <div class="widget-top-bar">
            <h2 class="card-title">${escapeHtml(d.chartTitle)}</h2>
            ${ctrls}
          </div>
          <div class="widget-sub-bar">
            <div class="card-sub" style="margin-top:0">${escapeHtml(d.chartSub)}</div>
            <div class="chart-delta mono">${ch.delta}</div>
          </div>
          <div class="chart-wrap">${ch.html}</div>
        </section>`;
    }

    if (id === "focus") {
      const focus = state.goals.filter((g) => !goalProgress(g, cap, depCount).done).slice(0, 3);
      const body = focus.length
        ? focus.map((g) => {
            const pr = goalProgress(g, cap, depCount);
            const sub = g.target ? `${Math.round(pr.cur)} / ${pr.tgt.toLocaleString(locale())} ${g.unit || ""}` : catDisplayName(g.cat);
            return `
              <div class="goal-row">
                <button class="check-btn" data-toggle="${g.id}" aria-label="${escapeHtml(d.ariaMark)}"></button>
                <div class="goal-body">
                  <div class="goal-title">${escapeHtml(g.title)}</div>
                  <div class="goal-prog-txt mono" style="margin-top:4px">${escapeHtml(sub)}</div>
                </div>
              </div>`;
          }).join("")
        : `<div class="empty-state">${escapeHtml(d.emptyFocus)}</div>`;
      return `
        <section class="card" data-widget-id="${id}">
          <div class="widget-top-bar">
            <h2 class="card-title">${escapeHtml(d.focusTitle)}</h2>
            ${ctrls}
          </div>
          <div class="widget-sub-bar">
            <span class="card-sub" style="margin-top:0"></span>
            <button class="text-link" data-jump="goals">${escapeHtml(d.btnAll)}</button>
          </div>
          <div class="list-stack">${body}</div>
        </section>`;
    }

    if (id === "categories") {
      const byCat = {};
      state.goals.forEach((g) => {
        const pr = goalProgress(g, cap, depCount);
        if (!byCat[g.cat]) byCat[g.cat] = { sum: 0, n: 0 };
        byCat[g.cat].sum += pr.pct;
        byCat[g.cat].n += 1;
      });
      const keys = Object.keys(byCat);
      const body = keys.length
        ? `<div class="cat-prog-list">${keys.map((k, idx) => {
            const p = Math.round((byCat[k].sum / byCat[k].n) * 100);
            return `
              <div class="ms-item">
                <div class="ms-top">
                  <span class="ms-name">${escapeHtml(catDisplayName(k))}</span>
                  <span class="ms-num mono">${p}%</span>
                </div>
                <div class="bar-track"><div class="bar-fill ${idx === 0 || p >= 100 ? "lead" : ""}" style="width:${p}%"></div></div>
              </div>`;
          }).join("")}</div>`
        : `<div class="empty-state">${escapeHtml(d.emptyCatProg)}</div>`;
      return `
        <section class="card" data-widget-id="${id}">
          <div class="widget-top-bar">
            <h2 class="card-title">${escapeHtml(d.catProgTitle)}</h2>
            ${ctrls}
          </div>
          ${body}
        </section>`;
    }

    if (id === "habits") {
      const todayIdx = (new Date().getDay() + 6) % 7; // Mon=0..Sun=6
      const body = state.habits.length
        ? `<div class="habits-list">${state.habits.map((h) => {
            ensureHabitHistory(h);
            const done = (h.days || []).filter(Boolean).length;
            const isTodayOn = Boolean((h.days || [])[todayIdx]);
            return `
              <div class="habit-row">
                <div class="habit-head">
                  <span>${escapeHtml(h.title)}</span>
                  <div class="widget-actions">
                    <span class="goal-prog-txt mono">${done} / 7</span>
                    <button class="del-btn" data-del-habit="${h.id}" aria-label="${escapeHtml(d.ariaDeleteHabit)}">${CLOSE_SVG}</button>
                  </div>
                </div>
                <div class="habit-action-row">
                  <div class="habit-week-dots" aria-hidden="true">
                    ${d.weekDays.map((lbl, idx) => {
                      const isOn = Boolean((h.days || [])[idx]);
                      const isToday = idx === todayIdx;
                      return `<span class="week-dot ${isOn ? "on" : ""} ${isToday ? "today" : ""}" data-dot-idx="${idx}" title="${escapeHtml(lbl)}">${escapeHtml(lbl)}</span>`;
                    }).join("")}
                  </div>
                  <button class="day-btn habit-checkin-btn ${isTodayOn ? "on" : ""}" data-habit-today="${h.id}"><span class="day-fill-clip"><span class="day-fill"></span></span><span class="checkin-label">${isTodayOn ? "✓ " + escapeHtml(d.habitChecked) : escapeHtml(d.habitCheckIn)}</span></button>
                </div>
              </div>`;
          }).join("")}</div>`
        : `<div class="empty-state">${escapeHtml(d.emptyHabits)}</div>`;
      return `
        <section class="card" data-widget-id="${id}">
          <div class="widget-top-bar">
            <h2 class="card-title">${escapeHtml(d.habitsTitle)}</h2>
            ${ctrls}
          </div>
          <div class="widget-sub-bar">
            <button class="text-link" data-open-habit-history="1">${escapeHtml(d.btnHistory)}</button>
            <button class="text-link" data-open-habit="1">${escapeHtml(d.btnAdd)}</button>
          </div>
          ${body}
        </section>`;
    }

    if (id === "countdown") {
      const cd = state.countdown || { label: d.defaultCountdownLabel, date: "2027-01-01" };
      const diff = Math.ceil((new Date(cd.date + "T00:00:00") - new Date()) / 86400000);
      const val = diff >= 0 ? diff : Math.abs(diff);
      const unit = diff >= 0 ? d.daysLeft : d.daysPassed;
      return `
        <section class="card" data-widget-id="${id}">
          <div class="widget-top-bar">
            <h2 class="card-title">${escapeHtml(cd.label)}</h2>
            ${ctrls}
          </div>
          <div class="widget-sub-bar" style="margin-bottom:8px">
            <div class="card-sub mono" style="margin-top:0">${fmtDateRu(cd.date)}</div>
            <button class="text-link" data-open-countdown="1">${escapeHtml(d.btnEdit)}</button>
          </div>
          <div class="cd-row">
            <div><span class="cd-days mono">${val}</span><span class="cd-unit">${escapeHtml(unit)}</span></div>
          </div>
        </section>`;
    }
    return "";
  }

  function renderWidgetPicker() {
    const d = t();
    document.getElementById("widgetPickerList").innerHTML = WIDGET_CATALOG.map((w) => {
      const added = state.widgets.includes(w.id);
      const wt = d.widgets[w.id] || w;
      return `
        <button class="picker-item ${added ? "added" : ""}" data-toggle-widget="${w.id}">
          <span class="picker-fill-clip"><span class="picker-fill"></span></span>
          <div class="picker-icon">${w.icon}</div>
          <div class="picker-body">
            <div class="picker-title">${escapeHtml(wt.title)}</div>
            <div class="picker-desc">${escapeHtml(wt.desc)}</div>
          </div>
          <span class="picker-state mono">${added ? escapeHtml(d.widgetAdded) : "+"}</span>
        </button>`;
    }).join("");
  }

  let hasDoneInitialRender = false;
  function render() {
    applyStaticI18n();
    updateCountdown();
    const d = t();
    const cap = getCapital();
    const depCount = state.deposits.length;

    document.getElementById("storageInfoText").textContent = hasCloud ? "Telegram CloudStorage" : "localStorage";
    const ratesInfo = document.getElementById("ratesInfoText");
    if (ratesInfo) {
      ratesInfo.textContent = fxUpdatedAt
        ? d.ratesUpdated(new Date(fxUpdatedAt).toLocaleDateString(locale()))
        : d.ratesBase;
    }
    const selMain = document.getElementById("currencySelect");
    const selSet = document.getElementById("settingsCurrencySelect");
    if (selMain) selMain.value = cur();
    if (selSet) selSet.value = cur();

    const streakPill = document.getElementById("topbarStreakPill");
    if (streakPill) streakPill.hidden = true;

    let pctSum = 0, doneCount = 0;
    state.goals.forEach((g) => {
      const pr = goalProgress(g, cap, depCount);
      pctSum += pr.pct;
      if (pr.done) doneCount++;
    });
    const overall = state.goals.length ? Math.round((pctSum / state.goals.length) * 1000) / 10 : 0;
    document.getElementById("overallPct").textContent = overall.toFixed(overall % 1 === 0 ? 0 : 1).replace(".", ",") + "%";
    document.getElementById("goalsDoneStat").textContent = `${doneCount} / ${state.goals.length}`;
    document.getElementById("widgetsCountStat").textContent = `${state.widgets.length} / ${WIDGET_CATALOG.length}`;

    // Render modular widgets board
    const board = document.getElementById("widgetsBoard");
    if (!hasDoneInitialRender && board) {
      hasDoneInitialRender = true;
      board.classList.add("board-entering");
      setTimeout(() => board.classList.remove("board-entering"), 520);
    }
    if (state.widgets.length === 0) {
      board.innerHTML = `
        <button class="empty-slot" data-open-picker="1">
          <span class="slot-plus">${PLUS_SVG}</span>
          <span class="slot-title">${escapeHtml(d.slotTitle)}</span>
          <span class="slot-sub">${escapeHtml(d.slotSub1)}</span>
        </button>
        <button class="empty-slot" data-open-picker="1">
          <span class="slot-plus">${PLUS_SVG}</span>
          <span class="slot-title">${escapeHtml(d.slotTitle)}</span>
          <span class="slot-sub">${escapeHtml(d.slotSub2)}</span>
        </button>`;
    } else {
      const cards = state.widgets.map((id) => renderWidgetHtml(id, cap, depCount, overall)).join("");
      const addMore = state.widgets.length < WIDGET_CATALOG.length
        ? `<button class="empty-slot compact" data-open-picker="1"><span class="slot-plus">${PLUS_SVG}</span><span class="slot-title">${escapeHtml(d.slotTitle)}</span></button>`
        : "";
      board.innerHTML = cards + addMore;
    }

    renderWidgetPicker();

    // Goals tab
    const cats = ["__all__", ...Array.from(new Set(state.goals.map((g) => g.cat)))];
    if (!cats.includes(activeFilter)) activeFilter = "__all__";
    document.getElementById("categoryFilter").innerHTML = cats.map((c) => {
      const label = c === "__all__" ? d.btnAll : catDisplayName(c);
      return `<button class="chip ${c === activeFilter ? "active" : ""}" data-cat="${escapeHtml(c)}">${escapeHtml(label)}</button>`;
    }).join("");

    const filtered = activeFilter === "__all__" ? state.goals : state.goals.filter((g) => g.cat === activeFilter);
    const activeGoals = [];
    const doneGoals = [];
    filtered.forEach((g) => {
      if (goalProgress(g, cap, depCount).done) doneGoals.push(g);
      else activeGoals.push(g);
    });

    const renderGoalRow = (g, isDoneSection) => {
      const pr = goalProgress(g, cap, depCount);
      const hasStepper = !g.auto && g.target && g.target > 0;
      const pct = Math.round(pr.pct * 100);
      const showCatTag = isDoneSection && activeFilter === "__all__";
      return `
        <div class="goal-row ${pr.done ? "done" : ""} ${isDoneSection ? "done-muted" : ""} ${g.id === lastAddedGoalId ? "just-added" : ""}">
          <button class="check-btn" data-toggle="${g.id}" ${g.auto ? "disabled" : ""} aria-label="${escapeHtml(d.ariaMark)}">${pr.done ? CHECK_SVG : ""}</button>
          <div class="goal-body">
            <div class="goal-title">${escapeHtml(g.title)}</div>
            ${g.auto === "capital" ? `<span class="goal-linked-badge">${escapeHtml(d.goalLinkedBadge)}</span>` : ""}
            ${showCatTag ? `<div class="goal-cat-tag">${escapeHtml(catDisplayName(g.cat))}</div>` : ""}
            ${g.target ? `
              <div class="bar-track" style="margin-top:8px"><div class="bar-fill ${!isDoneSection && pct >= 100 ? "lead" : ""}" style="width:${pct}%"></div></div>
              <div class="goal-meta">
                <span class="goal-prog-txt mono">${g.auto === "capital" ? `${fmtEur(pr.cur)} / ${fmtEur(pr.tgt)}` : `${Math.round(pr.cur)} / ${pr.tgt.toLocaleString(locale())} ${g.unit || ""}`} · ${pct}%</span>
                ${hasStepper ? `
                  <div class="stepper">
                    <button class="step-btn" data-step="${g.id}" data-dir="-1" aria-label="${escapeHtml(d.ariaDec)}">−</button>
                    <button class="step-btn" data-step="${g.id}" data-dir="1" aria-label="${escapeHtml(d.ariaInc)}">+</button>
                  </div>` : ""}
              </div>` : ""}
          </div>
          <div class="goal-actions">
            <button class="edit-btn" data-edit-goal="${g.id}" aria-label="${escapeHtml(d.ariaEdit)}" title="${escapeHtml(d.ariaEdit)}">${EDIT_SVG}</button>
            <button class="del-btn" data-del-goal="${g.id}" aria-label="${escapeHtml(d.ariaDelete)}" title="${escapeHtml(d.ariaDelete)}">${CLOSE_SVG}</button>
          </div>
        </div>`;
    };

    const grouped = {};
    activeGoals.forEach((g) => { (grouped[g.cat] = grouped[g.cat] || []).push(g); });

    const activeHtml = Object.keys(grouped).map((cat) => {
      const items = grouped[cat].map((g) => renderGoalRow(g, false)).join("");
      return `<div class="cat-label">${escapeHtml(catDisplayName(cat))}</div>${items}`;
    }).join("");

    const doneHtml = doneGoals.length
      ? `<div class="done-section ${doneCollapsed ? "is-collapsed" : ""}">
          <button type="button" class="done-section-head" data-toggle-done-section="1" aria-expanded="${!doneCollapsed}">
            <span class="done-section-title">${escapeHtml(d.doneSection)}</span>
            <span class="done-head-right">
              <span class="done-count mono">${doneGoals.length}</span>
              <svg class="done-chev" aria-hidden="true" viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6l4 4 4-4"/></svg>
            </span>
          </button>
          <div class="done-list">${doneGoals.map((g) => renderGoalRow(g, true)).join("")}</div>
        </div>`
      : "";

    updateQuickGoalPlaceholder();
    document.getElementById("goalsContainer").innerHTML = (activeHtml || doneHtml)
      ? `${activeHtml}${doneHtml}`
      : `<div class="empty-state-rich">
          <div class="empty-state-text">${escapeHtml(d.emptyGoals)}</div>
          <button type="button" class="ctrl-btn primary sm" data-open-new-goal="1">${escapeHtml(d.btnAdd)}</button>
        </div>`;

    // Deposits tab — grouped cleanly by month with monthly subtotals (passbook statement)
    const avg = depCount ? cap / depCount : 0;
    document.getElementById("logCountVal").textContent = String(depCount);
    document.getElementById("logAvgVal").textContent = fmtEur(avg);
    document.getElementById("logSumVal").textContent = fmtEur(cap);

    const rev = state.deposits
      .map((dItem, idx) => ({ d: dItem, idx }))
      .sort((a, b) => {
        const dateCmp = b.d.date.localeCompare(a.d.date);
        if (dateCmp !== 0) return dateCmp;
        const tsA = Number(a.d.createdAt || 0);
        const tsB = Number(b.d.createdAt || 0);
        if (tsA !== tsB) return tsB - tsA;
        return b.idx - a.idx;
      })
      .map((x) => x.d);

    let depositsHtml = "";
    if (rev.length) {
      const monthGroups = [];
      const monthMap = {};
      rev.forEach((dep) => {
        const ym = String(dep.date || "").slice(0, 7) || "other";
        if (!monthMap[ym]) {
          monthMap[ym] = { ym, sum: 0, items: [] };
          monthGroups.push(monthMap[ym]);
        }
        monthMap[ym].sum += depositAmountInMain(dep);
        monthMap[ym].items.push(dep);
      });
      depositsHtml = monthGroups.map((grp) => {
        let monthLabel = grp.ym;
        if (/^\d{4}-\d{2}$/.test(grp.ym)) {
          const [y, m] = grp.ym.split("-").map(Number);
          try {
            monthLabel = new Intl.DateTimeFormat(locale(), { month: "long", year: "numeric" }).format(new Date(y, m - 1, 1));
          } catch (_) {}
        }
        const rowsHtml = grp.items.map((dep) => {
          const origCur = dep.currency || cur();
          const inMain = depositAmountInMain(dep);
          const origTag = origCur !== cur()
            ? `<span class="dep-orig mono">(${Math.round(dep.amount).toLocaleString(locale())} ${origCur})</span>`
            : "";
          return `
            <div class="dep-row ${dep.id === lastAddedDepositId ? "just-added" : ""}">
              <div>
                <div class="dep-note">${escapeHtml(dep.note || d.defaultDepositNote)}${origTag}</div>
                <div class="dep-date mono">${fmtDateRu(dep.date)}</div>
              </div>
              <div class="dep-right">
                <span class="dep-amt mono">+${fmtEur(inMain)}</span>
                <button class="edit-btn" data-edit-dep="${dep.id}" aria-label="${escapeHtml(d.ariaEdit)}" title="${escapeHtml(d.ariaEdit)}">${EDIT_SVG}</button>
                <button class="del-btn" data-del-dep="${dep.id}" aria-label="${escapeHtml(d.ariaDelete)}" title="${escapeHtml(d.ariaDelete)}">${CLOSE_SVG}</button>
              </div>
            </div>`;
        }).join("");
        return `
          <div class="dep-month-group">
            <div class="dep-month-head">
              <span class="dep-month-label">${escapeHtml(monthLabel)}</span>
              <span class="dep-month-sum mono">+${fmtEur(grp.sum)}</span>
            </div>
            <div class="dep-month-rows">${rowsHtml}</div>
          </div>`;
      }).join("");
    } else {
      depositsHtml = `<div class="empty-state-rich">
        <div class="empty-state-text">${escapeHtml(d.emptyDeposits)}</div>
        <button type="button" class="ctrl-btn primary sm" data-open-deposit="1">${escapeHtml(d.btnDeposit)}</button>
      </div>`;
    }
    document.getElementById("depositsList").innerHTML = depositsHtml;
    if (lastAddedGoalId) {
      const clearG = lastAddedGoalId;
      setTimeout(() => {
        document.querySelectorAll(".goal-row.just-added").forEach((el) => el.classList.remove("just-added"));
        if (lastAddedGoalId === clearG) lastAddedGoalId = null;
      }, 1950);
    }
    if (lastAddedDepositId) {
      const clearD = lastAddedDepositId;
      setTimeout(() => {
        document.querySelectorAll(".dep-row.just-added").forEach((el) => el.classList.remove("just-added"));
        if (lastAddedDepositId === clearD) lastAddedDepositId = null;
      }, 1900);
    }

    if (pendingCapitalAnim) {
      const { from, to } = pendingCapitalAnim;
      pendingCapitalAnim = null;
      const capEl = document.querySelector(".capital-figure");
      if (capEl) animateOdometer(capEl, from, to);

      state.goals.forEach((g) => {
        if (g.auto === "capital" && g.target > 0 && from < g.target && to >= g.target) {
          const capCard = document.querySelector(".capital-card");
          if (capCard) {
            spawnGoalCelebrate(capCard.querySelector(".ring-compact") || capCard);
            capCard.querySelectorAll(".bar-fill").forEach((b) => {
              b.classList.remove("celebrate");
              void b.offsetWidth;
              b.classList.add("celebrate");
            });
          }
        }
      });
    }
  }

  function addDeposit(amount, note, dateIso, depCur, isQuick = false) {
    const num = Number(amount);
    if (!num || num <= 0) return;
    const prevCap = getCapital();
    const origCur = depCur && CURRENCIES.includes(depCur) ? depCur : cur();
    const newId = "d_" + Date.now() + "_" + Math.random().toString(16).slice(2, 6);
    state.deposits.push({
      id: newId,
      date: dateIso || new Date().toISOString().slice(0, 10),
      amount: num,
      currency: origCur,
      note: (note || t().defaultDepositNote).trim(),
      createdAt: Date.now(),
    });
    const nextCap = getCapital();
    lastAddedDepositId = newId;
    pendingCapitalAnim = { from: prevCap, to: nextCap };
    saveState();
    haptic("success");
    const convTxt = origCur !== cur() ? ` (≈ ${fmtEur(convertAmount(num, origCur, cur()))})` : "";
    const msg = t().toastAddedAmount(num.toLocaleString(locale()), origCur, convTxt);
    if (isQuick) {
      showToast(msg, { label: t().toastSignBtn, onClick: () => openDepositModal(newId, true) });
    } else {
      showToast(msg);
    }
    render();
  }

  function updateConvPreview() {
    const el = document.getElementById("depConvPreview");
    const amt = Number(document.getElementById("depAmount").value || 0);
    const dc = document.getElementById("depCurrency").value;
    if (!el) return;
    if (amt > 0 && dc !== cur()) {
      el.textContent = `≈ ${fmtEur(convertAmount(amt, dc, cur()))} ${t().convRateSuffix}`;
    } else {
      el.textContent = "";
    }
  }

  function openDepositModal(depId = null, focusNote = false) {
    const existing = typeof depId === "string" ? state.deposits.find((x) => x.id === depId) : null;
    editingDepositId = existing ? existing.id : null;
    document.getElementById("depModalTitle").textContent = existing ? t().depositModalEdit : t().depositModalTitle;
    if (existing) {
      document.getElementById("depDate").value = existing.date || new Date().toISOString().slice(0, 10);
      document.getElementById("depAmount").value = existing.amount;
      document.getElementById("depCurrency").value = existing.currency && CURRENCIES.includes(existing.currency) ? existing.currency : cur();
      const isPlaceholderNote = existing.note === t().quickDepositNote || existing.note === t().defaultDepositNote;
      document.getElementById("depNote").value = (focusNote && isPlaceholderNote) ? "" : (existing.note || "");
    } else {
      document.getElementById("depDate").value = new Date().toISOString().slice(0, 10);
      document.getElementById("depAmount").value = "";
      document.getElementById("depCurrency").value = cur();
      document.getElementById("depNote").value = "";
    }
    const noteEl = document.getElementById("depNote");
    if (noteEl && Array.isArray(t().notePlaceholders)) {
      const picked = pickNextPlaceholder(t().notePlaceholders, lastNotePlaceholder);
      lastNotePlaceholder = picked;
      noteEl.placeholder = picked;
    }
    renderDepositAmountChips();
    updateConvPreview();
    document.getElementById("depositModal").classList.add("open");
    setTimeout(() => {
      document.getElementById(focusNote ? "depNote" : "depAmount").focus();
    }, 100);
  }

  function switchTab(name) {
    document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
    document.querySelectorAll(".nav-btn").forEach((b) => b.classList.remove("active"));
    document.getElementById(`view-${name}`).classList.add("active");
    document.querySelector(`.nav-btn[data-tab="${name}"]`).classList.add("active");
    const idx = ["overview", "goals", "capital"].indexOf(name);
    const ind = document.getElementById("navIndicator");
    if (ind && idx >= 0) ind.style.transform = `translate3d(${idx * 100}%, 0, 0)`;
    const appEl = document.querySelector(".app");
    if (appEl) appEl.scrollTop = 0;
    haptic("light");
  }

  document.addEventListener("click", (e) => {
    const el = e.target;

    const navBtn = el.closest("[data-tab]");
    if (navBtn) return switchTab(navBtn.dataset.tab);

    const jumpBtn = el.closest("[data-jump]");
    if (jumpBtn) return switchTab(jumpBtn.dataset.jump);

    const openPicker = el.closest("[data-open-picker]");
    if (openPicker) {
      haptic("light");
      const pm = document.getElementById("widgetPickerModal");
      pm.classList.add("open", "picker-entering");
      setTimeout(() => pm.classList.remove("picker-entering"), 520);
      return;
    }

    const togWidget = el.closest("[data-toggle-widget]");
    if (togWidget) {
      const wid = togWidget.dataset.toggleWidget;
      const isAdding = !state.widgets.includes(wid);
      if (isAdding) {
        state.widgets.push(wid);
        haptic("success");
        showToast(t().toastWidgetAdded);
      } else {
        state.widgets = state.widgets.filter((x) => x !== wid);
        haptic("light");
        showToast(t().toastWidgetRemoved);
      }

      // Animate this row in-place so rapid multi-taps all play independently
      togWidget.classList.toggle("added", isAdding);
      const stateEl = togWidget.querySelector(".picker-state");
      if (stateEl) stateEl.textContent = isAdding ? t().widgetAdded : "+";
      togWidget.classList.remove("anim-pop", "anim-unpop");
      void togWidget.offsetWidth;
      if (isAdding) {
        togWidget.classList.add("anim-pop");
        spawnBurstStars(stateEl || togWidget);
        const fillEl = togWidget.querySelector(".picker-fill");
        if (fillEl) {
          fillEl.addEventListener("animationend", () => {
            togWidget.classList.remove("anim-pop");
          }, { once: true });
        }
      } else {
        togWidget.classList.add("anim-unpop");
        const fillEl = togWidget.querySelector(".picker-fill");
        if (fillEl) {
          fillEl.addEventListener("animationend", () => {
            togWidget.classList.remove("anim-unpop");
          }, { once: true });
        }
      }

      // Update home board & widget counter without rebuilding the open picker list
      const wStat = document.getElementById("widgetsCountStat");
      if (wStat) wStat.textContent = `${state.widgets.length} / ${WIDGET_CATALOG.length}`;
      const cap = getCapital();
      const depCount = state.deposits.length;
      const board = document.getElementById("widgetsBoard");
      if (board) {
        const d = t();
        if (state.widgets.length === 0) {
          board.innerHTML = `
            <button class="empty-slot" data-open-picker="1">
              <span class="slot-plus">${PLUS_SVG}</span>
              <span class="slot-title">${escapeHtml(d.slotTitle)}</span>
              <span class="slot-sub">${escapeHtml(d.slotSub1)}</span>
            </button>
            <button class="empty-slot" data-open-picker="1">
              <span class="slot-plus">${PLUS_SVG}</span>
              <span class="slot-title">${escapeHtml(d.slotTitle)}</span>
              <span class="slot-sub">${escapeHtml(d.slotSub2)}</span>
            </button>`;
        } else {
          const cards = state.widgets.map((id) => renderWidgetHtml(id, cap, depCount, 0)).join("");
          const addMore = state.widgets.length < WIDGET_CATALOG.length
            ? `<button class="empty-slot compact" data-open-picker="1"><span class="slot-plus">${PLUS_SVG}</span><span class="slot-title">${escapeHtml(d.slotTitle)}</span></button>`
            : "";
          board.innerHTML = cards + addMore;
        }
      }
      setTimeout(saveState, 0);
      return;
    }

    const moveW = el.closest("[data-move-widget]");
    if (moveW) {
      const [wid, dir] = moveW.dataset.moveWidget.split(":");
      const idx = state.widgets.indexOf(wid);
      const next = dir === "up" ? idx - 1 : idx + 1;
      if (idx >= 0 && next >= 0 && next < state.widgets.length) {
        // Measure current card positions (FLIP: First)
        const prevRects = {};
        document.querySelectorAll("#widgetsBoard [data-widget-id]").forEach((card) => {
          prevRects[card.dataset.widgetId] = card.getBoundingClientRect().top;
        });

        [state.widgets[idx], state.widgets[next]] = [state.widgets[next], state.widgets[idx]];
        haptic("light");
        render();

        // Animate cards from old position to new position (FLIP: Last, Invert, Play)
        document.querySelectorAll("#widgetsBoard [data-widget-id]").forEach((card) => {
          const idKey = card.dataset.widgetId;
          const oldTop = prevRects[idKey];
          if (typeof oldTop !== "number") return;
          const newTop = card.getBoundingClientRect().top;
          const dy = oldTop - newTop;
          if (Math.abs(dy) < 1) return;
          card.style.position = "relative";
          card.style.zIndex = idKey === wid ? "10" : "1";
          const anim = card.animate(
            [
              { transform: `translate3d(0, ${dy}px, 0) scale(${idKey === wid ? 1.015 : 1})` },
              { transform: "translate3d(0, 0, 0) scale(1)" },
            ],
            {
              duration: 380,
              easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            }
          );
          anim.onfinish = () => {
            card.style.position = "";
            card.style.zIndex = "";
          };
        });

        setTimeout(saveState, 0);
      }
      return;
    }

    const remWidget = el.closest("[data-remove-widget]");
    if (remWidget) {
      const wid = remWidget.dataset.removeWidget;
      state.widgets = state.widgets.filter((x) => x !== wid);
      saveState();
      haptic("medium");
      showToast(t().toastWidgetRemoved);
      return render();
    }

    const openNewGoal = el.closest("[data-open-new-goal]");
    if (openNewGoal) {
      document.getElementById("openGoalModalBtn").click();
      return;
    }

    const openDep = el.closest("[data-open-deposit]");
    if (openDep) return openDepositModal();

    const curBtn = el.closest("[data-currency]");
    if (curBtn) {
      state.currency = curBtn.dataset.currency;
      saveState();
      haptic("light");
      showToast(t().toastCurrency(state.currency));
      return render();
    }

    const openCapGoal = el.closest("[data-open-cap-goal]");
    if (openCapGoal) {
      editingGoalId = null;
      document.getElementById("goalModalTitle").textContent = t().goalModalNew;
      document.getElementById("goalTitle").value = "";
      populateCategorySelect(t().cats.finance);
      document.getElementById("goalTarget").value = "";
      document.getElementById("goalUnit").value = cur();
      return document.getElementById("goalModal").classList.add("open");
    }

    const editG = el.closest("[data-edit-goal]");
    if (editG) {
      const g = state.goals.find((x) => x.id === editG.dataset.editGoal);
      if (g) {
        editingGoalId = g.id;
        document.getElementById("goalModalTitle").textContent = t().goalModalEdit;
        document.getElementById("goalTitle").value = g.title || "";
        populateCategorySelect(g.cat || getAllCategories()[0]);
        document.getElementById("goalTarget").value = g.target ? String(g.target) : "";
        document.getElementById("goalUnit").value = g.unit || "";
        document.getElementById("goalModal").classList.add("open");
        haptic("light");
        setTimeout(() => document.getElementById("goalTitle").focus(), 100);
      }
      return;
    }

    const openHabit = el.closest("[data-open-habit]");
    if (openHabit) {
      document.getElementById("habitTitle").value = "";
      return document.getElementById("habitModal").classList.add("open");
    }

    const openHist = el.closest("[data-open-habit-history]");
    if (openHist) {
      const now = new Date();
      histViewMonth = { year: now.getFullYear(), month: now.getMonth() };
      renderHabitHistory();
      haptic("light");
      return document.getElementById("habitHistoryModal").classList.add("open");
    }

    const histToggle = el.closest("[data-hist-toggle]");
    if (histToggle) {
      const [hid, iso] = histToggle.dataset.histToggle.split(":");
      const h = state.habits.find((x) => x.id === hid);
      if (h) {
        const hist = ensureHabitHistory(h);
        if (hist[iso]) delete hist[iso];
        else hist[iso] = 1;
        const wIdx = currentWeekDates().indexOf(iso);
        if (wIdx !== -1) h.days[wIdx] = hist[iso] ? 1 : 0;
        haptic(hist[iso] ? "success" : "light");
        saveState();
        renderHabitHistory();
        render();
      }
      return;
    }

    const habitToday = el.closest("[data-habit-today]");
    if (habitToday) {
      const hid = habitToday.dataset.habitToday;
      const h = state.habits.find((x) => x.id === hid);
      if (h) {
        const d = t();
        const todayIdx = (new Date().getDay() + 6) % 7;
        const hist = ensureHabitHistory(h);
        const nextOn = h.days[todayIdx] ? 0 : 1;
        h.days[todayIdx] = nextOn;
        const iso = currentWeekDates()[todayIdx];
        if (nextOn) hist[iso] = 1;
        else delete hist[iso];
        haptic(nextOn ? "success" : "light");

        habitToday.classList.toggle("on", Boolean(nextOn));
        const labelEl = habitToday.querySelector(".checkin-label");
        if (labelEl) {
          labelEl.textContent = nextOn ? `✓ ${d.habitChecked}` : d.habitCheckIn;
        }
        const row = habitToday.closest(".habit-row");
        if (row) {
          const counter = row.querySelector(".habit-head .goal-prog-txt");
          if (counter) counter.textContent = `${h.days.filter(Boolean).length} / 7`;
          const dot = row.querySelector(`.week-dot[data-dot-idx="${todayIdx}"]`);
          if (dot) dot.classList.toggle("on", Boolean(nextOn));
        }
        habitToday.classList.remove("anim-pop", "anim-unpop");
        if (nextOn) {
          void habitToday.offsetWidth;
          habitToday.classList.add("anim-pop");
          spawnHabitStar(habitToday);
          const fillEl = habitToday.querySelector(".day-fill");
          if (fillEl) {
            fillEl.addEventListener("animationend", () => {
              habitToday.classList.remove("anim-pop");
            }, { once: true });
          }
        } else {
          void habitToday.offsetWidth;
          habitToday.classList.add("anim-unpop");
          const fillEl = habitToday.querySelector(".day-fill");
          if (fillEl) {
            fillEl.addEventListener("animationend", () => {
              habitToday.classList.remove("anim-unpop");
            }, { once: true });
          }
        }
        setTimeout(saveState, 0);
      }
      return;
    }

    const delHabit = el.closest("[data-del-habit]");
    if (delHabit) {
      state.habits = state.habits.filter((x) => x.id !== delHabit.dataset.delHabit);
      saveState();
      haptic("medium");
      return render();
    }

    const openCd = el.closest("[data-open-countdown]");
    if (openCd) {
      document.getElementById("cdLabel").value = (state.countdown && state.countdown.label) || t().defaultCountdownLabel;
      document.getElementById("cdDate").value = (state.countdown && state.countdown.date) || "2027-01-01";
      return document.getElementById("countdownModal").classList.add("open");
    }

    const quick = el.closest("[data-quick]");
    if (quick) return addDeposit(Number(quick.dataset.quick), t().quickDepositNote, null, null, true);

    const closeBtn = el.closest("[data-close]");
    if (closeBtn) return document.getElementById(closeBtn.dataset.close).classList.remove("open");

    if (el.classList.contains("modal-backdrop")) return el.classList.remove("open");

    const cat = el.closest("[data-cat]");
    if (cat) { activeFilter = cat.dataset.cat; haptic("light"); return render(); }

    const tog = el.closest("[data-toggle]");
    if (tog) {
      const g = state.goals.find((x) => x.id === tog.dataset.toggle);
      if (g && !g.auto) {
        g.done = !g.done;
        if (g.done && g.target) g.current = g.target;
        saveState();
        haptic(g.done ? "success" : "light");
        if (g.done) {
          spawnGoalCelebrate(tog);
          showToast(t().toastGoalDone);
        }
        render();
        if (g.done) {
          const row = document.querySelector(`[data-toggle="${g.id}"]`)?.closest(".goal-row");
          if (row) {
            row.classList.add("celebrate");
            row.querySelector(".bar-fill")?.classList.add("celebrate");
          }
        }
      }
      return;
    }

    const stp = el.closest("[data-step]");
    if (stp) {
      const g = state.goals.find((x) => x.id === stp.dataset.step);
      if (g) {
        const wasDone = Boolean(g.done || (g.target && Number(g.current || 0) >= g.target));
        const delta = (g.step || 1) * Number(stp.dataset.dir);
        const cur = g.done && g.target ? g.target : Number(g.current || 0);
        g.current = Math.max(0, Math.min(g.target, cur + delta));
        g.done = g.current >= g.target;
        saveState();
        haptic(g.done ? "success" : "light");
        if (!wasDone && g.done) {
          spawnGoalCelebrate(stp);
          showToast(t().toastGoalDone);
        }
        render();
        if (!wasDone && g.done) {
          const row = document.querySelector(`[data-step="${g.id}"]`)?.closest(".goal-row");
          if (row) {
            row.classList.add("celebrate");
            row.querySelector(".bar-fill")?.classList.add("celebrate");
          }
        }
      }
      return;
    }

    const togDoneSec = el.closest("[data-toggle-done-section]");
    if (togDoneSec) {
      doneCollapsed = !doneCollapsed;
      try { localStorage.setItem("goals_done_collapsed", doneCollapsed ? "1" : "0"); } catch (_) {}
      haptic("light");
      return render();
    }

    const addDepChip = el.closest("[data-add-dep-amt]");
    if (addDepChip) {
      const inp = document.getElementById("depAmount");
      if (inp) {
        const curVal = Number(inp.value || 0);
        const addVal = Number(addDepChip.dataset.addDepAmt || 0);
        inp.value = String(Math.round((curVal + addVal) * 100) / 100);
        updateConvPreview();
        haptic("light");
      }
      return;
    }

    const delG = el.closest("[data-del-goal]");
    if (delG) {
      const idx = state.goals.findIndex((x) => x.id === delG.dataset.delGoal);
      if (idx >= 0) {
        const removed = state.goals[idx];
        state.goals.splice(idx, 1);
        saveState();
        haptic("medium");
        showToast(t().toastGoalDeleted, {
          label: t().toastUndoBtn,
          onClick: () => {
            const insertAt = Math.min(idx, state.goals.length);
            state.goals.splice(insertAt, 0, removed);
            saveState();
            haptic("light");
            showToast(t().toastRestored);
            render();
          },
        });
        return render();
      }
      return;
    }

    const editD = el.closest("[data-edit-dep]");
    if (editD) return openDepositModal(editD.dataset.editDep, false);

    const delD = el.closest("[data-del-dep]");
    if (delD) {
      const idx = state.deposits.findIndex((x) => x.id === delD.dataset.delDep);
      if (idx >= 0) {
        const prevCap = getCapital();
        const removed = state.deposits[idx];
        state.deposits.splice(idx, 1);
        const nextCap = getCapital();
        pendingCapitalAnim = { from: prevCap, to: nextCap };
        saveState();
        haptic("medium");
        showToast(t().toastRecordDeleted, {
          label: t().toastUndoBtn,
          onClick: () => {
            const cBefore = getCapital();
            const insertAt = Math.min(idx, state.deposits.length);
            state.deposits.splice(insertAt, 0, removed);
            pendingCapitalAnim = { from: cBefore, to: getCapital() };
            saveState();
            haptic("light");
            showToast(t().toastRestored);
            render();
          },
        });
        return render();
      }
      return;
    }
  });

  document.getElementById("quickGoalForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const inp = document.getElementById("quickGoalInput");
    const title = (inp && inp.value || "").trim();
    if (!title) {
      if (inp) { inp.focus(); shakeInput(inp); }
      return;
    }
    const cat = activeFilter !== "__all__" ? activeFilter : (getAllCategories()[0] || t().cats.projects);
    const newGoalId = "g_" + Date.now() + "_" + Math.random().toString(16).slice(2, 6);
    state.goals.push({
      id: newGoalId,
      cat,
      title,
      done: false,
    });
    lastAddedGoalId = newGoalId;
    inp.value = "";
    saveState();
    haptic("success");
    showToast(t().toastGoalAdded);
    render();
  });

  document.getElementById("openDepositModalBtn").addEventListener("click", () => openDepositModal());
  document.getElementById("openGoalModalBtn").addEventListener("click", () => {
    editingGoalId = null;
    document.getElementById("goalModalTitle").textContent = t().goalModalNew;
    document.getElementById("goalTitle").value = "";
    populateCategorySelect(activeFilter !== "__all__" ? activeFilter : getAllCategories()[0]);
    document.getElementById("goalTarget").value = "";
    document.getElementById("goalUnit").value = "";
    document.getElementById("goalModal").classList.add("open");
  });

  document.getElementById("goalCategory").addEventListener("change", (e) => {
    const isCustom = e.target.value === "__custom__";
    const wrap = document.getElementById("customCategoryWrap");
    const inp = document.getElementById("goalCategoryCustom");
    if (wrap) wrap.style.display = isCustom ? "flex" : "none";
    if (isCustom && inp) setTimeout(() => inp.focus(), 50);
    updateCategoryHint();
  });
  document.getElementById("helpBtn").addEventListener("click", () => {
    document.getElementById("helpModal").classList.add("open");
  });
  document.getElementById("menuBtn").addEventListener("click", () => {
    document.getElementById("menuModal").classList.add("open");
  });
  document.getElementById("settingsStyleSelect").addEventListener("change", (e) => {
    const next = STYLES.includes(e.target.value) ? e.target.value : "custom";
    state.style = next;
    applyStyle(next, state.theme || "auto");
    saveState();
    haptic("light");
    const labels = { custom: "Aimly", dusk: "Dusk", dose: "Dose", garden: "Garden", terrazzo: "Terrazzo" };
    showToast(t().toastStyle(labels[next] || next));
  });
  document.getElementById("settingsThemeSelect").addEventListener("change", (e) => {
    const next = ["auto", "light", "dark"].includes(e.target.value) ? e.target.value : "auto";
    state.theme = next;
    applyTheme(next);
    saveState();
    haptic("light");
    const label = next === "light" ? t().themeLight : next === "dark" ? t().themeDark : t().themeAuto;
    showToast(t().toastTheme(label));
  });

  document.getElementById("depositForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const amt = Number(document.getElementById("depAmount").value);
    const noteVal = document.getElementById("depNote").value;
    const dateVal = document.getElementById("depDate").value;
    const curVal = document.getElementById("depCurrency").value;
    if (editingDepositId) {
      const existing = state.deposits.find((x) => x.id === editingDepositId);
      if (existing && amt > 0) {
        const prevCap = getCapital();
        existing.amount = amt;
        existing.currency = CURRENCIES.includes(curVal) ? curVal : cur();
        existing.note = (noteVal || t().defaultDepositNote).trim();
        existing.date = dateVal || existing.date;
        const nextCap = getCapital();
        if (prevCap !== nextCap) pendingCapitalAnim = { from: prevCap, to: nextCap };
        saveState();
        haptic("success");
        showToast(t().toastRecordUpdated);
        render();
      }
      editingDepositId = null;
      document.getElementById("depositModal").classList.remove("open");
      return;
    }
    addDeposit(amt, noteVal, dateVal, curVal, false);
    document.getElementById("depositModal").classList.remove("open");
  });

  document.getElementById("depAmount").addEventListener("input", updateConvPreview);
  document.getElementById("depCurrency").addEventListener("change", () => {
    renderDepositAmountChips();
    updateConvPreview();
  });

  function setMainCurrency(next) {
    if (!CURRENCIES.includes(next)) return;
    state.currency = next;
    saveState();
    haptic("light");
    showToast(t().toastCurrency(next));
    render();
  }
  document.getElementById("currencySelect").addEventListener("change", (e) => setMainCurrency(e.target.value));
  document.getElementById("settingsCurrencySelect").addEventListener("change", (e) => setMainCurrency(e.target.value));
  const BOT_SYNC_URL = "https://aimly-bot-worker.aimly-bot.workers.dev/api/sync";
  function syncBotTimeZone() {
    try {
      if (!tg || !tg.initData) return;
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
      const lang = activeLang();
      if (!tz) return;
      const sig = `${tz}|${lang}`;
      if (sessionStorage.getItem("aimly_tz_synced") === sig) return;
      fetch(BOT_SYNC_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ initData: tg.initData, tz, lang }),
      }).then((r) => {
        if (r && r.ok) {
          try { sessionStorage.setItem("aimly_tz_synced", sig); } catch (_) {}
        }
      }).catch(() => {});
    } catch (_) {}
  }

  document.getElementById("settingsLanguageSelect").addEventListener("change", (e) => {
    const next = e.target.value;
    state.lang = (next === "auto" || I18N.SUPPORTED_LANGS.includes(next)) ? next : "auto";
    saveState();
    syncBotTimeZone();
    haptic("light");
    const name = state.lang === "auto" ? t().langAuto : (I18N.LANG_NAMES[activeLang()] || activeLang());
    showToast(t().toastLanguage(name));
    render();
  });

  document.getElementById("goalForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const title = document.getElementById("goalTitle").value.trim();
    let cat = document.getElementById("goalCategory").value;
    if (cat === "__custom__") {
      cat = (document.getElementById("goalCategoryCustom").value || "").trim();
      if (!cat) {
        const customEl = document.getElementById("goalCategoryCustom");
        customEl.focus();
        shakeInput(customEl);
        return showToast(t().toastEnterCat);
      }
      if (!Array.isArray(state.categories)) state.categories = defaultCatList();
      if (!state.categories.includes(cat)) state.categories.push(cat);
    }
    const tgt = Number(document.getElementById("goalTarget").value || 0);
    const unit = document.getElementById("goalUnit").value.trim();
    if (!title) return;
    const isAutoCapital = isCapitalCat(cat) && tgt > 0 && (CURRENCIES.includes(unit) || unit === "");

    if (editingGoalId) {
      const g = state.goals.find((x) => x.id === editingGoalId);
      if (g) {
        g.title = title;
        g.cat = cat;
        g.auto = isAutoCapital ? "capital" : undefined;
        if (tgt > 0) {
          const prevCur = Number(g.current || 0);
          g.current = Math.min(tgt, Math.max(0, g.done && !g.target ? tgt : prevCur));
          g.target = tgt;
          g.unit = isAutoCapital ? cur() : (unit || t().defaultUnit);
          if (!isAutoCapital) g.done = g.current >= tgt;
        } else {
          g.target = undefined;
          g.unit = undefined;
          g.current = 0;
        }
      }
      editingGoalId = null;
      saveState();
      haptic("success");
      document.getElementById("goalModal").classList.remove("open");
      showToast(t().toastGoalUpdated);
      return render();
    }

    state.goals.push({
      id: "g_" + Date.now(),
      cat,
      title,
      auto: isAutoCapital ? "capital" : undefined,
      current: 0,
      target: tgt > 0 ? tgt : undefined,
      unit: tgt > 0 ? (isAutoCapital ? cur() : (unit || t().defaultUnit)) : undefined,
      done: false,
    });
    saveState();
    haptic("success");
    document.getElementById("goalModal").classList.remove("open");
    showToast(t().toastGoalAdded);
    render();
  });

  document.getElementById("histPrevBtn").addEventListener("click", () => {
    histViewMonth.month -= 1;
    if (histViewMonth.month < 0) { histViewMonth.month = 11; histViewMonth.year -= 1; }
    haptic("light");
    renderHabitHistory();
  });
  document.getElementById("histNextBtn").addEventListener("click", () => {
    histViewMonth.month += 1;
    if (histViewMonth.month > 11) { histViewMonth.month = 0; histViewMonth.year += 1; }
    haptic("light");
    renderHabitHistory();
  });

  document.getElementById("habitForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const title = document.getElementById("habitTitle").value.trim();
    if (!title) return;
    state.habits.push({ id: "h_" + Date.now(), title, days: [0, 0, 0, 0, 0, 0, 0], history: {} });
    saveState();
    haptic("success");
    document.getElementById("habitModal").classList.remove("open");
    showToast(t().toastHabitAdded);
    render();
  });

  document.getElementById("countdownForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const label = document.getElementById("cdLabel").value.trim();
    const date = document.getElementById("cdDate").value;
    if (!label || !date) return;
    state.countdown = { label, date };
    saveState();
    haptic("success");
    document.getElementById("countdownModal").classList.remove("open");
    showToast(t().toastDateUpdated);
    render();
  });

  document.getElementById("exportBtn").addEventListener("click", () => {
    const json = JSON.stringify(state, null, 2);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(json).then(() => showToast(t().toastJsonCopied)).catch(() => showToast(t().toastCopyFail));
    } else {
      showToast(t().toastCopyNA);
    }
  });

  document.getElementById("resetCleanBtn").addEventListener("click", () => {
    const doClear = () => {
      state = getCleanState();
      saveState();
      document.getElementById("menuModal").classList.remove("open");
      haptic("medium");
      showToast(t().toastCleared);
      render();
    };
    const msg = t().confirmClearAll;
    if (tg && tg.showConfirm && tg.isVersionAtLeast && tg.isVersionAtLeast("6.2")) {
      tg.showConfirm(msg, (ok) => { if (ok) doClear(); });
    } else if (window.confirm(msg)) {
      doClear();
    }
  });

  document.getElementById("resetDemoBtn").addEventListener("click", () => {
    const keepLang = state.lang || "auto";
    const keepStyle = STYLES.includes(state.style) ? state.style : "custom";
    const keepTheme = state.theme || "auto";
    state = getDefaultState();
    state.lang = keepLang;
    state.style = keepStyle;
    state.theme = keepTheme;
    saveState();
    document.getElementById("menuModal").classList.remove("open");
    showToast(t().toastDemoLoaded);
    render();
  });

  loadFxRates();
  loadState(() => {
    render();
    syncBotTimeZone();
  });
})();
