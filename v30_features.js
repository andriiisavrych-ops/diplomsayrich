
const q = (id) => document.getElementById(id);
const lsGet = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch(e) { return fallback; }
};
const lsSet = (key, value) => localStorage.setItem(key, JSON.stringify(value));
const safeRole = () => (typeof currentRole === 'function' ? currentRole() : 'guest');
const canAdmin = () => safeRole() === 'admin';
const canMechanic = () => ['admin','mechanic'].includes(safeRole());
const canLogist = () => ['admin','logist'].includes(safeRole());
const canLab = () => ['admin','logist'].includes(safeRole());

const demoVehicles = [
  {id:1, plate:'ВС 1234 АА', model:'MAN TGS 32.400', mixer:'9 м³', status:'Справний', mileage:284000, service:'ТО через 1200 км', fuel:'32 л/100км'},
  {id:2, plate:'АТ 5678 ВК', model:'Mercedes Arocs 4142', mixer:'10 м³', status:'Потребує огляду', mileage:319500, service:'Заміна масла', fuel:'34 л/100км'},
  {id:3, plate:'ВХ 9087 СЕ', model:'DAF CF 85', mixer:'7 м³', status:'У ремонті', mileage:401200, service:'Гідравліка барабана', fuel:'30 л/100км'}
];
const demoDrivers = [
  {id:1, name:'driver', phone:'+380 00 000 00 00', category:'C', status:'Працює'},
  {id:2, name:'Іван Петренко', phone:'+380 67 111 22 33', category:'C, CE', status:'Працює'},
  {id:3, name:'Олег Савчук', phone:'+380 95 444 55 66', category:'C', status:'Резерв'}
];
const demoSchedule = [
  {id:1, driver:'driver', vehicle:'ВС 1234 АА', shift:'08:00–17:00', note:'Основний рейс'},
  {id:2, driver:'Іван Петренко', vehicle:'АТ 5678 ВК', shift:'09:00–18:00', note:'Підміна'},
  {id:3, driver:'Олег Савчук', vehicle:'Резерв', shift:'за викликом', note:'Резервний водій'}
];
const demoObjects = [
  {id:1, name:'Монолітна плита, секція А', address:'м. Бурштин, будмайданчик №1', customer:'ТОВ «Будмонтаж»', volume:42, marks:'M350, M400', trips:7, status:'Виконується'},
  {id:2, name:'Фундамент складу', address:'м. Івано-Франківськ, промзона', customer:'ПП «Логістик Захід»', volume:65, marks:'M300', trips:11, status:'Закрито'},
  {id:3, name:'Колони виробничого цеху', address:'м. Калуш, вул. Промислова', customer:'ТОВ «Карпатбуд»', volume:18, marks:'M500', trips:3, status:'Планується'}
];
const demoMaterials = [
  {id:1, name:'Цемент CEM I 42.5R / ПЦ І-500', group:'Цемент', unit:'т', qty:65, min:20, place:'Силос №1', price:4950},
  {id:2, name:'Цемент CEM II/A-S 42.5N / ПЦ ІІ-400', group:'Цемент', unit:'т', qty:48, min:18, place:'Силос №2', price:4200},
  {id:3, name:'Сульфатостійкий цемент 400', group:'Цемент', unit:'т', qty:22, min:10, place:'Силос №3', price:4700},
  {id:4, name:'Пісок митий 0–2 мм', group:'Інертні', unit:'т', qty:210, min:60, place:'Бункер піску', price:550},
  {id:5, name:'Щебінь гранітний 5–20 мм', group:'Інертні', unit:'т', qty:330, min:80, place:'Бункер щебеню №1', price:900},
  {id:6, name:'Щебінь 20–40 мм', group:'Інертні', unit:'т', qty:145, min:45, place:'Бункер щебеню №2', price:850},
  {id:7, name:'Вода технічна', group:'Вода', unit:'м³', qty:74, min:20, place:'Резервуар', price:35},
  {id:8, name:'Sika ViscoCrete-5-600 N', group:'Хімія', unit:'кг', qty:480, min:80, place:'Склад хімії', price:95},
  {id:9, name:'MasterGlenium 51', group:'Хімія', unit:'кг', qty:320, min:60, place:'Склад хімії', price:98},
  {id:10, name:'Протиморозна добавка', group:'Хімія', unit:'кг', qty:180, min:50, place:'Склад хімії', price:110}
];
const demoLab = [
  {id:1, date:'28.05.2026', batch:'B-1024', mark:'M350', slump:'16', temp:'23', d7:'25.1', d28:'36.8', result:'Відповідає'},
  {id:2, date:'27.05.2026', batch:'B-1018', mark:'M500', slump:'14', temp:'25', d7:'39.4', d28:'52.2', result:'Відповідає'},
  {id:3, date:'26.05.2026', batch:'B-1007', mark:'M300', slump:'12', temp:'22', d7:'20.8', d28:'31.5', result:'Відповідає'}
];
const demoBzv = {
  lastSync:'28.05.2026, 09:42:15', mixer:'Готовий', batchNo:'B-1024', operator:'Оператор БЗВ',
  sandMoisture:4.6, stoneMoisture:1.4, sandBunker:76, stoneBunker:82, waterTank:68,
  silos:[
    {name:'Силос №1', cement:'CEM I 42.5R / ПЦ І-500', capacity:80, amount:65},
    {name:'Силос №2', cement:'CEM II/A-S 42.5N / ПЦ ІІ-400', capacity:70, amount:48},
    {name:'Силос №3', cement:'Сульфатостійкий ПЦ 400', capacity:50, amount:22},
    {name:'Силос №4', cement:'Білий цемент ПЦБ 500', capacity:35, amount:11}
  ],
  errors:['Помилок немає', 'Датчик вологості піску: OK', 'Шнек силоса №2: OK']
};

function ensureData(key, demo){ const data = lsGet(key, null); if(!data || (Array.isArray(data) && !data.length)){ lsSet(key, demo); return demo; } return data; }
function getVehicles(){ return ensureData('v30Vehicles', demoVehicles); }
function setVehicles(v){ lsSet('v30Vehicles', v); }
function getDrivers(){ return ensureData('v30Drivers', demoDrivers); }
function setDrivers(v){ lsSet('v30Drivers', v); }
function getSchedule(){ return ensureData('v30Schedule', demoSchedule); }
function setSchedule(v){ lsSet('v30Schedule', v); }
function getObjects(){ return ensureData('v30Objects', demoObjects); }
function setObjects(v){ lsSet('v30Objects', v); }
function getMaterials(){ return ensureData('v30Materials', demoMaterials); }
function setMaterials(v){ lsSet('v30Materials', v); }
function getLabV30(){ return ensureData('labRecordsV30', demoLab); }
function setLabV30(v){ lsSet('labRecordsV30', v); }
function getBzvV30(){
  const data = lsGet('bzvSyncStateV30', demoBzv);
  if(!data || typeof data !== 'object' || !Array.isArray(data.silos)){
    lsSet('bzvSyncStateV30', demoBzv);
    return JSON.parse(JSON.stringify(demoBzv));
  }
  return data;
}
function setBzvV30(v){ lsSet('bzvSyncStateV30', v); }

function injectPanelsV30(){
  const fleetPanel = q('panel-fleet');
  if(fleetPanel){ fleetPanel.innerHTML = `
    <h2 class="title">🔧 Автопарк і графік на завтра</h2>
    <p class="subtitle mb-5">Механік і адміністратор можуть додавати авто, водіїв та формувати змінний графік на завтра.</p>
    <div class="grid xl:grid-cols-3 gap-5">
      <article class="admin-box xl:col-span-2"><div class="flex justify-between gap-3 items-center mb-3"><h3 class="font-black text-lg">🚚 Автопарк</h3><span class="pill">доступ: mechanic/admin</span></div><div id="fleetList" class="space-y-3"></div></article>
      <article class="admin-box"><h3 class="font-black text-lg mb-3">➕ Нове авто</h3>
        <div class="grid gap-3"><input id="newVehiclePlate" class="input" placeholder="Номер авто"><input id="newVehicleModel" class="input" placeholder="Модель"><input id="newVehicleMixer" class="input" placeholder="Обʼєм міксера, напр. 9 м³"><select id="newVehicleStatus" class="input"><option>Справний</option><option>Потребує огляду</option><option>У ремонті</option></select></div>
        <button id="addVehicleBtn" class="btn-primary mt-4 w-full">Додати авто</button>
      </article>
      <article class="admin-box"><h3 class="font-black text-lg mb-3">👷 Водії</h3><div id="driversList" class="space-y-3"></div></article>
      <article class="admin-box"><h3 class="font-black text-lg mb-3">➕ Новий водій</h3><div class="grid gap-3"><input id="newDriverName" class="input" placeholder="ПІБ або логін"><input id="newDriverPhone" class="input" placeholder="Телефон"><input id="newDriverCategory" class="input" placeholder="Категорія, напр. C, CE"></div><button id="addDriverBtn" class="btn-primary mt-4 w-full">Додати водія</button></article>
      <article class="admin-box"><h3 class="font-black text-lg mb-3">📅 Графік на завтра</h3><div id="tomorrowList" class="space-y-3"></div></article>
      <article class="admin-box xl:col-span-3"><h3 class="font-black text-lg mb-3">➕ Додати в графік</h3><div class="grid md:grid-cols-4 gap-3"><select id="scheduleDriver" class="input"></select><select id="scheduleVehicle" class="input"></select><input id="scheduleShift" class="input" value="08:00–17:00"><input id="scheduleNote" class="input" placeholder="Примітка"></div><button id="addScheduleBtn" class="btn-primary mt-4">Додати в графік</button></article>
    </div>`;
  }
  if(!q('panel-mechanic')){
    const admin = q('panel-admin');
    const sec = document.createElement('section');
    sec.id='panel-mechanic'; sec.className='panel card p-5 md:p-7 hidden';
    sec.innerHTML = `<h2 class="title">🧰 Кабінет механіка</h2><p class="subtitle mb-5">Робочий кабінет механіка: заявки водіїв, поломки, автопарк, водії та графік на завтра.</p><div class="grid xl:grid-cols-2 gap-5"><article class="admin-box"><h3 class="font-black text-lg mb-3">📝 Заявки водіїв</h3><div id="mechanicRequestsList" class="space-y-3"></div></article><article class="admin-box"><h3 class="font-black text-lg mb-3">🚚 Стан автопарку</h3><div id="mechanicFleetList" class="space-y-3"></div></article><article class="admin-box"><h3 class="font-black text-lg mb-3">👷 Водії</h3><div id="mechanicDriversList" class="space-y-3"></div></article><article class="admin-box"><h3 class="font-black text-lg mb-3">📅 Хто працює завтра</h3><div id="mechanicScheduleList" class="space-y-3"></div></article></div>`;
    admin?.parentNode?.insertBefore(sec, admin);
  }
  const lab = q('panel-lab');
  if(lab){ lab.innerHTML = `<h2 class="title">🧪 Лабораторія якості</h2><p class="subtitle mb-5">Журнал лабораторних випробувань: осадка конуса, температура, контрольні кубики 7/28 діб та висновок.</p><div class="grid md:grid-cols-4 xl:grid-cols-7 gap-3"><input id="labBatch" class="input" placeholder="№ замісу" value="B-1025"><input id="labMark" class="input" value="M350"><input id="labSlump" class="input" type="number" value="16" placeholder="Осадка, см"><input id="labTemp" class="input" type="number" value="23" placeholder="Температура"><input id="lab7" class="input" type="number" value="24" placeholder="7 діб"><input id="lab28" class="input" type="number" value="36" placeholder="28 діб"><select id="labResult" class="input"><option>Відповідає</option><option>Потребує перевірки</option><option>Не відповідає</option></select></div><button id="labSaveBtnV30" class="btn-primary mt-4">💾 Додати запис лабораторії</button><div id="labList" class="mt-5 space-y-3"></div>`; }
  const objects = q('panel-objects');
  if(objects){ objects.innerHTML = `<h2 class="title">🏗️ Архів об’єктів</h2><p class="subtitle mb-5">Логіст і адміністратор можуть додавати об'єкти, обсяг бетону, марки та кількість рейсів.</p><div class="admin-box mb-5"><h3 class="font-black text-lg mb-3">➕ Додати об’єкт</h3><div class="grid md:grid-cols-3 gap-3"><input id="objectName" class="input" placeholder="Назва обʼєкта"><input id="objectAddress" class="input" placeholder="Адреса"><input id="objectCustomer" class="input" placeholder="Замовник"><input id="objectVolume" class="input" type="number" placeholder="м³"><input id="objectMarks" class="input" placeholder="Марки бетону"><input id="objectTrips" class="input" type="number" placeholder="К-сть рейсів"><select id="objectStatus" class="input"><option>Планується</option><option>Виконується</option><option>Закрито</option></select></div><button id="addObjectBtn" class="btn-primary mt-4">Додати в архів</button></div><div class="overflow-x-auto"><table class="data-table"><thead><tr><th>Об’єкт</th><th>Адреса</th><th>Замовник</th><th>Обсяг</th><th>Марки</th><th>Рейси</th><th>Статус</th></tr></thead><tbody id="objectsTable"></tbody></table></div>`; }
  const storage = q('panel-storage');
  if(storage){ storage.innerHTML = `<h2 class="title">📦 Склад матеріалів</h2><p class="subtitle mb-5">Усі матеріали, які використовуються в рецептурі: цементи, пісок, щебінь, вода, хімічні добавки. Адмін може коригувати залишки.</p><div id="storageCards" class="grid md:grid-cols-2 xl:grid-cols-4 gap-4 mb-5"></div><div class="admin-box"><h3 class="font-black text-lg mb-3">✏️ Коригування складу</h3><div class="grid md:grid-cols-6 gap-3"><input id="matName" class="input md:col-span-2" placeholder="Матеріал"><select id="matGroup" class="input"><option>Цемент</option><option>Інертні</option><option>Вода</option><option>Хімія</option></select><input id="matQty" class="input" type="number" placeholder="К-сть"><input id="matUnit" class="input" value="т"><input id="matPlace" class="input" placeholder="Місце"></div><button id="addMaterialBtn" class="btn-primary mt-4">Додати матеріал</button><div class="overflow-x-auto mt-5"><table class="data-table"><thead><tr><th>Матеріал</th><th>Група</th><th>Залишок</th><th>Мін.</th><th>Місце</th><th>Ціна</th><th>Дія</th></tr></thead><tbody id="materialsTable"></tbody></table></div></div>`; }

}

function renderFleet(){
  const fleet = getVehicles(), drivers = getDrivers(), schedule = getSchedule();
  const fl = q('fleetList'); if(fl) fl.innerHTML = fleet.map(v=>`<div class="bg-slate-950/75 border border-slate-800 rounded-2xl p-4 text-sm"><div class="flex justify-between gap-3"><b>${v.plate}</b><span class="pill">${v.status}</span></div>${v.model} • ${v.mixer}<br><span class="text-slate-400">Пробіг: ${Number(v.mileage||0).toLocaleString('uk-UA')} км • ${v.service} • ${v.fuel}</span></div>`).join('');
  const dl = q('driversList'); if(dl) dl.innerHTML = drivers.map(d=>`<div class="bg-slate-950/75 border border-slate-800 rounded-2xl p-4 text-sm"><b>${d.name}</b> • ${d.category}<br><span class="text-slate-400">${d.phone} • ${d.status}</span></div>`).join('');
  const tl = q('tomorrowList'); if(tl) tl.innerHTML = schedule.map(s=>`<div class="bg-slate-950/75 border border-slate-800 rounded-2xl p-4 text-sm">✅ <b>${s.driver}</b> — ${s.vehicle}<br><span class="text-slate-400">${s.shift} • ${s.note}</span></div>`).join('');
  const sDriver = q('scheduleDriver'), sVehicle = q('scheduleVehicle');
  if(sDriver) sDriver.innerHTML = drivers.map(d=>`<option>${d.name}</option>`).join('');
  if(sVehicle) sVehicle.innerHTML = fleet.map(v=>`<option>${v.plate}</option>`).join('') + '<option>Резерв</option>';
  const mf=q('mechanicFleetList'); if(mf) mf.innerHTML = fl ? fl.innerHTML : '';
  const md=q('mechanicDriversList'); if(md) md.innerHTML = dl ? dl.innerHTML : '';
  const ms=q('mechanicScheduleList'); if(ms) ms.innerHTML = tl ? tl.innerHTML : '';
  const mr=q('mechanicRequestsList'); if(mr && typeof renderDriverRequests === 'function'){
    const reqs = lsGet('driverRequests', []);
    mr.innerHTML = reqs.length ? reqs.map(r=>`<div class="admin-item"><b>${r.type}</b> • ${r.driver}<br>${r.start}–${r.end} • ${r.truck || 'без авто'}<br><span class="text-slate-400">${r.text}</span><br><span class="pill">${r.status}</span></div>`).join('') : '<p class="subtitle">Заявок ще немає.</p>';
  }
}

function addVehicle(){ if(!canMechanic()) return alert('Додавати авто може mechanic або admin'); const list=getVehicles(); list.unshift({id:Date.now(), plate:q('newVehiclePlate')?.value||'Новий номер', model:q('newVehicleModel')?.value||'Автобетонозмішувач', mixer:q('newVehicleMixer')?.value||'9 м³', status:q('newVehicleStatus')?.value||'Справний', mileage:0, service:'ТО не призначено', fuel:'—'}); setVehicles(list); renderFleet(); }
function addDriverV30(){ if(!canMechanic()) return alert('Додавати водіїв може mechanic або admin'); const list=getDrivers(); list.unshift({id:Date.now(), name:q('newDriverName')?.value||'Новий водій', phone:q('newDriverPhone')?.value||'—', category:q('newDriverCategory')?.value||'C', status:'Працює'}); setDrivers(list); renderFleet(); }
function addSchedule(){ if(!canMechanic()) return alert('Графік формує mechanic або admin'); const list=getSchedule(); list.unshift({id:Date.now(), driver:q('scheduleDriver')?.value||'driver', vehicle:q('scheduleVehicle')?.value||'Резерв', shift:q('scheduleShift')?.value||'08:00–17:00', note:q('scheduleNote')?.value||'—'}); setSchedule(list); renderFleet(); }

function renderObjects(){
  const el=q('objectsTable'); if(!el) return; const rows=getObjects();
  el.innerHTML = rows.map(r=>`<tr><td>${r.name}</td><td>${r.address}</td><td>${r.customer}</td><td>${r.volume} м³</td><td>${r.marks}</td><td>${r.trips}</td><td>${r.status}</td></tr>`).join('');
}
function addObjectV30(){ if(!canLogist()) return alert('Об’єкти додає логіст або адмін'); const list=getObjects(); list.unshift({id:Date.now(), name:q('objectName')?.value||'Новий обʼєкт', address:q('objectAddress')?.value||'—', customer:q('objectCustomer')?.value||'—', volume:q('objectVolume')?.value||0, marks:q('objectMarks')?.value||state?.recipe?.mark||'M300', trips:q('objectTrips')?.value||0, status:q('objectStatus')?.value||'Планується'}); setObjects(list); renderObjects(); }

function renderStorage(){
  const mats=getMaterials();
  const cards=q('storageCards'); if(cards){ const groups=['Цемент','Інертні','Вода','Хімія']; cards.innerHTML = groups.map(g=>{ const sum=mats.filter(m=>m.group===g).reduce((a,m)=>a+Number(m.qty||0),0); const unit=mats.find(m=>m.group===g)?.unit||'од.'; return `<article class="metric"><span>${g}</span><b>${sum.toFixed(1)} ${unit}</b><small>${mats.filter(m=>m.group===g).length} позицій</small></article>`; }).join(''); }
  const table=q('materialsTable'); if(table){ table.innerHTML = mats.map(m=>{ const low=Number(m.qty)<=Number(m.min); return `<tr><td>${m.name}</td><td>${m.group}</td><td class="${low?'text-red-400 font-bold':'text-emerald-400'}">${m.qty} ${m.unit}</td><td>${m.min} ${m.unit}</td><td>${m.place}</td><td>${Number(m.price||0).toLocaleString('uk-UA')} грн</td><td>${canAdmin()?`<button class="btn-secondary text-xs" onclick="adjustMaterial(${m.id})">+10</button>`:'—'}</td></tr>`; }).join(''); }
}
function addMaterialV30(){ if(!canAdmin()) return alert('Склад коригує адміністратор'); const list=getMaterials(); list.unshift({id:Date.now(), name:q('matName')?.value||'Новий матеріал', group:q('matGroup')?.value||'Інертні', unit:q('matUnit')?.value||'т', qty:Number(q('matQty')?.value||0), min:10, place:q('matPlace')?.value||'Склад', price:0}); setMaterials(list); renderStorage(); }
window.adjustMaterial = function(id){ if(!canAdmin()) return; const list=getMaterials().map(m=>m.id===id?{...m, qty:Number(m.qty)+10}:m); setMaterials(list); renderStorage(); };

function renderLab(){
  const el=q('labList'); if(!el) return; const list=getLabV30();
  el.innerHTML = list.map(r=>`<div class="bg-slate-950/75 border border-slate-800 rounded-2xl p-4 text-sm"><div class="flex justify-between gap-3"><b>Заміс ${r.batch} • ${r.mark}</b><span class="pill">${r.result}</span></div>${r.date}: осадка ${r.slump} см, температура ${r.temp}°C, 7 діб — ${r.d7} МПа, 28 діб — ${r.d28} МПа</div>`).join('');
}
function saveLabRecordV30(){ if(!canLab()) return alert('Лабораторію веде логіст або адмін'); const list=getLabV30(); list.unshift({id:Date.now(), date:new Date().toLocaleDateString('uk-UA'), batch:q('labBatch')?.value||'B-new', mark:q('labMark')?.value||'M350', slump:q('labSlump')?.value||'—', temp:q('labTemp')?.value||'—', d7:q('lab7')?.value||'—', d28:q('lab28')?.value||'—', result:q('labResult')?.value||'Відповідає'}); setLabV30(list); renderLab(); }

function renderBzvStatus(){
  const b=getBzvV30();
  const status=q('bzvStatus'); if(status){ status.innerHTML = `
    <article class="metric"><span>Стан змішувача</span><b>${b.mixer}</b><small>активний заміс ${b.batchNo}</small></article>
    <article class="metric"><span>Вологість піску</span><b>${b.sandMoisture}%</b><small>передається в оптимізатор</small></article>
    <article class="metric"><span>Вологість щебеню</span><b>${b.stoneMoisture}%</b><small>автокорекція води</small></article>
    <article class="metric"><span>Резервуар води</span><b>${b.waterTank}%</b><small>оператор: ${b.operator}</small></article>`; }
  const log=q('bzvLog'); if(log){ log.innerHTML = `<div class="admin-item"><b>Остання синхронізація:</b> ${b.lastSync}<br>Пісок: ${b.sandBunker}% • Щебінь: ${b.stoneBunker}% • Останній заміс: ${b.batchNo}<br>${b.errors.map(x=>'• '+x).join('<br>')}</div>`; }
  const sil=q('bzvSilos'); if(sil){ const silos = Array.isArray(b.silos) ? b.silos : []; const rows=silos.map(s=>{ const capacity = Number(s.capacity || s.maxCapacity || 0); const amount = Number(s.amount || s.currentAmount || 0); const pct=capacity ? Math.round(amount/capacity*100) : 0; return `<tr><td>${s.name || ('Силос №'+(s.id||''))}</td><td>${s.cement || s.cementType || 'Цемент'}</td><td>${capacity} т</td><td class="${pct<25?'text-red-400 font-bold':'text-emerald-400'}">${amount} т</td><td><div class="bar"><span style="width:${pct}%"></span></div>${pct}%</td></tr>`; }).join(''); sil.innerHTML = `<h3 class="font-black text-lg mb-3">🧱 Силоси цементу БЗВ</h3><table class="data-table"><thead><tr><th>Силос</th><th>Тип цементу</th><th>Місткість</th><th>Залишок</th><th>Заповнення</th></tr></thead><tbody>${rows}</tbody></table>`; }
}
function syncBzvV30(){ const b=getBzvV30(); b.lastSync=new Date().toLocaleString('uk-UA'); b.sandMoisture=(3.5+Math.random()*2.5).toFixed(1); b.stoneMoisture=(1+Math.random()*1.2).toFixed(1); b.waterTank=Math.round(55+Math.random()*35); b.batchNo='B-'+Math.floor(1000+Math.random()*900); b.silos=(Array.isArray(b.silos) ? b.silos : demoBzv.silos).map(s=>({...s, amount:Math.max(0, Number(s.amount ?? s.currentAmount ?? 0)-(Math.random()*2)).toFixed(1)})); setBzvV30(b); if(q('sandMoisture')) q('sandMoisture').value=b.sandMoisture; if(q('stoneMoisture')) q('stoneMoisture').value=b.stoneMoisture; if(typeof calculate==='function') calculate(); renderBzvStatus(); alert('Дані з БЗВ синхронізовано і передано в оптимізатор.'); }

function addTransportExtra(){
  const panel=q('panel-transport');
  if(!panel || q('transportExtra')) return;
  panel.insertAdjacentHTML('beforeend', `<div id="transportExtra" class="grid xl:grid-cols-2 gap-5 mt-5"><article class="admin-box"><h3 class="font-black text-lg mb-3">🗺️ Карта маршруту / імітація GPS</h3><div class="route-map"><div class="pin start">БЗВ</div><div class="route-line"></div><div class="pin finish">Обʼєкт</div><div class="truck-dot">🚚</div></div><p class="text-sm text-slate-400 mt-3">У прототипі GPS імітується. У реальному проєкті це можна підключити через API карти або координати телефона водія.</p></article><article class="admin-box"><h3 class="font-black text-lg mb-3">🚦 Контроль доставки</h3><div class="text-sm leading-7">• система порівнює час доставки з живучістю суміші;<br>• для М500+ автоматично підвищується ризик;<br>• логіст бачить статус рейсу і ТТН;<br>• водій фіксує часи: завантажено, в дорозі, на об’єкті, розвантажено.</div></article></div>`);
}

function bindV30(){
  injectPanelsV30();
  document.addEventListener('click', (e)=>{
    if(e.target?.id==='addVehicleBtn') addVehicle();
    if(e.target?.id==='addDriverBtn') addDriverV30();
    if(e.target?.id==='addScheduleBtn') addSchedule();
    if(e.target?.id==='addObjectBtn') addObjectV30();
    if(e.target?.id==='addMaterialBtn') addMaterialV30();
    if(e.target?.id==='labSaveBtnV30') saveLabRecordV30();
    if(e.target?.id==='bzvSyncBtn') syncBzvV30();
    if(e.target?.id==='dashboardRefreshBtn' && typeof renderDashboard==='function') { calculate(); renderDashboard(); }
  });
  renderFleet(); renderObjects(); renderStorage(); renderLab(); renderBzvStatus(); addTransportExtra(); if(typeof renderDashboard==='function') renderDashboard();
}

bindV30();
