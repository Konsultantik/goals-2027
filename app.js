(() => {
  const STORAGE_KEY = "goals_2027_v1";
  const tg = window.Telegram && window.Telegram.WebApp ? window.Telegram.WebApp : null;
  const hasCloud = Boolean(tg && tg.CloudStorage && tg.isVersionAtLeast && tg.isVersionAtLeast("6.9"));

  if (tg) {
    tg.ready();
    tg.expand();
    try { tg.setHeaderColor("#141415"); tg.setBackgroundColor("#141415"); } catch (_) {}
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

  function getDefaultState() {
    return {
      deposits: [
        { id: "d1", date: "2026-12-13", amount: 50, note: "Подушка, старт" },
        { id: "d2", date: "2026-12-18", amount: 40, note: "Подушка" },
        { id: "d3", date: "2026-12-20", amount: 150, note: "Бабушка и работа" },
        { id: "d4", date: "2026-12-20", amount: 20, note: "Вечерняя смена" },
      ],
      goals: [
        { id: "g1",  cat: "Работа и доход", title: "Обновить портфолио на Behance", current: 0, target: 5, unit: "шт.", done: false },
        { id: "g2",  cat: "Работа и доход", title: "Первый постоянный клиент (400–550 €/мес)", current: 0, target: 450, unit: "€", step: 50, done: false },
        { id: "g3",  cat: "Работа и доход", title: "Выйти на 1 000 €/мес и уйти из ресторана", current: 0, target: 1000, unit: "€", step: 100, done: false },
        { id: "g4",  cat: "Работа и доход", title: "Закрепиться на 1 500–2 000 €/мес", current: 0, target: 1750, unit: "€", step: 100, done: false },
        { id: "g5",  cat: "Работа и доход", title: "Начать делегировать рутину помощнику", done: false },

        { id: "g6",  cat: "Капитал", title: "Открыть брокерский счёт", done: false },
        { id: "g7",  cat: "Капитал", title: "Регулярно пополнять копилку (10–20% с прихода)", auto: "deposits", target: 24, unit: "раз", done: false },
        { id: "g8",  cat: "Капитал", title: "Подушка безопасности 1 000 €", auto: "capital", target: 1000, unit: "€", done: false },
        { id: "g9",  cat: "Капитал", title: "Следующая планка 3 000 €", auto: "capital", target: 3000, unit: "€", done: false },
        { id: "g10", cat: "Капитал", title: "Цель года: 5 000 € в активах", auto: "capital", target: 5000, unit: "€", done: false },

        { id: "g11", cat: "Быт и поездки", title: "8 февраля (22 года): поездка в Будапешт", done: false },
        { id: "g12", cat: "Быт и поездки", title: "Переехать в свою отдельную квартиру", done: false },

        { id: "g13", cat: "Личный бренд", title: "Снять первые ролики с собой в кадре", current: 0, target: 3, unit: "шт.", done: false },
        { id: "g14", cat: "Личный бренд", title: "Выпустить 10 роликов в личный канал", current: 0, target: 10, unit: "шт.", done: false },

        { id: "g15", cat: "Здоровье и режим", title: "Набрать 90 кг (зал и режим)", current: 70, target: 90, unit: "кг", done: false },
      ],
    };
  }

  function getCleanState() {
    return {
      deposits: [],
      goals: [
        { id: "c1", cat: "Капитал", title: "Подушка безопасности 1 000 €", auto: "capital", target: 1000, unit: "€", done: false },
        { id: "c2", cat: "Капитал", title: "Регулярные пополнения копилки", auto: "deposits", target: 24, unit: "раз", done: false },
        { id: "c3", cat: "Работа и доход", title: "Увеличить доход на 50%", done: false },
        { id: "c4", cat: "Здоровье и режим", title: "Тренироваться 3 раза в неделю", done: false },
      ],
    };
  }

  let state = getDefaultState();
  let activeFilter = "Все";

  function loadState(cb) {
    if (hasCloud) {
      tg.CloudStorage.getItem(STORAGE_KEY, (err, val) => {
        if (!err && val) {
          try { state = JSON.parse(val); } catch (_) {}
        }
        cb();
      });
    } else {
      const val = localStorage.getItem(STORAGE_KEY);
      if (val) {
        try { state = JSON.parse(val); } catch (_) {}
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
    return Math.round(state.deposits.reduce((s, d) => s + Number(d.amount || 0), 0) * 100) / 100;
  }

  function fmtEur(n) {
    const v = Math.round(Number(n || 0));
    return v.toLocaleString("ru-RU") + " €";
  }

  function fmtDateRu(iso) {
    if (!iso) return "";
    const [y, m, d] = iso.split("-");
    return `${d}.${m}.${y}`;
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

  function showToast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove("show"), 1800);
  }

  function updateCountdown() {
    const now = new Date();
    const target = new Date("2027-01-01T00:00:00");
    const end2027 = new Date("2028-01-01T00:00:00");
    const badge = document.getElementById("countdownBadge");
    if (now < target) {
      const days = Math.ceil((target - now) / 86400000);
      badge.textContent = `До 2027 года ${days} дн.`;
    } else if (now < end2027) {
      const left = Math.ceil((end2027 - now) / 86400000);
      badge.textContent = `2027 · осталось ${left} дн.`;
    } else {
      badge.textContent = "Итоги 2027";
    }
  }

  function renderChart() {
    const wrap = document.getElementById("chartWrap");
    const deltaEl = document.getElementById("chartDelta");
    const sorted = [...state.deposits].sort((a, b) => a.date.localeCompare(b.date));
    if (sorted.length === 0) {
      deltaEl.textContent = "+0 €";
      wrap.innerHTML = `<div class="empty-state">Добавьте первое пополнение, чтобы увидеть график</div>`;
      return;
    }

    const byDate = {};
    sorted.forEach((d) => {
      byDate[d.date] = (byDate[d.date] || 0) + Number(d.amount || 0);
    });
    const dates = Object.keys(byDate).sort();
    let acc = 0;
    const pts = dates.map((dt) => {
      acc += byDate[dt];
      return { date: dt, value: Math.round(acc) };
    });
    deltaEl.textContent = "+" + fmtEur(acc);

    const W = 440, H = 168, padL = 36, padR = 16, padT = 18, padB = 26;
    const iw = W - padL - padR, ih = H - padT - padB;
    const rawMax = Math.max(100, ...pts.map((p) => p.value));
    const maxV = Math.ceil(rawMax / 100) * 100;

    const coords = pts.map((p, i) => {
      const x = pts.length === 1 ? padL + iw / 2 : padL + (i / (pts.length - 1)) * iw;
      const y = padT + ih - (p.value / maxV) * ih;
      return { x, y, ...p };
    });

    const lineD = coords.length === 1
      ? `M ${padL} ${coords[0].y.toFixed(1)} L ${W - padR} ${coords[0].y.toFixed(1)}`
      : coords.map((c, i) => `${i === 0 ? "M" : "L"} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(" ");

    const areaD = coords.length === 1
      ? `${lineD} L ${W - padR} ${padT + ih} L ${padL} ${padT + ih} Z`
      : `${lineD} L ${coords[coords.length - 1].x.toFixed(1)} ${padT + ih} L ${coords[0].x.toFixed(1)} ${padT + ih} Z`;

    const gridLines = [0, 0.5, 1].map((f) => {
      const y = padT + ih - f * ih;
      const val = Math.round(maxV * f);
      return `
        <line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="rgba(237,237,237,0.07)" stroke-width="1"/>
        <text x="${padL - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" fill="#85858b" font-family="IBM Plex Mono, monospace" font-size="11">${val}</text>`;
    }).join("");

    const pointsMarkup = coords.map((c, i) => {
      const isLast = i === coords.length - 1;
      return `
        <circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="${isLast ? 4 : 3}" fill="${isLast ? "#4cc38a" : "#19191b"}" stroke="#4cc38a" stroke-width="1.5"/>
        <text x="${c.x.toFixed(1)}" y="${H - 6}" text-anchor="middle" fill="#85858b" font-family="IBM Plex Mono, monospace" font-size="11">${c.date.slice(8, 10)}.${c.date.slice(5, 7)}</text>`;
    }).join("");

    wrap.innerHTML = `
      <svg viewBox="0 0 ${W} ${H}">
        <defs>
          <linearGradient id="graphFade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#4cc38a" stop-opacity="0.16"/>
            <stop offset="100%" stop-color="#4cc38a" stop-opacity="0"/>
          </linearGradient>
        </defs>
        ${gridLines}
        <path d="${areaD}" fill="url(#graphFade)" />
        <path d="${lineD}" fill="none" stroke="#4cc38a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        ${pointsMarkup}
      </svg>`;
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  function render() {
    updateCountdown();
    const cap = getCapital();
    const depCount = state.deposits.length;

    document.getElementById("storageInfoText").textContent = hasCloud ? "Telegram CloudStorage" : "localStorage";

    let pctSum = 0, doneCount = 0;
    state.goals.forEach((g) => {
      const pr = goalProgress(g, cap, depCount);
      pctSum += pr.pct;
      if (pr.done) doneCount++;
    });
    const overall = state.goals.length ? Math.round((pctSum / state.goals.length) * 1000) / 10 : 0;
    const pctText = overall.toFixed(overall % 1 === 0 ? 0 : 1).replace(".", ",") + "%";

    document.getElementById("overallPct").textContent = pctText;
    document.getElementById("ringShortPct").textContent = Math.round(overall) + "%";
    const circ = 163.36;
    document.getElementById("overallRing").style.strokeDashoffset = (circ * (1 - overall / 100)).toFixed(2);

    document.getElementById("goalsDoneStat").textContent = `${doneCount} / ${state.goals.length}`;
    document.getElementById("depositsCountStat").textContent = `${depCount} / 24`;
    document.getElementById("capitalTotal").textContent = fmtEur(cap);

    const ms = [
      { label: "Подушка", target: 1000, lead: true },
      { label: "Среднесрок", target: 3000, lead: false },
      { label: "Цель года", target: 5000, lead: false },
    ];
    document.getElementById("milestonesBox").innerHTML = ms.map((m) => {
      const p = Math.min(100, (cap / m.target) * 100);
      return `
        <div class="ms-item">
          <div class="ms-top">
            <span class="ms-name">${m.label}</span>
            <span class="ms-num mono">${fmtEur(cap)} / ${m.target.toLocaleString("ru-RU")} € · ${Math.round(p)}%</span>
          </div>
          <div class="bar-track"><div class="bar-fill ${m.lead ? "lead" : ""}" style="width:${p.toFixed(1)}%"></div></div>
        </div>`;
    }).join("");

    renderChart();

    const focus = state.goals.filter((g) => !goalProgress(g, cap, depCount).done).slice(0, 3);
    const focusBox = document.getElementById("focusGoalsList");
    focusBox.innerHTML = focus.length
      ? focus.map((g) => {
          const pr = goalProgress(g, cap, depCount);
          const sub = g.target ? `${Math.round(pr.cur)} / ${pr.tgt.toLocaleString("ru-RU")} ${g.unit || ""}` : g.cat;
          return `
            <div class="goal-row">
              <button class="check-btn" data-toggle="${g.id}" aria-label="Отметить выполненным"></button>
              <div class="goal-body">
                <div class="goal-title">${escapeHtml(g.title)}</div>
                <div class="goal-prog-txt mono" style="margin-top:4px">${sub}</div>
              </div>
            </div>`;
        }).join("")
      : `<div class="empty-state">Все цели отмечены выполненными</div>`;

    const cats = ["Все", ...Array.from(new Set(state.goals.map((g) => g.cat)))];
    if (!cats.includes(activeFilter)) activeFilter = "Все";
    document.getElementById("categoryFilter").innerHTML = cats.map((c) =>
      `<button class="chip ${c === activeFilter ? "active" : ""}" data-cat="${escapeHtml(c)}">${escapeHtml(c)}</button>`
    ).join("");

    const filtered = activeFilter === "Все" ? state.goals : state.goals.filter((g) => g.cat === activeFilter);
    const grouped = {};
    filtered.forEach((g) => {
      (grouped[g.cat] = grouped[g.cat] || []).push(g);
    });

    document.getElementById("goalsContainer").innerHTML = Object.keys(grouped).map((cat) => {
      const items = grouped[cat].map((g) => {
        const pr = goalProgress(g, cap, depCount);
        const hasStepper = !g.auto && g.target && g.target > 0;
        const pct = Math.round(pr.pct * 100);
        return `
          <div class="goal-row ${pr.done ? "done" : ""}">
            <button class="check-btn" data-toggle="${g.id}" ${g.auto ? "disabled" : ""} aria-label="Отметить">${pr.done ? CHECK_SVG : ""}</button>
            <div class="goal-body">
              <div class="goal-title">${escapeHtml(g.title)}</div>
              ${g.target ? `
                <div class="bar-track" style="margin-top:8px"><div class="bar-fill ${pct >= 100 ? "lead" : ""}" style="width:${pct}%"></div></div>
                <div class="goal-meta">
                  <span class="goal-prog-txt mono">${g.auto === "capital" ? fmtEur(pr.cur) : Math.round(pr.cur)} / ${pr.tgt.toLocaleString("ru-RU")} ${g.unit || ""} · ${pct}%</span>
                  ${hasStepper ? `
                    <div class="stepper">
                      <button class="step-btn" data-step="${g.id}" data-dir="-1" aria-label="Уменьшить">−</button>
                      <button class="step-btn" data-step="${g.id}" data-dir="1" aria-label="Увеличить">+</button>
                    </div>` : ""}
                </div>` : ""}
            </div>
            <button class="del-btn" data-del-goal="${g.id}" aria-label="Удалить">${CLOSE_SVG}</button>
          </div>`;
      }).join("");
      return `<div class="cat-label">${escapeHtml(cat)}</div>${items}`;
    }).join("") || `<div class="empty-state">В этой категории пока нет целей</div>`;

    const avg = depCount ? cap / depCount : 0;
    document.getElementById("logCountVal").textContent = String(depCount);
    document.getElementById("logAvgVal").textContent = fmtEur(avg);
    document.getElementById("logSumVal").textContent = fmtEur(cap);

    const rev = [...state.deposits].sort((a, b) => b.date.localeCompare(a.date));
    document.getElementById("depositsList").innerHTML = rev.length
      ? rev.map((d) => `
        <div class="dep-row">
          <div>
            <div class="dep-note">${escapeHtml(d.note || "Пополнение")}</div>
            <div class="dep-date mono">${fmtDateRu(d.date)}</div>
          </div>
          <div class="dep-right">
            <span class="dep-amt mono">+${fmtEur(d.amount)}</span>
            <button class="del-btn" data-del-dep="${d.id}" aria-label="Удалить">${CLOSE_SVG}</button>
          </div>
        </div>`).join("")
      : `<div class="empty-state">Журнал пополнений пуст</div>`;
  }

  function addDeposit(amount, note, dateIso) {
    const num = Number(amount);
    if (!num || num <= 0) return;
    state.deposits.push({
      id: "d_" + Date.now() + "_" + Math.random().toString(16).slice(2, 6),
      date: dateIso || new Date().toISOString().slice(0, 10),
      amount: num,
      note: (note || "Пополнение").trim(),
    });
    saveState();
    haptic("success");
    showToast(`Добавлено ${fmtEur(num)}`);
    render();
  }

  function switchTab(name) {
    document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
    document.querySelectorAll(".nav-btn").forEach((b) => b.classList.remove("active"));
    document.getElementById(`view-${name}`).classList.add("active");
    document.querySelector(`.nav-btn[data-tab="${name}"]`).classList.add("active");
    haptic("light");
  }

  document.addEventListener("click", (e) => {
    const t = e.target;
    const navBtn = t.closest("[data-tab]");
    if (navBtn) return switchTab(navBtn.dataset.tab);

    const jumpBtn = t.closest("[data-jump]");
    if (jumpBtn) return switchTab(jumpBtn.dataset.jump);

    const quick = t.closest("[data-quick]");
    if (quick) return addDeposit(Number(quick.dataset.quick), "Быстрое пополнение");

    const closeBtn = t.closest("[data-close]");
    if (closeBtn) return document.getElementById(closeBtn.dataset.close).classList.remove("open");

    if (t.classList.contains("modal-backdrop")) return t.classList.remove("open");

    const cat = t.closest("[data-cat]");
    if (cat) {
      activeFilter = cat.dataset.cat;
      haptic("light");
      return render();
    }

    const tog = t.closest("[data-toggle]");
    if (tog) {
      const g = state.goals.find((x) => x.id === tog.dataset.toggle);
      if (g && !g.auto) {
        g.done = !g.done;
        if (g.done && g.target) g.current = g.target;
        saveState();
        haptic(g.done ? "success" : "light");
        if (g.done) showToast("Цель отмечена выполненной");
        render();
      }
      return;
    }

    const stp = t.closest("[data-step]");
    if (stp) {
      const g = state.goals.find((x) => x.id === stp.dataset.step);
      if (g) {
        const delta = (g.step || 1) * Number(stp.dataset.dir);
        const cur = g.done && g.target ? g.target : Number(g.current || 0);
        g.current = Math.max(0, Math.min(g.target, cur + delta));
        g.done = g.current >= g.target;
        saveState();
        haptic(g.done ? "success" : "light");
        render();
      }
      return;
    }

    const delG = t.closest("[data-del-goal]");
    if (delG) {
      state.goals = state.goals.filter((x) => x.id !== delG.dataset.delGoal);
      saveState();
      haptic("medium");
      showToast("Цель удалена");
      return render();
    }

    const delD = t.closest("[data-del-dep]");
    if (delD) {
      state.deposits = state.deposits.filter((x) => x.id !== delD.dataset.delDep);
      saveState();
      haptic("medium");
      showToast("Запись удалена");
      return render();
    }
  });

  function openDepositModal() {
    document.getElementById("depDate").value = new Date().toISOString().slice(0, 10);
    document.getElementById("depAmount").value = "";
    document.getElementById("depNote").value = "";
    document.getElementById("depositModal").classList.add("open");
    setTimeout(() => document.getElementById("depAmount").focus(), 100);
  }
  document.getElementById("openDepositModalBtn").addEventListener("click", openDepositModal);
  document.getElementById("openDepositModalBtn2").addEventListener("click", openDepositModal);
  document.getElementById("openGoalModalBtn").addEventListener("click", () => {
    document.getElementById("goalTitle").value = "";
    document.getElementById("goalTarget").value = "";
    document.getElementById("goalUnit").value = "";
    document.getElementById("goalModal").classList.add("open");
  });
  document.getElementById("menuBtn").addEventListener("click", () => {
    document.getElementById("menuModal").classList.add("open");
  });

  document.getElementById("depositForm").addEventListener("submit", (e) => {
    e.preventDefault();
    addDeposit(
      document.getElementById("depAmount").value,
      document.getElementById("depNote").value,
      document.getElementById("depDate").value
    );
    document.getElementById("depositModal").classList.remove("open");
  });

  document.getElementById("goalForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const title = document.getElementById("goalTitle").value.trim();
    const cat = document.getElementById("goalCategory").value;
    const tgt = Number(document.getElementById("goalTarget").value || 0);
    const unit = document.getElementById("goalUnit").value.trim();
    if (!title) return;
    state.goals.push({
      id: "g_" + Date.now(),
      cat,
      title,
      current: 0,
      target: tgt > 0 ? tgt : undefined,
      unit: tgt > 0 ? (unit || "раз") : undefined,
      done: false,
    });
    saveState();
    haptic("success");
    document.getElementById("goalModal").classList.remove("open");
    showToast("Цель добавлена");
    render();
  });

  document.getElementById("exportBtn").addEventListener("click", () => {
    const json = JSON.stringify(state, null, 2);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(json).then(() => showToast("JSON скопирован")).catch(() => showToast("Не удалось скопировать"));
    } else {
      showToast("Копирование недоступно");
    }
  });

  document.getElementById("resetCleanBtn").addEventListener("click", () => {
    state = getCleanState();
    saveState();
    document.getElementById("menuModal").classList.remove("open");
    showToast("Сброшено к чистому шаблону");
    render();
  });

  document.getElementById("resetDemoBtn").addEventListener("click", () => {
    state = getDefaultState();
    saveState();
    document.getElementById("menuModal").classList.remove("open");
    showToast("Загружены цели 2027");
    render();
  });

  loadState(render);
})();
