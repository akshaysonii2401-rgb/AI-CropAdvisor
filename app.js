(function(){
  "use strict";

  // ============================================================
  // Crop data: [N, P, K, ph, temperature, humidity, rainfall]
  // ============================================================
  const SOIL = [
    ["N", "Nitrogen (N)", "kg/ha", 0, 140, 1, 60],
    ["P", "Phosphorus (P)", "kg/ha", 5, 145, 1, 50],
    ["K", "Potassium (K)", "kg/ha", 5, 205, 1, 45],
    ["ph", "Soil pH", "", 3.5, 9.5, 0.1, 6.5],
  ];
  const CLIMATE = [
    ["temperature", "Temperature", "°C", 8, 44, 0.1, 25],
    ["humidity", "Humidity", "%", 14, 100, 0.5, 70],
    ["rainfall", "Rainfall", "mm", 20, 300, 1, 120],
  ];
  const FEATURES = [...SOIL, ...CLIMATE];
  const RANGE = FEATURES.reduce((acc,f)=>{acc[f[0]]=[f[3],f[4]];return acc;},{});

  const CROPS = {
    rice:        {c:[80,47,40,6.4,23.7,82.0,236], icon:"🌾", note:"thrives with high humidity and heavy rainfall — a classic paddy crop."},
    maize:       {c:[77,48,20,6.25,22.4,65.0,84], icon:"🌽", note:"prefers moderate rainfall and warm days over a long growing window."},
    chickpea:    {c:[40,67,79,7.34,18.9,16.9,80], icon:"🫛", note:"a cool, dry-climate legume that fixes its own nitrogen."},
    kidneybeans: {c:[20,67,20,5.75,20.1,21.6,105], icon:"🫘", note:"grows best in cooler, drier conditions with acidic soil."},
    pigeonpeas:  {c:[21,67,20,5.79,27.7,48.1,149], icon:"🫘", note:"a hardy, drought-tolerant legume for semi-arid regions."},
    mothbeans:   {c:[21,48,20,6.85,28.2,53.2,51], icon:"🫘", note:"built for hot, low-rainfall, sandy soils."},
    mungbean:    {c:[21,47,20,6.72,28.5,85.5,48], icon:"🫘", note:"short-duration crop needing warmth and decent humidity."},
    blackgram:   {c:[40,67,19,7.13,29.9,65.1,68], icon:"🫘", note:"warm-season pulse tolerant of moderate rainfall."},
    lentil:      {c:[19,68,19,6.9,24.5,64.8,46], icon:"🫘", note:"a cool-season pulse suited to lower rainfall zones."},
    pomegranate: {c:[19,18,40,6.4,21.8,90.0,107], icon:"🍑", note:"prefers humid air with moderate soil nutrients."},
    banana:      {c:[100,82,50,5.98,27.4,80.0,104], icon:"🍌", note:"a heavy feeder needing rich N-P-K and consistent warmth."},
    mango:       {c:[20,27,30,5.66,31.2,50.0,95], icon:"🥭", note:"loves hot, drier conditions with moderate humidity."},
    grapes:      {c:[23,132,200,6.03,23.9,81.9,69], icon:"🍇", note:"demands very high phosphorus and potassium levels."},
    watermelon:  {c:[99,17,50,6.5,25.6,85.2,51], icon:"🍉", note:"needs high nitrogen, warm days, and low-to-moderate rainfall."},
    muskmelon:   {c:[100,17,50,6.36,28.7,92.3,24], icon:"🍈", note:"wants hot, humid air with very light rainfall."},
    apple:       {c:[20,134,200,5.93,22.6,92.3,113], icon:"🍎", note:"needs cooler air alongside very rich P and K soil."},
    orange:      {c:[19,16,10,7.02,22.8,92.2,110], icon:"🍊", note:"grows in humid, near-neutral soil with mild temperatures."},
    papaya:      {c:[50,59,50,6.74,33.7,92.4,142], icon:"🍈", note:"thrives in hot, humid, well-fed tropical conditions."},
    coconut:     {c:[22,17,31,5.98,27.4,94.8,175], icon:"🥥", note:"a coastal-climate crop needing constant high humidity."},
    cotton:      {c:[118,46,20,6.9,23.99,79.8,80], icon:"🧵", note:"a heavy nitrogen feeder for warm, moderately dry climates."},
    jute:        {c:[78,47,40,6.73,24.9,79.6,175], icon:"🧵", note:"needs warm, humid conditions with good rainfall."},
    coffee:      {c:[101,28,30,6.8,25.5,58.9,159], icon:"☕", note:"a hillside crop wanting warmth, shade humidity, and steady rain."},
  };

  // Seed / planting-material defaults per crop (indicative — user-editable in UI)
  // type: "seed" (sold by weight) or "sapling" (sold per plant/cutting)
  const PLANTING = {
    rice:        {type:"seed",    rate:20,   unit:"kg",       price:40},
    maize:       {type:"seed",    rate:20,   unit:"kg",       price:120},
    chickpea:    {type:"seed",    rate:75,   unit:"kg",       price:90},
    kidneybeans: {type:"seed",    rate:90,   unit:"kg",       price:100},
    pigeonpeas:  {type:"seed",    rate:18,   unit:"kg",       price:120},
    mothbeans:   {type:"seed",    rate:13,   unit:"kg",       price:90},
    mungbean:    {type:"seed",    rate:18,   unit:"kg",       price:110},
    blackgram:   {type:"seed",    rate:18,   unit:"kg",       price:100},
    lentil:      {type:"seed",    rate:45,   unit:"kg",       price:90},
    pomegranate: {type:"sapling", rate:440,  unit:"saplings", price:60},
    banana:      {type:"sapling", rate:1800, unit:"saplings", price:18},
    mango:       {type:"sapling", rate:100,  unit:"saplings", price:150},
    grapes:      {type:"sapling", rate:1600, unit:"cuttings", price:40},
    watermelon:  {type:"seed",    rate:3.5,  unit:"kg",       price:9000},
    muskmelon:   {type:"seed",    rate:2.5,  unit:"kg",       price:11000},
    apple:       {type:"sapling", rate:600,  unit:"saplings", price:150},
    orange:      {type:"sapling", rate:275,  unit:"saplings", price:80},
    papaya:      {type:"sapling", rate:2200, unit:"saplings", price:12},
    coconut:     {type:"sapling", rate:175,  unit:"saplings", price:100},
    cotton:      {type:"seed",    rate:2,    unit:"kg",       price:1800},
    jute:        {type:"seed",    rate:7,    unit:"kg",       price:150},
    coffee:      {type:"sapling", rate:1500, unit:"saplings", price:25},
  };

  const ACRE_PER_HA = 2.471;

  // ============================================================
  // Shared app state (crossing between pages)
  // ============================================================
  const state = {
    lastCrop: null,      // predicted crop name
    lastInputs: null,    // {N,P,K,temperature,humidity,ph,rainfall}
  };

  // ============================================================
  // Nearest-centroid crop prediction
  // ============================================================
  function normalize(vec){
    return FEATURES.map((f,i)=>{
      const [lo,hi] = RANGE[f[0]];
      return (vec[i]-lo)/(hi-lo);
    });
  }
  function predictCrop(vec){
    const nv = normalize(vec);
    const scored = Object.entries(CROPS).map(([name,data])=>{
      const nc = normalize(data.c);
      const dist = Math.sqrt(nv.reduce((s,v,i)=>s+(v-nc[i])**2,0));
      return {name, dist, icon:data.icon, note:data.note};
    });
    scored.sort((a,b)=>a.dist-b.dist);
    const inv = scored.map(s=>1/(s.dist+0.05));
    const total = inv.reduce((a,b)=>a+b,0);
    scored.forEach((s,i)=>{ s.score = inv[i]/total; });
    return scored;
  }

  // ============================================================
  // Build crop-page sliders
  // ============================================================
  function buildGroup(container, items){
    items.forEach(([key,label,unit,min,max,step,def])=>{
      const dial = document.createElement("div");
      dial.className = "dial";
      dial.innerHTML = `
        <div class="dial-row">
          <span class="dial-label">${label}</span>
          <span class="dial-value" id="val-${key}">${def}${unit==="%"?"%":""}</span>
        </div>
        <input type="range" id="in-${key}" min="${min}" max="${max}" step="${step}" value="${def}">
      `;
      container.appendChild(dial);
    });
  }
  buildGroup(document.getElementById("soilGroup"), SOIL);
  buildGroup(document.getElementById("climateGroup"), CLIMATE);
  FEATURES.forEach(([key,,unit])=>{
    const input = document.getElementById(`in-${key}`);
    const out = document.getElementById(`val-${key}`);
    input.addEventListener("input", ()=>{ out.textContent = input.value + (unit==="%" ? "%" : ""); });
  });

  const resultPanel = document.getElementById("resultPanel");
  const SPROUT_SVG = `<svg class="sprout" viewBox="0 0 56 56"><path d="M28 48 V26 M28 26 C28 14 18 10 10 12 C10 22 18 27 28 26 M28 22 C28 12 36 8 44 10 C44 18 38 24 28 22"/></svg>`;

  document.getElementById("predictBtn").addEventListener("click", ()=>{
    const vec = FEATURES.map(([key])=>parseFloat(document.getElementById(`in-${key}`).value));
    const [N,P,K,ph,temperature,humidity,rainfall] = vec;
    const ranked = predictCrop(vec);
    const top = ranked[0];
    const alts = ranked.slice(1,4);
    const pct = Math.round(top.score*100);

    state.lastCrop = top.name;
    state.lastInputs = {N,P,K,ph,temperature,humidity,rainfall};

    resultPanel.classList.remove("show");
    resultPanel.innerHTML = `
      <div class="result-hero">
        ${SPROUT_SVG}
        <div class="result-crop">${top.name.replace(/([a-z])([A-Z])/g,'$1 $2')}</div>
        <div class="result-eyebrow">Recommended crop</div>
      </div>
      <div class="result-body">
        <div class="confidence-label"><span>Match confidence</span><span>${pct}%</span></div>
        <div class="confidence-track"><div class="confidence-fill" id="fillBar"></div></div>
        <p class="reasoning">Based on your readings, this crop ${top.note}</p>
        <div class="alt-title">Other close matches</div>
        <div class="alt-chips">
          ${alts.map(a=>`<span class="alt-chip">${a.icon} ${a.name} <span class="pct">${Math.round(a.score*100)}%</span></span>`).join("")}
        </div>
      </div>
    `;
    void resultPanel.offsetWidth;
    resultPanel.classList.add("show");
    requestAnimationFrame(()=>{ document.getElementById("fillBar").style.width = pct + "%"; });

    renderFertilizerPage();
    renderCostPage();
  });

  // ============================================================
  // Fertilizer page
  // ============================================================
  const fertNoCrop = document.getElementById("fertNoCrop");
  const fertContent = document.getElementById("fertContent");
  const fertArea = document.getElementById("fertArea");
  const fertAreaUnit = document.getElementById("fertAreaUnit");

  function areaInHectares(valueInput, unitSelect){
    const v = parseFloat(valueInput.value) || 0;
    return unitSelect.value === "acre" ? v / ACRE_PER_HA : v;
  }

  function renderFertilizerPage(){
    if (!state.lastCrop){
      fertNoCrop.hidden = false;
      fertContent.hidden = true;
      return;
    }
    fertNoCrop.hidden = true;
    fertContent.hidden = false;

    const crop = state.lastCrop;
    const cropData = CROPS[crop];
    const { N, P, K } = state.lastInputs;
    const [tN, tP, tK] = cropData.c;

    document.getElementById("fertCropBadge").innerHTML =
      `<span class="icon">${cropData.icon}</span> Plan for <strong>${crop}</strong>`;

    const ha = areaInHectares(fertArea, fertAreaUnit) || 1;

    // Deficit vs crop's ideal N-P-K (kg/ha), floored at 0
    const defN = Math.max(tN - N, 0);
    const defP = Math.max(tP - P, 0);
    const defK = Math.max(tK - K, 0);

    // Inorganic conversions: Urea 46% N, DAP 46% P2O5, MOP 60% K2O
    const urea = (defN / 0.46) * ha;
    const dap  = (defP / 0.46) * ha;
    const mop  = (defK / 0.60) * ha;

    const inorganicList = document.getElementById("inorganicList");
    if (defN < 1 && defP < 1 && defK < 1){
      inorganicList.innerHTML = `<p class="sub-note" style="margin:0;">Your entered soil N-P-K already meets or exceeds this crop's ideal levels — no additional inorganic dose needed.</p>`;
    } else {
      inorganicList.innerHTML = nutrientRow("🟢","Urea", urea, "kg", "Supplies nitrogen (46% N)") +
        nutrientRow("🟠","DAP", dap, "kg", "Supplies phosphorus (46% P₂O₅)") +
        nutrientRow("🔵","MOP", mop, "kg", "Supplies potassium (60% K₂O)");
    }

    // Generic organic base dressing (fixed rate per hectare, scaled by area)
    const fym = 9 * ha;         // tonnes
    const vermi = 2.5 * ha;     // tonnes
    const neem = 250 * ha;      // kg
    const biofert = 5 * ha;     // kg (seed/soil treatment mix)

    document.getElementById("organicList").innerHTML =
      nutrientRow("🟤","Farmyard manure (FYM)", fym, "t", "Base organic dressing, worked in before sowing") +
      nutrientRow("🟫","Vermicompost", vermi, "t", "Improves soil structure & nutrient release") +
      nutrientRow("🟩","Neem cake", neem, "kg", "Organic nitrogen source + natural pest deterrent") +
      nutrientRow("🦠","Biofertilizer (Rhizobium / Azospirillum / PSB)", biofert, "kg", "Seed or soil treatment to boost nutrient uptake");
  }

  function nutrientRow(dotEmoji, name, amount, unit, sub){
    const amtStr = amount >= 100 ? Math.round(amount).toLocaleString() : amount.toFixed(amount < 10 ? 2 : 1);
    return `
      <div class="nutrient-row">
        <div>
          <div class="nutrient-name"><span>${dotEmoji}</span>${name}</div>
          <div class="nutrient-sub">${sub}</div>
        </div>
        <div class="nutrient-amt">${amtStr} ${unit}</div>
      </div>
    `;
  }

  fertArea.addEventListener("input", renderFertilizerPage);
  fertAreaUnit.addEventListener("change", renderFertilizerPage);

  // ============================================================
  // Cost / seed planner page
  // ============================================================
  const costNoCrop = document.getElementById("costNoCrop");
  const costContent = document.getElementById("costContent");
  const costArea = document.getElementById("costArea");
  const costAreaUnit = document.getElementById("costAreaUnit");
  const seedRateInput = document.getElementById("seedRate");
  const seedPriceInput = document.getElementById("seedPrice");

  function renderCostPage(){
    if (!state.lastCrop){
      costNoCrop.hidden = false;
      costContent.hidden = true;
      return;
    }
    costNoCrop.hidden = true;
    costContent.hidden = false;

    const crop = state.lastCrop;
    const cropData = CROPS[crop];
    const plant = PLANTING[crop];

    document.getElementById("costCropBadge").innerHTML =
      `<span class="icon">${cropData.icon}</span> Plan for <strong>${crop}</strong>`;
    document.getElementById("costResultIcon").textContent = cropData.icon;
    document.getElementById("costResultCrop").textContent = crop;

    const isSapling = plant.type === "sapling";
    document.getElementById("rateLabel").textContent = isSapling
      ? `${cap(plant.unit)} per hectare`
      : `Seed rate per hectare (kg)`;
    document.getElementById("priceLabel").textContent = isSapling
      ? `Price per ${plant.unit.slice(0,-1)} (₹)`
      : `Seed price per kg (₹)`;

    // Only reset the editable fields to defaults when the crop changes
    if (seedRateInput.dataset.forCrop !== crop){
      seedRateInput.value = plant.rate;
      seedPriceInput.value = plant.price;
      seedRateInput.dataset.forCrop = crop;
    }

    recomputeCost();
  }

  function recomputeCost(){
    if (!state.lastCrop) return;
    const crop = state.lastCrop;
    const plant = PLANTING[crop];
    const ha = areaInHectares(costArea, costAreaUnit) || 0;
    const rate = parseFloat(seedRateInput.value) || 0;
    const price = parseFloat(seedPriceInput.value) || 0;

    const totalQty = rate * ha;
    const totalCost = totalQty * price;

    const qtyUnit = plant.type === "sapling" ? plant.unit : "kg";
    const qtyStr = plant.type === "sapling"
      ? Math.round(totalQty).toLocaleString()
      : totalQty.toLocaleString(undefined, {maximumFractionDigits:1});

    document.getElementById("totalQty").textContent = `${qtyStr} ${qtyUnit}`;
    document.getElementById("totalCost").textContent = `₹${Math.round(totalCost).toLocaleString("en-IN")}`;
  }

  function cap(s){ return s.charAt(0).toUpperCase() + s.slice(1); }

  costArea.addEventListener("input", recomputeCost);
  costAreaUnit.addEventListener("change", recomputeCost);
  seedRateInput.addEventListener("input", recomputeCost);
  seedPriceInput.addEventListener("input", recomputeCost);

  // ============================================================
  // Bottom tab navigation
  // ============================================================
  const pages = {
    crop: document.getElementById("page-crop"),
    fert: document.getElementById("page-fert"),
    cost: document.getElementById("page-cost"),
  };
  const tabBtns = document.querySelectorAll(".tab-btn");

  function goToPage(name){
    Object.entries(pages).forEach(([key, el])=>{ el.hidden = key !== name; });
    tabBtns.forEach(btn=>{
      btn.classList.toggle("active", btn.dataset.target === name);
    });
    window.scrollTo({top:0, behavior:"instant" in window ? "instant" : "auto"});
  }
  tabBtns.forEach(btn=>{
    btn.addEventListener("click", ()=> goToPage(btn.dataset.target));
  });

  // Swipe left/right between pages, so tabs can be tapped OR swiped
  const pageOrder = ["crop", "fert", "cost"];
  function currentPageName(){
    return pageOrder.find(name => !pages[name].hidden) || "crop";
  }
  let touchStartX = null, touchStartY = null;
  const appEl = document.getElementById("app");
  appEl.addEventListener("touchstart", (e)=>{
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
  }, {passive:true});
  appEl.addEventListener("touchend", (e)=>{
    if (touchStartX === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    const dy = e.changedTouches[0].clientY - touchStartY;
    touchStartX = null;
    if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.3) return; // mostly-vertical or too small
    const idx = pageOrder.indexOf(currentPageName());
    if (dx < 0 && idx < pageOrder.length - 1) goToPage(pageOrder[idx + 1]);   // swipe left -> next
    else if (dx > 0 && idx > 0) goToPage(pageOrder[idx - 1]);                 // swipe right -> previous
  }, {passive:true});

  // ============================================================
  // Service worker registration (offline support / installability)
  // ============================================================
  if ("serviceWorker" in navigator){
    window.addEventListener("load", ()=>{
      navigator.serviceWorker.register("sw.js").catch(()=>{});
    });
  }

})();
