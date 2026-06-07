const mobilityOptions = {
  P1: { label: 'П1 / S1 — жорстка, 1–4 см', waterDelta: -12, retentionDelta: 10, slump: 1 },
  P2: { label: 'П2 / S2 — малорухлива, 5–9 см', waterDelta: -6, retentionDelta: 5, slump: 2 },
  P3: { label: 'П3 / S3 — універсальна, 10–15 см', waterDelta: 0, retentionDelta: 0, slump: 3 },
  P4: { label: 'П4 / S4 — пластична/насосна, 16–20 см', waterDelta: 8, retentionDelta: -8, slump: 4 },
  P5: { label: 'П5 / S5 — литі суміші, 21+ см', waterDelta: 15, retentionDelta: -15, slump: 5 }
};

const recipes = [
  { mark:'M100', cls:'C7.5/10', title:'Підготовчі роботи, підбетонка', cement:180, sand:780, stone:1180, water:170, target:10, baseLife:110, risk:'низький' },
  { mark:'M150', cls:'C10/12.5', title:'Стяжки, доріжки, легкі конструкції', cement:220, sand:760, stone:1160, water:175, target:13, baseLife:105, risk:'низький' },
  { mark:'M200', cls:'C12/15', title:'Фундаменти невеликих споруд', cement:260, sand:730, stone:1130, water:180, target:18, baseLife:100, risk:'низький' },
  { mark:'M250', cls:'C16/20', title:'Плити, сходи, монолітні ділянки', cement:300, sand:705, stone:1110, water:185, target:22, baseLife:95, risk:'середній' },
  { mark:'M300', cls:'C20/25', title:'Універсальний конструкційний бетон', cement:340, sand:680, stone:1080, water:190, target:28, baseLife:90, risk:'середній' },
  { mark:'M350', cls:'C25/30', title:'Колони, балки, відповідальні конструкції', cement:380, sand:650, stone:1060, water:190, target:33, baseLife:82, risk:'середній' },
  { mark:'M400', cls:'C30/37', title:'Високонавантажені монолітні елементи', cement:430, sand:620, stone:1040, water:185, target:38, baseLife:75, risk:'підвищений' },
  { mark:'M450', cls:'C35/45', title:'Гідротехнічні та промислові конструкції', cement:470, sand:595, stone:1020, water:180, target:43, baseLife:65, risk:'підвищений' },
  { mark:'M500', cls:'C40/50', title:'Високоміцні відповідальні конструкції', cement:520, sand:560, stone:1000, water:170, target:50, baseLife:48, risk:'високий' },
  { mark:'M550', cls:'C45/55', title:'Високоміцні вузли та спецконструкції', cement:555, sand:540, stone:980, water:165, target:55, baseLife:42, risk:'високий' },
  { mark:'M600', cls:'C50/60', title:'Мости, спецбетон, промислові елементи', cement:590, sand:520, stone:960, water:160, target:60, baseLife:36, risk:'критичний' },
  { mark:'M700', cls:'C55/67', title:'Особливо відповідальні конструкції', cement:650, sand:490, stone:930, water:155, target:70, baseLife:30, risk:'критичний' },
  { mark:'M800', cls:'C60/75', title:'Спеціальний високоміцний бетон', cement:710, sand:460, stone:900, water:150, target:80, baseLife:24, risk:'критичний' }
];

const admixtures = [
  { id:'none', maker:'Без добавки', name:'Базова рецептура без хімії', dosage:'0%', type:'—', waterReduce:0, slumpGain:0, retentionBonus:0, early:0, costDose:0, note:'Підходить лише для невисоких марок і короткої доставки.' },
  { id:'sika-5-600', maker:'Sika', name:'Sika ViscoCrete-5-600 N', dosage:'0.4–1.2% від цементу', type:'PCE суперпластифікатор', waterReduce:18, slumpGain:1, retentionBonus:28, early:3, costDose:0.008, note:'Зменшує водопотребу, підвищує рухливість і добре підходить для М400–М600.' },
  { id:'sika-20he', maker:'Sika', name:'Sika ViscoCrete-20 HE', dosage:'0.5–1.5% від цементу', type:'високоефективний PCE', waterReduce:22, slumpGain:2, retentionBonus:22, early:7, costDose:0.010, note:'Сильний приріст ранньої міцності, але для М500+ треба контролювати швидку втрату рухливості.' },
  { id:'master-glenium-51', maker:'Master Builders Solutions', name:'MasterGlenium 51', dosage:'0.5–1.4% від цементу', type:'суперпластифікатор нової генерації', waterReduce:20, slumpGain:2, retentionBonus:35, early:4, costDose:0.009, note:'Добре працює для насосної подачі та рухливості П4.' },
  { id:'master-sure-1008', maker:'Master Builders Solutions', name:'MasterSure 1008', dosage:'0.6–1.6% від цементу', type:'збереження рухливості', waterReduce:14, slumpGain:1, retentionBonus:70, early:1, costDose:0.010, note:'Корисний при дальньому транспортуванні та в спеку.' },
  { id:'mapei-dynamon-sr3', maker:'Mapei', name:'Dynamon SR3', dosage:'0.6–1.5% від цементу', type:'акриловий суперпластифікатор', waterReduce:19, slumpGain:2, retentionBonus:45, early:3, costDose:0.009, note:'Баланс між водоредукцією та тривалим збереженням рухливості.' },
  { id:'mapei-dynamon-nrg', maker:'Mapei', name:'Dynamon NRG 1010', dosage:'0.5–1.3% від цементу', type:'висока рання міцність', waterReduce:21, slumpGain:1, retentionBonus:20, early:8, costDose:0.010, note:'Для заводського бетону, де важлива рання міцність.' },
  { id:'chryso-fluid-optima', maker:'Chryso', name:'CHRYSO Fluid Optima 206', dosage:'0.4–1.2% від цементу', type:'PCE пластифікатор', waterReduce:17, slumpGain:1, retentionBonus:38, early:2, costDose:0.008, note:'Стабілізує рухливість та зменшує потребу у воді.' },
  { id:'cemex-retarder', maker:'Cemex Admixtures', name:'Retarder R / аналог', dosage:'0.2–0.8% від цементу', type:'уповільнювач тужавіння', waterReduce:3, slumpGain:0, retentionBonus:85, early:-5, costDose:0.004, note:'Збільшує живучість, але може зменшити ранню міцність.' },
  { id:'winter-accelerator', maker:'Будівельна хімія', name:'Winter Accelerator / протиморозна добавка', dosage:'0.8–2.0% від цементу', type:'прискорювач тверднення', waterReduce:0, slumpGain:0, retentionBonus:-20, early:9, costDose:0.012, note:'Для холодної погоди. У теплу погоду може різко скорочувати час роботи із сумішшю.' }
];

const cementTypes = [
  { id:'pc-i-500', name:'ПЦ І-500 Н', short:'ПЦ І-500', strengthBonus:6, lifeDelta:-8, priceCoef:1.18, note:'Для високоміцних бетонів М500–М800, швидший набір міцності, менша живучість.' },
  { id:'pc-i-400', name:'ПЦ І-400 Н', short:'ПЦ І-400', strengthBonus:2, lifeDelta:-3, priceCoef:1.00, note:'Універсальний цемент для М200–М500.' },
  { id:'pc-ii-a-s-400', name:'ПЦ ІІ/А-Ш-400', short:'Шлакопортландцемент 400', strengthBonus:-1, lifeDelta:8, priceCoef:0.94, note:'Краще зберігає рухливість, підходить для масивних конструкцій.' },
  { id:'pc-ii-b-s-400', name:'ПЦ ІІ/Б-Ш-400', short:'ШПЦ 400', strengthBonus:-3, lifeDelta:12, priceCoef:0.90, note:'Повільніший набір ранньої міцності, більша живучість.' },
  { id:'sulfate-400', name:'Сульфатостійкий ПЦ 400', short:'ССПЦ 400', strengthBonus:0, lifeDelta:4, priceCoef:1.12, note:'Для агресивного середовища та гідротехнічних конструкцій.' },
  { id:'white-500', name:'Білий цемент ПЦБ 500', short:'Білий 500', strengthBonus:4, lifeDelta:-5, priceCoef:1.75, note:'Для декоративних бетонів і спеціальних виробів.' }
];
