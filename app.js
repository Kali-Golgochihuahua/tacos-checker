(() => {
  const KEY = "aunt_tii_ff14_tracker_v1";
  const $ = (id) => document.getElementById(id);
  const $$ = (sel) => document.querySelectorAll(sel);
  const QUOTES = ["美味そうだにゃ！🐾","タコス食べて頑張るにゃ🌮","なでなで嬉しいにゃ〜","チーちゃんのタコス最高にゃ！","日課コツコツ偉いにゃ✨","お腹すいてきたにゃ…","冒険いってらっしゃいにゃ！"];
  const CAT_SVG = `<svg viewBox="0 0 40 40" width="32" height="32"><path d="M9,14 L12,5 L18,11 Z" fill="#6b442b" stroke="#2d1508" stroke-width="2" stroke-linejoin="round"/><path d="M31,14 L28,5 L22,11 Z" fill="#c9854a" stroke="#2d1508" stroke-width="2" stroke-linejoin="round"/><ellipse cx="20" cy="23" rx="14" ry="12" fill="#fffdf9" stroke="#2d1508" stroke-width="2.2"/><path d="M11,14 C15,11 20,12 22,16 C18,17 14,17 11,14 Z" fill="#c9854a"/><circle cx="15" cy="22" r="1.8" fill="#2d1508"/><circle cx="25" cy="22" r="1.8" fill="#2d1508"/><ellipse cx="11.5" cy="25" rx="2.3" ry="1.4" fill="#f6a7a7"/><ellipse cx="28.5" cy="25" rx="2.3" ry="1.4" fill="#f6a7a7"/><path d="M17,25.5 Q18.5,27.5 20,25.5 Q21.5,27.5 23,25.5" fill="none" stroke="#2d1508" stroke-width="1.6" stroke-linecap="round"/></svg>`;

  const def = () => ({
    nightMode: false, customHero: "", tome: 0, tiiDeliveries: 0, otherDeliveries: 0, khloe: Array(9).fill(false),
    daily: [
      { id:"d1", label:"コンテンツルーレット", sub:"エキルレ・レベリング・討伐など", checked:false },
      { id:"d2", label:"友好部族クエスト", sub:"1日の受理権（最大12）消化", checked:false, counter:0, max:12 },
      { id:"d3", label:"ミニ・くじテンダー", sub:"ゴールドソーサーで1日3回", checked:false, counter:0, max:3 },
      { id:"d4", label:"グランドカンパニー調達任務", sub:"ギャザクラの経験値・軍票稼ぎ", checked:false },
      { id:"d5", label:"リテイナー・潜水艦の確認", sub:"ベンチャー回収と再派遣", checked:false }
    ],
    weekly: [
      { id:"w_custom", label:"お得意様取引（チーちゃん等）", sub:"週12回・まずはチーちゃんへ納品！", checked:false, special:"custom" },
      { id:"w_tome", label:"週制限トークン集め", sub:"上限 450 まで", checked:false, special:"tome" },
      { id:"w_khloe", label:"クロの空想帳", sub:"受け取り・9マス埋め・提出", checked:false, special:"khloe" },
      { id:"w4", label:"ファッションチェック", sub:"金曜17:00〜参加でMGP回収", checked:false },
      { id:"w5", label:"ジャンボ・くじテンダー", sub:"抽選確認と来週分の購入", checked:false },
      { id:"w6", label:"現行レイド・アライアンス報酬", sub:"ノーマル・零式・アライアンス消化", checked:false },
      { id:"w7", label:"リスキーモブ手配書（Bモブ）", sub:"同盟記章・戦利品集め", checked:false }
    ]
  });

  let state = (() => {
    try {
      const p = JSON.parse(localStorage.getItem(KEY) || "null");
      if (!p) return def();
      const b = def();
      return Object.assign(b, p, {
        khloe: Array.isArray(p.khloe) && p.khloe.length === 9 ? p.khloe : b.khloe,
        daily: Array.isArray(p.daily) ? p.daily : b.daily,
        weekly: Array.isArray(p.weekly) ? p.weekly : b.weekly
      });
    } catch { return def(); }
  })();
  let qIdx = 0;

  const save = () => {
    try { localStorage.setItem(KEY, JSON.stringify(state)); }
    catch { toast("保存容量がいっぱいです（画像を小さくしてください）"); }
  };

  const toast = (msg) => {
    const el = $("toast");
    el.textContent = msg; el.classList.add("show");
    clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove("show"), 2000);
  };

  const catHappy = (msg) => {
    const c = $("fatcatGroup"), n = $("faceNormal"), h = $("faceHappy"), b = $("speechBubble");
    if (!c) return;
    b.textContent = msg || QUOTES[qIdx = (qIdx + 1) % QUOTES.length];
    c.classList.add("boing"); n.style.display = "none"; h.style.display = "inline";
    clearTimeout(c._t);
    c._t = setTimeout(() => { c.classList.remove("boing"); n.style.display = "inline"; h.style.display = "none"; }, 700);
  };

  const confetti = () => {
    const cv = $("confettiCanvas"), ctx = cv.getContext("2d");
    cv.width = innerWidth; cv.height = innerHeight;
    const cols = ["#ffd35c","#e86b2a","#52b755","#f36c4f","#359c87","#fff"];
    const ps = Array.from({length:60}, () => ({
      x: Math.random()*cv.width, y: -15-Math.random()*120, w: 6+Math.random()*6, h: 8+Math.random()*6,
      vx: (Math.random()-.5)*4, vy: 3+Math.random()*4.5, r: Math.random()*6, vr: (Math.random()-.5)*.2,
      c: cols[Math.floor(Math.random()*cols.length)]
    }));
    let f = 0;
    const step = () => {
      ctx.clearRect(0,0,cv.width,cv.height);
      ps.forEach(p => { p.x+=p.vx; p.y+=p.vy; p.r+=p.vr; ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.r); ctx.fillStyle=p.c; ctx.fillRect(-p.w/2,-p.h/2,p.w,p.h); ctx.restore(); });
      if (++f < 90) requestAnimationFrame(step); else ctx.clearRect(0,0,cv.width,cv.height);
    };
    requestAnimationFrame(step);
  };

  const syncFlags = () => {
    const tot = Math.min(12, state.tiiDeliveries + state.otherDeliveries);
    const kc = state.khloe.filter(Boolean).length;
    state.weekly.forEach(i => {
      if (i.special === "custom") i.checked = tot >= 12;
      if (i.special === "tome") i.checked = state.tome >= 450;
      if (i.special === "khloe") i.checked = kc >= 9;
    });
  };

  const celebrate = (type) => {
    const arr = state[type];
    if (arr.length && arr.every(i => i.checked)) {
      confetti();
      catHappy(type === "daily" ? "日課コンプリートにゃ🎉" : "週課コンプリートにゃ🎉");
      toast(type === "daily" ? "🎉 今日の日課をすべて達成！" : "🎉 今週の週課をすべて達成！");
    }
  };

  const mkBtn = (txt, cls, fn) => {
    const b = document.createElement("button");
    b.className = "pill-btn" + (cls ? " " + cls : "");
    b.textContent = txt;
    b.onclick = (e) => { e.stopPropagation(); fn(); };
    return b;
  };

  const makeRow = (item, type) => {
    const row = document.createElement("div");
    row.className = "wood-row" + (item.checked ? " done" : "");
    const box = document.createElement("div");
    box.className = "check-box"; box.textContent = item.checked ? "✓" : "";
    const main = document.createElement("div");
    main.className = "task-main";
    const lbl = document.createElement("div");
    lbl.className = "task-label"; lbl.textContent = item.label;
    main.appendChild(lbl);

    const sub = document.createElement("div");
    sub.className = "task-sub";
    const tot = Math.min(12, state.tiiDeliveries + state.otherDeliveries);
    const kc = state.khloe.filter(Boolean).length;

    const addBar = (pct) => {
      const w = document.createElement("div"); w.className = "mini-bar-wrap";
      w.innerHTML = `<div class="mini-bar-fill" style="width:${pct}%"></div>`;
      main.appendChild(w);
    };

    if (item.special === "custom") { sub.textContent = `合計 ${tot}/12（チーちゃん ${state.tiiDeliveries}/6）`; main.appendChild(sub); addBar(tot/12*100); }
    else if (item.special === "tome") { sub.textContent = `現在 ${state.tome} / 450`; main.appendChild(sub); addBar(state.tome/450*100); }
    else if (item.special === "khloe") { sub.textContent = `スタンプ ${kc} / 9（タップでメーターへ）`; main.appendChild(sub); }
    else if (typeof item.max === "number") { sub.textContent = `${item.sub ? item.sub+" " : ""}(${item.counter||0}/${item.max})`; main.appendChild(sub); }
    else if (item.sub) { sub.textContent = item.sub; main.appendChild(sub); }

    row.append(box, main);

    if (typeof item.max === "number") {
      const c = document.createElement("div"); c.className = "inline-ctrl";
      c.append(
        mkBtn("-", "sub", () => { item.counter = Math.max(0, (item.counter||0)-1); item.checked = item.counter >= item.max; save(); render(); }),
        mkBtn("+", "", () => { const was = item.checked; item.counter = Math.min(item.max, (item.counter||0)+1); item.checked = item.counter >= item.max; if (!was && item.checked) celebrate(type); save(); render(); })
      );
      row.appendChild(c);
    } else if (item.special === "custom") {
      const c = document.createElement("div"); c.className = "inline-ctrl";
      c.append(mkBtn("+1", "", () => {
        if (state.tiiDeliveries < 6) state.tiiDeliveries++;
        else if (state.tiiDeliveries + state.otherDeliveries < 12) state.otherDeliveries++;
        syncFlags(); catHappy("納品ありがとにゃ！🌮"); save(); render();
      }));
      row.appendChild(c);
    } else if (item.special === "tome") {
      const c = document.createElement("div"); c.className = "inline-ctrl";
      c.append(mkBtn("+50", "", () => {
        const was = state.tome >= 450;
        state.tome = Math.min(450, state.tome + 50); syncFlags();
        if (!was && state.tome >= 450) { catHappy("トークン満タンにゃ！✨"); confetti(); }
        save(); render();
      }));
      row.appendChild(c);
    } else if (item.special === "khloe") {
      const m = document.createElement("div"); m.className = "mini-stamps";
      state.khloe.slice(0,6).forEach(on => { const d = document.createElement("div"); d.className = "mini-stamp-cell"+(on?" on":""); d.textContent = on?"🐱":""; m.appendChild(d); });
      row.appendChild(m);
    }

    row.onclick = () => {
      if (item.special) { switchTab("meters"); return; }
      const was = item.checked; item.checked = !item.checked;
      if (typeof item.max === "number") item.counter = item.checked ? item.max : 0;
      if (!was && item.checked) { catHappy(); celebrate(type); }
      save(); render();
    };
    return row;
  };

  const switchTab = (name) => {
    $$(".tab-pane").forEach(p => p.classList.remove("active"));
    $("tab-" + name).classList.add("active");
    $$(".nav-btn").forEach(b => b.classList.toggle("active", b.dataset.tab === name));
    scrollTo({ top: 0, behavior: "smooth" });
  };

  const render = () => {
    syncFlags();
    document.body.classList.toggle("night-mode", !!state.nightMode);
    $("themeBtn").textContent = state.nightMode ? "☀️" : "🌙";
    $("stallHeader").classList.toggle("has-custom-img", !!state.customHero);
    if (state.customHero) $("customHeroImg").src = state.customHero; else $("customHeroImg").removeAttribute("src");

    const fill = (elId, arr, type, badgeId) => {
      const el = $(elId); el.innerHTML = "";
      arr.forEach(i => el.appendChild(makeRow(i, type)));
      if (badgeId) $(badgeId).textContent = `${arr.filter(i=>i.checked).length} / ${arr.length}`;
    };
    fill("dailyList", state.daily, "daily", "dailyProgressBadge");
    fill("weeklyDigestList", state.weekly.filter(i=>i.special), "weekly", "weeklyDigestBadge");
    fill("weeklyList", state.weekly, "weekly", "weeklyProgressBadge");

    $("tomeText").textContent = `${state.tome} / 450`;
    $("tomeBar").style.width = `${state.tome/450*100}%`;
    const tot = Math.min(12, state.tiiDeliveries + state.otherDeliveries);
    $("customTotalText").textContent = `${tot} / 12`;
    $("customTotalBar").style.width = `${tot/12*100}%`;
    $("tiiText").textContent = `${state.tiiDeliveries} / 6`;
    $("tiiBar").style.width = `${state.tiiDeliveries/6*100}%`;

    $("khloeText").textContent = `${state.khloe.filter(Boolean).length} / 9`;
    const grid = $("khloeGrid"); grid.innerHTML = "";
    state.khloe.forEach((on, idx) => {
      const b = document.createElement("button"); b.type = "button";
      b.className = "stamp-cell" + (on ? " stamped" : "");
      b.innerHTML = on ? CAT_SVG : `<span class="stamp-num">${idx+1}</span>`;
      b.onclick = () => {
        const full = state.khloe.every(Boolean);
        state.khloe[idx] = !state.khloe[idx]; syncFlags();
        if (!full && state.khloe.every(Boolean)) { confetti(); catHappy("空想帳9マス達成にゃ！🐾"); toast("🐾 クロの空想帳 9スタンプ達成！"); }
        save(); render();
      };
      grid.appendChild(b);
    });

    const ml = $("manageTaskList"); ml.innerHTML = "";
    [{t:"daily",tag:"日課"},{t:"weekly",tag:"週課"}].forEach(g => {
      state[g.t].forEach(i => {
        const r = document.createElement("div"); r.className = "manage-list-item";
        const s = document.createElement("span"); s.textContent = `[${g.tag}] ${i.label}`; r.appendChild(s);
        if (!i.special) {
          const d = document.createElement("button"); d.className = "del-btn"; d.textContent = "削除";
          d.onclick = () => { state[g.t] = state[g.t].filter(x => x.id !== i.id); save(); render(); toast("項目を削除しました"); };
          r.appendChild(d);
        } else {
          const l = document.createElement("span"); l.style.cssText = "font-size:11px;color:#d6b892"; l.textContent = "メーター連動"; r.appendChild(l);
        }
        ml.appendChild(r);
      });
    });
  };

  $$(".nav-btn").forEach(b => b.onclick = () => switchTab(b.dataset.tab));
  $("themeBtn").onclick = () => { state.nightMode = !state.nightMode; save(); render(); };
  $("heroSvg").onclick = () => catHappy();

  $$("[data-tome]").forEach(b => b.onclick = () => {
    const v = b.dataset.tome, was = state.tome >= 450;
    state.tome = v === "max" ? 450 : v === "reset" ? 0 : Math.max(0, Math.min(450, state.tome + Number(v)));
    if (!was && state.tome >= 450) { confetti(); toast("💎 週制限トークン 450 達成！"); }
    save(); render();
  });

  $$("[data-tii]").forEach(b => b.onclick = () => {
    const d = Number(b.dataset.tii);
    if (d === 6) { state.tiiDeliveries = 6; if (state.tiiDeliveries + state.otherDeliveries > 12) state.otherDeliveries = 6; }
    else {
      const next = Math.max(0, Math.min(6, state.tiiDeliveries + d));
      if (d > 0 && next + state.otherDeliveries > 12) return toast("お得意様の週上限（12回）に達しています");
      state.tiiDeliveries = next;
    }
    save(); render();
  });

  $$("[data-custom-other]").forEach(b => b.onclick = () => {
    state.otherDeliveries = Math.max(0, Math.min(12 - state.tiiDeliveries, state.otherDeliveries + Number(b.dataset.customOther)));
    save(); render();
  });
  document.querySelector("[data-custom-reset]").onclick = () => { state.tiiDeliveries = 0; state.otherDeliveries = 0; save(); render(); };
  $("khloeAllBtn").onclick = () => { state.khloe = Array(9).fill(true); confetti(); save(); render(); };
  $("khloeClearBtn").onclick = () => { state.khloe = Array(9).fill(false); save(); render(); };

  $("addTaskBtn").onclick = () => {
    const label = $("newLabel").value.trim(), sub = $("newSub").value.trim();
    if (!label) return toast("項目名を入力してください");
    state[$("newCat").value].push({ id:"u_"+Date.now(), label, sub, checked:false });
    $("newLabel").value = ""; $("newSub").value = "";
    save(); render(); toast("項目を追加しました！");
  };

  const fi = $("heroFileInput");
  $("pickHeroBtn").onclick = () => fi.click();
  fi.onchange = (e) => {
    const file = e.target.files && e.target.files[0]; if (!file) return;
    const rd = new FileReader();
    rd.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const sc = Math.min(1, 840 / img.width), cv = document.createElement("canvas");
        cv.width = Math.round(img.width * sc); cv.height = Math.round(img.height * sc);
        cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height);
        state.customHero = cv.toDataURL("image/jpeg", 0.84);
        save(); render(); toast("ヘッダー画像を差し替えました！");
      };
      img.src = ev.target.result;
    };
    rd.readAsDataURL(file); fi.value = "";
  };
  $("resetHeroBtn").onclick = () => { state.customHero = ""; save(); render(); toast("標準イラストに戻しました"); };
  $("resetDailyBtn").onclick = () => { state.daily.forEach(i => { i.checked = false; if (typeof i.max === "number") i.counter = 0; }); save(); render(); toast("日課をリセットしました"); };
  $("resetWeeklyBtn").onclick = () => { state.weekly.forEach(i => i.checked = false); state.tome = 0; state.tiiDeliveries = 0; state.otherDeliveries = 0; state.khloe = Array(9).fill(false); save(); render(); toast("週課とメーターをリセットしました"); };
  $("factoryResetBtn").onclick = () => { if (!confirm("初期状態に戻しますか？")) return; state = def(); save(); render(); toast("初期設定に戻しました"); };

  const tick = () => {
    const now = Date.now(), jst = new Date(now + 9*3600000);
    const dNext = Date.UTC(jst.getUTCFullYear(), jst.getUTCMonth(), jst.getUTCDate()+1, 0, 0, 0) - 9*3600000;
    const dD = Math.max(0, dNext - now);
    $("dailyCountdown").textContent = `${Math.floor(dD/3600000)}時間${Math.floor(dD%3600000/60000)}分`;
    const toTue = (2 - jst.getUTCDay() + 7) % 7;
    const tue = Date.UTC(jst.getUTCFullYear(), jst.getUTCMonth(), jst.getUTCDate()+toTue, 17, 0, 0) - 9*3600000;
    const wD = Math.max(0, (tue <= now ? tue + 7*86400000 : tue) - now);
    const d = Math.floor(wD/86400000), h = Math.floor(wD%86400000/3600000), m = Math.floor(wD%3600000/60000);
    $("weeklyCountdown").textContent = d > 0 ? `${d}日 ${h}時間` : `${h}時間${m}分`;
  };

  if ("serviceWorker" in navigator) addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(() => {}));
  render(); tick(); setInterval(tick, 30000);
})();
