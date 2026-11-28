(function () {
  const STORAGE_KEY = "aunt_tii_ff14_tracker_v1";
  const CAT_QUOTES = [
    "美味そうだにゃ！🐾",
    "タコス食べて頑張るにゃ🌮",
    "なでなで嬉しいにゃ〜",
    "チーちゃんのタコス最高にゃ！",
    "日課コツコツ偉いにゃ✨",
    "お腹すいてきたにゃ…",
    "冒険いってらっしゃいにゃ！"
  ];

  function defaultState() {
    return {
      nightMode: false,
      customHero: "",
      tome: 0,
      tiiDeliveries: 0,
      otherDeliveries: 0,
      khloe: Array(9).fill(false),
      daily: [
        { id: "d1", label: "コンテンツルーレット", sub: "エキルレ・レベリング・討伐など", checked: false },
        { id: "d2", label: "友好部族クエスト", sub: "1日の受理権（最大12）消化", checked: false, counter: 0, max: 12 },
        { id: "d3", label: "ミニ・くじテンダー", sub: "ゴールドソーサーで1日3回", checked: false, counter: 0, max: 3 },
        { id: "d4", label: "グランドカンパニー調達任務", sub: "ギャザクラの経験値・軍票稼ぎ", checked: false },
        { id: "d5", label: "リテイナー・潜水艦の確認", sub: "ベンチャー回収と再派遣", checked: false }
      ],
      weekly: [
        { id: "w_custom", label: "お得意様取引（チーちゃん等）", sub: "週12回・まずはチーちゃんへ納品！", checked: false, special: "custom" },
        { id: "w_tome", label: "週制限トークン集め", sub: "上限 450 まで", checked: false, special: "tome" },
        { id: "w_khloe", label: "クロの空想帳", sub: "受け取り・9マス埋め・提出", checked: false, special: "khloe" },
        { id: "w4", label: "ファッションチェック", sub: "金曜17:00〜参加でMGP回収", checked: false },
        { id: "w5", label: "ジャンボ・くじテンダー", sub: "抽選確認と来週分の購入", checked: false },
        { id: "w6", label: "現行レイド・アライアンス報酬", sub: "ノーマル・零式・アライアンス消化", checked: false },
        { id: "w7", label: "リスキーモブ手配書（Bモブ）", sub: "同盟記章・戦利品集め", checked: false }
      ]
    };
  }

  let state = loadState();
  let quoteIdx = 0;

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      const base = defaultState();
      return Object.assign(base, parsed, {
        khloe: Array.isArray(parsed.khloe) && parsed.khloe.length === 9 ? parsed.khloe : base.khloe,
        daily: Array.isArray(parsed.daily) ? parsed.daily : base.daily,
        weekly: Array.isArray(parsed.weekly) ? parsed.weekly : base.weekly
      });
    } catch (e) { return defaultState(); }
  }

  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
    catch (e) { showToast("保存容量がいっぱいです（画像サイズを小さくしてください）"); }
  }

  function showToast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove("show"), 2000);
  }

  function triggerCatHappy(customMsg) {
    const cat = document.getElementById("fatcatGroup");
    const normal = document.getElementById("faceNormal");
    const happy = document.getElementById("faceHappy");
    const bubble = document.getElementById("speechBubble");
    if (customMsg) bubble.textContent = customMsg;
    else { quoteIdx = (quoteIdx + 1) % CAT_QUOTES.length; bubble.textContent = CAT_QUOTES[quoteIdx]; }
    cat.classList.add("boing");
    normal.style.display = "none";
    happy.style.display = "inline";
    clearTimeout(cat._t);
    cat._t = setTimeout(() => {
      cat.classList.remove("boing");
      normal.style.display = "inline";
      happy.style.display = "none";
    }, 700);
  }

  function launchConfetti() {
    const canvas = document.getElementById("confettiCanvas");
    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const colors = ["#ffd35c", "#e86b2a", "#52b755", "#f36c4f", "#359c87", "#ffffff"];
    const pieces = Array.from({ length: 65 }, () => ({
      x: Math.random() * canvas.width, y: -15 - Math.random() * 120,
      w: 6 + Math.random() * 6, h: 8 + Math.random() * 6,
      vx: (Math.random() - 0.5) * 4, vy: 3 + Math.random() * 4.5,
      rot: Math.random() * Math.PI * 2, vr: (Math.random() - 0.5) * 0.2,
      color: colors[Math.floor(Math.random() * colors.length)]
    }));
    let frames = 0;
    function step() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      pieces.forEach(p => {
        p.x += p.vx; p.y += p.vy; p.rot += p.vr;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.fillStyle = p.color; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });
      if (++frames < 95) requestAnimationFrame(step);
      else ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    requestAnimationFrame(step);
  }

  function syncSpecialWeeklyFlags() {
    const totalCustom = Math.min(12, state.tiiDeliveries + state.otherDeliveries);
    const khloeCount = state.khloe.filter(Boolean).length;
    state.weekly.forEach(item => {
      if (item.special === "custom") item.checked = totalCustom >= 12;
      if (item.special === "tome") item.checked = state.tome >= 450;
      if (item.special === "khloe") item.checked = khloeCount >= 9;
    });
  }

  function catFaceSvgSmall() {
    return `<svg viewBox="0 0 40 40" width="32" height="32" aria-hidden="true"><path d="M9,14 L12,5 L18,11 Z" fill="#6b442b" stroke="#2d1508" stroke-width="2" stroke-linejoin="round"/><path d="M31,14 L28,5 L22,11 Z" fill="#c9854a" stroke="#2d1508" stroke-width="2" stroke-linejoin="round"/><ellipse cx="20" cy="23" rx="14" ry="12" fill="#fffdf9" stroke="#2d1508" stroke-width="2.2"/><path d="M11,14 C15,11 20,12 22,16 C18,17 14,17 11,14 Z" fill="#c9854a"/><circle cx="15" cy="22" r="1.8" fill="#2d1508"/><circle cx="25" cy="22" r="1.8" fill="#2d1508"/><ellipse cx="11.5" cy="25" rx="2.3" ry="1.4" fill="#f6a7a7"/><ellipse cx="28.5" cy="25" rx="2.3" ry="1.4" fill="#f6a7a7"/><path d="M17,25.5 Q18.5,27.5 20,25.5 Q21.5,27.5 23,25.5" fill="none" stroke="#2d1508" stroke-width="1.6" stroke-linecap="round"/></svg>`;
  }

  function createTaskRow(item, listType) {
    const row = document.createElement("div");
    row.className = "wood-row" + (item.checked ? " done" : "");

    const box = document.createElement("div");
    box.className = "check-box";
    box.textContent = item.checked ? "✓" : "";

    const main = document.createElement("div");
    main.className = "task-main";
    const label = document.createElement("div");
    label.className = "task-label";
    label.textContent = item.label;
    main.appendChild(label);

    const sub = document.createElement("div");
    sub.className = "task-sub";
    const totalCustom = Math.min(12, state.tiiDeliveries + state.otherDeliveries);
    const khloeCount = state.khloe.filter(Boolean).length;

    if (item.special === "custom") {
      sub.textContent = `合計 ${totalCustom}/12（チーちゃん ${state.tiiDeliveries}/6）`;
      main.appendChild(sub);
      const bar = document.createElement("div");
      bar.className = "mini-bar-wrap";
      bar.innerHTML = `<div class="mini-bar-fill" style="width:${(totalCustom / 12) * 100}%"></div>`;
      main.appendChild(bar);
    } else if (item.special === "tome") {
      sub.textContent = `現在 ${state.tome} / 450`;
      main.appendChild(sub);
      const bar = document.createElement("div");
      bar.className = "mini-bar-wrap";
      bar.innerHTML = `<div class="mini-bar-fill" style="width:${(state.tome / 450) * 100}%"></div>`;
      main.appendChild(bar);
    } else if (item.special === "khloe") {
      sub.textContent = `スタンプ ${khloeCount} / 9（タップでメーターへ）`;
      main.appendChild(sub);
    } else if (typeof item.max === "number") {
      sub.textContent = `${item.sub ? item.sub + " " : ""}(${item.counter || 0}/${item.max})`;
      main.appendChild(sub);
    } else if (item.sub) {
      sub.textContent = item.sub;
      main.appendChild(sub);
    }

    row.appendChild(box);
    row.appendChild(main);

    if (typeof item.max === "number") {
      const ctrl = document.createElement("div");
      ctrl.className = "inline-ctrl";
      const minus = document.createElement("button");
      minus.className = "pill-btn sub";
      minus.textContent = "-";
      minus.addEventListener("click", (e) => {
        e.stopPropagation();
        item.counter = Math.max(0, (item.counter || 0) - 1);
        item.checked = item.counter >= item.max;
        saveState(); render();
      });
      const plus = document.createElement("button");
      plus.className = "pill-btn";
      plus.textContent = "+";
      plus.addEventListener("click", (e) => {
        e.stopPropagation();
        const wasDone = item.checked;
        item.counter = Math.min(item.max, (item.counter || 0) + 1);
        item.checked = item.counter >= item.max;
        if (!wasDone && item.checked) checkCelebration(listType);
        saveState(); render();
      });
      ctrl.appendChild(minus); ctrl.appendChild(plus);
      row.appendChild(ctrl);
    } else if (item.special === "custom") {
      const ctrl = document.createElement("div");
      ctrl.className = "inline-ctrl";
      const btn = document.createElement("button");
      btn.className = "pill-btn"; btn.textContent = "+1";
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (state.tiiDeliveries < 6) state.tiiDeliveries++;
        else if (state.tiiDeliveries + state.otherDeliveries < 12) state.otherDeliveries++;
        syncSpecialWeeklyFlags();
        triggerCatHappy("納品ありがとにゃ！🌮");
        saveState(); render();
      });
      ctrl.appendChild(btn); row.appendChild(ctrl);
    } else if (item.special === "tome") {
      const ctrl = document.createElement("div");
      ctrl.className = "inline-ctrl";
      const btn = document.createElement("button");
      btn.className = "pill-btn"; btn.textContent = "+50";
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const wasDone = state.tome >= 450;
        state.tome = Math.min(450, state.tome + 50);
        syncSpecialWeeklyFlags();
        if (!wasDone && state.tome >= 450) { triggerCatHappy("トークン満タンにゃ！✨"); launchConfetti(); }
        saveState(); render();
      });
      ctrl.appendChild(btn); row.appendChild(ctrl);
    } else if (item.special === "khloe") {
      const mini = document.createElement("div");
      mini.className = "mini-stamps";
      state.khloe.slice(0, 6).forEach(on => {
        const c = document.createElement("div");
        c.className = "mini-stamp-cell" + (on ? " on" : "");
        c.textContent = on ? "🐱" : "";
        mini.appendChild(c);
      });
      row.appendChild(mini);
    }

    row.addEventListener("click", () => {
      if (item.special) { switchTab("meters"); return; }
      const wasDone = item.checked;
      item.checked = !item.checked;
      if (typeof item.max === "number") item.counter = item.checked ? item.max : 0;
      if (!wasDone && item.checked) { triggerCatHappy(); checkCelebration(listType); }
      saveState(); render();
    });
    return row;
  }

  function checkCelebration(listType) {
    const list = listType === "daily" ? state.daily : state.weekly;
    if (list.length > 0 && list.every(i => i.checked)) {
      launchConfetti();
      triggerCatHappy(listType === "daily" ? "日課コンプリートにゃ🎉" : "週課コンプリートにゃ🎉");
      showToast(listType === "daily" ? "🎉 今日の日課をすべて達成！" : "🎉 今週の週課をすべて達成！");
    }
  }

  function render() {
    syncSpecialWeeklyFlags();
    document.body.classList.toggle("night-mode", !!state.nightMode);
    document.getElementById("themeBtn").textContent = state.nightMode ? "☀️" : "🌙";
    const header = document.getElementById("stallHeader");
    const heroImg = document.getElementById("customHeroImg");
    if (state.customHero) { header.classList.add("has-custom-img"); heroImg.src = state.customHero; }
    else { header.classList.remove("has-custom-img"); heroImg.removeAttribute("src"); }

    const dailyList = document.getElementById("dailyList");
    dailyList.innerHTML = "";
    state.daily.forEach(item => dailyList.appendChild(createTaskRow(item, "daily")));
    document.getElementById("dailyProgressBadge").textContent = `${state.daily.filter(i => i.checked).length} / ${state.daily.length}`;

    const digestList = document.getElementById("weeklyDigestList");
    digestList.innerHTML = "";
    const majorWeekly = state.weekly.filter(i => i.special);
    majorWeekly.forEach(item => digestList.appendChild(createTaskRow(item, "weekly")));
    document.getElementById("weeklyDigestBadge").textContent = `${majorWeekly.filter(i => i.checked).length} / ${majorWeekly.length}`;

    const weeklyList = document.getElementById("weeklyList");
    weeklyList.innerHTML = "";
    state.weekly.forEach(item => weeklyList.appendChild(createTaskRow(item, "weekly")));
    document.getElementById("weeklyProgressBadge").textContent = `${state.weekly.filter(i => i.checked).length} / ${state.weekly.length}`;

    document.getElementById("tomeText").textContent = `${state.tome} / 450`;
    document.getElementById("tomeBar").style.width = `${(state.tome / 450) * 100}%`;

    const totalCustom = Math.min(12, state.tiiDeliveries + state.otherDeliveries);
    document.getElementById("customTotalText").textContent = `${totalCustom} / 12`;
    document.getElementById("customTotalBar").style.width = `${(totalCustom / 12) * 100}%`;
    document.getElementById("tiiText").textContent = `${state.tiiDeliveries} / 6`;
    document.getElementById("tiiBar").style.width = `${(state.tiiDeliveries / 6) * 100}%`;

    document.getElementById("khloeText").textContent = `${state.khloe.filter(Boolean).length} / 9`;
    const grid = document.getElementById("khloeGrid");
    grid.innerHTML = "";
    state.khloe.forEach((on, idx) => {
      const cell = document.createElement("button");
      cell.type = "button";
      cell.className = "stamp-cell" + (on ? " stamped" : "");
      cell.innerHTML = on ? catFaceSvgSmall() : `<span class="stamp-num">${idx + 1}</span>`;
      cell.addEventListener("click", () => {
        const wasFull = state.khloe.every(Boolean);
        state.khloe[idx] = !state.khloe[idx];
        syncSpecialWeeklyFlags();
        if (!wasFull && state.khloe.every(Boolean)) {
          launchConfetti(); triggerCatHappy("空想帳9マス達成にゃ！🐾"); showToast("🐾 クロの空想帳 9スタンプ達成！");
        }
        saveState(); render();
      });
      grid.appendChild(cell);
    });

    const mList = document.getElementById("manageTaskList");
    mList.innerHTML = "";
    [{ type: "daily", tag: "日課", arr: state.daily }, { type: "weekly", tag: "週課", arr: state.weekly }].forEach(g => {
      g.arr.forEach(item => {
        const row = document.createElement("div");
        row.className = "manage-list-item";
        const text = document.createElement("span");
        text.textContent = `[${g.tag}] ${item.label}`;
        row.appendChild(text);
        if (!item.special) {
          const del = document.createElement("button");
          del.className = "del-btn"; del.textContent = "削除";
          del.addEventListener("click", () => {
            state[g.type] = state[g.type].filter(x => x.id !== item.id);
            saveState(); render(); showToast("項目を削除しました");
          });
          row.appendChild(del);
        } else {
          const lock = document.createElement("span");
          lock.style.fontSize = "11px"; lock.style.color = "#d6b892"; lock.textContent = "メーター連動";
          row.appendChild(lock);
        }
        mList.appendChild(row);
      });
    });
  }

  function switchTab(tabName) {
    document.querySelectorAll(".tab-pane").forEach(p => p.classList.remove("active"));
    document.getElementById("tab-" + tabName).classList.add("active");
    document.querySelectorAll(".nav-btn").forEach(b => b.classList.toggle("active", b.dataset.tab === tabName));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  document.querySelectorAll(".nav-btn").forEach(btn => btn.addEventListener("click", () => switchTab(btn.dataset.tab)));
  document.getElementById("themeBtn").addEventListener("click", () => { state.nightMode = !state.nightMode; saveState(); render(); });
  document.getElementById("heroSvg").addEventListener("click", () => triggerCatHappy());

  document.querySelectorAll("[data-tome]").forEach(btn => {
    btn.addEventListener("click", () => {
      const val = btn.dataset.tome;
      const wasFull = state.tome >= 450;
      if (val === "max") state.tome = 450;
      else if (val === "reset") state.tome = 0;
      else state.tome = Math.max(0, Math.min(450, state.tome + Number(val)));
      if (!wasFull && state.tome >= 450) { launchConfetti(); showToast("💎 週制限トークン 450 達成！"); }
      saveState(); render();
    });
  });

  document.querySelectorAll("[data-tii]").forEach(btn => {
    btn.addEventListener("click", () => {
      const d = Number(btn.dataset.tii);
      if (d === 6) {
        state.tiiDeliveries = 6;
        if (state.tiiDeliveries + state.otherDeliveries > 12) state.otherDeliveries = 12 - state.tiiDeliveries;
      } else {
        const next = Math.max(0, Math.min(6, state.tiiDeliveries + d));
        if (d > 0 && next + state.otherDeliveries > 12) { showToast("お得意様の週上限（12回）に達しています"); return; }
        state.tiiDeliveries = next;
      }
      saveState(); render();
    });
  });

  document.querySelectorAll("[data-custom-other]").forEach(btn => {
    btn.addEventListener("click", () => {
      const d = Number(btn.dataset.customOther);
      state.otherDeliveries = Math.max(0, Math.min(12 - state.tiiDeliveries, state.otherDeliveries + d));
      saveState(); render();
    });
  });

  document.querySelector("[data-custom-reset]").addEventListener("click", () => {
    state.tiiDeliveries = 0; state.otherDeliveries = 0; saveState(); render();
  });

  document.getElementById("khloeAllBtn").addEventListener("click", () => { state.khloe = Array(9).fill(true); launchConfetti(); saveState(); render(); });
  document.getElementById("khloeClearBtn").addEventListener("click", () => { state.khloe = Array(9).fill(false); saveState(); render(); });

  document.getElementById("addTaskBtn").addEventListener("click", () => {
    const cat = document.getElementById("newCat").value;
    const label = document.getElementById("newLabel").value.trim();
    const sub = document.getElementById("newSub").value.trim();
    if (!label) { showToast("項目名を入力してください"); return; }
    state[cat].push({ id: "u_" + Date.now(), label, sub, checked: false });
    document.getElementById("newLabel").value = ""; document.getElementById("newSub").value = "";
    saveState(); render(); showToast("項目を追加しました！");
  });

  const fileInput = document.getElementById("heroFileInput");
  document.getElementById("pickHeroBtn").addEventListener("click", () => fileInput.click());
  fileInput.addEventListener("change", (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, 840 / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        state.customHero = canvas.toDataURL("image/jpeg", 0.84);
        saveState(); render(); showToast("ヘッダー画像を差し替えました！");
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
    fileInput.value = "";
  });

  document.getElementById("resetHeroBtn").addEventListener("click", () => {
    state.customHero = ""; saveState(); render(); showToast("標準イラストに戻しました");
  });

  document.getElementById("resetDailyBtn").addEventListener("click", () => {
    state.daily.forEach(i => { i.checked = false; if (typeof i.max === "number") i.counter = 0; });
    saveState(); render(); showToast("日課チェックをリセットしました");
  });

  document.getElementById("resetWeeklyBtn").addEventListener("click", () => {
    state.weekly.forEach(i => { i.checked = false; });
    state.tome = 0; state.tiiDeliveries = 0; state.otherDeliveries = 0; state.khloe = Array(9).fill(false);
    saveState(); render(); showToast("週課とメーターをリセットしました");
  });

  document.getElementByI
