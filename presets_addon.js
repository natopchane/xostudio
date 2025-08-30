/* presets_addon.js — добавляет НОВЫЕ пресеты через T2P.els/state/draw.
 * Без дублей; сам перерисовывает список кнопок; жёсткий сброс эффектов.
 */
(function(){
  if (!window.T2P || !T2P.els || !T2P.draw) return;

  const E = T2P.els;
  const S = T2P.state || (T2P.state = {effects:{}});

  // --- утилы под твою схему ---
  function resetEffects(){
    try{
      if (S.effects) for (const k in S.effects) delete S.effects[k];
      S.effects = {};
    }catch(_){}
  }
  function setFont(family, weight, ls){
    E.fontFamily && (E.fontFamily.value = family);
    E.fontWeight && (E.fontWeight.value = String(weight));
    E.letterSpacing && (E.letterSpacing.value = String(ls||0));
    E.fontStyle && (E.fontStyle.value = "");
  }
  function setSolid(c){
    E.fillMode && (E.fillMode.value = "solid");
    E.fill1 && (E.fill1.value = c);
  }
  function setGrad(c1,c2,ang){
    E.fillMode && (E.fillMode.value = "grad");
    E.fill1 && (E.fill1.value = c1);
    E.fill2 && (E.fill2.value = c2);
    E.gradAngle && (E.gradAngle.value = String(ang||0));
  }
  function setStroke(w,c){
    E.strokeW && (E.strokeW.value = String(w));
    E.strokeC && (E.strokeC.value = c);
  }
  function setShadow(x,y,blur,c){
    E.shX && (E.shX.value = String(x));
    E.shY && (E.shY.value = String(y));
    E.shBlur && (E.shBlur.value = String(blur));
    E.shC && (E.shC.value = c);
  }
  function extrude(steps,dist,angle,color){
    E.extrude && (E.extrude.value = String(steps));
    E.extrudeAngle && (E.extrudeAngle.value = String(angle));
    E.extrudeColor && (E.extrudeColor.value = color);
  }
  function applyEffects(obj){ S.effects = obj || {}; }
  function drawNow(){ T2P.draw && T2P.draw(); }

  // --- ТОЛЬКО новые пресеты (уникальные ключи) ---
  const addonPresets = {
    grunge_silver(){ // ⚙️ холодное серебро
      resetEffects();
      setFont("Impact, Haettenschweiler, 'Arial Narrow Bold', sans-serif", 900, -0.5);
      setGrad("#f6f6f6","#bfc5cc",90);
      setStroke(8,"#121317");
      setShadow(0,10,26,"#000000");
      extrude(4,6,92,"#20242a");
      applyEffects({});
      drawNow();
    },
    neo_gold_plus(){ // ✨ современное золото
      resetEffects();
      setFont("Montserrat, system-ui", 900, -0.2);
      setGrad("#FFE9B0","#D6A848",92);
      setStroke(5,"#1a1a1a");
      setShadow(0,12,28,"#000000");
      applyEffects({ overlay:"scanlines", scanlinesDensity:0.35, scanlinesAlpha:0.25 });
      drawNow();
    },
    dirty_chrome(){ // 🛠️ «грязный» хром
      resetEffects();
      setFont("Impact, Haettenschweiler, 'Arial Narrow Bold', sans-serif", 900, -0.4);
      setGrad("#f2f2f2","#b0bcc7",90);
      setStroke(7,"#0f1216");
      setShadow(0,12,26,"#000000");
      extrude(5,8,95,"#24303a");
      applyEffects({ overlay:"grain", grainDensity:0.2 });
      drawNow();
    },
    retro_vhs(){ // 📼 ретро-VHS
      resetEffects();
      setFont("Anton, Impact, Haettenschweiler, 'Arial Narrow Bold', sans-serif", 900, 0);
      setGrad("#b56cff","#32e0d4",0);
      setStroke(3,"#0b0b10");
      setShadow(0,10,30,"#000000");
      applyEffects({ overlay:"vhs", vhsNoise:0.35, chromaOffset:1 });
      drawNow();
    },
    holo_glass(){ // 🧿 голографическое «стекло»
      resetEffects();
      setFont("Montserrat, system-ui", 800, 0);
      setGrad("#b3f0ff","#cf9bff",90);
      setStroke(2,"#000000");
      setShadow(0,0,24,"#ffffff");
      applyEffects({ overlay:"glow_soft" });
      drawNow();
    },
    storm_steel(){ // ⛈️ сталь/шторм
      resetEffects();
      setFont("Impact, Haettenschweiler, 'Arial Narrow Bold', sans-serif", 900, -0.4);
      setGrad("#f4f7fb","#a7b5c5",90);
      setStroke(6,"#11161c");
      setShadow(0,12,28,"#000000");
      extrude(6,10,93,"#22303b");
      applyEffects({ overlay:"grain", grainDensity:0.15 });
      drawNow();
    }
  };

  const addonMeta = {
    grunge_silver: { title:"Grunge Silver", emoji:"⚙️", desc:"Серебро + жирная обводка + объём" },
    neo_gold_plus: { title:"Neo Gold Plus", emoji:"✨", desc:"Современное золото + сканлайны" },
    dirty_chrome:  { title:"Dirty Chrome",  emoji:"🛠️", desc:"Грубый хром, зерно, лёгкий объём" },
    retro_vhs:     { title:"Retro VHS",     emoji:"📼", desc:"Фиолет/бирюза, VHS-эффект" },
    holo_glass:    { title:"Holo Glass",    emoji:"🧿", desc:"Холо-градиент, мягкий стеклянный glow" },
    storm_steel:   { title:"Storm Steel",   emoji:"⛈️", desc:"Сталь/шторм: металл + grain + объём" }
  };

  // регистрируем только если таких ключей ещё нет
  window.presets = window.presets || {};
  window.presetsMeta = window.presetsMeta || {};
  for (const k in addonPresets) if (!window.presets[k]) window.presets[k] = addonPresets[k];
  for (const k in addonMeta)    if (!window.presetsMeta[k]) window.presetsMeta[k] = addonMeta[k];

  // --- перерисовать список (копия твоей логики, но через T2P.els) ---
  function rerenderList(){
    const list = E.presetList || document.getElementById("presetList");
    const searchInput = E.presetSearch || document.getElementById("presetSearch");
    if (!list) return;
    const search = (searchInput && searchInput.value || "").toLowerCase();
    list.innerHTML = "";
    const meta = window.presetsMeta || {};
    Object.keys(window.presets).sort().forEach((id)=>{
      const m = meta[id] || {};
      const title = (m.emoji ? (m.emoji + " ") : "") + (m.title || id);
      const desc  = m.desc || "";
      if (search && !title.toLowerCase().includes(search) && !desc.toLowerCase().includes(search)) return;
      const btn = document.createElement("button");
      btn.className = "preset-btn";
      btn.innerHTML = `<span class="preset-title">${title}</span><span class="preset-desc">${desc}</span>`;
      btn.addEventListener("click", ()=>{ const fn = window.presets[id]; if (typeof fn === "function") fn(); });
      list.appendChild(btn);
    });
  }
  // сразу перерисуем и повесим слушатель на поиск
  rerenderList();
  const searchInput = E.presetSearch || document.getElementById("presetSearch");
  if (searchInput) searchInput.addEventListener("input", rerenderList);
})();
// === Red Banner (white on red) ===
(function(){
  if (!window.T2P || !T2P.els || !T2P.draw) return;
  const E = T2P.els, S = T2P.state || (T2P.state={effects:{}});

  function reset(){ try{ if (S.effects) for (const k in S.effects) delete S.effects[k]; S.effects={}; }catch(_){ } }
  function setFont(ff,fw,ls){ E.fontFamily.value=ff; E.fontWeight.value=String(fw); E.letterSpacing.value=String(ls||0); E.fontStyle && (E.fontStyle.value=""); }
  function setSolid(c){ E.fillMode.value="solid"; E.fill1.value=c; }
  function setStroke(w,c){ E.strokeW.value=String(w); E.strokeC.value=c; }
  function setShadow(x,y,b,c){ E.shX.value=String(x); E.shY.value=String(y); E.shBlur.value=String(b); E.shC.value=c; }
  function draw(){ T2P.draw && T2P.draw(); }

  // сам пресет
  function red_banner(){
    reset();                               // убираем старые слои/гличи, чтобы не "двоило"
    setFont("Montserrat, system-ui, Arial", 900, 0);
    setSolid("#ffffff");                   // чисто белый
    setStroke(0, "#000000");               // без обводки
    setShadow(0, 12, 28, "rgba(0,0,0,0.45)"); // мягкая тень вниз
    // лёгкая «бумага» через зерно — если поддерживается
    S.effects = { overlay: "grain", grainDensity: 0.10 };
    draw();

    // если хочешь автоподстановку красного фона — раскомментируй:
    // if (typeof window.setPreviewBg === "function") setPreviewBg("#D72626");
  }

  // регистрация без дублей
  window.presets = window.presets || {};
  window.presetsMeta = window.presetsMeta || {};
  if (!window.presets.red_banner) window.presets.red_banner = red_banner;
  if (!window.presetsMeta.red_banner) window.presetsMeta.red_banner = {
    title: "White World", emoji: "🟥", desc: "Белый жирный текст "
  };

  // перерисуем список, чтобы кнопка появилась
  (function rerender(){
    const list = (E && E.presetList) || document.getElementById("presetList");
    const searchInput = (E && E.presetSearch) || document.getElementById("presetSearch");
    if (!list) return;
    const search = (searchInput && searchInput.value || "").toLowerCase();
    list.innerHTML = "";
    const meta = window.presetsMeta || {};
    Object.keys(window.presets).sort().forEach((id)=>{
      const m = meta[id] || {};
      const title = (m.emoji? m.emoji+" " : "") + (m.title || id);
      const desc = m.desc || "";
      if (search && !title.toLowerCase().includes(search) && !desc.toLowerCase().includes(search)) return;
      const btn = document.createElement("button");
      btn.className = "preset-btn";
      btn.innerHTML = `<span class="preset-title">${title}</span><span class="preset-desc">${desc}</span>`;
      btn.addEventListener("click", ()=>{ const fn = window.presets[id]; if (typeof fn === "function") fn(); });
      list.appendChild(btn);
    });
  })();
})();
// === Titanium Inferno ===
(function(){
  if (!window.T2P || !T2P.els || !T2P.draw) return;
  const E = T2P.els, S = T2P.state || (T2P.state={effects:{}});

  function reset(){ if(S.effects) for(const k in S.effects) delete S.effects[k]; S.effects={}; }
  function setFont(ff,fw,ls){ E.fontFamily.value=ff; E.fontWeight.value=String(fw); E.letterSpacing.value=String(ls||0); }
  function setGrad(c1,c2,ang){ E.fillMode.value="grad"; E.fill1.value=c1; E.fill2.value=c2; E.gradAngle.value=String(ang); }
  function setStroke(w,c){ E.strokeW.value=String(w); E.strokeC.value=c; }
  function setShadow(x,y,b,c){ E.shX.value=String(x); E.shY.value=String(y); E.shBlur.value=String(b); E.shC.value=c; }
  function extrude(d,a,col){ E.extrude.value=String(d); E.extrudeAngle.value=String(a); E.extrudeColor.value=col; }
  function effects(o){ S.effects=o||{}; }
  function draw(){ T2P.draw && T2P.draw(); }

  function titanium_inferno(){
    reset();
    setFont("Impact, Haettenschweiler, 'Arial Narrow Bold', sans-serif", 900, -0.3);
    setGrad("#d7d7d7","#6b6b6b",90);   // металл
    setStroke(6,"#111111");
    setShadow(0,14,28,"#000000");
    extrude(6,95,"#2a2a2a");
    effects({
      outerGlow:true,
      glowColor:"#ff1a1a",   // красное сияние
      glowBlur:40,
      glowPasses:2
    });
    draw();
  }

  if (!window.presets.titanium_inferno) window.presets.titanium_inferno = titanium_inferno;
  if (!window.presetsMeta.titanium_inferno) window.presetsMeta.titanium_inferno = {
    title:"Titanium Inferno", emoji:"🎇", desc:"Металл + красное свечение, кино-титр"
  };

  // ререндер списка
  const list=E.presetList||document.getElementById("presetList");
  if(list){
    list.innerHTML="";
    const meta=window.presetsMeta;
    Object.keys(window.presets).sort().forEach((id)=>{
      const m=meta[id]||{};
      const title=(m.emoji?m.emoji+" ":"")+(m.title||id);
      const desc=m.desc||"";
      const btn=document.createElement("button");
      btn.className="preset-btn";
      btn.innerHTML=`<span class="preset-title">${title}</span><span class="preset-desc">${desc}</span>`;
      btn.addEventListener("click",()=>{const fn=window.presets[id];if(typeof fn==="function")fn();});
      list.appendChild(btn);
    });
  }
})();
// === Pixar Glow (cartoon with Google Fonts) ===
(function(){
  if (!window.T2P || !T2P.els || !T2P.draw) return;
  const E = T2P.els, S = T2P.state || (T2P.state={effects:{}});

  function reset(){ if(S.effects) for(const k in S.effects) delete S.effects[k]; S.effects={}; }
  function setGrad(c1,c2,ang){ 
    E.fillMode.value="grad"; 
    E.fill1.value=c1; 
    E.fill2.value=c2; 
    E.gradAngle.value=String(ang); 
  }
  function setStroke(w,c){ E.strokeW.value=String(w); E.strokeC.value=c; }
  function setShadow(x,y,b,c){ E.shX.value=String(x); E.shY.value=String(y); E.shBlur.value=String(b); E.shC.value=c; }
  function effects(o){ S.effects=o||{}; }
  function draw(){ T2P.draw && T2P.draw(); }

  function pixar_glow(){
    reset();
    // Указываем точно имя шрифта из Google Fonts
    E.fontFamily.value = "'Fredoka One', 'Luckiest Guy', cursive";
    E.fontWeight.value = "400"; // эти шрифты не имеют 900, поэтому 400-500
    E.letterSpacing.value = "2";

    // Градиент тройной: голубой -> розовый -> жёлтый
    setGrad("#6ecbff","#ff70d9",90);
    E.fill2.value = "#ffe066";

    setStroke(12,"#ffffff"); // белая толстая обводка (стикер)
    setShadow(0,12,26,"rgba(0,0,0,0.4)");

    effects({
      outerGlow:true,
      glowColor:"#6ecbff",
      glowBlur:36,
      glowPasses:2,
      innerShadow:true,
      innerShadowColor:"rgba(0,0,0,0.25)",
      innerShadowBlur:8
    });

    draw();
  }

  if (!window.presets.pixar_glow) window.presets.pixar_glow = pixar_glow;
  if (!window.presetsMeta.pixar_glow) window.presetsMeta.pixar_glow = {
    title:"Pixar Glow", emoji:"🪄", desc:"Cartoon-логотип с белой обводкой и ярким свечением"
  };

  // обновляем список
  const list=E.presetList||document.getElementById("presetList");
  if(list){
    list.innerHTML="";
    const meta=window.presetsMeta;
    Object.keys(window.presets).sort().forEach((id)=>{
      const m=meta[id]||{};
      const title=(m.emoji?m.emoji+" ":"")+(m.title||id);
      const desc=m.desc||"";
      const btn=document.createElement("button");
      btn.className="preset-btn";
      btn.innerHTML=`<span class="preset-title">${title}</span><span class="preset-desc">${desc}</span>`;
      btn.addEventListener("click",()=>{const fn=window.presets[id];if(typeof fn==="function")fn();});
      list.appendChild(btn);
    });
  }
})();
// === Pixar Glow ===
(function(){
  if (!window.T2P || !T2P.els || !T2P.draw) return;
  const E = T2P.els, S = T2P.state || (T2P.state={effects:{}});

  function reset(){ if(S.effects) for(const k in S.effects) delete S.effects[k]; S.effects={}; }
  function setGrad(c1,c2,ang){ 
    E.fillMode.value="grad"; 
    E.fill1.value=c1; 
    E.fill2.value=c2; 
    E.gradAngle.value=String(ang); 
  }
  function setStroke(w,c){ E.strokeW.value=String(w); E.strokeC.value=c; }
  function setShadow(x,y,b,c){ E.shX.value=String(x); E.shY.value=String(y); E.shBlur.value=String(b); E.shC.value=c; }
  function effects(o){ S.effects=o||{}; }
  function draw(){ T2P.draw && T2P.draw(); }

  function pixar_glow(){
    reset();
    // 🪄 мультяшный шрифт (нужен Google Fonts: Fredoka One)
    E.fontFamily.value = "'Fredoka One', cursive";
    E.fontWeight.value = "400"; // у Fredoka нет 900
    E.letterSpacing.value = "2";

    // яркий мультяшный градиент
    setGrad("#6ecbff","#ff70d9",90);
    E.fill2.value = "#ffe066";  // третий акцент — жёлтый

    // толстая белая обводка (как наклейка)
    setStroke(12,"#ffffff");

    // мягкая тень вниз
    setShadow(0,12,26,"rgba(0,0,0,0.4)");

    // сияние и внутренняя тень для глубины
    effects({
      outerGlow:true,
      glowColor:"#6ecbff",
      glowBlur:36,
      glowPasses:2,
      innerShadow:true,
      innerShadowColor:"rgba(0,0,0,0.25)",
      innerShadowBlur:8
    });

    draw();
  }

  if (!window.presets.pixar_glow) window.presets.pixar_glow = pixar_glow;
  if (!window.presetsMeta.pixar_glow) window.presetsMeta.pixar_glow = {
    title:"Pixar Glow", emoji:"🪄", desc:"Cartoon-логотип с белой обводкой и ярким свечением"
  };

  // перерисовать список кнопок
  const list=E.presetList||document.getElementById("presetList");
  if(list){
    list.innerHTML="";
    const meta=window.presetsMeta;
    Object.keys(window.presets).sort().forEach((id)=>{
      const m=meta[id]||{};
      const title=(m.emoji?m.emoji+" ":"")+(m.title||id);
      const desc=m.desc||"";
      const btn=document.createElement("button");
      btn.className="preset-btn";
      btn.innerHTML=`<span class="preset-title">${title}</span><span class="preset-desc">${desc}</span>`;
      btn.addEventListener("click",()=>{const fn=window.presets[id];if(typeof fn==="function")fn();});
      list.appendChild(btn);
    });
  }
})();
// === Neon Rim Pop ===
(function(){
  if (!window.T2P || !T2P.els || !T2P.draw) return;
  const E = T2P.els, S = T2P.state || (T2P.state={effects:{}});

  function reset(){ if (S.effects) for (const k in S.effects) delete S.effects[k]; S.effects = {}; }
  function setGrad(c1,c2,ang){ E.fillMode.value="grad"; E.fill1.value=c1; E.fill2.value=c2; E.gradAngle.value=String(ang); }
  function setStroke(w,c){ E.strokeW.value=String(w); E.strokeC.value=c; }
  function setShadow(x,y,b,c){ E.shX.value=String(x); E.shY.value=String(y); E.shBlur.value=String(b); E.shC.value=c; }
  function draw(){ T2P.draw && T2P.draw(); }

  function neon_rim_pop(){
    reset();

    // Шрифт округлый/жирный (если нет — упадёт на sans-serif, но эффект вытянет)
    E.fontFamily.value = "'Luckiest Guy', 'Fredoka One', system-ui, sans-serif";
    E.fontWeight.value = "700";
    E.letterSpacing.value = "1";

    // Ядро: яркий cyan→pink
    setGrad("#47f0ff", "#ff58d6", 90);

    // Толстая тёмная обводка
    setStroke(10, "#0b0b14");

    // Глубокая мягкая тень вниз
    setShadow(0, 14, 30, "rgba(0,0,0,0.65)");

    // Небольшой объём, чтобы край ловил свет
    E.extrude.value = "3";
    E.extrudeAngle.value = "95";
    E.extrudeColor.value = "#212636";

    // Эффекты: двойной аутер-глоу + inner shadow + неоновая кайма (микро-слои)
    S.effects = {
      outerGlow: true,
      glowColor: "#48f6ff", // первый (холодный)
      glowBlur: 26,
      glowPasses: 1,

      outerGlow2: true,      // поддержка второго свечения (если движок понимает)
      glowColor2: "#ff5cdf", // второй (тёплый)
      glowBlur2: 18,

      innerShadow: true,
      innerShadowColor: "rgba(0,0,0,0.30)",
      innerShadowBlur: 10,

      // тонкая неоновая кайма по краям через слои (минимальный сдвиг)
      layers: [
        { x: -1, y: 0, color: "#41e8ff" },
        { x:  1, y: 0, color: "#ff54d2" }
      ],

      // чуть-чуть "кино": очень слабые сканлайны поверх
      overlay: "scanlines",
      scanlinesDensity: 0.18,
      scanlinesAlpha: 0.12
    };

    draw();
  }

  if (!window.presets.neon_rim_pop) window.presets.neon_rim_pop = neon_rim_pop;
  if (!window.presetsMeta.neon_rim_pop) window.presetsMeta.neon_rim_pop = {
    title: "Neon Rim Pop", emoji: "💥", desc: "Cyan→Pink ядро, двойной glow, неоновая кайма"
  };

  // Ререндер списка, чтобы кнопка сразу появилась
  const list = E.presetList || document.getElementById("presetList");
  if (list){
    list.innerHTML = "";
    const meta = window.presetsMeta || {};
    Object.keys(window.presets).sort().forEach((id)=>{
      const m = meta[id] || {};
      const title = (m.emoji? m.emoji+" " : "") + (m.title || id);
      const desc  = m.desc || "";
      const btn = document.createElement("button");
      btn.className = "preset-btn";
      btn.innerHTML = `<span class="preset-title">${title}</span><span class="preset-desc">${desc}</span>`;
      btn.addEventListener("click", ()=>{ const fn = window.presets[id]; if (typeof fn === "function") fn(); });
      list.appendChild(btn);
    });
  }
})();
// === Nebula Prism ===
(function(){
  if (!window.T2P || !T2P.els || !T2P.draw) return;
  const E = T2P.els, S = T2P.state || (T2P.state={effects:{}});

  // helpers
  function reset(){ if (S.effects) for (const k in S.effects) delete S.effects[k]; S.effects = {}; }
  function setGrad(c1,c2,ang){ E.fillMode.value="grad"; E.fill1.value=c1; E.fill2.value=c2; E.gradAngle.value=String(ang); }
  function setStroke(w,c){ E.strokeW.value=String(w); E.strokeC.value=c; }
  function setShadow(x,y,b,c){ E.shX.value=String(x); E.shY.value=String(y); E.shBlur.value=String(b); E.shC.value=c; }
  function draw(){ T2P.draw && T2P.draw(); }

  function nebula_prism(){
    reset();

    // 1) Основа шрифта: плотный, но не Impact — чтобы ощущался другой характер
    E.fontFamily.value = "'Montserrat Alternates', 'Montserrat', system-ui, sans-serif";
    E.fontWeight.value = "900";
    E.letterSpacing.value = "0.5";
    E.fontStyle && (E.fontStyle.value="");

    // 2) «Космический» градиент: фиолет → бирюза, угол 22° (не вертикаль)
    setGrad("#b05cff", "#3be7d2", 22);

    // 3) Тёмная глубокая обводка + мягкая кинематографическая тень
    setStroke(7, "#0b0e14");
    setShadow(0, 18, 38, "rgba(0,0,0,0.70)");

    // 4) Лёгкий объём: чтобы края ловили свет (под углом, стальной оттенок)
    E.extrude.value = "5";
    E.extrudeAngle.value = "98";
    E.extrudeColor.value = "#263042";

    // 5) Эффекты:
    //    - двойной outer glow (холодный + тёплый)
    //    - внутренняя тень для глубины
    //    - хроматические римлайты через микрослои (±1px)
    //    - лёгкие сканлайны и микрозерно — «кино» текстура
    S.effects = {
      // двойное свечение
      outerGlow: true,
      glowColor: "#44f0ff",
      glowBlur: 26,
      glowPasses: 1,

      outerGlow2: true,
      glowColor2: "#ff5ff1",
      glowBlur2: 20,

      // внутренняя тень (pseudo inner-glow)
      innerShadow: true,
      innerShadowColor: "rgba(0,0,0,0.28)",
      innerShadowBlur: 10,

      // призматические римлайты (хром.аберрация)
      layers: [
        { x: -1, y: 0, color: "#49f1ff" },
        { x:  1, y: 0, color: "#ff6ade" }
      ],

      // текстурка «экрана»
      overlay: "scanlines",
      scanlinesDensity: 0.22,
      scanlinesAlpha: 0.10,

      // капля «киношного» шума
      grainDensity: 0.10
    };

    // 6) Доп-блик: тонкая белая кайма поверх (имитация specular)
    //    Если движок поддерживает stroke поверх — поднимем на 1px:
    try {
      const w = parseInt(E.strokeW.value||"0",10);
      E.strokeW.value = String(Math.max(1, w));         // базовый
      // псевдо-каемка через микрослой:
      S.effects.layers.push({ x:0, y:-1, color:"#ffffff" });
    }catch(_){}

    draw();
  }

  if (!window.presets.nebula_prism) window.presets.nebula_prism = nebula_prism;
  if (!window.presetsMeta.nebula_prism) window.presetsMeta.nebula_prism = {
    title: "Nebula Prism", emoji: "💎🌌", desc: "Prism glow, двойной свет, хром-римлайты, кино-текстура"
  };

  // Ререндер списка
  const list = E.presetList || document.getElementById("presetList");
  if (list){
    list.innerHTML = "";
    const meta = window.presetsMeta || {};
    Object.keys(window.presets).sort().forEach((id)=>{
      const m = meta[id] || {};
      const title = (m.emoji? m.emoji+" " : "") + (m.title || id);
      const desc  = m.desc || "";
      const btn = document.createElement("button");
      btn.className = "preset-btn";
      btn.innerHTML = `<span class="preset-title">${title}</span><span class="preset-desc">${desc}</span>`;
      btn.addEventListener("click", ()=>{ const fn = window.presets[id]; if (typeof fn === "function") fn(); });
      list.appendChild(btn);
    });
  }
})();
// === Royal Velvet ===
(function(){
  if (!window.T2P || !T2P.els || !T2P.draw) return;
  const E = T2P.els, S = T2P.state || (T2P.state={effects:{}});

  function reset(){ if(S.effects) for(const k in S.effects) delete S.effects[k]; S.effects={}; }
  function setGrad(c1,c2,ang){ E.fillMode.value="grad"; E.fill1.value=c1; E.fill2.value=c2; E.gradAngle.value=String(ang); }
  function setStroke(w,c){ E.strokeW.value=String(w); E.strokeC.value=c; }
  function setShadow(x,y,b,c){ E.shX.value=String(x); E.shY.value=String(y); E.shBlur.value=String(b); E.shC.value=c; }
  function effects(o){ S.effects=o||{}; }
  function draw(){ T2P.draw && T2P.draw(); }

  function royal_velvet(){
    reset();

    // уникальный декоративный шрифт
    E.fontFamily.value = "'Cinzel Decorative', serif";
    E.fontWeight.value = "700";
    E.letterSpacing.value = "1";

    // фиолетовый -> бархатно-тёмный градиент
    setGrad("#6d1f9e","#1a001f",90);

    // тонкая золотая кайма
    setStroke(4,"#e6c200");

    // мягкая золотая тень
    setShadow(0,12,28,"rgba(230,194,0,0.6)");

    // эффекты: золотое свечение + внутренняя тень
    effects({
      outerGlow:true,
      glowColor:"#e6c200",
      glowBlur:28,
      glowPasses:2,
      innerShadow:true,
      innerShadowColor:"rgba(0,0,0,0.35)",
      innerShadowBlur:12
    });

    draw();
  }

  if (!window.presets.royal_velvet) window.presets.royal_velvet = royal_velvet;
  if (!window.presetsMeta.royal_velvet) window.presetsMeta.royal_velvet = {
    title:"Royal Velvet", emoji:"👑", desc:"Фиолетовый бархат + золотая кайма и свечение"
  };

  // перерисовать список
  const list=E.presetList||document.getElementById("presetList");
  if(list){
    list.innerHTML="";
    const meta=window.presetsMeta;
    Object.keys(window.presets).sort().forEach((id)=>{
      const m=meta[id]||{};
      const title=(m.emoji?m.emoji+" ":"")+(m.title||id);
      const desc=m.desc||"";
      const btn=document.createElement("button");
      btn.className="preset-btn";
      btn.innerHTML=`<span class="preset-title">${title}</span><span class="preset-desc">${desc}</span>`;
      btn.addEventListener("click",()=>{const fn=window.presets[id];if(typeof fn==="function")fn();});
      list.appendChild(btn);
    });
  }
})();
// === YouTube Cover Styles Pack ===
(function(){
  if (!window.T2P || !T2P.els || !T2P.draw) return;
  const E = T2P.els, S = T2P.state || (T2P.state={effects:{}});

  function reset(){ if(S.effects) for(const k in S.effects) delete S.effects[k]; S.effects={}; }
  function setGrad(c1,c2,ang){ E.fillMode.value="grad"; E.fill1.value=c1; E.fill2.value=c2; E.gradAngle.value=String(ang); }
  function setSolid(c){ E.fillMode.value="solid"; E.fill1.value=c; }
  function setStroke(w,c){ E.strokeW.value=String(w); E.strokeC.value=c; }
  function setShadow(x,y,b,c){ E.shX.value=String(x); E.shY.value=String(y); E.shBlur.value=String(b); E.shC.value=c; }
  function draw(){ T2P.draw && T2P.draw(); }

  // --- 1. Street Graffiti ---
  function street_graffiti(){
    reset();
    E.fontFamily.value="'Bangers', cursive";
    E.fontWeight.value="400";
    setGrad("#7fff00","#8a2be2",90);
    setStroke(8,"#000000");
    setShadow(0,8,20,"rgba(0,0,0,0.7)");
    S.effects = {
      outerGlow:true, glowColor:"#ff00ff", glowBlur:20,
      glitch:true, layers:[{x:-2,y:0,color:"#00ffea"},{x:2,y:0,color:"#ff007a"}]
    };
    draw();
  }

  // --- 2. Frozen Crystal ---
  function frozen_crystal(){
    reset();
    E.fontFamily.value="'Iceberg', cursive";
    E.fontWeight.value="400";
    setGrad("#a2e8ff","#ffffff",90);
    setStroke(5,"#1b3c5c");
    setShadow(0,12,24,"#0a1f33");
    S.effects = {
      outerGlow:true, glowColor:"#6ed0ff", glowBlur:28,
      innerShadow:true, innerShadowColor:"rgba(0,0,30,0.4)", innerShadowBlur:12
    };
    draw();
  }

  // --- 3. Synthwave Sunset ---
  function synthwave_sunset(){
    reset();
    E.fontFamily.value="'Press Start 2P', monospace";
    E.fontWeight.value="400";
    setGrad("#ff007f","#ffef00",90);
    setStroke(4,"#3a006b");
    setShadow(0,10,26,"#120028");
    S.effects = {
      outerGlow:true, glowColor:"#ff00cc", glowBlur:20,
      overlay:"scanlines", scanlinesDensity:0.25, scanlinesAlpha:0.15
    };
    draw();
  }

  // --- 4. Toxic Slime ---
  function toxic_slime(){
    reset();
    E.fontFamily.value="'Creepster', cursive";
    E.fontWeight.value="400";
    setGrad("#adff2f","#f7ff00",90);
    setStroke(6,"#000000");
    setShadow(0,12,24,"rgba(0,0,0,0.7)");
    S.effects = {
      outerGlow:true, glowColor:"#adff2f", glowBlur:28,
      layers:[{x:-1,y:1,color:"#7fff00"},{x:1,y:-1,color:"#d4ff00"}]
    };
    draw();
  }

  // --- 5. Royal Neon Gold ---
  function royal_neon_gold(){
    reset();
    E.fontFamily.value="'Cinzel Decorative', serif";
    E.fontWeight.value="700";
    setGrad("#ffd700","#fff6cc",90);
    setStroke(5,"#1a1a1a");
    setShadow(0,14,28,"rgba(0,0,0,0.7)");
    S.effects = {
      outerGlow:true, glowColor:"#00c8ff", glowBlur:32,
      innerShadow:true, innerShadowColor:"rgba(0,0,0,0.3)", innerShadowBlur:10
    };
    draw();
  }

  // === Registration ===
  const pack = {
    street_graffiti:{ fn:street_graffiti, title:"Street Graffiti", emoji:"🎨", desc:"Граффити-логотип, кислотные цвета + глич" },
    frozen_crystal:{ fn:frozen_crystal, title:"Frozen Crystal", emoji:"❄️", desc:"Ледяной кристалл, холодное сияние" },
    synthwave_sunset:{ fn:synthwave_sunset, title:"Synthwave Sunset", emoji:"🌅", desc:"Ретро-вейв закат + VHS вайб" },
    toxic_slime:{ fn:toxic_slime, title:"Toxic Slime", emoji:"🧪", desc:"Кислотный ужас, зелёный свет" },
    royal_neon_gold:{ fn:royal_neon_gold, title:"Royal Neon Gold", emoji:"✨", desc:"Золото + синий неон, премиум афиша" }
  };

  for (const k in pack){
    if (!window.presets[k]) window.presets[k] = pack[k].fn;
    if (!window.presetsMeta[k]) window.presetsMeta[k] = {title:pack[k].title,emoji:pack[k].emoji,desc:pack[k].desc};
  }

  // Re-render list
  const list = E.presetList || document.getElementById("presetList");
  if(list){
    list.innerHTML="";
    const meta = window.presetsMeta;
    Object.keys(window.presets).sort().forEach((id)=>{
      const m = meta[id]||{};
      const title=(m.emoji?m.emoji+" ":"")+(m.title||id);
      const desc=m.desc||"";
      const btn=document.createElement("button");
      btn.className="preset-btn";
      btn.innerHTML=`<span class="preset-title">${title}</span><span class="preset-desc">${desc}</span>`;
      btn.addEventListener("click",()=>{const fn=window.presets[id];if(typeof fn==="function")fn();});
      list.appendChild(btn);
    });
  }
})();
// === TEST HEAVY ===
(function(){
  if (!window.T2P || !T2P.els || !T2P.draw) return;
  const E = T2P.els, S = T2P.state || (T2P.state={effects:{}});

  function reset(){ if(S.effects) for (const k in S.effects) delete S.effects[k]; S.effects={}; }
  function setSolid(c){ E.fillMode.value="solid"; E.fill1.value=c; }
  function setStroke(w,c){ E.strokeW.value=String(w); E.strokeC.value=c; }
  function setShadow(x,y,b,c){ E.shX.value=String(x); E.shY.value=String(y); E.shBlur.value=String(b); E.shC.value=c; }
  function extrude(v,a,col){ E.extrude.value=String(v); E.extrudeAngle.value=String(a); E.extrudeColor.value=col; }
  function draw(){ T2P.draw && T2P.draw(); }

  function test_heavy(){
    reset();
    setSolid("#ff6600");             // оранжевое ядро
    setStroke(12,"#b30000");         // жирная красная обводка
    setShadow(0,20,40,"#000000");    // глубокая чёрная тень
    extrude(15,100,"#330000");       // массивная экструзия
    S.effects = {
      outerGlow:true, glowColor:"#ff3300", glowBlur:32,
      outerGlow2:true, glowColor2:"#ffff00", glowBlur2:24
    };
    draw();
  }

  if (!window.presets.test_heavy) window.presets.test_heavy = test_heavy;
  if (!window.presetsMeta.test_heavy) window.presetsMeta.test_heavy = {
    title:"TEST HEAVY", emoji:"🧪", desc:"Жирный тест: stroke+extrude+тень+двойной glow"
  };

  const list = E.presetList || document.getElementById("presetList");
  if(list){
    list.innerHTML="";
    const meta=window.presetsMeta;
    Object.keys(window.presets).sort().forEach((id)=>{
      const m=meta[id]||{};
      const title=(m.emoji?m.emoji+" ":"")+(m.title||id);
      const desc=m.desc||"";
      const btn=document.createElement("button");
      btn.className="preset-btn";
      btn.innerHTML=`<span class="preset-title">${title}</span><span class="preset-desc">${desc}</span>`;
      btn.addEventListener("click",()=>{const fn=window.presets[id];if(typeof fn==="function")fn();});
      list.appendChild(btn);
    });
  }
})();
// === THREE GUARANTEED-STYLES (only real working params) ===
(function(){
  if(!window.T2P || !T2P.els || !T2P.draw) return;
  const E=T2P.els;

  function setSolid(c){ E.fillMode.value="solid"; E.fill1.value=c; }
  function setGrad(c1,c2,ang){ E.fillMode.value="grad"; E.fill1.value=c1; E.fill2.value=c2; E.gradAngle.value=String(ang||0); }
  function setStroke(w,c){ E.strokeW.value=String(w); E.strokeC.value=c; }
  function setShadow(x,y,b,c){ E.shX.value=String(x); E.shY.value=String(y); E.shBlur.value=String(b); E.shC.value=c; }
  function setExtrude(steps,angle,color){ E.extrude.value=String(steps); E.extrudeAngle.value=String(angle); E.extrudeColor.value=color; }
  function draw(){ T2P.draw && T2P.draw(); }

  // 1) BLOOD FORGE — чёрно-красный хоррор: ядро тёмное, жёсткая красная кайма, массивная экструзия
  function blood_forge(){
    // ядро почти чёрное, чтобы кайма «орала»
    setSolid("#0b0b0f");
    setStroke(12, "#b10000");         // толстая красная обводка
    setShadow(0, 20, 40, "#000000");  // глубокая тень вниз
    setExtrude(12, 100, "#2a0000");   // тяжёлая экструзия бордовая
    // шрифт не трогаем, максимум — сделать буквы плотнее
    E.letterSpacing.value = "-0.5";
    draw();
  }

  // 2) ICE CITADEL — лёд/металл: светлое ядро, тёмная стальная кайма, холодная тень, средняя экструзия
  function ice_citadel(){
    setGrad("#f7fbff", "#b8c9d9", 90); // белый лёд -> холодный металл
    setStroke(9, "#1a2430");           // тёмная стальная кайма
    setShadow(0, 14, 30, "#0c1520");   // холодная синеватая тень
    setExtrude(8, 92, "#233244");      // стальной объём
    E.letterSpacing.value = "0";
    draw();
  }

  // 3) NEON ABYSS — неон: ядро тёмное, яркая тонкая неоновая кайма, сильная мягкая тень, лёгкая экструзия
  function neon_abyss(){
    setSolid("#0c0c12");              // тёмное ядро
    setStroke(6, "#00eaff");          // тонкая неоновая кайма (cyan)
    setShadow(0, 18, 36, "rgba(0,0,0,0.85)"); // мягкая глубокая тень
    setExtrude(5, 95, "#12202a");     // лёгкая экструзия, чтобы не «железо»
    E.letterSpacing.value = "0.5";
    draw();
  }

  // регистрация
  window.presets = window.presets || {};
  window.presetsMeta = window.presetsMeta || {};
  if(!window.presets.blood_forge)  window.presets.blood_forge  = blood_forge;
  if(!window.presets.ice_citadel)  window.presets.ice_citadel  = ice_citadel;
  if(!window.presets.neon_abyss)   window.presets.neon_abyss   = neon_abyss;

  if(!window.presetsMeta.blood_forge) window.presetsMeta.blood_forge = {title:"Blood Forge", emoji:"🩸", desc:"Чёрное ядро, красная кайма, тяжёлая экструзия"};
  if(!window.presetsMeta.ice_citadel) window.presetsMeta.ice_citadel = {title:"Ice Citadel", emoji:"🧊", desc:"Лёд/металл, стальная кайма, холодная тень"};
  if(!window.presetsMeta.neon_abyss)  window.presetsMeta.neon_abyss  = {title:"Neon Abyss",  emoji:"🌌", desc:"Тёмное ядро, неоновая кайма, мягкая глубина"};

  // перерисовать список
  (function rerender(){
    const list = E.presetList || document.getElementById("presetList");
    if(!list) return;
    const searchInput = E.presetSearch || document.getElementById("presetSearch");
    const search = (searchInput && searchInput.value || "").toLowerCase();
    list.innerHTML="";
    const meta=window.presetsMeta||{};
    Object.keys(window.presets).sort().forEach((id)=>{
      const m=meta[id]||{};
      const title=(m.emoji?m.emoji+" ":"")+(m.title||id);
      const desc=m.desc||"";
      if (search && !title.toLowerCase().includes(search) && !desc.toLowerCase().includes(search)) return;
      const btn=document.createElement("button");
      btn.className="preset-btn";
      btn.innerHTML=`<span class="preset-title">${title}</span><span class="preset-desc">${desc}</span>`;
      btn.addEventListener("click",()=>{const fn=window.presets[id]; if(typeof fn==="function") fn();});
      list.appendChild(btn);
    });
  })();
})();
// === Long Shadow Poster ===
(function(){
  if(!window.T2P || !T2P.els || !T2P.draw) return;
  const E = T2P.els;

  function solid(c){ E.fillMode.value="solid"; E.fill1.value=c; }
  function stroke(w,c){ E.strokeW.value=String(w); E.strokeC.value=c; }
  function shadow(x,y,b,c){ E.shX.value=String(x); E.shY.value=String(y); E.shBlur.value=String(b); E.shC.value=c; }
  function extrude(steps,angle,color){ E.extrude.value=String(steps); E.extrudeAngle.value=String(angle); E.extrudeColor.value=color; }
  function draw(){ T2P.draw && T2P.draw(); }

  function long_shadow_poster(){
    // Яркое ядро, чтобы тень контрастила
    solid("#FFEA00");            // жёлтый постер
    stroke(6, "#111111");        // чёрная кайма средней жирности
    shadow(0, 8, 18, "#000000"); // мягкая тень под буквой

    // Главная фишка: ОЧЕНЬ длинная «плоская» тень через экструзию
    // Угол можно крутить (120–140) — меняется направление «луча»
    extrude(28, 130, "#1A1A1A"); // 28 шагов дают длинный шлейф

    // Плотный, «плакатный» вид букв
    E.letterSpacing.value = "-0.5";
    // (шрифт не трогаю, чтобы всё точно применялось)
    draw();
  }

  // регистрация
  window.presets = window.presets || {};
  window.presetsMeta = window.presetsMeta || {};
  if(!window.presets.long_shadow_poster) window.presets.long_shadow_poster = long_shadow_poster;
  if(!window.presetsMeta.long_shadow_poster) window.presetsMeta.long_shadow_poster = {
    title: "Long Shadow Poster", emoji: "🔶", desc: "Яркое ядро + СУПЕР-длинная тень через экструзию"
  };

  // лёгкий ререндер списка (если твоё меню на странице)
  const list = E.presetList || document.getElementById("presetList");
  if(list){
    list.innerHTML = "";
    const meta = window.presetsMeta || {};
    Object.keys(window.presets).sort().forEach((id)=>{
      const m = meta[id] || {};
      const btn = document.createElement("button");
      btn.className = "preset-btn";
      btn.innerHTML = `<span class="preset-title">${(m.emoji?m.emoji+" ":"") + (m.title||id)}</span><span class="preset-desc">${m.desc||""}</span>`;
      btn.addEventListener("click", ()=>{ const fn = window.presets[id]; if(typeof fn==="function") fn(); });
      list.appendChild(btn);
    });
  }
})();
// === Cataclysm Split ===
(function(){
  if (!window.T2P || !T2P.els || !T2P.draw) return;
  const E = T2P.els, state = T2P.state;

  function solid(c){ E.fillMode.value="solid"; E.fill1.value=c; }
  function grad(c1,c2,ang){ E.fillMode.value="grad"; E.fill1.value=c1; E.fill2.value=c2; E.gradAngle.value=String(ang||0); }
  function stroke(w,c){ E.strokeW.value=String(w); E.strokeC.value=c; }
  function shadow(x,y,b,c){ E.shX.value=String(x); E.shY.value=String(y); E.shBlur.value=String(b); E.shC.value=c; }
  function extrude(steps,ang,col){ E.extrude.value=String(steps); E.extrudeAngle.value=String(ang); E.extrudeColor.value=col; }
  function draw(){ T2P.draw && T2P.draw(); }

  function cataclysm_split(){
    // Ядро: split-градиент (холодный–тёплый), диагональ
    grad("#00e5ff", "#ff3c00", 35);

    // Толстая тёмная кайма
    stroke(12, "#0a0a0f");

    // Глубокая мягкая тень
    shadow(0, 20, 40, "rgba(0,0,0,0.85)");

    // Длинная экструзия (шлейф), под углом
    extrude(14, 100, "#1a1f2a");

    // Единственные «доп-эффекты», которые реально рисуются у тебя:
    // 1) Неон (outerGlow)
    // 2) Хроматические слои через glitch+layers
    state.effects = {
      outerGlow: true,
      glowColor: "#49f1ff",
      glowBlur: 28,
      glowPasses: 1,

      glitch: true, // ← обязательно, иначе layers НЕ нарисуются
      layers: [
        { x: -2, y: 0, color: "#42e9ff" }, // холодный обвод-дубликат слева
        { x:  2, y: 0, color: "#ff56d6" }  // тёплый обвод-дубликат справа
      ]
    };

    // Плотнее буквы
    E.letterSpacing.value = "-0.5";

    draw();
  }

  window.presets.cataclysm_split = cataclysm_split;
  window.presetsMeta.cataclysm_split = {
    title: "Cataclysm Split", emoji: "⚡", desc: "Диагональный split-градиент, неон и хрома-кайма"
  };

  // обновить список
  const list = E.presetList || document.getElementById("presetList");
  if (list){
    list.innerHTML = "";
    const meta = window.presetsMeta || {};
    Object.keys(window.presets).sort().forEach((id)=>{
      const m = meta[id] || {};
      const btn = document.createElement("button");
      btn.className = "preset-btn";
      btn.innerHTML = `<span class="preset-title">${(m.emoji?m.emoji+" ":"")+(m.title||id)}</span><span class="preset-desc">${m.desc||""}</span>`;
      btn.addEventListener("click", ()=>{ const fn = window.presets[id]; if(typeof fn==="function") fn(); });
      list.appendChild(btn);
    });
  }
})();
