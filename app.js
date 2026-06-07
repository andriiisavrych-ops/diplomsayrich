const $ = (id) => document.getElementById(id);
const money = (n) => Math.round(n).toLocaleString('uk-UA');
const kg = (n) => Math.round(n).toLocaleString('uk-UA');
let slumpChart;
let state = {};
const AUTH_KEY = 'concreteOptimizerAuth';
const AUTH_KEYS = ['concreteOptimizerAuth','currentUser','authUser','user','role','sessionUser'];

const els = {
  tabs: $('tabs'), grade: $('grade'), cementType: $('cementType'), mobility: $('mobility'), volume: $('volume'), admixture: $('admixture'), sand: $('sandMoisture'), stone: $('stoneMoisture'), sandLabel: $('sandMoistureLabel'), stoneLabel: $('stoneMoistureLabel'),
  materialCards: $('materialCards'), strengthValue: $('strengthValue'), lifeValue: $('lifeValue'), costValue: $('costValue'), recommendations: $('recommendations'), riskBadge: $('riskBadge'),
  distance: $('distance'), speed: $('speed'), waitTime: $('waitTime'), temperature: $('temperature'), transportCards: $('transportCards'), transportAdvice: $('transportAdvice'),
  priceCement: $('priceCement'), priceSand: $('priceSand'), priceStone: $('priceStone'), priceChem: $('priceChem'), costCards: $('costCards'),
  recipesTable: $('recipesTable'), chemCards: $('chemCards'), historyList: $('historyList'), botScreen: $('botScreen'), botInput: $('botInput'), botSendBtn: $('botSendBtn'), printContent: $('printContent'), printArea: $('printArea'),
  adminRecipesList: $('adminRecipesList'), adminChemList: $('adminChemList'),
  roleBadge: $('roleBadge'), driverTaskCard: $('driverTaskCard'), driverReports: $('driverReports'), tripsTable: $('tripsTable'), logistSummary: $('logistSummary'), driverLiveReports: $('driverLiveReports'), driverTtnCard: $('driverTtnCard'), driverGenerateTtnBtn: $('driverGenerateTtnBtn'), logistTtnList: $('logistTtnList'), driverRequestType: $('driverRequestType'), driverRequestStart: $('driverRequestStart'), driverRequestEnd: $('driverRequestEnd'), driverRequestText: $('driverRequestText'), driverRequestTruck: $('driverRequestTruck'), driverRequestBtn: $('driverRequestBtn'), driverRequestsList: $('driverRequestsList'), logistRequestsList: $('logistRequestsList'), bzvSyncBtn: $('bzvSyncBtn'), bzvStatus: $('bzvStatus'), bzvLog: $('bzvLog'), bzvSilos: $('bzvSilos'),
  authOverlay: $('authOverlay'), authLogin: $('authLogin'), authPassword: $('authPassword'), loginBtn: $('loginBtn'), telegramLoginBtn: $('telegramLoginBtn'), authMessage: $('authMessage'), logoutBtn: $('logoutBtn'), clearSessionBtn: $('clearSessionBtn'), currentUserLabel: $('currentUserLabel'), adminRoleBadge: $('adminRoleBadge')
};

const baseTabs = [
  ['calculator','📊 Оптимізатор'], ['bzv','🏭 Синхронізація з БЗВ'], ['transport','🗺️ Маршрути'], ['recipes','🧾 Рецепти М100–М800'], ['chemistry','🧪 Хімія'], ['cost','💰 Собівартість'], ['history','🗂️ Історія']
];
const adminTab = ['admin','🛠️ Адмін'];
const driverTab = ['driver','🚛 Кабінет водія'];
const logistTab = ['logist','🧭 Кабінет логіста'];
const mechanicTab = ['mechanic','🔧 Кабінет механіка'];

const getCustomRecipes = () => JSON.parse(localStorage.getItem('customRecipes') || '[]');
const getCustomAdmixtures = () => JSON.parse(localStorage.getItem('customAdmixtures') || '[]');
const allRecipes = () => [...recipes, ...getCustomRecipes()].sort((a,b)=>parseInt(a.mark.replace('M',''))-parseInt(b.mark.replace('M','')));
const allAdmixtures = () => [...admixtures, ...getCustomAdmixtures()];

function getAuth(){
  try {
    const raw = localStorage.getItem(AUTH_KEY);
    if(!raw) return null;
    const auth = JSON.parse(raw);
    if(!auth || !auth.login || !auth.role) return null;
    return auth;
  } catch(e){
    AUTH_KEYS.forEach(k => localStorage.removeItem(k));
    return null;
  }
}
function isAdmin(){ const auth = getAuth(); return !!auth && auth.role === 'admin'; }
function currentRole(){ const auth = getAuth(); return auth?.role || 'guest'; }
function canUseLogist(){ return ['admin','logist'].includes(currentRole()); }
function canUseRoutes(){ return ['admin','logist'].includes(currentRole()); }
function canUseDriver(){ return ['admin','driver'].includes(currentRole()); }
function canUseMechanic(){ return ['admin','mechanic'].includes(currentRole()); }
function setupAuth(){
  const auth = getAuth();
  if(auth) document.body.classList.add('authenticated');
  updateAuthUI();
}
function updateAuthUI(){
  const auth = getAuth();
  if(auth){
    document.body.classList.add('authenticated');
    if(els.currentUserLabel) els.currentUserLabel.textContent = `${auth.login} • ${auth.role}`;
    if(els.roleBadge) els.roleBadge.textContent = 'Роль: ' + auth.role;
    if(els.adminRoleBadge) els.adminRoleBadge.classList.toggle('hidden', auth.role !== 'admin');
  } else {
    document.body.classList.remove('authenticated');
    if(els.currentUserLabel) els.currentUserLabel.textContent = 'Гість';
    if(els.roleBadge) els.roleBadge.textContent = 'Роль: —';
    if(els.adminRoleBadge) els.adminRoleBadge.classList.add('hidden');
  }
}
function login(){
  const login = (els.authLogin?.value || '').trim().toLowerCase();
  const pass = (els.authPassword?.value || '').trim().toLowerCase();
  const users = {
    admin: { password:'admin', role:'admin', panel:'calculator', name:'Адміністратор' },
    driver: { password:'driver', role:'driver', panel:'driver', name:'Водій' },
    logist: { password:'logist', role:'logist', panel:'logist', name:'Логіст' },
    mechanic: { password:'mechanic', role:'mechanic', panel:'mechanic', name:'Механік' }
  };
  if(users[login] && users[login].password === pass){
    AUTH_KEYS.forEach(k => localStorage.removeItem(k));
    const u = users[login];
    localStorage.setItem(AUTH_KEY, JSON.stringify({login, role:u.role, name:u.name, time:new Date().toISOString()}));
    if(els.authMessage){ els.authMessage.textContent = `Успішний вхід: ${u.name}.`; els.authMessage.className = 'auth-message success'; }
    updateAuthUI(); renderTabs(); calculate(); renderTrips(); renderDriverCabinet(); openPanel(u.panel);
    return;
  }
  if(els.authMessage){ els.authMessage.textContent = 'Помилка: доступні ролі admin/admin, driver/driver, logist/logist, mechanic/mechanic'; els.authMessage.className = 'auth-message error'; }
}
function telegramLoginMock(){
  AUTH_KEYS.forEach(k => localStorage.removeItem(k));
  localStorage.setItem(AUTH_KEY, JSON.stringify({login:'driver', role:'driver', provider:'telegram', time:new Date().toISOString()}));
  if(els.authMessage){ els.authMessage.textContent = 'Вхід через Telegram виконано як driver/водій.'; els.authMessage.className = 'auth-message success'; }
  updateAuthUI(); renderTabs(); calculate(); renderDriverCabinet(); openPanel('driver');
}
function clearAuthSession(message){
  AUTH_KEYS.forEach(k => localStorage.removeItem(k));
  document.body.classList.remove('authenticated');
  if(els.authLogin) els.authLogin.value = 'admin';
  if(els.authPassword) els.authPassword.value = 'admin';
  if(els.authMessage && message){
    els.authMessage.textContent = message;
    els.authMessage.className = 'auth-message success';
  }
  updateAuthUI();
  renderTabs();
}
function logout(){
  clearAuthSession('Ви вийшли з акаунта. Можна увійти під іншою роллю.');
  const firstPanel = document.querySelector('.panel');
  document.querySelectorAll('.panel').forEach(p => p.classList.add('hidden'));
  if(firstPanel) firstPanel.classList.remove('hidden');
}
function renderTabs(){
  const role = currentRole();
  let list = [];
  if(role === 'admin') list = [['dashboard','📊 Панель'], ['calculator','📊 Оптимізатор'], logistTab, mechanicTab, ['bzv','🏭 БЗВ'], ['transport','🚚 Транспортування'], driverTab, ['lab','🧪 Лабораторія'], ['objects','🏗️ Об’єкти'], ['fleet','🔧 Автопарк'], ['storage','📦 Склад'], ['recipes','🧾 Рецепти'], ['chemistry','🧪 Хімія'], ['cost','💰 Собівартість'], ['history','🗂️ Історія'], adminTab];
  else if(role === 'logist') list = [['dashboard','📊 Панель'], logistTab, ['bzv','🏭 БЗВ'], ['transport','🚚 Транспортування'], ['objects','🏗️ Об’єкти'], ['history','🗂️ Історія']];
  else if(role === 'mechanic') list = [mechanicTab, ['fleet','🔧 Автопарк'], ['storage','📦 Склад']];
  else if(role === 'driver') list = [driverTab, ['bzv','🏭 Синхронізація з БЗВ']];
  else list = baseTabs;
  els.tabs.innerHTML = list.map(([id, name], i) => `<button class="tab-btn ${i===0?'active':''}" data-panel="${id}">${name}</button>`).join('');
  document.querySelectorAll('.tab-btn').forEach(btn => btn.addEventListener('click', () => openPanel(btn.dataset.panel)));
}


function init() {
  setupAuth();
  renderTabs();
  refreshSelects();
  renderRecipes(); renderChemistry(); renderHistory(); renderAdmin(); renderTrips(); renderDriverCabinet(); renderDriverRequests(); renderDashboard(); renderLab(); renderObjects(); renderFleet(); renderStorage();

  const recalcHandler = () => {
    calculate();
    if(typeof renderDashboard === 'function') renderDashboard();
  };
  document.querySelectorAll('input, select').forEach(el => {
    if(!el.id || el.id.startsWith('auth')) return;
    el.addEventListener('input', recalcHandler);
    el.addEventListener('change', recalcHandler);
    el.addEventListener('keyup', recalcHandler);
  });
  $('saveMixBtn').addEventListener('click', saveMix);
  $('clearHistoryBtn').addEventListener('click', clearHistory);
  $('printBtn').addEventListener('click', showPrintCard);
  $('printNowBtn').addEventListener('click', () => window.print());
  $('closePrintBtn').addEventListener('click', hidePrintCard);
  window.addEventListener('afterprint', hidePrintCard);
  $('demoBtn').addEventListener('click', demo);
  $('addRecipeBtn').addEventListener('click', addCustomRecipe);
  $('addChemBtn').addEventListener('click', addCustomChem);
  $('resetAdminBtn').addEventListener('click', resetAdminData);
  $('driverRefreshBtn')?.addEventListener('click', renderDriverCabinet);
  $('driverReportBtn')?.addEventListener('click', saveDriverReport);
  $('driverGenerateTtnBtn')?.addEventListener('click', generateDriverTtn);
  $('driverPrintTtnBtn')?.addEventListener('click', printDriverTtn);
  $('driverRequestBtn')?.addEventListener('click', saveDriverRequest);
  $('labSaveBtn')?.addEventListener('click', saveLabRecord);
  document.querySelectorAll('.driver-status-btn').forEach(b => b.addEventListener('click', () => updateDriverStatus(b.dataset.driverStatus)));
  $('createTripFromMixBtn')?.addEventListener('click', fillTripFromCurrentMix);
  $('saveTripBtn')?.addEventListener('click', saveTrip);
  $('calculateBtn')?.addEventListener('click', () => { calculate(); if(typeof renderDashboard === 'function') renderDashboard(); });
  if(els.loginBtn) els.loginBtn.addEventListener('click', login);
  if(els.authPassword) els.authPassword.addEventListener('keydown', e => { if(e.key === 'Enter') login(); });
  if(els.telegramLoginBtn) els.telegramLoginBtn.addEventListener('click', telegramLoginMock);
  if(els.logoutBtn) els.logoutBtn.addEventListener('click', logout);
  if(els.clearSessionBtn) els.clearSessionBtn.addEventListener('click', () => clearAuthSession('Сесію очищено. Тепер можна зайти заново.'));
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action=logout], #logoutBtn');
    if(btn){ e.preventDefault(); logout(); }
  });
  document.querySelectorAll('[data-bot]').forEach(b => b.addEventListener('click', () => botCommand(b.dataset.bot)));
  if(els.botSendBtn) els.botSendBtn.addEventListener('click', sendBotInput);
  if(els.botInput) els.botInput.addEventListener('keydown', e => { if(e.key === 'Enter') sendBotInput(); });
  if(els.botScreen){
    els.botScreen.innerHTML = '';
    botMessage('Вітаю! Я бот системи Concrete Optimizer. Команди: /recipe, /route, /chem, /risk, /cost, /bzv, /ttn, /help 👇');
  }
  calculate();
}

function refreshSelects(){
  const currentGrade = els.grade.value || 'M300';
  const currentChem = els.admixture.value || 'none';
  const currentCement = els.cementType?.value || 'pc-i-400';
  els.grade.innerHTML = allRecipes().map(r => `<option value="${r.mark}" ${r.mark===currentGrade?'selected':''}>${r.mark} / ${r.cls} — ${r.title}</option>`).join('');
  if(!allRecipes().some(r=>r.mark===els.grade.value)) els.grade.value = 'M300';
  if(els.cementType){
    els.cementType.innerHTML = cementTypes.map(c => `<option value="${c.id}" ${c.id===currentCement?'selected':''}>${c.name} • коеф. ціни ${c.priceCoef}</option>`).join('');
    if(!cementTypes.some(c=>c.id===els.cementType.value)) els.cementType.value = 'pc-i-400';
  }
  els.mobility.innerHTML = Object.entries(mobilityOptions).map(([id, m]) => `<option value="${id}" ${id==='P3'?'selected':''}>${m.label}</option>`).join('');
  els.admixture.innerHTML = allAdmixtures().map(a => `<option value="${a.id}" ${a.id===currentChem?'selected':''}>${a.maker}: ${a.name} — ${a.dosage}</option>`).join('');
}

function getSelected() {
  return {
    recipe: allRecipes().find(r => r.mark === els.grade.value),
    cementType: cementTypes.find(c => c.id === els.cementType?.value) || cementTypes.find(c => c.id === 'pc-i-400') || cementTypes[0],
    mobility: mobilityOptions[els.mobility.value],
    mobilityId: els.mobility.value,
    admixture: allAdmixtures().find(a => a.id === els.admixture.value)
  };
}

function calculate() {
  const { recipe, cementType, mobility, mobilityId, admixture } = getSelected();
  const volume = Math.max(parseFloat(els.volume.value) || 1, 0.1);
  const sandM = parseFloat(els.sand.value) || 0;
  const stoneM = parseFloat(els.stone.value) || 0;
  els.sandLabel.textContent = sandM.toFixed(1) + '%';
  els.stoneLabel.textContent = stoneM.toFixed(1) + '%';

  const cement = recipe.cement * volume;
  const sandDry = recipe.sand * volume;
  const stoneDry = recipe.stone * volume;
  const waterNeed = Math.max((recipe.water + mobility.waterDelta) * volume * (1 - admixture.waterReduce / 100), 0);
  const waterFromAgg = sandDry * sandM / 100 + stoneDry * stoneM / 100;
  const waterToAdd = Math.max(waterNeed - waterFromAgg, 0);
  const sandWet = sandDry * (1 + sandM / 100);
  const stoneWet = stoneDry * (1 + stoneM / 100);
  const chemKg = cement * admixture.costDose;
  const wc = waterNeed / cement;
  const markNumber = parseInt(recipe.mark.replace('M',''));
  const highGradePenalty = markNumber >= 500 ? (markNumber - 450) / 10 : 0;
  const life = Math.max(12, Math.round(recipe.baseLife + cementType.lifeDelta + mobility.retentionDelta + admixture.retentionBonus - highGradePenalty));
  const strength = Math.max(5, recipe.target + cementType.strengthBonus + (0.44 - wc) * 45 + admixture.early * 0.35 - (sandM + stoneM) * 0.04).toFixed(1);

  const prices = getPrices();
  const cementCost = cement/1000*prices.cement*cementType.priceCoef;
  const sandCost = sandWet/1000*prices.sand;
  const stoneCost = stoneWet/1000*prices.stone;
  const chemCost = chemKg*prices.chem;
  const cost = cementCost + sandCost + stoneCost + chemCost;
  const costM3 = cost / volume;

  const transport = calculateTransport(life, mobility, recipe, admixture);
  const risk = getRisk(recipe, transport.margin, life);

  state = { recipe, mobility, mobilityId, admixture, cementType, cementCost, sandCost, stoneCost, chemCost, volume, sandM, stoneM, cement, sandDry, stoneDry, sandWet, stoneWet, waterNeed, waterFromAgg, waterToAdd, chemKg, wc, life, strength, cost, costM3, transport, risk };
  renderCalculator();
  renderTransport();
  renderCost();
  updatePrintContent();
  if(typeof renderDashboard === 'function') renderDashboard();
}

function calculateTransport(life, mobility, recipe, admixture) {
  const distance = Math.max(parseFloat(els.distance.value) || 0, 0);
  const speed = Math.max(parseFloat(els.speed.value) || 30, 1);
  const wait = Math.max(parseFloat(els.waitTime.value) || 0, 0);
  const temp = parseFloat(els.temperature.value) || 20;
  const drive = distance / speed * 60;
  const tempPenalty = Math.max(0, temp - 25) * 1.5;
  const total = drive + wait + tempPenalty;
  const margin = life - total;
  const points = [0, 15, 30, 45, 60, 75, 90, 120].map(t => Math.max(1, mobility.slump + admixture.slumpGain - Math.max(0, Math.floor((t + tempPenalty) / Math.max(life/2.7, 8)))));
  return { distance, speed, wait, temp, drive, tempPenalty, total, margin, points };
}

function getPrices(){ return { cement:+els.priceCement.value||0, sand:+els.priceSand.value||0, stone:+els.priceStone.value||0, chem:+els.priceChem.value||0 }; }
function getRisk(recipe, margin, life){ const m=parseInt(recipe.mark.replace('M','')); if(m>=600 || margin<0 || life<30) return 'bad'; if(m>=500 || margin<15 || life<50) return 'warn'; return 'ok'; }

function renderCalculator(){
  const s = state;
  els.materialCards.innerHTML = [
    ['Марка', s.recipe.mark, s.recipe.cls], ['Тип цементу', s.cementType.short, s.cementType.note], ['Ціна цементу', money(s.cementCost), 'грн у замісі'], ['Цемент', kg(s.cement), 'кг'], ['Пісок фактичний', kg(s.sandWet), 'кг'], ['Щебінь фактичний', kg(s.stoneWet), 'кг'], ['Вода додати', kg(s.waterToAdd), 'л'], ['Волога дала води', kg(s.waterFromAgg), 'л'], ['Хімія', s.chemKg.toFixed(2), 'кг'], ['W/C', s.wc.toFixed(2), 'відношення']
  ].map(([a,b,c]) => `<article class="material"><span>${a}</span><b>${b}</b><small>${c}</small></article>`).join('');
  els.strengthValue.textContent = s.strength;
  els.lifeValue.textContent = s.life;
  els.costValue.textContent = money(s.cost);
  els.riskBadge.className = 'risk ' + s.risk;
  els.riskBadge.textContent = s.risk === 'bad' ? 'Критичний ризик' : s.risk === 'warn' ? 'Потрібен контроль' : 'Безпечний режим';
  const high = parseInt(s.recipe.mark.replace('M','')) >= 500;
  const rec = [];
  rec.push(`✅ <b>Обрана рецептура:</b> ${s.recipe.mark} / ${s.recipe.cls}, рухливість ${s.mobilityId}, об’єм ${s.volume.toFixed(1)} м³.`);
  rec.push(`🏗️ <b>Цемент:</b> ${s.cementType.name}. ${s.cementType.note} У собівартості враховано коефіцієнт ціни ${s.cementType.priceCoef}.`);
  rec.push(`🧪 <b>Добавка:</b> ${s.admixture.maker} — ${s.admixture.name}. ${s.admixture.note}`);
  if(high) rec.push(`⚠️ <b>Важливо:</b> після М500 бетонна суміш швидко втрачає живучість. Для ${s.recipe.mark} потрібно мінімізувати час доставки, контролювати температуру і бажано використовувати PCE-суперпластифікатор або ретардер.`);
  if(s.transport.margin < 0) rec.push(`🔴 <b>Доставка ризикована:</b> часу доставки більше, ніж розрахункова живучість. Потрібно змінити добавку, маршрут або зменшити очікування.`);
  else if(s.transport.margin < 15) rec.push(`🟠 <b>Малий запас часу:</b> ${s.transport.margin.toFixed(0)} хв. Рекомендований контроль осадки на об’єкті.`);
  else rec.push(`🟢 <b>Запас доставки:</b> ${s.transport.margin.toFixed(0)} хв. Рецепт можна відвантажувати.`);
  els.recommendations.innerHTML = rec.join('<br>');
}

function renderTransport(){
  const t = state.transport;
  els.transportCards.innerHTML = [
    ['Дорога', t.drive.toFixed(0), 'хв'], ['Очікування', t.wait.toFixed(0), 'хв'], ['Температура', t.tempPenalty.toFixed(0), 'хв штраф'], ['Запас', t.margin.toFixed(0), 'хв']
  ].map(([a,b,c]) => `<article class="transport"><span>${a}</span><b class="${a==='Запас' && t.margin<0?'text-red-400':'accent'}">${b}</b><small>${c}</small></article>`).join('');
  els.transportAdvice.innerHTML = t.margin >= 15 ? `🟢 <b>Доставка безпечна.</b> Орієнтовний час ${t.total.toFixed(0)} хв, живучість ${state.life} хв.` : t.margin >= 0 ? `🟠 <b>Доставка можлива, але запас малий.</b> Необхідно уникати затримки на об’єкті.` : `🔴 <b>Ризик втрати рухливості.</b> Суміш може втратити потрібну рухливість до прибуття. Для ${state.recipe.mark} обери добавку з більшим збереженням рухливості або скороти маршрут.`;
  renderSlumpChart();
}

function renderSlumpChart(){
  const ctx = $('slumpChart'); if(!ctx) return;
  if(slumpChart) slumpChart.destroy();
  slumpChart = new Chart(ctx, { type:'line', data:{ labels:['0','15','30','45','60','75','90','120 хв'], datasets:[{ label:'Оцінка рухливості S1–S5', data:state.transport.points, tension:.35 }] }, options:{ plugins:{legend:{labels:{color:'#cbd5e1'}}}, scales:{x:{ticks:{color:'#94a3b8'},grid:{color:'rgba(148,163,184,.08)'}},y:{min:1,max:5,ticks:{stepSize:1,color:'#94a3b8'},grid:{color:'rgba(148,163,184,.08)'}}} } });
}

function renderCost(){
  const s=state;
  const prices=getPrices();
  const parts = [ ['Цемент: ' + s.cementType.short, s.cementCost, `база ${money(prices.cement)} грн/т × ${s.cementType.priceCoef}`], ['Пісок', s.sandCost, 'грн'], ['Щебінь', s.stoneCost, 'грн'], ['Хімія', s.chemCost, 'грн'] ];
  els.costCards.innerHTML = parts.map(([n,v,small]) => `<article class="cost-card"><span>${n}</span><b>${money(v)}</b><small>${small}</small></article>`).join('') + `<article class="cost-card"><span>Разом</span><b>${money(s.cost)}</b><small>грн за заміс</small></article><article class="cost-card"><span>1 м³</span><b>${money(s.costM3)}</b><small>грн/м³</small></article>`;
}

function renderRecipes(){
  els.recipesTable.innerHTML = recipes.map(r => { const wc=(r.water/r.cement).toFixed(2); const riskClass=parseInt(r.mark.replace('M',''))>=500?'text-red-400 font-bold':r.risk==='підвищений'?'text-orange-300':'text-emerald-400'; return `<tr><td class="font-black accent">${r.mark}</td><td>${r.cls}</td><td>${r.title}</td><td>${r.cement}</td><td>${r.sand}</td><td>${r.stone}</td><td>${r.water}</td><td>${wc}</td><td>${r.baseLife} хв</td><td class="${riskClass}">${r.risk}</td></tr>`; }).join('');
}

function renderChemistry(){
  els.chemCards.innerHTML = admixtures.map(a => `<article class="chem-card"><div class="flex items-start justify-between gap-3"><div><p class="text-xs uppercase tracking-widest text-yellow-300 font-black">${a.maker}</p><h3 class="font-black text-lg mt-1">${a.name}</h3><p class="text-sm text-slate-400">${a.type}</p></div><button class="btn-primary text-xs" onclick="chooseChem('${a.id}')">Обрати</button></div><div class="flex flex-wrap gap-2 my-4"><span class="pill">Доза: ${a.dosage}</span><span class="pill">Вода: -${a.waterReduce}%</span><span class="pill">Живучість: ${a.retentionBonus>=0?'+':''}${a.retentionBonus} хв</span><span class="pill">Рання міцність: ${a.early>=0?'+':''}${a.early}%</span></div><p class="text-sm text-slate-400 leading-6">${a.note}</p></article>`).join('');
}
window.chooseChem = (id) => { els.admixture.value=id; calculate(); openPanel('calculator'); };

function openPanel(id){ if(id === 'mechanic' && !canUseMechanic()){ alert('Кабінет механіка доступний для mechanic або admin'); return; } if(id === 'fleet' && !['admin','mechanic'].includes(currentRole())){ alert('Автопарк доступний для механіка або адміна'); return; } if(id === 'admin' && !isAdmin()){ alert('Адмін-панель доступна тільки після входу admin / admin'); return; } if(id === 'driver' && !canUseDriver()){ alert('Кабінет водія доступний для driver або admin'); return; } if(id === 'logist' && !canUseLogist()){ alert('Кабінет логіста доступний для logist або admin'); return; } if(id === 'transport' && !canUseRoutes()){ alert('Маршрути доступні тільки логісту або адміну. Панель рейсу водія знаходиться у кабінеті водія.'); openPanel('driver'); return; } document.querySelectorAll('.tab-btn').forEach(b=>b.classList.toggle('active', b.dataset.panel===id)); document.querySelectorAll('.panel').forEach(p=>p.classList.add('hidden')); const panel=$('panel-'+id); if(panel) panel.classList.remove('hidden'); if(id==='driver'){ renderDriverCabinet(); renderDriverRequests(); } if(id==='logist'){ renderTrips(); renderDriverRequests(); renderLiveReports(); renderLogistTtnList(); } if(id==='transport'){ renderTrips(); renderDriverRequests(); renderLiveReports(); renderLogistTtnList(); } if(id==='bzv'){ renderBzvStatus(); } if(id==='dashboard'){ renderDashboard(); } if(id==='lab'){ renderLab(); } if(id==='objects'){ renderObjects(); } if(id==='fleet' || id==='mechanic'){ renderFleet(); } if(id==='storage'){ renderStorage(); } }
function escapeHtml(value){
  return String(value ?? '').replace(/[&<>'"]/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[ch]));
}
function botMessage(text, user=false){
  if(!els.botScreen) return;
  els.botScreen.insertAdjacentHTML('beforeend', `<div class="bubble ${user?'user':''}">${text}</div>`);
  els.botScreen.scrollTop = els.botScreen.scrollHeight;
}
function sendBotInput(){
  const value = (els.botInput?.value || '').trim();
  if(!value) return;
  if(els.botInput) els.botInput.value = '';
  botCommand(value);
}
function botCommand(rawCmd){
  const cmd = String(rawCmd || '').trim().toLowerCase();
  botMessage(escapeHtml(cmd), true);
  if(!state || !state.recipe) calculate();
  const s = state || {};
  const routeStatus = s.transport?.margin < 0 ? '🔴 ризик' : s.transport?.margin < 15 ? '🟠 контроль' : '🟢 норма';
  const trip = (typeof getDriverTrip === 'function' ? getDriverTrip() : null) || (typeof getTrips === 'function' ? getTrips()[0] : null);

  if(['/start','/help','help','допомога'].includes(cmd)){
    botMessage('🤖 Доступні команди:<br><b>/recipe</b> — поточний рецепт<br><b>/route</b> — доставка і запас часу<br><b>/chem</b> — добавка<br><b>/risk</b> — ризик втрати рухливості<br><b>/cost</b> — собівартість<br><b>/bzv</b> — стан БЗВ/силосів<br><b>/ttn</b> — активна ТТН/рейс');
    return;
  }
  if(['/recipe','/last_mix','рецепт'].includes(cmd)){
    botMessage(`📋 <b>${s.recipe.mark}</b> / ${s.recipe.cls}<br>Обʼєм: ${Number(s.volume||0).toFixed(1)} м³<br>Цемент: ${kg(s.cement)} кг (${s.cementType?.short || '—'})<br>Пісок факт.: ${kg(s.sandWet)} кг<br>Щебінь факт.: ${kg(s.stoneWet)} кг<br>Вода до додавання: ${kg(s.waterToAdd)} л<br>Рухливість: <b>${s.mobilityId}</b>`);
    return;
  }
  if(['/route','/transport','маршрут'].includes(cmd)){
    botMessage(`🚚 Доставка: ${Number(s.transport?.total||0).toFixed(0)} хв<br>Дистанція: ${Number(s.transport?.distance||0).toFixed(1)} км<br>Живучість: ${s.life || '—'} хв<br>Запас часу: <b>${Number(s.transport?.margin||0).toFixed(0)} хв</b><br>Статус: ${routeStatus}`);
    return;
  }
  if(['/chem','/admixture','хімія'].includes(cmd)){
    botMessage(`🧪 <b>${s.admixture?.maker || '—'}</b>: ${s.admixture?.name || '—'}<br>Дозування: ${s.admixture?.dosage || '—'}<br>Вплив: ${s.admixture?.note || '—'}`);
    return;
  }
  if(['/risk','ризик'].includes(cmd)){
    if(s.risk === 'bad') botMessage('🔴 Критичний ризик втрати рухливості. Потрібно зменшити час доставки, змінити добавку або перевірити температуру суміші.');
    else if(s.risk === 'warn') botMessage('🟠 Запас часу малий. Рекомендовано контроль осадки на обʼєкті та звʼязок з логістом.');
    else botMessage('🟢 Ризик контрольований. Поточні параметри доставки допустимі.');
    return;
  }
  if(['/cost','/price','собівартість'].includes(cmd)){
    botMessage(`💰 Собівартість замісу: <b>${money(s.cost || 0)} грн</b><br>Собівартість 1 м³: <b>${money(s.costM3 || 0)} грн</b><br>Цемент: ${money(s.cementCost || 0)} грн<br>Пісок: ${money(s.sandCost || 0)} грн<br>Щебінь: ${money(s.stoneCost || 0)} грн<br>Хімія: ${money(s.chemCost || 0)} грн`);
    return;
  }
  if(['/bzv','/plant','бзв'].includes(cmd)){
    let bzvText = '🏭 БЗВ: звʼязок активний у демонстраційному режимі.';
    if(typeof getBzvV30 === 'function'){
      const b = getBzvV30();
      const silos = (b.silos || []).map(x => `${x.name || x.id}: ${x.cement || x.type || 'цемент'} — ${x.amount || x.left || 0} т`).join('<br>');
      bzvText = `🏭 Остання синхронізація: <b>${b.lastSync || '—'}</b><br>Вологість піску: ${b.sandMoisture || s.sandM || 0}%<br>Вологість щебеню: ${b.stoneMoisture || s.stoneM || 0}%<br>${silos}`;
    }
    botMessage(bzvText);
    return;
  }
  if(['/ttn','/trip','рейс'].includes(cmd)){
    if(!trip){ botMessage('📄 Активного рейсу/ТТН ще немає. Логіст має створити рейс.'); return; }
    const ttn = typeof ensureTtn === 'function' ? ensureTtn(trip) : {number: trip.ttnNumber || trip.id};
    botMessage(`📄 ТТН: <b>${ttn.number || '—'}</b><br>Обʼєкт: ${trip.object || '—'}<br>Водій: ${trip.driver || '—'}<br>Авто: ${trip.truck || '—'}<br>Статус: ${trip.status || 'План'}`);
    return;
  }
  botMessage('Не зрозумів команду. Напиши <b>/help</b>, щоб побачити список команд.');
}

function saveMix(){ const history=JSON.parse(localStorage.getItem('mixHistory')||'[]'); history.unshift({date:new Date().toLocaleString('uk-UA'), mark:state.recipe.mark, cls:state.recipe.cls, mobility:state.mobilityId, volume:state.volume, cost:state.cost, life:state.life, risk:state.risk, chem:state.admixture.name, cementType:state.cementType.short}); localStorage.setItem('mixHistory', JSON.stringify(history.slice(0,20))); renderHistory(); openPanel('history'); }
function renderHistory(){ const history=JSON.parse(localStorage.getItem('mixHistory')||'[]'); els.historyList.innerHTML = history.length ? history.map(h=>`<article class="bg-slate-950/75 border border-slate-800 rounded-3xl p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3"><div><b class="accent">${h.mark} / ${h.cls}</b><p class="text-sm text-slate-400">${h.date} • ${h.volume} м³ • ${h.mobility} • ${h.cementType || 'цемент'} • ${h.chem}</p></div><div class="text-sm"><b>${money(h.cost)} грн</b><br><span class="text-slate-400">живучість ${h.life} хв</span></div></article>`).join('') : '<p class="text-slate-400">Історія поки порожня. Натисни “Зберегти заміс”.</p>'; }
function clearHistory(){ localStorage.removeItem('mixHistory'); renderHistory(); }
function demo(){ els.grade.value='M600'; els.mobility.value='P4'; els.admixture.value='master-sure-1008'; els.volume.value='5'; els.distance.value='28'; els.speed.value='35'; els.waitTime.value='15'; els.temperature.value='29'; calculate(); openPanel('calculator'); }
function updatePrintContent(){ if(!state.recipe) return; const s=state; els.printContent.innerHTML = `<table><tr><th>Показник</th><th>Значення</th></tr><tr><td>Марка / клас</td><td>${s.recipe.mark} / ${s.recipe.cls}</td></tr><tr><td>Об’єм</td><td>${s.volume.toFixed(1)} м³</td></tr><tr><td>Рухливість</td><td>${s.mobilityId}</td></tr><tr><td>Тип цементу</td><td>${s.cementType.name}</td></tr><tr><td>Цемент</td><td>${kg(s.cement)} кг</td></tr><tr><td>Пісок фактичний</td><td>${kg(s.sandWet)} кг</td></tr><tr><td>Щебінь фактичний</td><td>${kg(s.stoneWet)} кг</td></tr><tr><td>Вода до додавання</td><td>${kg(s.waterToAdd)} л</td></tr><tr><td>Хімічна добавка</td><td>${s.admixture.maker}: ${s.admixture.name}, ${s.admixture.dosage}</td></tr><tr><td>Живучість</td><td>${s.life} хв</td></tr><tr><td>Рекомендація</td><td>${els.recommendations.textContent}</td></tr></table>`; }
function showPrintCard(){ updatePrintContent(); document.querySelectorAll('.panel').forEach(p=>p.classList.add('hidden')); els.printArea.classList.remove('hidden'); window.scrollTo({top:0, behavior:'smooth'}); }
function hidePrintCard(){ els.printArea.classList.add('hidden'); openPanel('calculator'); }


function renderAdmin(){
  const customRecipes = getCustomRecipes();
  const customChem = getCustomAdmixtures();
  els.adminRecipesList.innerHTML = customRecipes.length ? customRecipes.map(r => `<div class="admin-item"><b class="accent">${r.mark} / ${r.cls}</b><br>${r.title}<br><span class="text-slate-400">Ц:${r.cement} П:${r.sand} Щ:${r.stone} В:${r.water}, живучість ${r.baseLife} хв</span></div>`).join('') : '<p class="text-slate-400">Поки немає власних рецептур.</p>';
  els.adminChemList.innerHTML = customChem.length ? customChem.map(a => `<div class="admin-item"><b class="accent">${a.maker}</b>: ${a.name}<br><span class="text-slate-400">${a.type}, ${a.dosage}, +${a.retentionBonus} хв</span></div>`).join('') : '<p class="text-slate-400">Поки немає власної хімії.</p>';
}

function addCustomRecipe(){
  if(!isAdmin()) return alert('Недостатньо прав. Увійди як admin / admin.');
  const mark = $('adminMark').value.trim().toUpperCase();
  if(!/^M\d{2,4}$/.test(mark)) return alert('Вкажи марку у форматі M650');
  const item = {
    mark, cls:$('adminClass').value.trim() || 'C?', title:$('adminTitle').value.trim() || 'Власна рецептура',
    cement:+$('adminCement').value || 0, sand:+$('adminSand').value || 0, stone:+$('adminStone').value || 0, water:+$('adminWater').value || 0,
    target:+$('adminTarget').value || 0, baseLife:+$('adminLife').value || 30, risk:$('adminRisk').value
  };
  const list = getCustomRecipes().filter(r => r.mark !== mark);
  list.push(item); localStorage.setItem('customRecipes', JSON.stringify(list));
  refreshSelects(); renderRecipes(); renderAdmin(); calculate(); alert('Рецептуру додано в адмін-панель');
}

function addCustomChem(){
  if(!isAdmin()) return alert('Недостатньо прав. Увійди як admin / admin.');
  const maker = $('adminMaker').value.trim();
  const name = $('adminChemName').value.trim();
  if(!maker || !name) return alert('Заповни виробника і назву хімії');
  const id = 'custom-' + Date.now();
  const item = {
    id, maker, name, dosage:$('adminDosage').value.trim() || 'за інструкцією виробника', type:$('adminType').value.trim() || 'хімічна добавка',
    waterReduce:+$('adminWaterReduce').value || 0, slumpGain:+$('adminSlumpGain').value || 0, retentionBonus:+$('adminRetention').value || 0,
    early:+$('adminEarly').value || 0, costDose:0.009, note:$('adminNote').value.trim() || 'Додано через адмін-панель.'
  };
  const list = getCustomAdmixtures(); list.push(item); localStorage.setItem('customAdmixtures', JSON.stringify(list));
  refreshSelects(); renderChemistry(); renderAdmin(); calculate(); alert('Добавку додано в адмін-панель');
}

function resetAdminData(){
  if(!isAdmin()) return alert('Недостатньо прав. Увійди як admin / admin.');
  if(!confirm('Очистити всі власні рецептури та добавки?')) return;
  localStorage.removeItem('customRecipes'); localStorage.removeItem('customAdmixtures');
  refreshSelects(); renderRecipes(); renderChemistry(); renderAdmin(); calculate();
}


const TRIPS_KEY = 'concreteTrips';


const BZV_KEY = 'bzvSyncState';
function getBzv(){
  return JSON.parse(localStorage.getItem(BZV_KEY) || 'null') || {
    connected:false,
    lastSync:'—',
    plant:'БЗВ №1 / бетонозмішувальний вузол',
    operator:'Оператор БЗВ',
    mixer:'очікує команду',
    cementSilo:76,
    sandBunker:64,
    stoneBunker:71,
    waterTank:88,
    sandMoisture:4.5,
    stoneMoisture:1.5,
    batchNo:'—',
    silos:[
      {name:'Силос №1', cement:'ПЦ І-500 Н', capacity:100, left:76},
      {name:'Силос №2', cement:'ПЦ І-400 Н', capacity:100, left:54},
      {name:'Силос №3', cement:'ПЦ ІІ/А-Ш-400', capacity:100, left:38},
      {name:'Силос №4', cement:'Сульфатостійкий ПЦ 400', capacity:80, left:61}
    ]
  };
}
function setBzv(data){ localStorage.setItem(BZV_KEY, JSON.stringify(data)); }
function renderBzvStatus(){
  if(!els.bzvStatus) return;
  const b = getBzv();
  els.bzvStatus.innerHTML = `
    <article class="metric"><span>Статус БЗВ</span><b style="font-size:1.15rem">${b.connected?'Online':'Offline'}</b><small>${esc(b.plant)}</small></article>
    <article class="metric"><span>Силоси цементу</span><b>${(b.silos||[]).length}</b><small>типи цементу на БЗВ</small></article>
    <article class="metric"><span>Вологість піску</span><b>${Number(b.sandMoisture).toFixed(1)}%</b><small>передано в рецепт</small></article>
    <article class="metric"><span>Вологість щебеню</span><b>${Number(b.stoneMoisture).toFixed(1)}%</b><small>передано в рецепт</small></article>`;
  if(els.bzvLog){
    els.bzvLog.innerHTML = `<div class="admin-item"><b>Остання синхронізація:</b> ${esc(b.lastSync)}<br>Змішувач: <span class="accent">${esc(b.mixer)}</span> • Заміс: ${esc(b.batchNo)} • Пісок: ${b.sandBunker}% • Щебінь: ${b.stoneBunker}% • Вода: ${b.waterTank}%</div>`;
  }
  if(els.bzvSilos){
    const rows = (b.silos||[]).map(x => `<tr><td>${esc(x.name)}</td><td>${esc(x.cement)}</td><td>${x.capacity} т</td><td><b class="accent">${x.left} т</b></td><td>${Math.round(x.left/x.capacity*100)}%</td></tr>`).join('');
    els.bzvSilos.innerHTML = `<h3 class="font-black text-lg mb-3">🧱 Силоси цементу</h3><table class="data-table"><thead><tr><th>Силос</th><th>Тип цементу</th><th>Місткість</th><th>Залишок</th><th>Заповнення</th></tr></thead><tbody>${rows}</tbody></table>`;
  }
}
function syncBzvMock(){
  const now = new Date();
  const sand = +(3.2 + Math.random()*2.6).toFixed(1);
  const stone = +(0.8 + Math.random()*1.4).toFixed(1);
  const data = {
    connected:true,
    lastSync: now.toLocaleString('uk-UA'),
    plant:'БЗВ №1 / Бурштинський бетонний вузол',
    operator:'Оператор БЗВ: зміна А',
    mixer:'готовий до завантаження',
    cementSilo: Math.floor(62 + Math.random()*28),
    sandBunker: Math.floor(55 + Math.random()*35),
    stoneBunker: Math.floor(58 + Math.random()*32),
    waterTank: Math.floor(70 + Math.random()*25),
    silos:[
      {name:'Силос №1', cement:'ПЦ І-500 Н', capacity:100, left:Math.floor(48+Math.random()*45)},
      {name:'Силос №2', cement:'ПЦ І-400 Н', capacity:100, left:Math.floor(35+Math.random()*55)},
      {name:'Силос №3', cement:'ПЦ ІІ/А-Ш-400', capacity:100, left:Math.floor(20+Math.random()*60)},
      {name:'Силос №4', cement:'Сульфатостійкий ПЦ 400', capacity:80, left:Math.floor(15+Math.random()*55)}
    ],
    sandMoisture:sand,
    stoneMoisture:stone,
    batchNo:'BZV-' + now.getFullYear() + '-' + String(now.getMonth()+1).padStart(2,'0') + String(now.getDate()).padStart(2,'0') + '-' + String(now.getHours()).padStart(2,'0') + String(now.getMinutes()).padStart(2,'0')
  };
  setBzv(data);
  if(els.sand){ els.sand.value = sand; }
  if(els.stone){ els.stone.value = stone; }
  calculate();
  renderBzvStatus();
  alert('Дані з БЗВ синхронізовано: вологість матеріалів передано в розрахунок рецепту.');
}

const DRIVER_REQUESTS_KEY = 'driverRequests';
function getDriverRequests(){ return JSON.parse(localStorage.getItem(DRIVER_REQUESTS_KEY) || '[]'); }
function setDriverRequests(items){ localStorage.setItem(DRIVER_REQUESTS_KEY, JSON.stringify(items)); }
function requestStatusClass(status){ return status === 'Погоджено' ? 'text-emerald-400' : status === 'Відхилено' ? 'text-red-400' : 'text-orange-300'; }
function saveDriverRequest(){
  const auth = getAuth() || {login:'driver', role:'driver'};
  const type = els.driverRequestType?.value || 'Повідомлення';
  const text = (els.driverRequestText?.value || '').trim();
  const start = els.driverRequestStart?.value || '';
  const end = els.driverRequestEnd?.value || '';
  const truck = (els.driverRequestTruck?.value || '').trim() || (currentDriverTrip()?.truck || '—');
  if(!text){ alert('Опиши причину заявки або поломку автомобіля.'); return; }
  if(type !== 'Поломка авто' && !start){ alert('Вкажи дату початку.'); return; }
  const item = { id: Date.now(), driver: auth.login, type, start, end: end || start, truck, text, created: nowStamp(), bzvBatch: getBzv().batchNo || '—', status:'Очікує розгляду', logistComment:'' };
  const list = getDriverRequests();
  list.unshift(item); setDriverRequests(list);
  if(els.driverRequestText) els.driverRequestText.value = '';
  if(els.driverRequestTruck) els.driverRequestTruck.value = '';
  renderDriverRequests();
  alert('Заявку відправлено логісту.');
}
function renderDriverRequests(){
  const list = getDriverRequests();
  const auth = getAuth();
  const login = auth?.login || 'driver';
  if(els.driverRequestsList){
    const own = list.filter(x => login === 'admin' || x.driver === login).slice(0,8);
    els.driverRequestsList.innerHTML = own.length ? own.map(x => `<article class="admin-item"><div class="flex justify-between gap-3"><b>${iconForRequest(x.type)} ${esc(x.type)}</b><span class="${requestStatusClass(x.status)} font-bold">${esc(x.status)}</span></div><div class="text-slate-400">${esc(x.created)} • ${x.start ? `з ${esc(x.start)} по ${esc(x.end || x.start)}` : 'без дати'} • авто: ${esc(x.truck || '—')}</div><div>${esc(x.text)}</div>${x.logistComment ? `<div class="text-slate-400 mt-1">Коментар логіста: ${esc(x.logistComment)}</div>` : ''}</article>`).join('') : '<p class="text-slate-400">Заявок поки немає.</p>';
  }
  if(els.logistRequestsList){
    els.logistRequestsList.innerHTML = list.length ? list.slice(0,12).map(x => `<article class="admin-item"><div class="flex justify-between gap-3"><b>${iconForRequest(x.type)} ${esc(x.type)} — ${esc(x.driver)}</b><span class="${requestStatusClass(x.status)} font-bold">${esc(x.status)}</span></div><div class="text-slate-400">Подано: ${esc(x.created)} • ${x.start ? `період: ${esc(x.start)} — ${esc(x.end || x.start)}` : 'без дати'} • авто: ${esc(x.truck || '—')}</div><div>${esc(x.text)}</div><div class="flex gap-2 flex-wrap mt-3"><button class="btn-secondary text-xs" onclick="setDriverRequestStatus(${x.id}, 'Погоджено')">✅ Погодити</button><button class="btn-danger text-xs" onclick="setDriverRequestStatus(${x.id}, 'Відхилено')">❌ Відхилити</button><button class="btn-secondary text-xs" onclick="commentDriverRequest(${x.id})">💬 Коментар</button></div>${x.logistComment ? `<div class="text-slate-400 mt-2">Коментар: ${esc(x.logistComment)}</div>` : ''}</article>`).join('') : '<p class="text-slate-400">Заявок від водіїв ще немає.</p>';
  }
}
function iconForRequest(type){ return type === 'Поломка авто' ? '🔧' : type === 'Відпустка' ? '🌴' : '📅'; }
function setDriverRequestStatus(id, status){
  const list = getDriverRequests().map(x => x.id === id ? {...x, status, reviewed: nowStamp()} : x);
  setDriverRequests(list); renderDriverRequests();
}
function commentDriverRequest(id){
  const comment = prompt('Коментар логіста до заявки:');
  if(comment === null) return;
  const list = getDriverRequests().map(x => x.id === id ? {...x, logistComment: comment, reviewed: nowStamp()} : x);
  setDriverRequests(list); renderDriverRequests();
}

const REPORTS_KEY = 'driverReports';
function getTrips(){ return JSON.parse(localStorage.getItem(TRIPS_KEY) || '[]'); }
function setTrips(list){ localStorage.setItem(TRIPS_KEY, JSON.stringify(list)); }
function getReports(){ return JSON.parse(localStorage.getItem(REPORTS_KEY) || '[]'); }
function setReports(list){ localStorage.setItem(REPORTS_KEY, JSON.stringify(list)); }
function nowStamp(){ return new Date().toLocaleString('uk-UA', {day:'2-digit', month:'2-digit', year:'numeric', hour:'2-digit', minute:'2-digit'}); }
function ttnSteps(){ return [
  ['Завантажено','🏭 Завантаження на БСУ'],
  ['В дорозі','🚚 Виїзд / в дорозі'],
  ['На об’єкті','📍 Прибуття на об’єкт'],
  ['Розвантажено','✅ Розвантаження завершено']
]; }
function ensureTtn(trip){
  if(!trip.ttn){ trip.ttn = { number: `ТТН-${trip.id}`, marks: {}, sentToLogist: [] }; }
  if(!trip.ttn.marks) trip.ttn.marks = {};
  if(!trip.ttn.sentToLogist) trip.ttn.sentToLogist = [];
  return trip.ttn;
}
function addLogistNotification(trip, status, auto=false){
  const reports = getReports();
  reports.unshift({
    id: Date.now(), tripId: trip.id, driver: getAuth()?.login || trip.driver,
    time: nowStamp(), status, slump: $('driverSlump')?.value || '—', temp: $('driverMixTemp')?.value || '—',
    comment: auto ? `Автоматично з ТТН: статус «${status}» зафіксовано і відправлено логісту.` : ($('driverComment')?.value || '')
  });
  setReports(reports.slice(0,60));
}
function fillTripFromCurrentMix(){
  if(!canUseLogist()) return alert('Недостатньо прав логіста.');
  $('tripDistance').value = Math.round(state.transport?.distance || 18);
  $('tripObject').value = `${state.recipe.mark} / ${state.recipe.cls}, ${state.volume.toFixed(1)} м³, ${state.mobilityId}`;
  openPanel('logist');
}
function saveTrip(){
  if(!canUseLogist()) return alert('Недостатньо прав логіста.');
  const trip = {
    id: Date.now(),
    date: new Date().toLocaleString('uk-UA'),
    driver: $('tripDriver').value,
    truck: $('tripTruck').value,
    object: $('tripObject').value,
    address: $('tripAddress').value,
    distance: +$('tripDistance').value || state.transport.distance || 0,
    time: $('tripTime').value,
    status: 'Заплановано',
    mark: state.recipe.mark,
    cls: state.recipe.cls,
    volume: state.volume,
    mobility: state.mobilityId,
    life: state.life,
    margin: Math.round(state.transport.margin),
    chem: state.admixture.name,
    ttn: { number: `ТТН-${Date.now()}`, marks: {}, sentToLogist: [] }
  };
  const trips = getTrips(); trips.unshift(trip); setTrips(trips.slice(0,30));
  renderTrips(); renderDriverCabinet(); alert('Рейс створено і доступний у кабінеті водія.');
}
function renderTrips(){
  const trips = getTrips();
  if(els.tripsTable){
    els.tripsTable.innerHTML = trips.length ? trips.map(t => `<tr><td><span class="pill">${t.status}</span></td><td>${t.driver}</td><td>${t.truck}</td><td><b class="accent">${t.mark}</b> / ${t.mobility}</td><td>${t.object}<br><span class="text-slate-400">${t.address}</span></td><td>${t.distance} км</td><td class="${t.margin<0?'text-red-400 font-bold':t.margin<15?'text-orange-300 font-bold':'text-emerald-400'}">${t.margin} хв</td><td><button class="btn-secondary text-xs" onclick="showLogistTtn(${t.id})">ТТН</button> <button class="btn-danger text-xs" onclick="deleteTrip(${t.id})">Видалити</button></td></tr>`).join('') : '<tr><td colspan="8" class="text-slate-400">Рейсів поки немає. Створи рейс з поточного рецепту.</td></tr>';
  }
  if(els.logistSummary){
    const active = trips.filter(t=>!['Розвантажено','Скасовано'].includes(t.status)).length;
    const risk = trips.filter(t=>t.margin < 15).length;
    els.logistSummary.innerHTML = `<article class="metric"><span>Активні рейси</span><b>${active}</b><small>у роботі</small></article><article class="metric"><span>Ризикові доставки</span><b>${risk}</b><small>запас менше 15 хв</small></article><article class="metric"><span>Всього рейсів</span><b>${trips.length}</b><small>у localStorage</small></article><article class="metric"><span>Останній статус</span><b style="font-size:1.2rem">${trips[0]?.status || '—'}</b><small>${trips[0]?.driver || 'немає рейсів'}</small></article>`;
  }
  renderLiveReports();
  renderLogistTtnList();
}
window.deleteTrip = (id) => { if(!canUseLogist()) return alert('Недостатньо прав.'); setTrips(getTrips().filter(t=>t.id!==id)); renderTrips(); renderDriverCabinet(); };
function getDriverTrip(){
  const auth = getAuth(); const login = auth?.login || 'driver';
  return getTrips().find(t => (t.driver === login || login === 'admin') && t.status !== 'Розвантажено') || getTrips()[0];
}
function renderDriverCabinet(){
  if(!els.driverTaskCard) return;
  const trip = getDriverTrip();
  if(!trip){
    els.driverTaskCard.innerHTML = '📭 <b>Немає активного рейсу.</b><br>Логіст має створити рейс у своєму кабінеті.';
    if(els.driverTtnCard){ els.driverTtnCard.classList.add('hidden'); els.driverTtnCard.innerHTML = '<p class="text-slate-400">ТТН зʼявиться після створення рейсу логістом.</p>'; }
  } else {
    ensureTtn(trip);
    const riskText = trip.margin < 0 ? '🔴 критичний ризик' : trip.margin < 15 ? '🟠 малий запас часу' : '🟢 запас достатній';
    els.driverTaskCard.innerHTML = `<b class="accent">Поточне завдання:</b> ${trip.mark} / ${trip.cls}, ${trip.volume} м³, рухливість ${trip.mobility}<br>🧪 Добавка: ${trip.chem}<br>🚛 Авто: ${trip.truck}<br>📍 Об’єкт: ${trip.object}<br>🏁 Адреса: ${trip.address}<br>🕒 Виїзд: ${trip.time}, дистанція ${trip.distance} км<br>⏱️ Живучість ${trip.life} хв, запас ${trip.margin} хв — ${riskText}<br>📌 Статус: <b>${trip.status}</b>`;
    if(els.driverTtnCard){ els.driverTtnCard.classList.add('hidden'); els.driverTtnCard.innerHTML = '<p class="text-slate-400">Натисни «Сформувати ТТН», щоб показати бланк.</p>'; }
  }
  const reports = getReports().filter(r => !trip || r.tripId === trip.id).slice(0,5);
  if(els.driverReports) els.driverReports.innerHTML = reports.length ? reports.map(r => `<article class="admin-item"><b>${r.time}</b> • ${r.status}<br><span class="text-slate-400">Осадка: ${r.slump}, t° суміші: ${r.temp}°C, коментар: ${r.comment || '—'}</span></article>`).join('') : '<p class="text-slate-400">Звіти водія поки порожні.</p>';
}
function esc(v){ return String(v ?? '—').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch])); }
function currentDateShort(){ return new Date().toLocaleDateString('uk-UA'); }
function ttnCargoRows(trip){
  const volume = Number(trip.volume || 1);
  const mass = Math.max(0.1, volume * 2.35).toFixed(2);
  const price = Math.round(volume * 3300);
  const vat = Math.round(price * 0.2);
  const total = price + vat;
  return [{
    name: `Бетонна суміш товарна ${trip.mark} / ${trip.cls}, рухливість ${trip.mobility}`,
    code: '3824', temp: 'звичайний', unit: 'м³', qty: volume.toFixed(1), price, total, docs: ensureTtn(trip).number, mass
  }];
}
function fullTtnHtml(trip, printable=false){
  const ttn = ensureTtn(trip);
  const date = trip.date ? String(trip.date).split(',')[0] : currentDateShort();
  const rows = ttnCargoRows(trip).map((r,i)=>`<tr><td>${i+1}</td><td>${esc(r.name)}</td><td>${r.code}</td><td>Бетон</td><td>${r.temp}</td><td>${r.unit}</td><td>${r.qty}</td><td>${r.price.toLocaleString('uk-UA')}</td><td>${r.total.toLocaleString('uk-UA')}</td><td>налив</td><td>${esc(r.docs)}<br>${date}</td><td>${r.mass}</td></tr>`).join('');
  const totalMass = ttnCargoRows(trip).reduce((a,r)=>a+Number(r.mass),0).toFixed(2);
  const opRows = [
    ['Завантаження', ttnCargoRows(trip)[0].mass, ttn.marks['Завантажено'] || '—', ttn.marks['В дорозі'] || '—', '', ''],
    ['В дорозі', ttnCargoRows(trip)[0].mass, ttn.marks['В дорозі'] || '—', ttn.marks['На об’єкті'] || '—', '', ''],
    ['Розвантаження', ttnCargoRows(trip)[0].mass, ttn.marks['На об’єкті'] || '—', ttn.marks['Розвантажено'] || '—', '', '']
  ].map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('');
  const logisticNote = ttnSteps().map(([k,l])=>`${l}: ${ttn.marks[k] || '—'}`).join(' • ');
  return `<div class="ttn-document ${printable?'ttn-printable':''}">
    <div class="ttn-topline"><span></span><span>Додаток 7<br>до Правил перевезень вантажів автомобільним транспортом в Україні</span></div>
    <h2>ТОВАРНО-ТРАНСПОРТНА НАКЛАДНА</h2>
    <div class="ttn-center">№ <u>${esc(ttn.number)}</u> від <u>${esc(date)} р.</u></div>
    <div class="ttn-form-grid two">
      <div><span>Дата складання:</span> <u>${esc(date)}</u></div><div class="right">Форма № 1-ТН</div>
      <div><span>Місце складання:</span> <u>Бетонний завод / БСУ</u></div><div><span>Вид перевезень</span> <u>перевезення вантажу</u></div>
      <div><span>Автомобіль</span> <u>${esc(trip.truck)}</u><small>марка, модель, тип, реєстраційний номер</small></div>
      <div><span>Причіп/напівпричіп</span> <u>—</u><small>марка, модель, тип, реєстраційний номер</small></div>
    </div>
    <div class="ttn-line"><b>Автомобільний перевізник</b><u>ТОВ «Concrete Optimizer», код ЄДРПОУ 12345678</u></div>
    <div class="ttn-line"><b>Водій</b><u>${esc(trip.driver)}, посвідчення водія</u></div>
    <div class="ttn-line"><b>Вантажовідправник</b><u>Бетонний завод / БСУ</u></div>
    <div class="ttn-line"><b>Вантажоодержувач</b><u>${esc(trip.object)}</u></div>
    <div class="ttn-form-grid two">
      <div><span>Пункт навантаження</span> <u>БСУ, склад інертних матеріалів</u></div>
      <div><span>Пункт розвантаження</span> <u>${esc(trip.address)}</u></div>
      <div><span>Кількість місць</span> <u>1 автобетонозмішувач</u></div>
      <div><span>Масою брутто</span> <u>${totalMass} т</u></div>
    </div>
    <h3>ВІДОМОСТІ ПРО ВАНТАЖ</h3>
    <table class="ttn-table"><thead><tr><th>№ з/п</th><th>Найменування вантажу</th><th>Код</th><th>Вид товару</th><th>Температурний режим</th><th>Од. вим.</th><th>Кількість</th><th>Ціна без ПДВ</th><th>Загальна сума з ПДВ</th><th>Вид пакування</th><th>Документи</th><th>Маса брутто, т</th></tr></thead><tbody>${rows}<tr><td colspan="6"><b>Всього:</b></td><td>${esc(trip.volume)}</td><td></td><td></td><td></td><td></td><td>${totalMass}</td></tr></tbody></table>
    <div class="ttn-signs"><div>Здав: ______________________<br><small>відповідальна особа вантажовідправника</small></div><div>Прийняв: ______________________<br><small>відповідальна особа вантажоодержувача</small></div></div>
    <h3>ВАНТАЖНО-РОЗВАНТАЖУВАЛЬНІ ОПЕРАЦІЇ</h3>
    <table class="ttn-table ops"><thead><tr><th>Операція</th><th>Маса брутто, т</th><th>Час прибуття</th><th>Час вибуття</th><th>Простою</th><th>Підпис відповідальної особи</th></tr></thead><tbody>${opRows}</tbody></table>
    <div class="ttn-note">* Для бетонної суміші додатково контролюється рухливість, температура, час транспортування та живучість. Для марок вище М500 потрібен посилений контроль втрати рухливості.</div>
  </div>`;
}
function renderDriverTtn(trip){
  if(!els.driverTtnCard) return;
  ensureTtn(trip);
  els.driverTtnCard.classList.remove('hidden');
  els.driverTtnCard.innerHTML = fullTtnHtml(trip, false);
}
function generateDriverTtn(){
  const trip = getDriverTrip();
  if(!trip) return alert('Немає активного рейсу для формування ТТН.');
  renderDriverTtn(trip);
}
function updateDriverStatus(status){
  const trip = getDriverTrip(); if(!trip) return alert('Немає активного рейсу.');
  const stamp = nowStamp();
  const trips = getTrips().map(t => {
    if(t.id !== trip.id) return t;
    const updated = {...t, status};
    ensureTtn(updated);
    updated.ttn.marks[status] = updated.ttn.marks[status] || stamp;
    updated.ttn.sentToLogist.push({status, time: updated.ttn.marks[status]});
    addLogistNotification(updated, status, true);
    return updated;
  });
  setTrips(trips); renderDriverCabinet(); renderTrips(); alert(`Статус «${status}» записано в ТТН і відправлено логісту.`);
}
function saveDriverReport(){
  const trip = getDriverTrip(); if(!trip) return alert('Немає активного рейсу.');
  addLogistNotification(trip, trip.status, false);
  $('driverComment').value = ''; renderDriverCabinet(); renderLiveReports(); alert('Звіт відправлено логісту.');
}
function renderLiveReports(){
  if(!els.driverLiveReports) return;
  const reports = getReports().slice(0,8);
  els.driverLiveReports.innerHTML = reports.length ? reports.map(r => `<div class="admin-item"><b>🚛 ${r.driver}</b> • ${r.time}<br>Статус: ${r.status}, осадка ${r.slump}, t° ${r.temp}°C<br><span class="text-slate-400">${r.comment || 'Без коментаря'}</span></div>`).join('') : '<p class="text-slate-400">Онлайн-звітів від водіїв ще немає.</p>';
}
function renderLogistTtnList(){
  if(!els.logistTtnList) return;
  const trips = getTrips();
  els.logistTtnList.innerHTML = trips.length ? trips.slice(0,8).map(t => ttnCompactHtml(t)).join('') : '<p class="text-slate-400">ТТН ще немає. Створи рейс.</p>';
}
function ttnCompactHtml(t){
  ensureTtn(t);
  const marks = ttnSteps().map(([key,label]) => `<div class="ttn-step"><span>${label}</span><b>${t.ttn.marks[key] || '—'}</b></div>`).join('');
  return `<article class="admin-item"><div class="flex justify-between gap-3"><b>${t.ttn.number}</b><span class="pill">${t.status}</span></div><div class="text-slate-400">${t.driver} • ${t.truck} • ${t.object}</div><div class="ttn-grid">${marks}</div><button class="btn-secondary text-xs mt-3" onclick="showLogistTtn(${t.id})">Відкрити повну ТТН</button></article>`;
}
window.showLogistTtn = (id) => {
  const trip = getTrips().find(t=>t.id===id); if(!trip) return;
  const win = window.open('', '_blank');
  win.document.write(`<html><head><title>${ensureTtn(trip).number}</title><link href="style.css" rel="stylesheet"><style>body{background:white;padding:16px}.ttn-document{box-shadow:none;border:0;margin:0;max-width:none}</style></head><body>${fullTtnHtml(trip,true)}</body></html>`);
  win.document.close();
};
function printDriverTtn(){
  const trip = getDriverTrip(); if(!trip) return alert('Немає ТТН для друку.');
  const win = window.open('', '_blank');
  win.document.write(`<html><head><title>${ensureTtn(trip).number}</title><link href="style.css" rel="stylesheet"><style>body{background:white;padding:10px}.ttn-document{box-shadow:none;border:0;margin:0;max-width:none}@media print{body{padding:0}.ttn-document{font-size:10px}}</style></head><body>${fullTtnHtml(trip,true)}<script>window.onload=()=>window.print()<\/script></body></html>`);
  win.document.close();
}

init();



function renderDashboard(){
  const trips = (typeof getTrips === 'function') ? getTrips() : [];
  const riskTrips = trips.filter(t => Number(t.timeLeft || 0) < 15 || ['Затримка','Ризик'].includes(t.status)).length;
  const bzvData = (typeof getBzvV30 === 'function') ? getBzvV30() : null;
  const silosSource = Array.isArray(bzvData?.silos)
    ? bzvData.silos
    : (Array.isArray(bzvData) ? bzvData : (typeof bzvSilos !== 'undefined' && Array.isArray(bzvSilos) ? bzvSilos : []));
  const cement = silosSource.reduce((sum,x)=>sum+Number(x.amount ?? x.currentAmount ?? 0),0);
  const set=(id,val)=>{ const el=$(id); if(el) el.textContent=val; };
  const html=(id,val)=>{ const el=$(id); if(el) el.innerHTML=val; };

  if(state && state.recipe){
    set('dashCurrentMix', `${state.recipe.mark} / ${state.mobilityId}`);
    set('dashCurrentDetails', `${state.volume.toFixed(1)} м³ • ${state.cementType.short} • ${state.admixture.maker}`);
    const deliveryOk = state.transport.margin >= 15 ? 'Норма' : state.transport.margin >= 0 ? 'Контроль' : 'Ризик';
    set('dashDeliveryState', deliveryOk);
    set('dashDeliveryDetails', `запас ${state.transport.margin.toFixed(0)} хв • ${state.transport.total.toFixed(0)} хв у дорозі`);
    set('dashCostM3', money(state.costM3) + ' грн');
    set('dashCostTotal', money(state.cost) + ' грн за заміс');
  }
  set('dashCement', cement ? cement.toFixed(1)+' т' : '—');

  const queue = trips.length ? trips.slice(0,6).map(t=>{
    const left = Number(t.timeLeft ?? state?.transport?.margin ?? 0);
    const cls = left < 0 ? 'text-red-400' : left < 15 ? 'text-orange-300' : 'text-emerald-400';
    return `<div class="admin-item"><div class="flex justify-between gap-3"><b>${t.object || 'Об’єкт'}</b><span class="pill">${t.status || 'План'}</span></div><span class="text-slate-400">${t.driver || 'driver'} • ${t.truck || 'авто'} • ${t.mark || state?.recipe?.mark || 'M300'}</span><br><b class="${cls}">Запас доставки: ${left.toFixed(0)} хв</b></div>`;
  }).join('') : '<p class="subtitle">Рейсів ще немає. Логіст може створити рейс з поточного замісу.</p>';
  html('dashLiveQueue', queue);

  const actions = [];
  if(state?.recipe && parseInt(state.recipe.mark.replace('M','')) >= 500) actions.push('⚠️ Для М500+ контролювати час доставки і не допускати простою на об’єкті.');
  if(state?.transport?.margin < 0) actions.push('🔴 Змінити маршрут/хімію або зменшити очікування — є ризик втрати рухливості.');
  else if(state?.transport?.margin < 15) actions.push('🟠 Попередити водія і лабораторію: запас часу малий.');
  else actions.push('🟢 Поточний заміс можна відвантажувати за заданим маршрутом.');
  if(cement && cement < 40) actions.push('📦 Перевірити залишки цементу в силосах.');
  actions.push('🧾 Після завантаження сформувати ТТН і відправити статус логісту.');
  html('dashActionPlan', actions.join('<br>'));

  if(typeof getBzvV30 === 'function'){
    const b=getBzvV30();
    html('dashBzvMini', `Остання синхронізація: <b>${b.lastSync}</b><br>Пісок: ${b.sandMoisture}% • Щебінь: ${b.stoneMoisture}%<br>Активний заміс: ${b.batchNo}`);
  }
  html('dashQualityMini', `Прогноз міцності: <b>${state?.strength || '—'} МПа</b><br>Живучість: <b>${state?.life || '—'} хв</b><br>Ризик: <b>${state?.risk || '—'}</b>`);
  html('mockNotifications', '• Оновлено показники оптимізатора.<br>• Перевірено запас часу доставки.<br>• Сформовано короткі дії для логіста.');
}
function getLab(){ return JSON.parse(localStorage.getItem('labRecords') || '[]'); }
function saveLabRecord(){
  const rec={date:new Date().toLocaleString('uk-UA'), mark:$('labMark')?.value||'M350', slump:$('labSlump')?.value||'—', d7:$('lab7')?.value||'—', d28:$('lab28')?.value||'—'};
  const list=getLab(); list.unshift(rec); localStorage.setItem('labRecords', JSON.stringify(list)); renderLab();
}
function renderLab(){
  const list=getLab(); const el=$('labList'); if(!el) return;
  el.innerHTML = list.length ? list.map(r=>`<div class="bg-slate-950/75 border border-slate-800 rounded-2xl p-4 text-sm">📌 ${r.date}: <b>${r.mark}</b>, осадка ${r.slump} см, 7 діб — ${r.d7} МПа, 28 діб — ${r.d28} МПа</div>`).join('') : '<p class="subtitle">Записів лабораторії ще немає.</p>';
}
function renderObjects(){
  const rows=[['Монолітна плита','м. Бурштин, будмайданчик','42 м³','M350, M400','7'],['Фундамент складу','м. Івано-Франківськ','65 м³','M300','11'],['Колони виробничого цеху','м. Калуш','18 м³','M500','3']];
  const el=$('objectsTable'); if(el) el.innerHTML=rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('');
}
function renderFleet(){
  const fleet=[['ВС 1234 АА','9 м³','справний','ТО через 1200 км'],['АТ 5678 ВК','7 м³','потребує огляду','заміна масла'],['ВХ 9087 СЕ','10 м³','у ремонті','гідравліка барабана']];
  const fl=$('fleetList'); if(fl) fl.innerHTML=fleet.map(x=>`<div class="bg-slate-950/75 border border-slate-800 rounded-2xl p-4 text-sm"><b>${x[0]}</b> • ${x[1]}<br><span class="text-slate-400">${x[2]} — ${x[3]}</span></div>`).join('');
  const tl=$('tomorrowList'); if(tl) tl.innerHTML=['driver — ВС 1234 АА','Петренко Іван — АТ 5678 ВК','Василенко Олег — резерв'].map(x=>`<div class="bg-slate-950/75 border border-slate-800 rounded-2xl p-4 text-sm">✅ ${x}</div>`).join('');
}
function renderStorage(){
  const materials=[['Цемент CEM I 42.5R','65 т','Силос №1'],['Цемент CEM II/A-S 42.5N','48 т','Силос №2'],['Пісок митий','210 т','Бункер піску'],['Щебінь 5–20','330 т','Бункер щебеню']];
  const el=$('storageCards'); if(el) el.innerHTML=materials.map(m=>`<article class="metric"><span>${m[0]}</span><b>${m[1]}</b><small>${m[2]}</small></article>`).join('');
}
