const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));

/* Dizionari Muscoli, Gruppi, Attrezzature */
const MN={
  pe:'Petto',sc:'Dorsali / Schiena',sp:'Spalle',bi:'Bicipiti',tr:'Tricipiti',
  av:'Avambracci',ad:'Addominali / Core',gl:'Glutei',qu:'Quadricipiti',
  fe:'Femorali',po:'Polpacci',trp:'Trapezio',lo:'Lombari'
};
const GR={
  pe:'Petto',sc:'Schiena',trp:'Schiena',lo:'Schiena',
  sp:'Spalle',bi:'Braccia',tr:'Braccia',av:'Braccia',
  ad:'Core',gl:'Gambe',qu:'Gambe',fe:'Gambe',po:'Gambe'
};
const EQ={
  cl:'Corpo libero / Calisthenics',
  sb:'Sbarra / Parallele / Anelli',
  mn:'Manubri',
  bl:'Bilanciere',
  kb:'Kettlebell',
  cb:'Cavi / Macchine'
};
const LV=['','Principiante','Intermedio','Avanzato'];
const GRP=['Petto','Schiena','Spalle','Braccia','Gambe','Core'];
const GL={
  massa:[4,'8-12',90],
  forza:[5,'3-6',180],
  definizione:[3,'12-15',45],
  salute:[3,'10-12',60],
  resistenza:[3,'15-20',40],
  crossfit:[4,'12-15 / AMRAP',45]
};
const GN={
  massa:'Ipertrofia / Massa',
  forza:'Forza massimale',
  definizione:'Definizione / Tono',
  salute:'Salute & Mobilità',
  resistenza:'Resistenza & Calisthenics',
  crossfit:'CrossFit & WOD Funzionale'
};
const LVN={
  1:'Principiante (Base)',
  2:'Intermedio (Fino a lv. 2)',
  3:'Avanzato (Tutti i 350)'
};

/* Punti chiave anatomici per animazione SVG (inclusi movimenti Calisthenics) */
const T={
  squat:{a:'100,62 100,78 100,88 112,112 128,104 100,158 101,200 100,238',b:'102,102 96,118 94,132 116,138 134,128 72,196 122,178 104,238',at:2},
  pistol:{a:'100,62 100,78 100,88 112,112 128,104 100,158 101,200 100,238 118,196 136,228',b:'96,114 92,130 90,144 116,146 142,144 74,202 120,186 102,238 134,196 176,192'},
  hinge:{a:'103,62 101,78 99,88 101,124 103,158 97,158 100,200 98,238',b:'154,124 138,122 128,126 130,166 131,204 66,166 88,204 96,238'},
  lunge:{a:'100,62 100,78 100,88 101,126 102,160 100,158 101,200 100,238 101,200 100,238',b:'99,88 98,104 98,114 98,150 98,184 98,184 132,186 132,238 78,224 44,232'},
  jump:{a:'102,102 96,118 94,132 116,138 134,128 72,196 122,178 104,238',b:'100,28 100,44 100,54 114,34 122,14 100,124 102,166 100,204'},
  press:{a:'100,62 100,78 100,88 110,118 108,88 100,158 101,200 100,238',b:'100,62 100,78 100,88 112,56 108,20 100,158 101,200 100,238'},
  bench:{a:'44,170 58,172 74,172 76,134 76,96 140,174 176,160 182,214',b:'44,170 58,172 74,172 100,180 80,152 140,174 176,160 182,214',f:223,bn:1},
  incline:{a:'54,132 66,140 78,148 86,112 90,76 134,176 172,168 180,218',b:'54,132 66,140 78,148 104,158 92,126 134,176 172,168 180,218',f:223,bn:1},
  row:{a:'154,124 138,122 128,126 130,166 131,204 66,166 88,204 96,238',b:'154,124 138,122 128,126 98,148 118,166 66,166 88,204 96,238'},
  invrow:{a:'164,174 148,166 134,158 124,124 114,92 86,184 54,206 24,228',b:'134,118 122,110 112,102 90,112 114,92 78,158 50,192 24,228',f:235},
  curl:{a:'100,62 100,78 100,88 100,126 102,162 100,158 101,200 100,238',b:'100,62 100,78 100,88 100,126 128,102 100,158 101,200 100,238'},
  push:{a:'176,158 162,160 150,164 151,196 152,226 112,184 74,204 34,226',b:'176,204 162,204 150,204 126,200 152,226 112,212 74,218 34,226',f:235},
  pike:{a:'152,148 144,158 136,168 148,198 162,226 108,102 74,164 40,226',b:'164,196 152,192 140,188 126,212 162,226 108,112 74,168 40,226',f:235},
  handstand:{a:'106,162 106,146 106,134 106,180 106,226 104,76 102,42 100,10',b:'106,198 106,182 106,170 86,198 106,226 104,112 102,76 100,44',f:235},
  planche:{a:'166,158 150,158 136,158 134,192 132,226 86,158 52,158 20,158',b:'172,154 156,154 142,154 136,190 132,226 90,152 56,150 22,148',f:235},
  pull:{a:'96,60 100,74 100,84 104,48 108,12 100,152 104,194 102,232',b:'98,30 100,44 102,56 118,38 108,14 100,124 104,166 102,204',f:250},
  muscleup:{a:'98,38 100,52 102,64 116,42 108,14 100,132 104,174 102,212',b:'106,12 104,26 102,38 92,26 108,14 102,94 104,136 102,176',f:250},
  frontlever:{a:'96,60 100,74 100,84 104,48 108,12 100,152 104,194 102,232',b:'56,82 72,82 86,82 98,48 108,14 136,82 172,82 206,82',f:250},
  dip:{a:'102,42 102,58 102,70 100,104 100,136 100,140 102,182 100,220',b:'106,82 104,98 102,110 80,114 100,136 100,174 102,210 100,238',f:250},
  lsit:{a:'98,134 98,150 98,162 98,194 98,226 102,212 146,214 190,214',b:'98,128 98,144 98,156 98,190 98,226 104,204 148,196 192,190',f:235},
  crunch:{a:'40,208 56,210 76,210 96,202 70,198 144,210 176,184 182,220',b:'92,142 99,152 106,160 120,152 100,146 144,210 176,184 182,220',f:223},
  hollow:{a:'36,214 52,216 68,216 96,218 124,220 132,216 174,218 212,220',b:'36,192 52,202 68,210 42,202 18,194 132,212 172,198 210,184',f:223},
  dragon:{a:'44,212 60,212 76,212 64,198 48,192 136,212 176,214 212,216',b:'44,212 60,212 76,212 64,198 48,192 110,152 134,98 156,44',f:223},
  legraise:{a:'42,210 58,212 76,212 76,216 110,218 136,212 178,214 214,216',b:'42,210 58,212 76,212 76,216 110,218 136,210 138,164 140,120',f:223},
  hangknee:{a:'96,60 100,74 100,84 104,48 108,12 100,152 104,194 102,232',b:'96,60 100,74 100,84 104,48 108,12 104,146 146,126 146,168',f:250},
  bridge:{a:'40,208 56,210 76,210 100,214 124,216 144,210 176,184 182,220',b:'40,208 56,210 76,208 100,214 124,216 136,166 178,170 182,220',f:223,at:5},
  raise:{a:'100,62 100,78 100,88 101,126 102,160 100,158 101,200 100,238',b:'100,62 100,78 100,88 128,92 158,96 100,158 101,200 100,238'},
  plank:{a:'176,178 162,180 150,184 146,222 176,226 112,198 74,212 34,226',b:'176,178 162,180 150,184 146,222 176,226 112,194 74,212 34,226',f:235},
  ohe:{a:'100,62 100,78 100,88 106,50 80,68 100,158 101,200 100,238',b:'100,62 100,78 100,88 106,50 108,12 100,158 101,200 100,238'},
  pushdown:{a:'100,62 100,78 100,88 104,124 126,102 100,158 101,200 100,238',b:'100,62 100,78 100,88 104,124 106,162 100,158 101,200 100,238'},
  calf:{a:'100,62 100,78 100,88 101,126 102,160 100,158 101,200 100,238',b:'100,50 100,66 100,76 101,114 102,148 100,146 101,188 100,226'},
  swing:{a:'124,96 114,108 108,118 102,152 96,184 74,168 96,204 100,238',b:'100,62 100,78 100,88 132,90 164,92 100,158 101,200 100,238'},
  shrug:{a:'100,62 100,78 100,90 101,128 102,162 100,158 101,200 100,238',b:'100,62 100,76 100,80 101,118 102,152 100,158 101,200 100,238'},
  latpull:{a:'100,68 100,84 100,94 114,58 124,22 100,164 138,166 140,218',b:'100,68 100,84 100,94 94,128 112,106 100,164 138,166 140,218',f:223,bn:1},
  cablerow:{a:'106,72 104,88 102,98 134,116 166,126 100,164 142,174 176,182',b:'98,70 98,86 98,96 74,124 106,126 100,164 142,174 176,182',f:223,bn:1},
  legext:{a:'98,70 98,86 98,96 98,132 98,164 100,164 142,164 142,214',b:'98,70 98,86 98,96 98,132 98,164 100,164 142,164 188,164',f:223,bn:1},
  legcurl:{a:'164,174 148,174 134,174 134,202 134,220 82,174 44,176 12,178',b:'164,174 148,174 134,174 134,202 134,220 82,174 44,176 48,134',f:223,bn:1},
  superman:{a:'176,214 160,214 146,214 176,216 206,218 96,214 56,216 18,218',b:'176,184 160,194 146,204 176,192 206,180 96,212 56,198 18,184',f:223}
};
const pp=s=>s.split(' ').map(t=>t.split(',').map(Number));
for(const k in T){T[k].A=pp(T[k].a);T[k].B=pp(T[k].b)}

/* Generatore Illustrazione Anatomica Umana Realistica SVG (Zero Stickman) */
const C={sk:'#E5A982',sk2:'#C98B63',sh:'#2B3FF0',sh2:'#1E2EC4',so:'#171E36',hr:'#231915',hl:'#FF3B5C',hl2:'#FF7A90'};
const L=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k];

// Disegna un segmento muscolare umano anatomico (con ventre muscolare affusolato e ombreggiatura)
function limb(a,b,r1,rMid,r2,col,shadeCol){
  const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy)||1;
  const ux=dx/len, uy=dy/len, nx=-uy, ny=ux;
  const m1=L(a,b,0.35), m2=L(a,b,0.68);
  const p1=[a[0]+nx*r1, a[1]+ny*r1], p2=[m1[0]+nx*rMid, m1[1]+ny*rMid], p3=[m2[0]+nx*(rMid*0.85), m2[1]+ny*(rMid*0.85)], p4=[b[0]+nx*r2, b[1]+ny*r2];
  const q4=[b[0]-nx*r2, b[1]-ny*r2], q3=[m2[0]-nx*(rMid*0.85), m2[1]-ny*(rMid*0.85)], q2=[m1[0]-nx*rMid, m1[1]-ny*rMid], q1=[a[0]-nx*r1, a[1]-ny*r1];
  const path=`M ${p1[0].toFixed(1)},${p1[1].toFixed(1)} Q ${p2[0].toFixed(1)},${p2[1].toFixed(1)} ${p3[0].toFixed(1)},${p3[1].toFixed(1)} T ${p4[0].toFixed(1)},${p4[1].toFixed(1)} L ${q4[0].toFixed(1)},${q4[1].toFixed(1)} Q ${q3[0].toFixed(1)},${q3[1].toFixed(1)} ${q2[0].toFixed(1)},${q2[1].toFixed(1)} T ${q1[0].toFixed(1)},${q1[1].toFixed(1)} Z`;
  let out=`<path d="${path}" fill="${col}"/><circle cx="${a[0].toFixed(1)}" cy="${a[1].toFixed(1)}" r="${r1}" fill="${col}"/><circle cx="${b[0].toFixed(1)}" cy="${b[1].toFixed(1)}" r="${r2}" fill="${col}"/>`;
  if(shadeCol){
    const sPath=`M ${m1[0].toFixed(1)},${m1[1].toFixed(1)} Q ${p2[0].toFixed(1)},${p2[1].toFixed(1)} ${p3[0].toFixed(1)},${p3[1].toFixed(1)} L ${m2[0].toFixed(1)},${m2[1].toFixed(1)} Z`;
    out+=`<path d="${sPath}" fill="${shadeCol}" opacity="0.28"/>`;
  }
  return out;
}

// Disegna il torso umano anatomico sagomato (spalle, petto/dorsali, vita, bacino)
function humanTorso(S,P,chestCol,absCol,gluteCol){
  const dx=P[0]-S[0], dy=P[1]-S[1], len=Math.hypot(dx,dy)||1;
  const nx=-dy/len, ny=dx/len;
  const M=L(S,P,0.52);
  // Gabbia toracica / pettorali / dorsali (più ampia alle spalle, affusolata in vita)
  const sL=[S[0]+nx*16, S[1]+ny*16], sR=[S[0]-nx*15, S[1]-ny*15];
  const mL=[M[0]+nx*12, M[1]+ny*12], mR=[M[0]-nx*11, M[1]-ny*11];
  const pL=[P[0]+nx*13, P[1]+ny*13], pR=[P[0]-nx*13, P[1]-ny*13];
  let out=`<path d="M ${sL[0].toFixed(1)},${sL[1].toFixed(1)} L ${mL[0].toFixed(1)},${mL[1].toFixed(1)} L ${mR[0].toFixed(1)},${mR[1].toFixed(1)} L ${sR[0].toFixed(1)},${sR[1].toFixed(1)} Z" fill="${chestCol}"/>`;
  out+=`<circle cx="${S[0].toFixed(1)}" cy="${S[1].toFixed(1)}" r="15.5" fill="${chestCol}"/>`;
  // Addome / Core
  out+=`<path d="M ${mL[0].toFixed(1)},${mL[1].toFixed(1)} L ${pL[0].toFixed(1)},${pL[1].toFixed(1)} L ${pR[0].toFixed(1)},${pR[1].toFixed(1)} L ${mR[0].toFixed(1)},${mR[1].toFixed(1)} Z" fill="${absCol}"/>`;
  // Bacino / Glutei anatomici
  out+=`<ellipse cx="${(P[0]-nx*2).toFixed(1)}" cy="${(P[1]-ny*2).toFixed(1)}" rx="14.5" ry="13" fill="${gluteCol}"/>`;
  return out;
}

// Disegna testa umana con profilo realistico (naso, mento, capelli, orecchio)
function humanHead(H,S){
  const dir = H[0] >= S[0]-4 ? 1 : -1;
  const cx=H[0], cy=H[1];
  let out=`<circle cx="${cx}" cy="${cy}" r="12" fill="${C.sk}"/>`;
  // Profilo naso/mento
  out+=`<polygon points="${cx+dir*10},${cy-2} ${cx+dir*14.5},${cy+2} ${cx+dir*10},${cy+4}" fill="${C.sk}"/>`;
  // Capelli sportivi sagomati
  out+=`<path d="M ${cx-12},${cy} C ${cx-13},${cy-15} ${cx+13},${cy-15} ${cx+12},${cy-2} C ${cx+7},${cy-6} ${cx-4},${cy-6} ${cx-8},${cy+3} C ${cx-11},${cy+3} ${cx-12},${cy+1} ${cx-12},${cy} Z" fill="${C.hr}"/>`;
  // Occhio e sopracciglio
  out+=`<circle cx="${cx+dir*6.5}" cy="${cy-1.5}" r="1.4" fill="${C.hr}"/>`;
  out+=`<path d="M ${cx+dir*4.5},${cy-4} L ${cx+dir*8.5},${cy-3.5}" stroke="${C.hr}" stroke-width="1.3" stroke-linecap="round"/>`;
  return out;
}

const shoe=(a,f)=>`<path d="M ${a[0]-6},${a[1]+2} L ${a[0]+16},${a[1]+3} Q ${a[0]+22},${a[1]+3} ${a[0]+22},${a[1]+8} L ${a[0]-6},${a[1]+8} Z" fill="${f}"/><rect x="${a[0]-6}" y="${a[1]+7.5}" width="28" height="2.8" rx="1.4" fill="#2A324D"/>`;

function svg(ex,k){
  const t=T[ex.p]||T.squat,j=t.A.map((a,i)=>L(a,t.B[i],k)),[H,N,S,E,W,P,K,A]=j;
  const K2=j[8]||[K[0]-10,K[1]-2],A2=j[9]||[A[0]-10,A[1]-2],f=t.f||247;
  const h=a=>a.some(x=>ex.m.includes(x)),c=(o,d)=>o?C.hl:d,s2=a=>[a[0]-7,a[1]-2];
  const uid='g'+ex.i+'_'+Math.round(k*100);
  let o=`<defs>
    <radialGradient id="bg_${uid}" cx="50%" cy="42%" r="58%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.7"/>
      <stop offset="100%" stop-color="#DCE4FF" stop-opacity="0.25"/>
    </radialGradient>
  </defs>
  <rect x="0" y="0" width="220" height="256" fill="url(#bg_${uid})"/>
  <ellipse cx="110" cy="${f}" rx="86" ry="6.5" fill="#1B2A6B" opacity=".15"/>`;

  // Attrezzi ambientali (Panca, Sbarra, Cavi)
  if(t.bn)o+=`<rect x="28" y="190" width="154" height="13" rx="6" fill="#647091"/><path d="M50 203V${f}M160 203V${f}" stroke="#4B5573" stroke-width="7" stroke-linecap="round"/>`;
  if(ex.e=='sb'){
    const barY=ex.p=='invrow'?92:8;
    o+=`<path d="M64 ${barY}V${f}M152 ${barY}V${f}" stroke="#B8C2DC" stroke-width="4.5"/><rect x="60" y="${barY}" width="96" height="6.5" rx="3.2" fill="#5A6584"/>`;
  }
  if(ex.e=='cb')o+=`<path d="M188 14V${f}" stroke="#8C97B8" stroke-width="6.5" stroke-linecap="round"/><line x1="188" y1="40" x2="${W[0]}" y2="${W[1]}" stroke="#47516E" stroke-width="2.2" stroke-dasharray="4 2"/>`;

  // Arto superiore e inferiore in secondo piano (ombra anatomica)
  o+=limb(s2(S),s2(E),7.5,8.5,5.5,C.sk2)+limb(s2(E),s2(W),5.5,6,4.2,C.sk2);
  o+=limb(P,K2,13.5,14.5,9,C.sk2)+limb(P,L(P,K2,.56),14,14.5,11,'#10162B')+limb(K2,A2,8.8,9.5,5.2,C.sk2)+shoe(A2,'#AEB6CC');

  // Torso umano anatomico
  const chestCol=c(h(['pe','sc','sp','trp']),C.sh);
  const absCol=c(h(['ad','lo']),C.sh);
  const gluteCol=c(h(['gl']),C.so);
  o+=humanTorso(S,P,chestCol,absCol,gluteCol);

  // Gamba anteriore con muscolatura (Quadricipite / Femorale / Polpaccio)
  const legCol=h(['qu','fe'])?C.hl:C.sk;
  o+=limb(P,K,13.5,15,9,legCol,'#7A1126');
  if(!h(['qu','fe'])) o+=limb(P,L(P,K,.56),14,15,11,C.so);
  o+=limb(K,A,9,10.2,5.2,c(h(['po']),C.sk),'#7A1126')+shoe(A,'#FFFFFF');

  // Braccio anteriore con muscolatura (Deltoide, Bicipite/Tricipite, Avambraccio)
  const armCol=c(h(['bi','tr','sp']),C.sk);
  o+=limb(S,E,8,9.2,5.8,armCol,'#7A1126');
  o+=limb(E,W,5.8,6.5,4.2,c(h(['av']),C.sk),'#7A1126');
  // Mano anatomica chiusa sull'impugnatura
  o+=`<ellipse cx="${W[0]}" cy="${W[1]}" rx="5.5" ry="4.5" fill="${C.sk}" stroke="${C.sk2}" stroke-width="0.8"/>`;

  // Collo e Testa umana con profilo
  o+=limb(N,H,6,5.5,5.5,C.sk)+humanHead(H,S);

  // Pesi / Attrezzi impugnati
  if(ex.e=='bl'){const a=j[t.at??4];o+=`<circle cx="${a[0]}" cy="${a[1]}" r="16" fill="#232B42"/><circle cx="${a[0]}" cy="${a[1]}" r="10" fill="#364061"/><circle cx="${a[0]}" cy="${a[1]}" r="3.5" fill="#CBD3E8"/>`}
  if(ex.e=='mn')o+=`<rect x="${W[0]-8}" y="${W[1]-5}" width="16" height="10" rx="3" fill="#232B42"/><circle cx="${W[0]-6}" cy="${W[1]}" r="5.5" fill="#364061"/><circle cx="${W[0]+6}" cy="${W[1]}" r="5.5" fill="#364061"/>`;
  if(ex.e=='kb')o+=`<path d="M${W[0]-4.5} ${W[1]}a4.5 4.5 0 0 1 9 0" stroke="#232B42" stroke-width="2.8" fill="none"/><circle cx="${W[0]}" cy="${W[1]+8}" r="9" fill="#1C2236"/>`;

  // Badge freccia direzione movimento biomeccanico
  const arrowY = k < 0.5 ? 22 : 16;
  o+=`<g opacity="0.72"><rect x="14" y="12" width="54" height="18" rx="9" fill="#12182B"/><text x="41" y="24" text-anchor="middle" fill="#FFC23D" font-family="Figtree,sans-serif" font-weight="700" font-size="9.5">${k<0.45?'FASE 1':'PICCO'}</text></g>`;
  return `<svg viewBox="0 0 220 256" role="img" aria-label="${ex.n}: dimostrazione anatomica umana">${o}</svg>`;
}

/* Sistema Credenziali & Stato Applicazione Multi-Utente */
const USERS_KEY = 'forma_users_v1';
const SESSION_KEY = 'forma_active_user';

function getUsersDB(){
  try{ return JSON.parse(localStorage.getItem(USERS_KEY)) || {}; }catch(e){ return {}; }
}
function saveUsersDB(db){
  try{ localStorage.setItem(USERS_KEY, JSON.stringify(db)); }catch(e){}
}
function hashPass(str){
  let h = 2166136261;
  for(let i=0;i<str.length;i++){ h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0).toString(16);
}

let currentUser = localStorage.getItem(SESSION_KEY) || null;
const defaultState = () => ({
  goal:'massa', maxLv:3, nd:4, split:'auto',
  eq:{cl:1,sb:1,mn:1,bl:1,kb:1,cb:1},
  day:0, plan:[], favs:[], q:'', g:'Tutti', e:'Tutti', lv:0, onlyFav:false, onlyCF:false, limit:24,
  theme:'auto', history:[], chatHistory:[], weights:[], wFreq:7, geminiKey:'', dietPrefs:null, dietPlan:null,
  bodyProfile: { sex:'m', age:28, w:75, h:178, act:1.55, calGoal:'bulk', watMin:60, watClim:'0', crdSteps:7000, crdGoal:'definizione', rmW:60, rmR:8 }
});

let st = defaultState();

function loadUserState(){
  st = defaultState();
  try{
    if(currentUser){
      const db = getUsersDB();
      const u = db[currentUser];
      if(u && u.data){
        const s = u.data;
        Object.assign(st, {
          goal:s.goal||'massa', maxLv:s.maxLv||3, nd:s.nd||4, split:s.split||'auto',
          eq:Object.assign({cl:1,sb:1,mn:1,bl:1,kb:1,cb:1},s.eq||{}),
          plan:Array.isArray(s.plan)?s.plan:[], favs:Array.isArray(s.favs)?s.favs:[],
          theme:s.theme||'auto', history:Array.isArray(s.history)?s.history:[],
          chatHistory:Array.isArray(s.chatHistory)?s.chatHistory:[],
          weights:Array.isArray(s.weights)?s.weights:[], wFreq:Number(s.wFreq)||7,
          geminiKey:typeof s.geminiKey==='string'?s.geminiKey:'',
          dietPrefs:s.dietPrefs||null, dietPlan:s.dietPlan||null,
          bodyProfile: Object.assign(defaultState().bodyProfile, s.bodyProfile || {})
        });
      }
    } else {
      // Modalità pubblica ospite: mantiene i calcolatori generali con i valori generici predefiniti
      const pub = JSON.parse(localStorage.getItem('forma_public_v1'));
      if(pub){
        Object.assign(st, {
          goal:pub.goal||'massa', maxLv:pub.maxLv||3, nd:pub.nd||4, split:pub.split||'auto',
          eq:Object.assign({cl:1,sb:1,mn:1,bl:1,kb:1,cb:1},pub.eq||{}),
          plan:Array.isArray(pub.plan)?pub.plan:[], favs:Array.isArray(pub.favs)?pub.favs:[],
          theme:pub.theme||'auto'
        });
      }
    }
  }catch(e){}
  if(st.theme!=='auto') document.documentElement.setAttribute('data-theme',st.theme);
}

function applyProfileInputs(){
  const bp = st.bodyProfile || defaultState().bodyProfile;
  if(currentUser){
    // Nell'area personale (e nei calcolatori quando l'utente è loggato) ripristina i dati salvati sul profilo
    if($('#cal-sex')) $('#cal-sex').value = bp.sex || 'm';
    if($('#cal-age')) $('#cal-age').value = bp.age ?? 28;
    if($('#cal-w'))   $('#cal-w').value   = bp.w ?? 75;
    if($('#cal-h'))   $('#cal-h').value   = bp.h ?? 178;
    if($('#cal-act')) $('#cal-act').value = String(bp.act ?? 1.55);
    if($('#cal-goal')) $('#cal-goal').value = bp.calGoal || 'bulk';
    if($('#wat-w'))   $('#wat-w').value   = bp.w ?? 75;
    if($('#wat-min')) $('#wat-min').value = bp.watMin ?? 60;
    if($('#wat-clim')) $('#wat-clim').value = String(bp.watClim ?? '0');
    if($('#crd-age')) $('#crd-age').value = bp.age ?? 28;
    if($('#crd-steps')) $('#crd-steps').value = bp.crdSteps ?? 7000;
    if($('#crd-goal')) $('#crd-goal').value = bp.crdGoal || 'definizione';
    if($('#rm-w'))    $('#rm-w').value    = bp.rmW ?? 60;
    if($('#rm-r'))    $('#rm-r').value    = bp.rmR ?? 8;
  } else {
    // Nell'area generale pubblica lascia sempre i valori generici standard
    if($('#cal-sex')) $('#cal-sex').value = 'm';
    if($('#cal-age')) $('#cal-age').value = 28;
    if($('#cal-w'))   $('#cal-w').value   = 75;
    if($('#cal-h'))   $('#cal-h').value   = 178;
    if($('#cal-act')) $('#cal-act').value = '1.55';
    if($('#cal-goal')) $('#cal-goal').value = 'bulk';
    if($('#wat-w'))   $('#wat-w').value   = 75;
    if($('#wat-min')) $('#wat-min').value = 60;
    if($('#wat-clim')) $('#wat-clim').value = '0';
    if($('#crd-age')) $('#crd-age').value = 28;
    if($('#crd-steps')) $('#crd-steps').value = 7000;
    if($('#crd-goal')) $('#crd-goal').value = 'definizione';
    if($('#rm-w'))    $('#rm-w').value    = 60;
    if($('#rm-r'))    $('#rm-r').value    = 8;
  }
  if(typeof calcCalories === 'function') calcCalories();
  if(typeof calcWater === 'function') calcWater();
  if(typeof calcCardio === 'function') calcCardio();
  if(typeof calc1RM === 'function') calc1RM();
}

// Migrazione automatica vecchi dati locali al primo account se presenti
(function migrateLegacyData(){
  try{
    const legacy = JSON.parse(localStorage.getItem('forma_v3'));
    if(legacy && (legacy.weights?.length || legacy.history?.length) && !localStorage.getItem('forma_migrated_v1')){
      const db = getUsersDB();
      if(!db['atleta']){
        db['atleta'] = { passHash: hashPass('1234'), created: new Date().toISOString().slice(0,10), data: legacy };
        saveUsersDB(db);
      }
      localStorage.setItem('forma_migrated_v1', '1');
    }
  }catch(e){}
})();

try{localStorage.removeItem('forma_gemini_key');}catch(e){}
loadUserState();

const save=()=>{
  try{
    const payload = {
      goal:st.goal,maxLv:st.maxLv,nd:st.nd,split:st.split,eq:st.eq,plan:st.plan,favs:st.favs,theme:st.theme,
      history:st.history,chatHistory:st.chatHistory.slice(-80),weights:st.weights,wFreq:st.wFreq,
      geminiKey:st.geminiKey||'',dietPrefs:st.dietPrefs||null,dietPlan:st.dietPlan||null,
      bodyProfile:st.bodyProfile||defaultState().bodyProfile
    };
    if(currentUser){
      const db = getUsersDB();
      if(db[currentUser]){
        db[currentUser].data = payload;
        saveUsersDB(db);
        if(window.FormaCloud) window.FormaCloud.saveUser(currentUser, db[currentUser]);
      }
    } else {
      localStorage.setItem('forma_public_v1', JSON.stringify(payload));
    }
  }catch(e){}
  updateBadges();
};

function updateAuthUI(){
  const btn = $('#auth-btn');
  const lockBox = $('#personal-lock');
  const areaBox = $('#personal-area');
  const sessionBar = $('#user-session-bar');
  if(!btn || !lockBox || !areaBox) return;

  if(currentUser){
    btn.classList.add('logged');
    btn.innerHTML = `👤 ${esc(currentUser)}`;
    btn.title = 'Profilo attivo: ' + currentUser;
    lockBox.style.display = 'none';
    areaBox.style.display = 'block';
    if(sessionBar){
      sessionBar.innerHTML = `
        <div>👤 Spazio personale di <b>${esc(currentUser)}</b> <span class="mu">• Dati salvati sul tuo profilo (${st.weights.length} pesate, ${st.history.length} allenamenti)</span></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
          <button class="chip" id="export-profile-btn" style="color:var(--pri);font-size:12px;padding:5px 12px" title="Scarica backup completo di credenziali, schede, pesate, storico e dieta">💾 Esporta Profilo (.json)</button>
          <button class="chip" id="import-profile-btn" style="font-size:12px;padding:5px 12px" title="Carica un file backup profilo JSON">📂 Importa Profilo</button>
          <button class="chip" id="logout-btn" style="color:var(--hl);font-size:12px;padding:5px 12px">🚪 Esci (Blocca area)</button>
        </div>`;
    }
  } else {
    btn.classList.remove('logged');
    btn.innerHTML = '🔒 Accedi';
    btn.title = 'Accedi al tuo spazio personale';
    lockBox.style.display = 'grid';
    areaBox.style.display = 'none';
  }
}

let authMode = 'login';
function openAuthModal(mode = 'login'){
  authMode = mode;
  $('#auth-err').style.display = 'none';
  $('#auth-user').value = '';
  $('#auth-pass').value = '';
  $('#tab-login').classList.toggle('on', mode === 'login');
  $('#tab-reg').classList.toggle('on', mode === 'register');
  $('#auth-title').textContent = mode === 'login' ? 'Accedi al tuo Spazio Personale' : 'Crea Profilo Personale';
  $('#auth-submit').textContent = mode === 'login' ? '🔓 Entra nello spazio personale' : '✨ Crea profilo e accedi';
  $('#auth-dlg').showModal();
  setTimeout(()=>$('#auth-user').focus(), 50);
}

function updateBadges(){
  const totEx=st.plan.reduce((a,d)=>a+d.x.length,0);
  $('#nav-badge').textContent=totEx?`(${totEx})`:'';
  $('#fav-cnt').textContent=st.favs.length;
}

const toast=m=>{
  const t=$('#ts');t.textContent=m;t.classList.add('on');
  clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove('on'),2600);
};
const chip=(a,txt,on)=>`<button class="chip${on?' on':''}" ${a} aria-pressed="${!!on}">${txt}</button>`;

/* Configurazione Filtri e Generatore */
function cfg(){
  const SPLITS={
    auto:'Automatica (Consigliata)',
    fb:'Full Body',
    ul:'Upper / Lower',
    ppl:'Push / Pull / Legs',
    arnold:'Arnold Split (Petto-Schiena / Spalle-Braccia / Gambe)',
    ap:'Anterior / Posterior (Catena Anteriore / Posteriore)',
    bro:'Monofrequenza (Bro Split)',
    cali:'Calisthenics & Skills',
    crossfit:'CrossFit / WOD (MetCon & Pesistica)'
  };
  $('#cg').innerHTML=Object.keys(GN).map(g=>chip(`data-goal="${g}"`,GN[g],st.goal==g)).join('');
  $('#clv').innerHTML=[1,2,3].map(l=>chip(`data-maxlv="${l}"`,LVN[l],st.maxLv==l)).join('');
  $('#cd').innerHTML=[2,3,4,5,6].map(n=>chip(`data-nd="${n}"`,n+' giorni',st.nd==n)).join('');
  $('#csplit').innerHTML=Object.keys(SPLITS).map(k=>chip(`data-split="${k}"`,SPLITS[k],st.split==k)).join('');
  $('#ce').innerHTML=Object.keys(EQ).map(e=>chip(`data-eq="${e}"`,EQ[e],st.eq[e])).join('');

  $('#fg').innerHTML=['Tutti',...GRP].map(g=>chip(`data-k="g" data-v="${g}"`,g,st.g==g)).join('');
  $('#fe').innerHTML=['Tutti',...Object.keys(EQ)].map(e=>chip(`data-k="e" data-v="${e}"`,e=='Tutti'?'Tutti':EQ[e],st.e==e)).join('');
  $('#fv').innerHTML=[0,1,2,3].map(l=>chip(`data-k="lv" data-v="${l}"`,l?LV[l]:'Ogni livello',st.lv==l)).join('');
  $('#fav-filter').classList.toggle('fav-on',st.onlyFav);
  if($('#cf-filter')) $('#cf-filter').classList.toggle('on',st.onlyCF);
  updateBadges();
}

/* Render Libreria Esercizi */
function lib(){
  const q=st.q.toLowerCase().trim();
  const R=EX.filter(e=>{
    if(st.onlyFav && !st.favs.includes(e.i))return false;
    if(st.onlyCF && !/crossfit/i.test(e.n))return false;
    if(st.g!=='Tutti' && e.g!==st.g)return false;
    if(st.e!=='Tutti' && e.e!==st.e)return false;
    if(st.lv && e.l!==st.lv)return false;
    if(q){
      const hay=(e.n+' '+e.g+' '+EQ[e.e]+' '+e.m.map(m=>MN[m]).join(' ')+' '+e.d).toLowerCase();
      if(!hay.includes(q))return false;
    }
    return true;
  });

  $('#vis-cnt').textContent=R.length;
  const shown=R.slice(0,st.limit);
  const moreBtn=R.length>st.limit?`<div class="load-more-wrap"><button class="btn o" id="load-more">Mostra altri esercizi (${R.length-st.limit} rimanenti)</button></div>`:'';
  $('#grid').innerHTML=shown.map(e=>{
    const isFav=st.favs.includes(e.i);
    return `<article class="card" data-i="${e.i}" tabindex="0" role="button" aria-label="Apri ${e.n}">
      <span class="badge-eq">${EQ[e.e].split(' ')[0]}</span>
      <button class="fav-btn${isFav?' on':''}" data-fav="${e.i}" title="Aggiungi ai preferiti" aria-label="Preferito">${isFav?'♥':'♡'}</button>
      <div class="fg">${svg(e,0)}</div>
      <h3>${e.n}</h3>
      <p class="mu">${e.g} • ${e.m.map(m=>MN[m]).slice(0,2).join(', ')}</p>
      <div class="row">
        <span class="lv" title="${LV[e.l]}">${'●'.repeat(e.l)+'○'.repeat(3-e.l)}</span>
        <button class="add" data-add="${e.i}">+ Aggiungi</button>
      </div>
    </article>`;
  }).join('')+moreBtn||'<div class="empty" style="grid-column:1/-1"><p><b>Nessun esercizio trovato.</b></p><p class="mu">Prova a modificare la ricerca o a reimpostare i filtri.</p></div>';
}

/* Render Scheda Allenamento */
function getWarmup(dayObj) {
  const groups = new Set(dayObj.x.map(r => EX[r.i].g));
  const steps = ['3 min mobilità articolare generale (collo, spalle, bacino, caviglie)'];
  if (groups.has('Gambe')) steps.push('10 squat a corpo libero lenti + 10 affondi alternati + 15 glute bridge');
  if (groups.has('Petto') || groups.has('Spalle')) steps.push('15 circonduzioni braccia + 10 scapular push-up + 2 serie leggere di avvicinamento');
  if (groups.has('Schiena')) steps.push('20s dead hang alla sbarra + 10 scapular pull-up + 12 Y-T-W a corpo libero');
  if (groups.has('Core')) steps.push('20s hollow body hold + 10 bird-dog controllati');
  return steps;
}

function plan(){
  const P=st.plan;
  if(!P.length){
    $('#pl').innerHTML='<div class="empty"><p><b>La tua scheda è ancora vuota.</b></p><p class="mu">Usa il generatore al punto 1 oppure clicca "+ Aggiungi" su qualsiasi esercizio nella libreria.</p></div>';
    return;
  }
  if(st.day>=P.length)st.day=0;
  const d=P[st.day];
  const warmupMins = d.x.length ? 8 : 0;
  const setsSec = d.x.reduce((a,r,idx)=>{
    const sets = +r.s || 3;
    const execSec = 45; // tempo medio sotto tensione + setup
    const restSec = r.ss ? 20 : (+r.t || 60);
    const transSec = idx > 0 ? 75 : 0; // cambio attrezzo / serie di avvicinamento
    return a + (sets * execSec) + (Math.max(0, sets - 1) * restSec) + transSec;
  }, 0);
  const mins = d.x.length ? Math.round(warmupMins + setsSec / 60) : 0;
  const totSetsDay=d.x.reduce((a,r)=>a+(+r.s||0),0);
  const doneCount=d.x.filter(r=>r.done).length;
  const warmupSteps=getWarmup(d);

  const tot={};
  P.forEach(p=>p.x.forEach(r=>{const g=EX[r.i].g;tot[g]=(tot[g]||0)+(+r.s||0)}));
  const mx=Math.max(1,...Object.values(tot));

  $('#pl').innerHTML=`
    <div class="tabs-bar">
      ${P.map((p,i)=>`<button class="tab${i==st.day?' on':''}" data-day="${i}">${p.n} <span style="opacity:.65;font-size:13px">(${p.x.length})</span></button>`).join('')}
      <button class="tab tab-add" data-newday>+ Giorno</button>
    </div>

    <div class="day-head">
      <div class="day-title">
        <input type="text" value="${esc(d.n)}" data-rename="${st.day}" aria-label="Nome giorno" title="Clicca per rinominare il giorno">
        <span class="mu">${doneCount}/${d.x.length} completati</span>
      </div>
      <div class="day-actions">
        <button class="btn" style="padding:7px 14px;font-size:13px" data-finishday title="Salva sessione nello storico e azzera spunte">🏆 Concludi & Salva</button>
        <button class="chip" data-dupday title="Duplica questo giorno">❐ Duplica giorno</button>
        <button class="chip" data-cleardone title="Azzera spunte completamento">↺ Reset spunte</button>
        ${P.length>1?`<button class="chip" data-delday style="color:var(--hl)">🗑 Elimina giorno</button>`:''}
      </div>
    </div>

    <details class="warmup-box">
      <summary>🔥 Riscaldamento consigliato per ${esc(d.n)} (${warmupSteps.length} step)</summary>
      <ul style="margin-top:8px;padding-left:18px;list-style:disc;display:grid;gap:4px">
        ${warmupSteps.map(s=>`<li>${s}</li>`).join('')}
      </ul>
    </details>

    <div class="bd">
      <div>
        <ul>
          ${d.x.map((r,k)=>{
            const e=EX[r.i];
            const prevLinked = k>0 && d.x[k-1].ss;
            return `<li class="it${r.done?' done':''}${prevLinked?' ss-linked':''}">
              <div class="th" data-open="${e.i}" title="Vedi esecuzione">${svg(e,0)}</div>
              <div class="nm">
                <b>${e.n}${r.ss?'<span class="ss-badge">🔗 Superset con succ.</span>':''}</b>
                <span class="mu">${e.m.map(m=>MN[m]).slice(0,3).join(', ')}</span>
              </div>
              <div class="ac">
                <button class="chk${r.done?' on':''}" data-act="chk" data-r="${k}" title="Segna come completato">✓</button>
                ${k<d.x.length-1?`<button data-act="ss" data-r="${k}" title="Collega in Superset con esercizio successivo" style="${r.ss?'background:var(--acc);color:#12182B;border-color:var(--acc)':''}">🔗</button>`:''}
                <button data-act="up" data-r="${k}" title="Sposta su">▲</button>
                <button data-act="dn" data-r="${k}" title="Sposta giù">▼</button>
                <button data-act="del" data-r="${k}" title="Rimuovi esercizio">✕</button>
              </div>
              <div class="ed">
                <label>Serie<input type="number" min="1" max="12" value="${r.s}" data-f="s" data-r="${k}"></label>
                <label>Ripetizioni / Sec<input value="${esc(r.r)}" data-f="r" data-r="${k}"></label>
                <label>Carico (kg)<input type="number" min="0" step="0.5" placeholder="CL" value="${esc(r.w||'')}" data-f="w" data-r="${k}"></label>
                <label>Recupero (s)
                  <div style="display:flex;gap:4px">
                    <input type="number" min="0" step="15" value="${r.t}" data-f="t" data-r="${k}" style="width:64px">
                    <button class="timer-btn" data-timer="${r.t||60}" title="Avvia timer recupero">⏱</button>
                  </div>
                </label>
                <label style="flex:1;min-width:130px">Note<input class="note-in" placeholder="Es. fermo 2s, RIR 2..." value="${esc(r.nt||'')}" data-f="nt" data-r="${k}"></label>
              </div>
            </li>`;
          }).join('')||'<li class="empty mu">Questo giorno è vuoto: seleziona un esercizio dalla libreria per inserirlo qui.</li>'}
        </ul>
      </div>

      <aside class="sm">
        <div>
          <h3>Riepilogo ${d.n}</h3>
          <p class="mu">Statistiche sessione e volume settimanale</p>
        </div>
        <div class="kpi-row">
          <div class="kpi"><b>~${mins} min</b><span>Durata stimata</span></div>
          <div class="kpi"><b>${totSetsDay} serie</b><span>Volume giorno</span></div>
        </div>
        <div>
          <h4>Serie settimanali per gruppo</h4>
          ${GRP.map(g=>`<div class="bar"><span>${g}</span><i style="width:${(tot[g]||0)/mx*100}%"></i><b>${tot[g]||0}</b></div>`).join('')}
        </div>
        ${st.history.length?`<div>
          <h4>Storico sessioni (${st.history.length})</h4>
          <div class="hist-list">
            ${st.history.slice(0,5).map(h=>`<div class="hist-item"><div><b>${esc(h.day)}</b><div class="mu" style="font-size:11px">${h.date}</div></div><b>${h.sets} serie • ${h.vol} kg</b></div>`).join('')}
          </div>
        </div>`:''}
        <div class="mn">
          <button class="btn full" data-copy>📋 Copia testo scheda</button>
          <button class="chip" data-print>🖨️ Stampa / PDF</button>
          <button class="chip" data-export>💾 Esporta JSON</button>
          <button class="chip" data-import>📂 Importa JSON</button>
          <button class="chip" data-reset style="color:var(--hl)">🗑 Svuota tutto</button>
        </div>
      </aside>
    </div>`;
}

const isIso=e=>['plank','hollow','lsit','frontlever','planche','handstand','superman'].includes(e.p)&&/hold|hang|sit|wall|plank|lever|verticale/i.test(e.n);

/* Generazione Scheda Intelligente con priorità ai multiarticolari */
function gen(){
  const eqOK = e => st.eq[e.e] && e.l <= st.maxLv;
  const isCompound = e => e.m.length >= 2 && !['raise','curl','legext','legcurl','calf','crunch'].includes(e.p);

  const FB  = ['Gambe:qu','Petto','Schiena','Gambe:fe','Spalle','Core'];
  const U   = ['Petto','Schiena','Spalle','Schiena','Braccia:tr','Braccia:bi'];
  const LW  = ['Gambe:qu','Gambe:fe','Gambe:gl','Gambe:po','Core'];
  const Pu  = ['Petto','Petto','Spalle','Spalle','Braccia:tr'];
  const Pl  = ['Schiena','Schiena','Schiena','Braccia:bi','Core'];
  const Arn1 = ['Petto','Schiena','Petto','Schiena','Core'];
  const Arn2 = ['Spalle','Braccia:bi','Braccia:tr','Spalle','Braccia:bi','Braccia:tr'];
  const Ant  = ['Gambe:qu','Petto','Spalle','Braccia:tr','Core'];
  const Post = ['Gambe:fe','Schiena','Gambe:gl','Schiena','Braccia:bi','Gambe:po'];
  const CaliA = ['Petto','Schiena','Spalle','Core','Core'];
  const CaliB = ['Gambe:qu','Gambe:fe','Schiena','Braccia:tr','Core'];
  const WodA  = ['Gambe:qu','Spalle','Schiena','Core','Gambe:gl'];
  const WodB  = ['Gambe:fe','Petto','Spalle','Core','Schiena'];

  const Bro = [
    ['Petto & Tricipiti',['Petto','Petto','Petto','Braccia:tr','Braccia:tr']],
    ['Schiena & Bicipiti',['Schiena','Schiena','Schiena','Braccia:bi','Braccia:bi']],
    ['Gambe & Glutei',['Gambe:qu','Gambe:fe','Gambe:gl','Gambe:po','Core']],
    ['Spalle & Core',['Spalle','Spalle','Spalle','Core','Core']],
    ['Richiamo Upper & Braccia',['Petto','Schiena','Spalle','Braccia:bi','Braccia:tr']],
    ['Richiamo Lower & Core',['Gambe:qu','Gambe:fe','Gambe:gl','Core','Core']]
  ];

  const repeatPattern = (base) => Array.from({length:st.nd}, (_, i) => {
    const [title, slots] = base[i % base.length];
    const cycle = Math.floor(i / base.length);
    const suffix = base.length < st.nd ? ' ' + 'ABCDEF'[cycle] : '';
    return [title + suffix, slots];
  });

  let days, skip = 0;
  const sp = st.split || 'auto';
  if(sp === 'fb'){
    days = Array.from({length:st.nd}, (_,i) => ['Full Body '+'ABCDEF'[i], FB]);
  } else if(sp === 'ul'){
    days = repeatPattern([['Upper', U], ['Lower', LW]]);
  } else if(sp === 'ppl'){
    days = repeatPattern([['Push (Spinta)', Pu], ['Pull (Tirata)', Pl], ['Legs (Gambe)', LW]]);
  } else if(sp === 'arnold'){
    days = repeatPattern([['Petto & Schiena', Arn1], ['Spalle & Braccia', Arn2], ['Gambe & Core', LW]]);
  } else if(sp === 'ap'){
    days = repeatPattern([['Anterior (Catena Ant.)', Ant], ['Posterior (Catena Post.)', Post]]);
  } else if(sp === 'bro'){
    days = Bro.slice(0, st.nd);
  } else if(sp === 'cali'){
    days = repeatPattern([['Calisthenics Upper & Skills', CaliA], ['Calisthenics Lower & Tirata', CaliB]]);
  } else if(sp === 'crossfit' || (sp === 'auto' && st.goal === 'crossfit')){
    days = repeatPattern([['WOD MetCon & Oly', WodA], ['WOD Engine & Gymnastics', WodB]]);
  } else {
    // Auto in base ai giorni
    if(st.nd <= 3) days = Array.from({length:st.nd}, (_,i) => ['Full Body '+'ABC'[i], FB]);
    else if(st.nd == 4) days = [['Upper A',U], ['Lower A',LW], ['Upper B',U], ['Lower B',LW]];
    else if(st.nd == 5) days = Bro.slice(0, 5);
    else days = [['Push A',Pu], ['Pull A',Pl], ['Gambe A',LW], ['Push B',Pu], ['Pull B',Pl], ['Gambe B',LW]];
  }

  const globalUsed = new Set(), G = GL[st.goal];
  st.plan = days.map(([n, sl]) => {
    const dayUsed = new Set(), x = [];
    sl.forEach((s, slotIdx) => {
      const [g, m] = s.split(':');
      let pool = EX.filter(e => e.g == g && (!m || e.m.includes(m)) && eqOK(e) && !dayUsed.has(e.i));
      if(!pool.length) pool = EX.filter(e => e.g == g && eqOK(e) && !dayUsed.has(e.i));
      if(!pool.length){ skip++; return; }

      pool.sort((a, b) => {
        const scoreA = (globalUsed.has(a.i) ? 0 : 4) + (slotIdx < 3 && isCompound(a) ? 3 : 0) + Math.random() * 2.5;
        const scoreB = (globalUsed.has(b.i) ? 0 : 4) + (slotIdx < 3 && isCompound(b) ? 3 : 0) + Math.random() * 2.5;
        return scoreB - scoreA;
      });

      const e = pool[0];
      dayUsed.add(e.i);
      globalUsed.add(e.i);
      x.push({
        i: e.i,
        s: G[0] - (g == 'Core' ? 1 : 0),
        r: isIso(e) ? '30-45 s' : g == 'Core' ? '15-20' : G[1],
        t: G[2],
        w: '',
        nt: '',
        done: false,
        ss: false
      });
    });
    return {n, x};
  });

  st.day = 0; save(); plan(); $('#scheda').scrollIntoView();
  toast(skip ? 'Scheda generata! Alcuni slot adattati ai filtri attrezzi.' : 'Scheda bilanciata generata con multiarticolari in apertura!');
}

function addEx(i,d){
  const G=GL[st.goal],e=EX[i];
  if(!st.plan.length)st.plan=[{n:'Giorno 1',x:[]}];
  if(d=='new'){st.plan.push({n:'Giorno '+(st.plan.length+1),x:[]});d=st.plan.length-1}
  d=Math.min(+d,st.plan.length-1);
  st.day=d;
  st.plan[d].x.push({i,s:G[0],r:isIso(e)?'30-45 s':G[1],t:G[2],w:'',nt:'',done:false});
  save();plan();toast(e.n+' aggiunto a '+st.plan[d].n);
}

/* Modale Dettaglio Esercizio */
function openModal(i){
  const e=EX[i],P=st.plan,isFav=st.favs.includes(i);
  $('#dc').innerHTML=`
    <button class="x" data-close aria-label="Chiudi">✕</button>
    <div class="dg">
      <div>
        <div class="fg an" data-i="${i}">${svg(e,0)}</div>
        <div class="two">
          <figure>${svg(e,0)}<figcaption>Posizione iniziale</figcaption></figure>
          <figure>${svg(e,1)}<figcaption>Picco movimento</figcaption></figure>
        </div>
      </div>
      <div>
        <div style="display:flex;align-items:center;gap:10px;padding-right:36px">
          <h2>${e.n}</h2>
          <button class="chip${isFav?' fav-on':''}" data-favm="${i}">${isFav?'♥ Salvato':'♡ Preferito'}</button>
        </div>
        <p class="mu" style="margin:6px 0 12px">${LV[e.l]} • ${EQ[e.e]} • Gruppo: <b>${e.g}</b></p>
        <div>${e.m.map((m,k)=>`<span class="tg${k?'':' p'}">${MN[m]}</span>`).join('')}</div>
        <h4>Come si esegue</h4><p>${e.d}</p>
        <h4>Consiglio del coach</h4><p>${e.t}</p>
        <h4>Errore comune da evitare</h4><p>${e.r}</p>
        <div class="adr">
          <select id="ds" aria-label="Seleziona giorno">
            ${P.map((p,k)=>`<option value="${k}"${k==st.day?' selected':''}>${p.n}</option>`).join('')}
            <option value="new">${P.length?'+ Crea nuovo giorno':'Giorno 1'}</option>
          </select>
          <button class="btn" data-addd="${i}">+ Inserisci in scheda</button>
        </div>
      </div>
    </div>`;
  $('#dlg').showModal();
}

/* ============================================================================
   CALCOLATORI (Calorie, Acqua, Cardio, 1RM)
   ============================================================================ */

// 1. Calcolo Calorico & Macro
function calcCalories(){
  const sex=$('#cal-sex').value;
  const age=Math.max(14,Math.min(95,+$('#cal-age').value||28));
  const w=Math.max(35,Math.min(250,+$('#cal-w').value||75));
  const h=Math.max(130,Math.min(230,+$('#cal-h').value||178));
  const act=+$('#cal-act').value||1.55;
  const goal=$('#cal-goal').value;

  const bmr=Math.round((10*w)+(6.25*h)-(5*age)+(sex==='m'?5:-161));
  const tdee=Math.round(bmr*act);
  const delta={cut:-450,recomp:-150,maint:0,bulk:300}[goal]||0;
  const target=Math.max(1200,tdee+delta);

  $('#cal-bmr').textContent=bmr+' kcal';
  $('#cal-tdee').textContent=tdee+' kcal';
  $('#cal-target').textContent=target+' kcal';

  // Macro: Proteine in g/kg, Grassi in g/kg, Carboidrati per differenza
  const pMult={cut:2.1,recomp:2.0,maint:1.8,bulk:1.8}[goal]||1.8;
  const fMult={cut:0.75,recomp:0.85,maint:0.9,bulk:0.9}[goal]||0.85;
  const protG=Math.round(w*pMult);
  const fatG=Math.round(w*fMult);
  const carbG=Math.max(40,Math.round((target-(protG*4)-(fatG*9))/4));

  const totKcal=(protG*4)+(carbG*4)+(fatG*9);
  const pPct=Math.round((protG*4/totKcal)*100);
  const cPct=Math.round((carbG*4/totKcal)*100);
  const fPct=100-pPct-cPct;

  $('#macro-bar').innerHTML=`
    <div style="width:${pPct}%;background:#FF3B5C" title="Proteine"></div>
    <div style="width:${cPct}%;background:#2B3FF0" title="Carboidrati"></div>
    <div style="width:${fPct}%;background:#FFC23D" title="Grassi"></div>`;
  $('#macro-leg').innerHTML=`
    <span><b style="color:#FF3B5C">● Proteine:</b> ${protG}g (${pPct}%)</span>
    <span><b style="color:#2B3FF0">● Carboidrati:</b> ${carbG}g (${cPct}%)</span>
    <span><b style="color:#D99B00">● Grassi:</b> ${fatG}g (${fPct}%)</span>`;
}
['#cal-sex','#cal-age','#cal-w','#cal-h','#cal-act','#cal-goal'].forEach(id=>$(id).addEventListener('input',()=>{
  calcCalories();
  if(currentUser){
    st.bodyProfile = Object.assign(st.bodyProfile || {}, {
      sex: $('#cal-sex').value,
      age: +$('#cal-age').value || 28,
      w: +$('#cal-w').value || 75,
      h: +$('#cal-h').value || 178,
      act: +$('#cal-act').value || 1.55,
      calGoal: $('#cal-goal').value
    });
    save();
  }
}));
calcCalories();

// 2. Calcolo Acqua
function calcWater(){
  const w=Math.max(35,Math.min(250,+$('#wat-w').value||75));
  const min=Math.max(0,Math.min(300,+$('#wat-min').value||0));
  const clim=+$('#wat-clim').value||0;

  const baseL=w*0.033;
  const woL=(min/60)*0.7;
  const totL=+(baseL+woL+clim).toFixed(1);
  const glasses=Math.round((totL*1000)/250);

  $('#wat-tot').textContent=totL+' L';
  $('#wat-glasses').textContent=glasses+' bicchieri';
  $('#wat-wo').textContent=woL.toFixed(1)+' L';
}
['#wat-w','#wat-min','#wat-clim'].forEach(id=>$(id).addEventListener('input',()=>{
  calcWater();
  if(currentUser){
    st.bodyProfile = Object.assign(st.bodyProfile || {}, {
      w: +$('#wat-w').value || 75,
      watMin: +$('#wat-min').value || 0,
      watClim: $('#wat-clim').value
    });
    save();
  }
}));
calcWater();

// 3. Calcolo Cardio in base all'obiettivo
function calcCardio(){
  const age=Math.max(14,Math.min(95,+$('#crd-age').value||28));
  const steps=Math.max(1000,Math.min(40000,+$('#crd-steps').value||7000));
  const goal=$('#crd-goal').value;

  const fcMax=220-age;
  const z2Low=Math.round(fcMax*0.60),z2High=Math.round(fcMax*0.70);
  const z4Low=Math.round(fcMax*0.80),z4High=Math.round(fcMax*0.90);

  let baseMins={definizione:180,massa:60,resistenza:210,salute:150}[goal]||150;
  if(steps<5000)baseMins+=40;
  else if(steps>10000)baseMins=Math.max(30,baseMins-40);

  const advice={
    definizione:`Consigliate 3-4 sedute da ${Math.round(baseMins/3.5)} min in Zona 2 (camminata in salita, cyclette o corsa leggera) a fine pesi o nei giorni off per massimizzare il consumo lipidico senza intaccare il recupero.`,
    massa:`Consigliate 2 sedute brevi da ${Math.round(baseMins/2)} min a bassa intensità (Zona 2) per mantenere alta la sensibilità insulinica e la salute cardiovascolare senza interferire con l’ipertrofia.`,
    resistenza:`Consigliate 3 sedute in Zona 2 (${Math.round(baseMins*0.75)} min totali) + 1 seduta HIIT ad intervalli in Zona 4 (${Math.round(baseMins*0.25)} min) per potenziare VO2 max e capacità aerobica.`,
    salute:`Consigliate 3 sedute da ${Math.round(baseMins/3)} min a ritmo moderato (Zona 2) distribuite nella settimana per benessere cardiaco, circolazione e longevità.`
  }[goal];

  $('#crd-mins').textContent=baseMins+' min';
  $('#crd-z2').textContent=`${z2Low}-${z2High} bpm`;
  $('#crd-z4').textContent=`${z4Low}-${z4High} bpm`;
  $('#crd-desc').textContent=advice;
}
['#crd-age','#crd-steps','#crd-goal'].forEach(id=>$(id).addEventListener('input',()=>{
  calcCardio();
  if(currentUser){
    st.bodyProfile = Object.assign(st.bodyProfile || {}, {
      age: +$('#crd-age').value || 28,
      crdSteps: +$('#crd-steps').value || 7000,
      crdGoal: $('#crd-goal').value
    });
    save();
  }
}));
calcCardio();

// 4. Calcolatore 1RM
function calc1RM(){
  const w=Math.max(1,+$('#rm-w').value||0);
  const r=Math.max(1,Math.min(30,+$('#rm-r').value||1));
  const rm=r===1?w:Math.round(w*(1+r/30));
  $('#rm-out').textContent=rm+' kg';
  const pcts=[
    [95,'1-2 rep (Forza)'],
    [90,'3-4 rep (Forza)'],
    [85,'5-6 rep (Forza/Massa)'],
    [80,'7-8 rep (Ipertrofia)'],
    [75,'9-10 rep (Ipertrofia)'],
    [70,'11-12 rep (Ipertrofia)'],
    [65,'13-15 rep (Resistenza)'],
    [60,'15+ rep (Tono/Risc.)']
  ];
  $('#rm-grid').innerHTML=pcts.map(([p,lbl])=>`
    <div class="pct-card">
      <b>${Math.round(rm*p/100)} kg</b>
      <span>${p}% • ${lbl}</span>
    </div>`).join('');
}
$('#rm-w').addEventListener('input',()=>{
  calc1RM();
  if(currentUser){ st.bodyProfile = Object.assign(st.bodyProfile || {}, { rmW: +$('#rm-w').value || 60 }); save(); }
});
$('#rm-r').addEventListener('input',()=>{
  calc1RM();
  if(currentUser){ st.bodyProfile = Object.assign(st.bodyProfile || {}, { rmR: +$('#rm-r').value || 8 }); save(); }
});
calc1RM();

/* Timer Recupero con Audio Synthesized & Vibrazione */
let timerInt=null,timerSec=0;
function playBeep(){
  try{
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    [880, 1174].forEach((freq, idx) => {
      const osc = ctx.createOscillator(), gain = ctx.createGain();
      osc.type = 'sine'; osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.18, ctx.currentTime + idx * 0.18);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.18 + 0.25);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(ctx.currentTime + idx * 0.18);
      osc.stop(ctx.currentTime + idx * 0.18 + 0.26);
    });
    if(navigator.vibrate) navigator.vibrate([200, 100, 200]);
  }catch(e){}
}

function startTimer(sec){
  timerSec=Math.max(5,+sec||60);
  clearInterval(timerInt);
  $('#timer-box').classList.add('on');
  renderTimer();
  timerInt=setInterval(()=>{
    timerSec--;
    if(timerSec<=0){
      clearInterval(timerInt);
      $('#timer-val').textContent='00:00';
      playBeep();
      toast('⏱ Recupero terminato! Pronto per la prossima serie.');
      setTimeout(()=>$('#timer-box').classList.remove('on'),3500);
    }else renderTimer();
  },1000);
}
function renderTimer(){
  const m=String(Math.floor(timerSec/60)).padStart(2,'0');
  const s=String(timerSec%60).padStart(2,'0');
  $('#timer-val').textContent=`${m}:${s}`;
}
$('#t-plus').onclick=()=>{timerSec+=15;renderTimer()};
$('#t-stop').onclick=()=>{clearInterval(timerInt);$('#timer-box').classList.remove('on')};

/* Copia & Export/Import JSON */
function copyPlan(){
  const tx='SCHEDA ALLENAMENTO FORMA 350\n============================\n\n'+st.plan.map(p=>
    p.n.toUpperCase()+'\n'+p.x.map(r=>{
      const w=r.w?` @ ${r.w}kg`:'';
      const nt=r.nt?` (${r.nt})`:'';
      const ss=r.ss?' [SUPERSET]':'';
      return `• ${EX[r.i].n}: ${r.s} x ${r.r}${w} | rec. ${r.t}s${ss}${nt}`;
    }).join('\n')
  ).join('\n\n');
  if(navigator.clipboard && navigator.clipboard.writeText){
    navigator.clipboard.writeText(tx).then(()=>toast('Scheda copiata negli appunti!')).catch(()=>fallbackCopy(tx));
  }else fallbackCopy(tx);
}
function fallbackCopy(tx){
  const ta=document.createElement('textarea');ta.value=tx;document.body.appendChild(ta);ta.select();
  try{document.execCommand('copy');toast('Scheda copiata negli appunti!')}catch(e){toast('Impossibile copiare')}
  ta.remove();
}
function exportJSON(){
  const blob=new Blob([JSON.stringify({version:4,plan:st.plan,favs:st.favs,history:st.history},null,2)],{type:'application/json'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='scheda-forma-350.json';a.click();
  toast('File JSON scaricato!');
}

/* Tema Chiaro / Scuro */
$('#theme-btn').onclick=()=>{
  const cur=document.documentElement.getAttribute('data-theme');
  const next=cur==='dark'?'light':'dark';
  document.documentElement.setAttribute('data-theme',next);
  st.theme=next;save();
};

/* Event Delegation Globale */
document.addEventListener('click',ev=>{
  const g=s=>ev.target.closest(s);let x;

  if(x=g('[data-goal]')){st.goal=x.dataset.goal;save();cfg()}
  else if(x=g('[data-maxlv]')){st.maxLv=+x.dataset.maxlv;save();cfg()}
  else if(x=g('[data-nd]')){st.nd=+x.dataset.nd;save();cfg()}
  else if(x=g('[data-split]')){st.split=x.dataset.split;save();cfg()}
  else if(x=g('[data-eq]')){
    const k=x.dataset.eq;
    if(st.eq[k]&&Object.values(st.eq).filter(Boolean).length<2)return toast('Mantieni almeno un attrezzo attivo');
    st.eq[k]=st.eq[k]?0:1;save();cfg();
  }
  else if(x=g('[data-k]')){st[x.dataset.k]=x.dataset.k=='lv'?+x.dataset.v:x.dataset.v;st.limit=24;cfg();lib()}
  else if(g('#cf-filter')){st.onlyCF=!st.onlyCF;st.limit=24;cfg();lib()}
  else if(g('#fav-filter')){st.onlyFav=!st.onlyFav;st.limit=24;cfg();lib()}
  else if(g('#reset-filters')){st.q='';st.g='Tutti';st.e='Tutti';st.lv=0;st.onlyFav=false;st.onlyCF=false;st.limit=24;$('#q').value='';cfg();lib()}
  else if(g('#load-more')){st.limit+=36;lib()}
  else if(g('#gen'))gen();
  else if(g('#gen-empty')){st.plan=[{n:'Giorno 1',x:[]}];st.day=0;save();plan();$('#scheda').scrollIntoView();toast('Scheda vuota creata')}
  else if(x=g('[data-fav]')){
    ev.stopPropagation();
    const id=+x.dataset.fav,idx=st.favs.indexOf(id);
    if(idx>-1)st.favs.splice(idx,1);else st.favs.push(id);
    save();cfg();lib();
  }
  else if(x=g('[data-favm]')){
    const id=+x.dataset.favm,idx=st.favs.indexOf(id);
    if(idx>-1)st.favs.splice(idx,1);else st.favs.push(id);
    save();cfg();lib();openModal(id);
  }
  else if(x=g('[data-add]')){ev.stopPropagation();addEx(+x.dataset.add,st.day)}
  else if(x=g('[data-addd]')){addEx(+x.dataset.addd,$('#ds').value);$('#dlg').close()}
  else if(x=g('[data-close]')||ev.target.id=='dlg'){$('#dlg').close()}
  else if(x=g('[data-day]')){st.day=+x.dataset.day;plan()}
  else if(g('[data-newday]')){st.plan.push({n:'Giorno '+(st.plan.length+1),x:[]});st.day=st.plan.length-1;save();plan()}
  else if(g('[data-dupday]')){
    const cur=st.plan[st.day];
    st.plan.push({n:cur.n+' (Copia)',x:JSON.parse(JSON.stringify(cur.x))});
    st.day=st.plan.length-1;save();plan();toast('Giorno duplicato');
  }
  else if(g('[data-cleardone]')){st.plan[st.day].x.forEach(r=>r.done=false);save();plan();toast('Spunte azzerate')}
  else if(g('[data-delday]')){
    if(st.plan.length<=1)return;
    st.plan.splice(st.day,1);st.day=Math.max(0,st.day-1);save();plan();toast('Giorno eliminato');
  }
  else if(g('[data-finishday]')){
    if(!currentUser){ openAuthModal('login'); return toast('🔒 Accedi con le tue credenziali per salvare lo storico allenamenti!'); }
    const cur=st.plan[st.day];
    if(!cur || !cur.x.length) return toast('Aggiungi almeno un esercizio prima di salvare!');
    const sets = cur.x.reduce((a,r)=>a+(+r.s||0),0);
    const vol = Math.round(cur.x.reduce((a,r)=>a+(+r.s||0)*(parseFloat(r.r)||10)*(+r.w||0),0));
    const dateStr = new Date().toLocaleDateString('it-IT',{day:'2-digit',month:'short',year:'numeric'});
    st.history.unshift({day:cur.n, date:dateStr, sets, vol});
    if(st.history.length>50) st.history.pop();
    cur.x.forEach(r=>r.done=false);
    save(); plan(); toast('🏆 Allenamento salvato nello storico! Ottimo lavoro.');
  }
  else if(x=g('[data-timer]')){startTimer(+x.dataset.timer)}
  else if(x=g('[data-act]')){
    const a=st.plan[st.day].x,k=+x.dataset.r,m=x.dataset.act;
    if(m=='del')a.splice(k,1);
    else if(m=='chk')a[k].done=!a[k].done;
    else if(m=='ss')a[k].ss=!a[k].ss;
    else{const z=m=='up'?k-1:k+1;if(z>=0&&z<a.length)[a[k],a[z]]=[a[z],a[k]]}
    save();plan();
  }
  else if(g('[data-copy]'))copyPlan();
  else if(g('[data-print]'))window.print();
  else if(g('[data-export]'))exportJSON();
  else if(g('[data-import]'))$('#imp-file').click();
  else if(g('[data-reset]')){st.plan=[];st.day=0;save();plan();toast('Scheda svuotata')}
  else if(x=g('[data-open]')){openModal(+x.dataset.open)}
  else if(x=g('.card')){openModal(+x.dataset.i)}
});

document.addEventListener('change',ev=>{
  let x;
  if(x=ev.target.closest('[data-f]')){
    const r=st.plan[st.day].x[+x.dataset.r],f=x.dataset.f;
    r[f]=(f=='r'||f=='nt')?x.value:(f=='w'?x.value:Math.max(0,+x.value||0));
    save();plan();
  }else if(x=ev.target.closest('[data-rename]')){
    const idx=+x.dataset.rename;
    if(x.value.trim())st.plan[idx].n=x.value.trim();
    save();plan();
  }
});

$('#imp-file').addEventListener('change',ev=>{
  const file=ev.target.files[0];if(!file)return;
  const reader=new FileReader();
  reader.onload=e=>{
    try{
      const data=JSON.parse(e.target.result);
      if(Array.isArray(data.plan)){
        st.plan=data.plan;
        if(Array.isArray(data.favs))st.favs=data.favs;
        if(Array.isArray(data.history))st.history=data.history;
        st.day=0;save();cfg();lib();plan();toast('Scheda importata con successo!');
      }else toast('Formato file non valido');
    }catch(err){toast('Errore nella lettura del file JSON')}
  };
  reader.readAsText(file);
  ev.target.value='';
});

document.addEventListener('keydown',ev=>{
  const c=ev.target.closest&&ev.target.closest('.card');
  if(c&&(ev.key=='Enter'||ev.key==' ')&&ev.target==c){ev.preventDefault();openModal(+c.dataset.i)}
});
$('#q').addEventListener('input',ev=>{st.q=ev.target.value;st.limit=24;lib()});
$('#dlg').addEventListener('close',()=>{$('#dc').innerHTML=''});

/* Inizializzazione & Loop Animazione SVG con Indici Reali Verificati */
cfg();lib();plan();$('#hf').innerHTML=svg(EX[2],0);
const HERO = EX.reduce((acc, e, idx) => {
  if (/pistol squat \(squat|muscle-up alla sbarra|front lever \(isometria|handstand hold|tuck planche|l-sit a terra|human flag/i.test(e.n)) acc.push(idx);
  return acc;
}, []);
if (!HERO.length) HERO.push(2, 50, 52, 65, 67, 92);

if(!matchMedia('(prefers-reduced-motion:reduce)').matches){
  setInterval(()=>{
    const t=performance.now()/1000,w=.5-.5*Math.cos(t*2*Math.PI/3.4),k=Math.min(1,Math.max(0,(w-.1)/.8));
    const h=$('#hf'),hi=HERO[Math.floor(t/6.8)%HERO.length];
    if(+h.dataset.i!=hi){h.dataset.i=hi;$('#hc').textContent=EX[hi].n}
    $$('.an').forEach(el=>{el.innerHTML=svg(EX[el.dataset.i],k)});
  },70);
}

/* ============================================================================
   COACH AI A DOPPIO LIVELLO:
   1) Interfaccia Pubblica -> AI Basico (risposte fisse/generiche + avviso registrazione)
   2) Utente Registrato + API Key Personale -> Integrazione Gemini Avanzata
   ============================================================================ */
let aiApiBtn = null;

function updateAiModeUI(){
  const sub = $('#ai-mode-sub');
  if(!aiApiBtn || !sub) return;
  if(!currentUser){
    aiApiBtn.textContent = '🔒 Sblocca AI Avanzata';
    sub.textContent = 'Modalità Base Pubblica • Registrati per collegare la tua API Gemini';
  } else if(st.geminiKey && st.geminiKey.trim()){
    aiApiBtn.textContent = '🟢 Gemini Personale Attiva';
    sub.textContent = `Modalità Avanzata Gemini attiva sul profilo di ${currentUser}`;
  } else {
    aiApiBtn.textContent = '⚙️ Registra API Gemini';
    sub.textContent = `Profilo ${currentUser} (AI Base) • Registra la tua API Gemini per l'AI avanzata`;
  }
}

function sanitizeApiKey(raw){
  return String(raw || '').replace(/[\s"'`]+/g, '').trim();
}

async function testGeminiApiKey(apiKey){
  const cleanKey = sanitizeApiKey(apiKey);
  if(!cleanKey) return { ok: false, reason: 'Chiave vuota.' };
  try{
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(cleanKey)}`, {
      method: 'GET',
      mode: 'cors',
      credentials: 'omit',
      referrerPolicy: 'no-referrer'
    });
    const data = await res.json();
    if(!res.ok || data.error){
      return { ok: false, reason: data?.error?.message || `Errore HTTP ${res.status}` };
    }
    return { ok: true, count: (data.models || []).length };
  }catch(err){
    return { ok: false, reason: err.message || 'Failed to fetch', networkBlock: true };
  }
}

(function initAiConfig(){
  const head = $('.ai-head');
  if(!head) return;
  const actions = document.createElement('div');
  actions.style.cssText = 'display:flex;gap:8px;align-items:center;flex-wrap:wrap';
  const oldClear = $('#ai-clear');
  aiApiBtn = document.createElement('button');
  aiApiBtn.className = 'chip';
  aiApiBtn.style.cssText = 'font-size:12px;padding:5px 12px';
  aiApiBtn.onclick = async () => {
    if(!currentUser){
      openAuthModal('register');
      toast('Registrati o accedi per registrare la tua API Key Gemini personale.');
      return;
    }
    const cur = st.geminiKey || '';
    const key = prompt(
      `Inserisci la tua API Key personale di Google Gemini per l'account "${currentUser}" (generabile su aistudio.google.com).\nLascia vuoto per tornare all'assistente di base:`,
      cur
    );
    if(key === null) return;
    const clean = sanitizeApiKey(key);
    st.geminiKey = clean;
    save();
    updateAiModeUI();
    renderChatHistory();

    if(!clean){
      toast('API Key rimossa. Assistente di base attivo.');
      return;
    }

    toast('Verifica connessione API Gemini in corso...');
    const check = await testGeminiApiKey(clean);
    if(check.ok){
      toast(`✅ API Key Gemini verificata e attiva! (${check.count} modelli disponibili)`);
    } else if(check.networkBlock && location.protocol === 'file:'){
      addChatMsg(
        `⚠️ Chiave salvata, ma il browser ha bloccato la richiesta perché stai aprendo il file con file://.\n` +
        `👉 Soluzione rapida: apri la cartella con VS Code ("Open with Live Server") oppure esegui nel terminale:\n` +
        `python -m http.server 8000\ne apri http://localhost:8000/forma_400_ai_v14.html`,
        'bot'
      );
    } else {
      addChatMsg(`⚠️ Chiave salvata, ma il test ha restituito: ${check.reason}`, 'bot');
    }
  };
  actions.appendChild(aiApiBtn);
  actions.appendChild(oldClear);
  head.appendChild(actions);
  updateAiModeUI();
})();

function getAiWelcomeHtml(){
  if(!currentUser){
    return `<div class="msg bot">Ciao! Sono l'assistente di base di FORMA 350. Posso fornirti risposte fisse e informazioni molto generiche su esercizi, progressioni e calcolatori.\n\n🔒 Per informazioni avanzate, analisi personalizzate e intelligenza artificiale generativa, registrati e registra la tua API Gemini personale.</div>`;
  }
  if(!st.geminiKey || !st.geminiKey.trim()){
    return `<div class="msg bot">Bentornato <b>${esc(currentUser)}</b>! Al momento stai usando l'assistente di base con informazioni generiche.\n\n⚙️ Per informazioni avanzate, clicca su "Registra API Gemini" qui in alto e registra la tua API Gemini personale.</div>`;
  }
  return `<div class="msg bot">Bentornato <b>${esc(currentUser)}</b>! La tua API Gemini personale è attiva. Chiedimi pure analisi approfondite della scheda, progressioni su misura, varianti tecniche o consigli nutrizionali.</div>`;
}

function renderChatHistory(){
  const box = $('#ai-msgs');
  if(!box) return;
  const welcome = getAiWelcomeHtml();
  if(!st.chatHistory.length){
    box.innerHTML = welcome;
    return;
  }
  box.innerHTML = welcome + st.chatHistory.map(m => `<div class="msg ${m.who}">${esc(m.text)}</div>`).join('');
  box.scrollTop = box.scrollHeight;
}

function addChatMsg(text, who, persist = true){
  const box = $('#ai-msgs');
  const div = document.createElement('div');
  div.className = 'msg ' + who;
  div.textContent = text;
  box.appendChild(div);
  box.scrollTop = box.scrollHeight;
  if(persist){
    st.chatHistory.push({who, text, ts: Date.now()});
    save();
  }
  return div;
}

function findBestExercise(query){
  const q = query.toLowerCase().replace(/[^\w\sàèéìòù]/g, ' ').trim();
  if(!q) return null;
  let exact = EX.find(e => e.n.toLowerCase().includes(q));
  if(exact) return exact;
  const tokens = q.split(/\s+/).filter(w => w.length > 2 && !['con','alla','alle','per','del','gli','una','che','come','faccio'].includes(w));
  if(!tokens.length) return null;
  let best = null, bestScore = 0;
  EX.forEach(e => {
    const name = e.n.toLowerCase();
    let score = 0;
    tokens.forEach(t => { if(name.includes(t)) score += t.length; });
    if(score > bestScore){ bestScore = score; best = e; }
  });
  return bestScore >= 4 ? best : null;
}

/* AI Basico: risposte fisse e informazioni molto generiche + messaggio automatico di upgrade */
function runBasicPublicBot(rawQ){
  const q = rawQ.toLowerCase().trim();
  const upgradeNotice = currentUser
    ? `\n\n---\n⚙️ Questa è una risposta automatica di base con informazioni generiche. Per informazioni avanzate, registra la tua API Gemini personale dal pulsante "Registra API Gemini" qui sopra.`
    : `\n\n---\n🔒 Questa è una risposta automatica di base con informazioni generiche. Per informazioni avanzate, registrati e registra la tua API Gemini personale.`;

  let baseAnswer = '';

  if(/analiz|scheda|volume|bilanciat|mia routine/.test(q)){
    baseAnswer = `📊 Informazioni generali sulla scheda:\n` +
      `• Una scheda equilibrata allena tutti i gruppi muscolari principali con 10-16 serie settimanali per distretto.\n` +
      `• Bilancia sempre i movimenti di spinta (petto e spalle) con quelli di tirata (schiena).\n` +
      `• Usa il generatore nella Sezione 1 per creare una base automatica.`;
  } else if(/trazion|pull.?up|muscle.?up/.test(q)){
    baseAnswer = `💪 Indicazioni generiche Trazioni & Muscle-Up:\n` +
      `• Parti da sospensioni alla sbarra (dead hang) e trazioni australiane.\n` +
      `• Passa poi alle trazioni negative lente prima di eseguire le ripetizioni complete.\n` +
      `• Il muscle-up richiede una trazione esplosiva al petto combinata a un dip sulla sbarra.`;
  } else if(/vertical|handstand|planche|bandier|human flag/.test(q)){
    baseAnswer = `🤸 Indicazioni generiche Verticale & Planche:\n` +
      `• Rinforza prima il core con l'Hollow body hold e i polsi con il riscaldamento articolare.\n` +
      `• Esercitati con i Pike push-up e la verticale al muro per costruire forza nelle spalle.\n` +
      `• Per la Planche inizia dal Planche lean a terra mantenendo i gomiti bloccati.`;
  } else if(/crossfit|wod|thruster|clean|snatch|wall ball|metcon|amrap/.test(q)){
    baseAnswer = `🔥 Indicazioni generiche CrossFit & WOD:\n` +
      `• I WOD combinano pesistica olimpica (Clean, Snatch, Thruster), ginnastica alla sbarra e condizionamento metabolico (Burpees, Wall Ball, Double Unders).\n` +
      `• Usa il filtro "🔥 CrossFit (50)" nella Sezione 2 oppure seleziona l'obiettivo "CrossFit & WOD Funzionale" nella Sezione 1.`;
  } else if(/pistol|glute|gambe|squat/.test(q)){
    baseAnswer = `🦵 Indicazioni generiche Gambe & Glutei:\n` +
      `• Alterna esercizi di accosciata (squat, affondi) a esercizi per la catena posteriore (stacco rumeno, hip thrust).\n` +
      `• Mantieni il tallone ben poggiato a terra e controlla sempre la discesa.`;
  } else if(/calori|dieta|macro|protein|dimagr|massa|acqua/.test(q)){
    baseAnswer = `🥗 Informazioni generiche Nutrizione & Idratazione:\n` +
      `• Per aumentare la massa serve un moderato surplus calorico; per dimagrire un leggero deficit.\n` +
      `• Mantieni un adeguato apporto proteico giornaliero e bevi circa 30-35 ml di acqua per kg di peso corporeo (vedi Sezioni 4 e 5).`;
  } else if(/male|dolore|fastidio|infortuni|spall|ginocchi|schien/.test(q)){
    baseAnswer = `🩺 Indicazione generale:\n` +
      `• In caso di fastidio o dolore, sospendi l'esercizio che lo provoca, riduci i carichi e cura la tecnica esecutiva.\n` +
      `• Per dolori persistenti consulta sempre un medico o un fisioterapista.`;
  } else if(/settim[oa] giorn|7.? giorn|tutti i giorni|riposo/.test(q)){
    baseAnswer = `🗓️ Riposo settimanale:\n` +
      `• Il recupero è indispensabile per permettere ai muscoli di rigenerarsi e crescere: prevedi almeno 1-2 giorni di riposo o attività leggera a settimana.`;
  } else {
    const foundEx = findBestExercise(q);
    if(foundEx){
      baseAnswer = `📌 ${foundEx.n} (${LV[foundEx.l]} • ${EQ[foundEx.e]})\n` +
        `• Muscoli coinvolti: ${foundEx.m.map(m => MN[m]).join(', ')}\n` +
        `• Esecuzione sintetica: ${foundEx.d}`;
    } else {
      const matchedGrp = GRP.find(g => q.includes(g.toLowerCase()));
      if(matchedGrp){
        const sample = EX.filter(e => e.g === matchedGrp).slice(0, 4).map(e => `• ${e.n}`).join('\n');
        baseAnswer = `💪 Alcuni esercizi generali per ${matchedGrp}:\n${sample}\n\nConsulta la Sezione 2 per vedere tutti i 350 esercizi.`;
      } else {
        baseAnswer = `ℹ️ Risposta automatica FORMA 350:\n` +
          `Posso fornirti informazioni molto generiche su esercizi (es. squat, panca, trazioni, verticale), progressioni di base, riposo, calorie e idratazione.`;
      }
    }
  }

  return baseAnswer + upgradeNotice;
}

async function callGeminiModel(apiKey, model, promptText){
  const cleanKey = sanitizeApiKey(apiKey);
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(cleanKey)}`, {
    method: 'POST',
    mode: 'cors',
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: promptText }] }]
    })
  });
  const data = await res.json();
  if(!res.ok || data.error){
    throw new Error(data?.error?.message || `HTTP ${res.status}`);
  }
  const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if(!reply) throw new Error('Risposta vuota dal modello.');
  return reply;
}

async function handleAiSubmit(txt){
  const userApiKey = currentUser ? sanitizeApiKey(st.geminiKey) : '';

  // LIVELLO 1: Interfaccia pubblica (non registrato) o profilo senza API Key personale -> AI Basico
  if(!currentUser || !userApiKey){
    setTimeout(() => addChatMsg(runBasicPublicBot(txt), 'bot'), 180);
    return;
  }

  // LIVELLO 2: Utente registrato con API Key Gemini personale -> AI Avanzato
  const thinkingMsg = addChatMsg('⏳ Sto consultando la tua AI Gemini personale con i dati del profilo...', 'bot', false);
  const planSummary = st.plan.length
    ? st.plan.map(d => `${d.n}: ${d.x.map(r => `${EX[r.i].n} (${r.s}x${r.r}${r.w ? ' @ '+r.w+'kg' : ''})`).join(', ')}`).join(' | ')
    : 'Nessuna scheda ancora creata';
  const weightsSummary = st.weights.length
    ? st.weights.slice(-3).map(w => `${w.date}: ${w.w}kg`).join(', ')
    : 'Nessuna pesata registrata';
  const sysContext = `Sei FORMA AI Coach Avanzato, un esperto personal trainer, preparatore atletico e specialista di calisthenics. Rispondi in italiano in modo approfondito, chiaro, pratico e personalizzato.
Profilo Utente (${currentUser}): Obiettivo=${GN[st.goal]}, Livello=${LV[st.maxLv]}, Target Calorico=${$('#cal-target').textContent}, Macro=${$('#macro-leg').innerText.replace(/\n/g, ' ')}, Acqua=${$('#wat-tot').textContent}, Ultime pesate=[${weightsSummary}], Giorni scheda=${st.plan.length}, Scheda attuale=[${planSummary}].`;
  const fullPrompt = sysContext + '\n\nDomanda utente: ' + txt;

  try{
    let reply;
    let modelsToTry = ['gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-2.5-pro', 'gemini-3.1-flash-lite-preview'];
    try {
      const listRes = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(userApiKey)}`, {
        mode: 'cors',
        credentials: 'omit',
        referrerPolicy: 'no-referrer'
      });
      const listData = await listRes.json();
      if (listData && Array.isArray(listData.models)) {
        const dynamicModels = listData.models
          .filter(m => Array.isArray(m.supportedGenerationMethods) && m.supportedGenerationMethods.includes('generateContent'))
          .map(m => m.name.replace(/^models\//, ''))
          .filter(name => /gemini/i.test(name) && !/vision|embedding|aqa|tts|image|audio|robotics|computer-use/i.test(name));
        if (dynamicModels.length) {
          dynamicModels.sort((a, b) => {
            const score = s => (/flash/i.test(s) ? 10 : 0) + (/2\.5|3\./i.test(s) ? 6 : 0);
            return score(b) - score(a);
          });
          modelsToTry = [...new Set([...dynamicModels, ...modelsToTry])];
        }
      }
    } catch (e) {}

    let lastErr;
    for(const m of modelsToTry){
      try{
        reply = await callGeminiModel(userApiKey, m, fullPrompt);
        break;
      }catch(e){
        lastErr = e;
      }
    }
    if(!reply) throw lastErr || new Error('Nessun modello disponibile.');
    thinkingMsg.textContent = reply;
    st.chatHistory.push({who:'bot', text:reply, ts:Date.now()});
    save();
  }catch(err){
    const isFileProto = location.protocol === 'file:';
    const extraHint = isFileProto
      ? '\n💡 Soluzione: il file è aperto con file:// e il browser blocca le chiamate API esterne. Avvia un server locale nella cartella del file (es. `python -m http.server 8000` oppure Live Server di VS Code) e aprilo su http://localhost:8000/forma_400_ai_v14.html.'
      : '\n💡 Verifica che la chiave su Google AI Studio non abbia restrizioni HTTP referrer incompatibili e che AdBlocker/VPN non blocchino generativelanguage.googleapis.com.';
    const fallbackReply = `⚠️ Errore con la tua API Key Gemini (${err.message}).${extraHint}\n\n--- Risposta Base ---\n` + runBasicPublicBot(txt);
    thinkingMsg.textContent = fallbackReply;
    st.chatHistory.push({who:'bot', text:fallbackReply, ts:Date.now()});
    save();
  }
}

$('#ai-form').addEventListener('submit', ev => {
  ev.preventDefault();
  const inp = $('#ai-q');
  const txt = inp.value.trim();
  if(!txt) return;
  addChatMsg(txt, 'usr');
  inp.value = '';
  handleAiSubmit(txt);
});

$$('.ai-quick button').forEach(btn => {
  btn.addEventListener('click', () => {
    const p = btn.dataset.prompt;
    addChatMsg(p, 'usr');
    handleAiSubmit(p);
  });
});

$('#ai-clear').addEventListener('click', () => {
  st.chatHistory = [];
  save();
  renderChatHistory();
});

/* ============================================================================
   STORICO PESATE, PROMEMORIA PERIODICO & GRAFICO DI DISPERSIONE
   ============================================================================ */
function renderWeights(){
  const freqSel = $('#w-freq');
  const dateInp = $('#w-date');
  if(!freqSel) return;
  freqSel.value = String(st.wFreq || 7);
  if(!dateInp.value) dateInp.value = new Date().toISOString().slice(0,10);

  // Ordina pesate dalla più vecchia alla più recente per grafico
  const sorted = [...st.weights].sort((a,b) => a.date.localeCompare(b.date));
  const alertBox = $('#weigh-alert');
  const freqLabel = {1:'giornaliero',3:'ogni 3 giorni',7:'settimanale',14:'bisettimanale',30:'mensile'}[st.wFreq] || `ogni ${st.wFreq} giorni`;

  if(!sorted.length){
    alertBox.innerHTML = `<div class="weigh-banner"><div><b>🔔 Promemoria controllo (${freqLabel}):</b> Non hai ancora registrato nessuna pesata. Inserisci oggi il tuo peso iniziale!</div><button class="btn" style="padding:7px 14px;font-size:13px" onclick="$('#w-val').focus()">Pesati ora</button></div>`;
  } else {
    const last = sorted[sorted.length - 1];
    const lastTs = new Date(last.date + 'T00:00:00').getTime();
    const daysPassed = Math.floor((Date.now() - lastTs) / 86400000);
    const dueIn = st.wFreq - daysPassed;
    if(dueIn <= 0){
      alertBox.innerHTML = `<div class="weigh-banner" style="border-color:var(--hl)"><div><b>⏰ È il momento di pesarti!</b> Controllo ${freqLabel} scaduto (ultima pesata: <b>${last.date}</b>, ${daysPassed} giorni fa).</div><button class="btn" style="padding:7px 14px;font-size:13px" onclick="$('#w-val').focus()">Registra pesata</button></div>`;
    } else {
      alertBox.innerHTML = `<div class="weigh-banner"><div><b>✅ Controllo ${freqLabel} in regola:</b> Ultima pesata <b>${last.w} kg</b> il ${last.date}. Prossima pesata richiesta tra <b>${dueIn} ${dueIn===1?'giorno':'giorni'}</b>.</div></div>`;
    }
  }

  // Lista ultime pesate (più recenti in alto)
  const listEl = $('#w-list');
  if(!sorted.length){
    listEl.innerHTML = '<div class="mu" style="padding:8px">Nessuna pesata salvata.</div>';
  } else {
    listEl.innerHTML = [...sorted].reverse().map((item, revIdx) => {
      const origIdx = st.weights.indexOf(item);
      const extra = [item.waist ? `Vita: ${item.waist}cm` : '', item.bf ? `BF: ${item.bf}%` : ''].filter(Boolean).join(' • ');
      return `<div class="hist-item">
        <div><b>${item.w} kg</b> <span class="mu">(${item.date})</span>${extra?`<div class="mu" style="font-size:11px">${extra}</div>`:''}</div>
        <button class="chip" data-delweight="${origIdx}" style="padding:3px 9px;font-size:12px;color:var(--hl)" title="Elimina">✕</button>
      </div>`;
    }).join('');
  }

  // Delta complessivo
  const deltaEl = $('#w-delta-badge');
  if(sorted.length >= 2){
    const diff = +(sorted[sorted.length-1].w - sorted[0].w).toFixed(1);
    const sign = diff > 0 ? '+' : '';
    const col = diff === 0 ? 'var(--mu)' : (diff > 0 ? 'var(--pri)' : 'var(--ok)');
    deltaEl.innerHTML = `<span style="color:${col}">Variazione totale: ${sign}${diff} kg</span>`;
  } else {
    deltaEl.textContent = '';
  }

  // Grafico di dispersione SVG
  const chartEl = $('#w-chart');
  if(!sorted.length){
    chartEl.innerHTML = '<div class="mu" style="text-align:center;padding:60px 10px">Registra almeno una pesata per visualizzare il grafico di dispersione.</div>';
    return;
  }

  const W = 560, H = 240, padL = 46, padR = 22, padT = 22, padB = 38;
  const plotW = W - padL - padR, plotH = H - padT - padB;
  const weights = sorted.map(d => d.w);
  const minW = Math.floor(Math.min(...weights) - 1.5);
  const maxW = Math.ceil(Math.max(...weights) + 1.5);
  const rangeW = Math.max(2, maxW - minW);

  const times = sorted.map(d => new Date(d.date + 'T00:00:00').getTime());
  const minT = Math.min(...times), maxT = Math.max(...times);
  const rangeT = maxT - minT;

  const pts = sorted.map((d, idx) => {
    const t = times[idx];
    const x = sorted.length === 1 ? padL + plotW / 2 : (rangeT > 0 ? padL + ((t - minT) / rangeT) * plotW : padL + (idx / (sorted.length - 1)) * plotW);
    const y = padT + plotH - ((d.w - minW) / rangeW) * plotH;
    return {x, y, w: d.w, date: d.date};
  });

  // Griglia orizzontale (4 tacche)
  let gridSvg = '';
  for(let g = 0; g <= 4; g++){
    const val = minW + (rangeW * g / 4);
    const gy = padT + plotH - (g / 4) * plotH;
    gridSvg += `<line x1="${padL}" y1="${gy}" x2="${W-padR}" y2="${gy}" stroke="var(--ln)" stroke-dasharray="3 3"/>`;
    gridSvg += `<text x="${padL-8}" y="${gy+4}" text-anchor="end" fill="var(--mu)" font-size="11">${val.toFixed(1)}</text>`;
  }

  // Linea di tendenza (regressione lineare semplice se >= 2 punti)
  let trendSvg = '';
  if(pts.length >= 2){
    const n = pts.length;
    const sumX = pts.reduce((a,p)=>a+p.x,0), sumY = pts.reduce((a,p)=>a+p.y,0);
    const sumXY = pts.reduce((a,p)=>a+p.x*p.y,0), sumXX = pts.reduce((a,p)=>a+p.x*p.x,0);
    const denom = (n * sumXX - sumX * sumX);
    if(denom !== 0){
      const slope = (n * sumXY - sumX * sumY) / denom;
      const intercept = (sumY - slope * sumX) / n;
      const x1 = pts[0].x, y1 = slope * x1 + intercept;
      const x2 = pts[n-1].x, y2 = slope * x2 + intercept;
      trendSvg = `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="var(--acc)" stroke-width="2.5" stroke-dasharray="6 4"/>`;
    }
  }

  const dotsSvg = pts.map(p => `
    <g>
      <circle cx="${p.x}" cy="${p.y}" r="6" fill="var(--pri)" stroke="var(--cd)" stroke-width="2">
        <title>${p.date}: ${p.w} kg</title>
      </circle>
      <text x="${p.x}" y="${p.y - 10}" text-anchor="middle" fill="var(--ink)" font-weight="700" font-size="11">${p.w}</text>
      <text x="${p.x}" y="${H - 12}" text-anchor="middle" fill="var(--mu)" font-size="10">${p.date.slice(5)}</text>
    </g>`).join('');

  chartEl.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Grafico di dispersione pesate">
    ${gridSvg}
    <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT+plotH}" stroke="var(--ln)" stroke-width="1.5"/>
    <line x1="${padL}" y1="${padT+plotH}" x2="${W-padR}" y2="${padT+plotH}" stroke="var(--ln)" stroke-width="1.5"/>
    ${trendSvg}
    ${dotsSvg}
  </svg>`;
}

$('#w-freq').addEventListener('change', ev => {
  st.wFreq = +ev.target.value || 7;
  save();
  renderWeights();
  toast('Frequenza pesate aggiornata!');
});

$('#w-add-btn').addEventListener('click', () => {
  const date = $('#w-date').value || new Date().toISOString().slice(0,10);
  const w = parseFloat($('#w-val').value);
  const waist = parseFloat($('#w-waist').value) || null;
  const bf = parseFloat($('#w-bf').value) || null;
  if(!w || w < 30 || w > 300) return toast('Inserisci un peso valido in kg!');
  const existingIdx = st.weights.findIndex(item => item.date === date);
  const entry = {date, w: +w.toFixed(1), waist, bf};
  if(existingIdx > -1) st.weights[existingIdx] = entry;
  else st.weights.push(entry);
  $('#w-val').value = '';
  $('#w-waist').value = '';
  $('#w-bf').value = '';
  if(currentUser){
    st.bodyProfile = Object.assign(st.bodyProfile || {}, { w: entry.w });
    DIET_STATE.w = entry.w;
    if($('#d-w')) $('#d-w').value = entry.w;
    if($('#cal-w')) $('#cal-w').value = entry.w;
    if($('#wat-w')) $('#wat-w').value = entry.w;
    st.dietPrefs = Object.assign(st.dietPrefs || { ...DIET_STATE }, { w: entry.w });
    calcCalories();
    calcWater();
    computeDietCalories();
  }
  save();
  renderWeights();
  toast(`⚖️ Pesata di ${entry.w} kg registrata e salvata sul profilo!`);
});

document.addEventListener('click', ev => {
  const btn = ev.target.closest('[data-delweight]');
  if(btn){
    st.weights.splice(+btn.dataset.delweight, 1);
    save();
    renderWeights();
    toast('Rilevazione eliminata');
  }
});

renderChatHistory();
renderWeights();


/* Gestione Modale Credenziali, Login, Registrazione e Logout */
$('#auth-btn').addEventListener('click', () => {
  if(currentUser){
    $('#pesate').scrollIntoView({behavior:'smooth'});
  } else {
    openAuthModal('login');
  }
});
function exportFullProfileJSON(){
  if(!currentUser){
    toast('⚠️ Accedi prima al tuo profilo personale per esportarlo.');
    return;
  }
  save();
  const db = getUsersDB();
  const userObj = db[currentUser];
  if(!userObj){
    toast('Errore nel recupero dei dati del profilo.');
    return;
  }
  const backup = {
    app: 'FORMA_400',
    type: 'full_profile_backup',
    version: 1,
    exportedAt: new Date().toISOString(),
    username: currentUser,
    profile: {
      passHash: userObj.passHash,
      created: userObj.created || new Date().toISOString().slice(0,10),
      data: userObj.data
    }
  };
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  const dateStr = new Date().toISOString().slice(0,10);
  a.download = `forma400_profilo_${currentUser}_${dateStr}.json`;
  a.click();
  URL.revokeObjectURL(a.href);
  toast(`💾 Backup completo del profilo "${currentUser}" scaricato!`);
}

function handleProfileImportFile(file){
  if(!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    try{
      const parsed = JSON.parse(e.target.result);
      if(parsed.type !== 'full_profile_backup' || !parsed.username || !parsed.profile || !parsed.profile.data){
        toast('⚠️ File non riconosciuto come backup profilo FORMA 400.');
        return;
      }
      const uname = String(parsed.username).trim().toLowerCase();
      const db = getUsersDB();
      if(db[uname]){
        const ok = confirm(`Il profilo "${uname}" esiste già su questo browser. Vuoi sovrascriverlo con i dati del backup (${parsed.exportedAt ? parsed.exportedAt.slice(0,10) : 'file'})?`);
        if(!ok) return;
      }
      db[uname] = {
        passHash: parsed.profile.passHash || hashPass('1234'),
        created: parsed.profile.created || new Date().toISOString().slice(0,10),
        data: parsed.profile.data
      };
      saveUsersDB(db);
      if(window.FormaCloud) window.FormaCloud.saveUser(uname, db[uname]);
      currentUser = uname;
      localStorage.setItem(SESSION_KEY, uname);
      loadUserState();
      if($('#auth-dlg')?.open) $('#auth-dlg').close();
      applyProfileInputs();
      cfg();
      lib();
      plan();
      if(typeof renderChatHistory === 'function') renderChatHistory();
      if(typeof renderWeights === 'function') renderWeights();
      if(typeof initDietUI === 'function') initDietUI();
      
window.syncActiveUserFromCloud = async function() {
  if (!currentUser || !window.FormaCloud) return;
  const cloudRec = await window.FormaCloud.loadUser(currentUser);
  if (cloudRec && cloudRec.data) {
    const db = getUsersDB();
    db[currentUser] = {
      passHash: cloudRec.passHash || (db[currentUser] && db[currentUser].passHash) || '',
      created: cloudRec.created || (db[currentUser] && db[currentUser].created) || new Date().toISOString().slice(0,10),
      data: cloudRec.data
    };
    saveUsersDB(db);
    loadUserState();
    applyProfileInputs(); cfg(); lib(); plan();
    if(typeof renderChatHistory === 'function') renderChatHistory();
    if(typeof renderWeights === 'function') renderWeights();
    if(typeof initDietUI === 'function') initDietUI();
    updateAuthUI();
    if(typeof updateAiModeUI === 'function') updateAiModeUI();
  }
};

updateAuthUI();
      if(typeof updateAiModeUI === 'function') updateAiModeUI();
      toast(`✅ Profilo "${uname}" ripristinato e sbloccato con tutti i tuoi dati!`);
    }catch(err){
      toast('❌ Errore nella lettura del file JSON di backup.');
    }
  };
  reader.readAsText(file);
}

$('#gate-login-btn').addEventListener('click', () => openAuthModal('login'));
$('#gate-reg-btn').addEventListener('click', () => openAuthModal('register'));
$('#gate-imp-profile-btn')?.addEventListener('click', () => $('#imp-profile-file').click());
$('#dlg-imp-profile-btn')?.addEventListener('click', () => $('#imp-profile-file').click());
$('#imp-profile-file')?.addEventListener('change', ev => {
  handleProfileImportFile(ev.target.files[0]);
  ev.target.value = '';
});
document.addEventListener('click', ev => {
  if(ev.target.closest('#export-profile-btn')) exportFullProfileJSON();
  else if(ev.target.closest('#import-profile-btn')) $('#imp-profile-file').click();
});
$('#auth-close').addEventListener('click', () => $('#auth-dlg').close());
$('#auth-dlg').addEventListener('click', ev => { if(ev.target.id === 'auth-dlg') $('#auth-dlg').close(); });
$('#tab-login').addEventListener('click', () => openAuthModal('login'));
$('#tab-reg').addEventListener('click', () => openAuthModal('register'));

$('#auth-form').addEventListener('submit', async ev => {
  ev.preventDefault();
  const user = $('#auth-user').value.trim().toLowerCase();
  const pass = $('#auth-pass').value;
  const errEl = $('#auth-err');
  errEl.style.display = 'none';

  if(user.length < 3 || pass.length < 4){
    errEl.textContent = 'Inserisci uno username di almeno 3 caratteri e una password/PIN di almeno 4 caratteri.';
    errEl.style.display = 'block';
    return;
  }

  const db = getUsersDB();
  const submitBtn = $('#auth-submit');
  const prevBtnTxt = submitBtn.textContent;
  submitBtn.disabled = true;
  submitBtn.textContent = '⏳ Sincronizzazione cloud...';

  try {
    if(authMode === 'register'){
      if(db[user]){
        errEl.textContent = 'Questo username esiste già. Passa alla scheda "Accedi" oppure scegli un altro nome.';
        errEl.style.display = 'block';
        return;
      }
      if(window.FormaCloud && window.FormaCloud.registerAuth){
        try {
          await window.FormaCloud.registerAuth(user, pass);
        } catch(authErr) {
          if(authErr.code === 'auth/email-already-in-use'){
            errEl.textContent = 'Questo username è già registrato sul cloud. Passa alla scheda "Accedi".';
          } else {
            errEl.textContent = 'Errore registrazione cloud: ' + (authErr.message || authErr.code);
          }
          errEl.style.display = 'block';
          return;
        }
      }
      db[user] = {
        passHash: hashPass(pass),
        created: new Date().toISOString().slice(0,10),
        data: {
          goal:st.goal, maxLv:st.maxLv, nd:st.nd, split:st.split, eq:st.eq,
          plan:st.plan, favs:st.favs, theme:st.theme, history:[], chatHistory:[], weights:[], wFreq:7, geminiKey:'',
          dietPrefs:{ ...DIET_STATE }, dietPlan:null,
          bodyProfile: defaultState().bodyProfile
        }
      };
      saveUsersDB(db);
      if(window.FormaCloud) await window.FormaCloud.saveUser(user, db[user]);
      currentUser = user;
      localStorage.setItem(SESSION_KEY, user);
      loadUserState();
      $('#auth-dlg').close();
      applyProfileInputs(); cfg(); lib(); plan(); renderChatHistory(); renderWeights(); initDietUI(); updateAuthUI(); updateAiModeUI();
      toast(`✨ Profilo "${user}" creato e protetto su cloud!`);
    } else {
      let cloudUser = null;
      if(window.FormaCloud && window.FormaCloud.loginAuth){
        try {
          await window.FormaCloud.loginAuth(user, pass);
          cloudUser = await window.FormaCloud.loadUser(user);
        } catch(authErr) {
          if(!db[user] || db[user].passHash !== hashPass(pass)){
            errEl.textContent = 'Credenziali non valide. Controlla username e password oppure crea un nuovo profilo.';
            errEl.style.display = 'block';
            return;
          }
        }
      }
      const record = cloudUser || db[user];
      if(!record || (!cloudUser && record.passHash !== hashPass(pass))){
        errEl.textContent = 'Credenziali non valide. Controlla username e password oppure crea un nuovo profilo.';
        errEl.style.display = 'block';
        return;
      }
      db[user] = {
        passHash: hashPass(pass),
        created: record.created || new Date().toISOString().slice(0,10),
        data: record.data || defaultState()
      };
      saveUsersDB(db);
      currentUser = user;
      localStorage.setItem(SESSION_KEY, user);
      loadUserState();
      $('#auth-dlg').close();
      applyProfileInputs(); cfg(); lib(); plan(); renderChatHistory(); renderWeights(); initDietUI(); updateAuthUI(); updateAiModeUI();
      toast(`🔓 Bentornato ${user}! Dati protetti sincronizzati dal cloud.`);
    }
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = prevBtnTxt;
  }
});

document.addEventListener('click', ev => {
  if(ev.target.closest('#logout-btn')){
    if(window.FormaCloud && window.FormaCloud.logoutAuth) window.FormaCloud.logoutAuth();
    currentUser = null;
    localStorage.removeItem(SESSION_KEY);
    loadUserState();
    applyProfileInputs(); cfg(); lib(); plan(); renderChatHistory(); renderWeights(); initDietUI(); updateAuthUI(); updateAiModeUI();
    toast('🚪 Disconnesso. Spazio personale protetto.');
  }
});

updateAuthUI();

/* ============================================================================
   GENERATORE DIETA SU MISURA & FABBISOGNO CALORICO (AREA PERSONALE v14)
   ============================================================================ */
const DIET_STATE = {
  sex: 'm',
  age: 28,
  w: 75,
  h: 178,
  act: 1.55,
  goal: 'bulk',       // cut | recomp | maint | bulk
  type: 'omnivore',   // omnivore | mediterranean | highprot | vegetarian | vegan | keto
  time: 'fast',       // fast | medium | advanced
  budget: 'normal'    // budget | normal | luxury
};

const MEAL_SPLITS = [
  { key: 'colazione', label: '☀️ Colazione', pct: 0.25 },
  { key: 'pranzo',    label: '🍝 Pranzo',    pct: 0.35 },
  { key: 'spuntino',  label: '🥜 Spuntino',  pct: 0.15 },
  { key: 'cena',      label: '🌙 Cena',      pct: 0.25 }
];

const MEAL_DB = {
  colazione: [
    { types:['omnivore','mediterranean','highprot','vegetarian'], time:'fast', budget:'budget', name:'Porridge d\'avena con latte e uova sode', base:'Fiocchi d\'avena, latte parzialmente scremato, 2 uova sode, cannella', prep:'5 min: scalda l\'avena nel latte (microonde/pentolino) e abbina uova sode già pronte.' },
    { types:['omnivore','mediterranean','highprot','vegetarian'], time:'fast', budget:'normal', name:'Yogurt greco 0%, muesli croccante e frutti di bosco', base:'Yogurt greco 0%, muesli integrale senza zuccheri, mirtilli, miele, mandorle', prep:'3 min: assembla lo yogurt greco in ciotola con muesli, frutta fresca e mandorle.' },
    { types:['omnivore','mediterranean','highprot'], time:'fast', budget:'luxury', name:'Toast di segale artigianale con salmone selvaggio, avocado e uova bio', base:'Pane di segale a lievitazione naturale, salmone selvaggio affumicato, avocado Hass, uova bio', prep:'8 min: tosta il pane, disponi avocado a fette, salmone selvaggio e uova strapazzate morbide.' },
    { types:['omnivore','mediterranean','highprot','vegetarian'], time:'medium', budget:'budget', name:'Crepes proteiche di albume e farina d\'avena con marmellata 100% frutta', base:'Albume d\'uovo, farina d\'avena, composta di frutta senza zuccheri aggiunti', prep:'15 min: frusta albume e avena, cuoci in padella antiaderente 2 min per lato e farcisci.' },
    { types:['omnivore','mediterranean','highprot','vegetarian'], time:'medium', budget:'normal', name:'Pancake proteici avena, albume, banana e burro d\'arachidi', base:'Farina d\'avena, albumi, banana matura, burro d\'arachidi 100%', prep:'18 min: frulla gli ingredienti, cuoci i pancake a fuoco dolce e guarnisci con burro d\'arachidi.' },
    { types:['omnivore','mediterranean','highprot','vegetarian'], time:'advanced', budget:'normal', name:'Torta morbida in padella con ricotta, avena, mele e cannella', base:'Ricotta vaccina, fiocchi d\'avena, mela renetta, 1 uovo, lievito per dolci', prep:'35 min: amalgama l\'impasto e cuoci coperto a fiamma bassissima fino a doratura.' },
    { types:['omnivore','mediterranean','highprot','vegetarian'], time:'advanced', budget:'luxury', name:'French toast brioche proteico con crema di ricotta, pistacchio di Bronte e lamponi', base:'Pan brioche integrale artigianale, albume, ricotta fresca, crema pura di pistacchio DOP, lamponi', prep:'35 min: immergi le fette nell\'albume aromatizzato alla vaniglia, rosola nel burro chiarificato e farcisci.' },
    { types:['vegan'], time:'fast', budget:'budget', name:'Avena istantanea con bevanda di soia e semi di lino', base:'Fiocchi d\'avena, bevanda di soia senza zuccheri, semi di lino macinati, banana', prep:'5 min: idrata i fiocchi d\'avena nella bevanda di soia calda e aggiungi banana e semi.' },
    { types:['vegan'], time:'fast', budget:'normal', name:'Yogurt di soia al naturale con granola proteica e frutti rossi', base:'Yogurt di soia senza zuccheri, granola croccante, lamponi, noci', prep:'3 min: versa lo yogurt in tazza e completa con granola e frutta.' },
    { types:['vegan'], time:'medium', budget:'normal', name:'Tofu scramble alla curcuma su pane integrale con avocado', base:'Tofu al naturale, curcuma, pane integrale tostato, avocado, pomodorini', prep:'15 min: sbriciola il tofu in padella con curcuma e pepe nero e servilo su pane tostato.' },
    { types:['vegan'], time:'advanced', budget:'luxury', name:'Chia pudding al cocco con proteine di pisello, mango fresco e noci pecan', base:'Semi di chia, latte di cocco bio, isolato proteico vegano, mango maturo, noci pecan', prep:'35 min (+ riposo): monta la crema al cocco e chia e stratifica con dadolata di mango e noci pecan.' },
    { types:['keto'], time:'fast', budget:'budget', name:'Uova strapazzate al burro con pancetta croccante', base:'3 uova intere, burro, bacon croccante, caffè amaro', prep:'7 min: rosola il bacon in padella e strapazza le uova nel fondo di cottura.' },
    { types:['keto'], time:'medium', budget:'normal', name:'Omelette al formaggio stagionato, spinacini e semi di zucca', base:'3 uova, formaggio grattugiato, spinaci freschi, olio EVO, semi di zucca', prep:'15 min: appassisci gli spinaci, versa le uova sbattute con formaggio e piega l\'omelette.' },
    { types:['keto'], time:'advanced', budget:'luxury', name:'Uova alla Benedict keto su cialda di parmigiano con salmone selvaggio e avocado', base:'Uova bio in camicia, cialda croccante di Parmigiano 36 mesi, salmone selvaggio, salsa olandese', prep:'35 min: prepara le cialde al forno, monta la salsa olandese a bagnomaria e impiatta con uova in camicia.' }
  ],
  pranzo: [
    { types:['omnivore','mediterranean','highprot'], time:'fast', budget:'budget', name:'Riso basmati, tonno al naturale, ceci e olio EVO', base:'Riso basmati precotto/veloce, tonno al naturale, ceci in vetro, olio extravergine d\'oliva', prep:'8 min: scalda il riso e unisci tonno sgocciolato, ceci e olio EVO a crudo.' },
    { types:['omnivore','mediterranean','highprot'], time:'fast', budget:'normal', name:'Bowl di pollo grigliato, quinoa, edamame e avocado', base:'Petto di pollo a straccetti, quinoa già cotta, edamame, avocado, salsa teriyaki leggera', prep:'10 min: salta gli straccetti di pollo e componi la bowl con quinoa, edamame e avocado.' },
    { types:['omnivore','mediterranean','highprot'], time:'fast', budget:'luxury', name:'Tartare di tonno rosso pinna gialla con riso Venere, mango e olio EVO DOP', base:'Tonno rosso abbattuto freschissimo, riso Venere, avocado Hass, olio EVO monocultivar', prep:'10 min: condisci la tartare al coltello con lime ed erba cipollina e servila con riso Venere.' },
    { types:['omnivore','mediterranean','highprot'], time:'medium', budget:'budget', name:'Pasta integrale con sgombro al naturale, pomodorini e olive', base:'Pasta integrale, filetti di sgombro, pomodorini datterini, olive nere, olio EVO', prep:'15 min: cuoci la pasta e saltala in padella con pomodorini, olive e sgombro sfilettato.' },
    { types:['omnivore','mediterranean','highprot'], time:'medium', budget:'normal', name:'Pasta integrale con ragù bianco di tacchino e zucchine', base:'Pasta di grano duro integrale, macinato di tacchino, zucchine, parmigiano 24 mesi', prep:'20 min: rosola macinato di tacchino e zucchine a cubetti, poi manteca con la pasta.' },
    { types:['omnivore','mediterranean','highprot'], time:'advanced', budget:'normal', name:'Lasagna proteica di zucchine, ricotta magra e macinato magro di manzo', base:'Sfoglie integrali/zucchine grigliate, macinato magro di manzo, ricotta, passata di pomodoro', prep:'45 min: prepara il ragù magro, stratifica gli ingredienti e inforna a 190°C per 25 min.' },
    { types:['omnivore','mediterranean','highprot'], time:'advanced', budget:'luxury', name:'Filetto di ricciola scottato con riso Venere, asparagi e emulsione agli agrumi', base:'Filetto di ricciola fresca, riso Venere integrale, asparagi verdi, olio EVO DOP, arancia bio', prep:'40 min: cuoci il riso Venere, sbollenta gli asparagi e scotta la ricciola mantenendola succosa al cuore.' },
    { types:['vegetarian'], time:'fast', budget:'budget', name:'Insalatona di farro, feta greca, pomodorini e olive', base:'Farro perlato precotto, formaggio feta, pomodorini, olive taggiasche, olio EVO', prep:'7 min: mescola il farro con feta a cubetti, verdure fresche e olio EVO.' },
    { types:['vegetarian'], time:'medium', budget:'normal', name:'Pasta integrale con pesto di basilico, ricotta fresca e pinoli', base:'Pasta integrale, pesto genovese, ricotta vaccina, pinoli tostati', prep:'15 min: cuoci la pasta e manteca fuori dal fuoco con pesto e ricotta cremosi.' },
    { types:['vegetarian'], time:'advanced', budget:'luxury', name:'Risotto allo zafferano con burrata pugliese e granella di nocciole', base:'Riso Carnaroli riserva, pistilli di zafferano, burrata fresca, nocciole IGP del Piemonte', prep:'35 min: tosta e sfuma il Carnaroli, porta a cottura con brodo vegetale e manteca con burrata.' },
    { types:['vegan'], time:'fast', budget:'budget', name:'Cous cous integrale con lenticchie, carote e tahina', base:'Cous cous integrale, lenticchie cotte, carote julienne, salsa tahina e limone', prep:'8 min: reidrata il cous cous con acqua bollente e condisci con lenticchie e crema tahina.' },
    { types:['vegan'], time:'medium', budget:'normal', name:'Tempeh glassato alla soia con riso jasmine e broccoli al vapore', base:'Tempeh biologico, riso jasmine, broccoli, salsa di soia, semi di sesamo', prep:'20 min: rosola il tempeh a fettine fino a doratura e servilo con riso e broccoli.' },
    { types:['vegan'], time:'advanced', budget:'luxury', name:'Filetto di seitan artigianale ai funghi porcini con polenta taragna', base:'Seitan bio artigianale, funghi porcini freschi, farina di grano saraceno, olio EVO DOP', prep:'40 min: trifola i porcini con timo, scotta il seitan e impiatta su polenta taragna fumante.' },
    { types:['keto'], time:'fast', budget:'normal', name:'Insalata Caesar con pollo, scaglie di parmigiano, uova e avocado', base:'Petto di pollo, lattuga romana, parmigiano reggiano, uovo sodo, avocado, olio EVO', prep:'10 min: assembla tutti gli ingredienti già pronti e condisci con emulsione di olio EVO e limone.' },
    { types:['keto'], time:'medium', budget:'budget', name:'Burger di manzo alla piastra con cheddar, zucchine trifolate e maionese', base:'Hamburger di manzo, formaggio cheddar, zucchine, maionese, insalata verde', prep:'18 min: cuoci i burger alla piastra, fondi il cheddar sopra e accompagna con zucchine.' },
    { types:['keto'], time:'advanced', budget:'luxury', name:'Tagliata di manzo Fassona con rucola, burrata pugliese e gherigli di noce', base:'Controfiletto scelto di Fassona, rucola selvatica, burrata fresca, noci, olio EVO', prep:'35 min: porta la carne a temperatura, sigilla in ghisa, lascia riposare e servi con burrata.' }
  ],
  spuntino: [
    { types:['omnivore','mediterranean','highprot','vegetarian'], time:'fast', budget:'budget', name:'Pane integrale con ricotta magra e miele', base:'Pane integrale a fette, ricotta vaccina, un cucchiaino di miele millefiori', prep:'3 min: spalma la ricotta sul pane e aggiungi un filo di miele.' },
    { types:['omnivore','mediterranean','highprot'], time:'fast', budget:'normal', name:'Shake proteico Whey con banana e mandorle', base:'Proteine del siero (Whey), banana matura, mandorle pelate', prep:'2 min: shakera le proteine in acqua/latte e accompagna con banana e mandorle.' },
    { types:['omnivore','mediterranean','highprot'], time:'fast', budget:'luxury', name:'Bresaola della Valtellina IGP, Parmigiano 36 mesi e noci', base:'Bresaola punta d\'anca IGP, scaglie di Parmigiano Reggiano 36 mesi, noci di Sorrento', prep:'4 min: impiattamento espresso a freddo con un filo d\'olio EVO.' },
    { types:['omnivore','mediterranean','highprot','vegetarian'], time:'medium', budget:'normal', name:'Mug cake proteica al cacao e burro d\'arachidi', base:'Farina d\'avena, albume/proteine, cacao amaro, burro d\'arachidi 100%', prep:'12 min: mescola in tazza e cuoci 2 minuti al microonde.' },
    { types:['vegan'], time:'fast', budget:'budget', name:'Hummus di ceci con gallette di mais e carote', base:'Hummus di ceci, gallette integrali, bastoncini di carota fresca', prep:'3 min: spalma l\'hummus sulle gallette e accompagna con carote croccanti.' },
    { types:['vegan'], time:'medium', budget:'luxury', name:'Smoothie bowl cacao crudo, proteine vegetali, anacardi e cocco', base:'Proteine vegane al cacao, crema di anacardi bio, scaglie di cocco, frutti rossi', prep:'12 min: frulla fino a ottenere una crema densa e decora con cocco e frutta.' },
    { types:['keto'], time:'fast', budget:'normal', name:'Noci macadamia, cioccolato fondente 90% e cubetti di parmigiano', base:'Noci macadamia, cioccolato extra fondente 90%, Parmigiano Reggiano', prep:'2 min: porziona gli ingredienti per uno spuntino pratico a basso indice glicemico.' }
  ],
  cena: [
    { types:['omnivore','mediterranean','highprot'], time:'fast', budget:'budget', name:'Frittata di albumi e uova con patate al microonde e spinaci', base:'2 uova + 150ml albume, patate lesse/al vapore, spinaci freschi, olio EVO', prep:'10 min: cuoci le patate a cubetti al microonde e prepara la frittata morbida in padella.' },
    { types:['omnivore','mediterranean','highprot'], time:'fast', budget:'normal', name:'Petto di pollo alla piastra con cous cous veloce e zucchine', base:'Fettine di petto di pollo, cous cous precotto, zucchine a rondelle, olio EVO', prep:'10 min: griglia il pollo e accompagna con cous cous reidratato in 5 minuti.' },
    { types:['omnivore','mediterranean','highprot'], time:'medium', budget:'normal', name:'Salmone al forno con patate dolci e fagiolini', base:'Trancio di salmone, patate dolci americane, fagiolini, limone ed erbe aromatiche', prep:'22 min: inforna salmone e patate dolci a cubetti a 200°C e servi con fagiolini.' },
    { types:['omnivore','mediterranean','highprot'], time:'advanced', budget:'normal', name:'Pollo al curry leggero con latte di cocco, zenzero e riso basmati', base:'Bocconcini di pollo, latte di cocco light, curry, zenzero fresco, riso basmati', prep:'35 min: rosola le spezie, stufa il pollo nel latte di cocco e servi con basmati.' },
    { types:['omnivore','mediterranean','highprot'], time:'advanced', budget:'luxury', name:'Filetto di manzo alla piastra con purè di patate viola e tartufo nero', base:'Filetto di manzo scelto, patate viola, olio EVO DOP, scaglie di tartufo nero pregiato', prep:'40 min: prepara la vellutata di patate viola, scotta il filetto al sangue/media cottura e rifinisci al tartufo.' },
    { types:['vegetarian'], time:'fast', budget:'budget', name:'Fiocchi di latte con pane di segale, pomodori e olio EVO', base:'Fiocchi di latte magri, pane di segale integrale, pomodori cuore di bue, origano', prep:'5 min: servi i fiocchi di latte conditi con origano e olio EVO accanto al pane tostato.' },
    { types:['vegetarian'], time:'medium', budget:'normal', name:'Burger di legumi e quinoa con zucchine grigliate e scamorza', base:'Burger vegetale proteico, zucchine alla griglia, scamorza affumicata, pane integrale', prep:'18 min: griglia burger e zucchine, fondi una fettina di scamorza e servi con pane.' },
    { types:['vegetarian'], time:'advanced', budget:'luxury', name:'Parmigiana leggera al forno con provola affumicata dei Monti Lattari e basilico', base:'Melanzane grigliate, passata di datterini, provola affumicata, Parmigiano 36 mesi', prep:'45 min: griglia le melanzane, alterna gli strati in teglia e gratina al forno.' },
    { types:['vegan'], time:'fast', budget:'budget', name:'Zuppa di legumi misti con crostini integrali e olio EVO', base:'Zuppa pronta di fagioli, lenticchie e ceci, pane integrale tostato, olio EVO', prep:'8 min: scalda la zuppa di legumi e completa con crostini integrali e olio a crudo.' },
    { types:['vegan'], time:'medium', budget:'normal', name:'Curry di ceci, spinaci e latte di cocco con riso basmati', base:'Ceci cotti, spinaci freschi, latte di cocco, curry dolce, riso basmati', prep:'20 min: lascia insaporire ceci e spinaci nella salsa al cocco e servi con riso.' },
    { types:['vegan'], time:'advanced', budget:'luxury', name:'Tofu affumicato marinato al miso con riso nero e funghi shiitake', base:'Tofu affumicato bio, pasta di miso bianco, riso nero integrale, funghi shiitake', prep:'40 min: marina il tofu nel miso, saltalo con funghi shiitake e impiatta su riso nero.' },
    { types:['keto'], time:'fast', budget:'budget', name:'Tonno al naturale, uova sode, olive e insalata mista con olio EVO', base:'Filetti di tonno, 2 uova sode, olive verdi, misticanza, olio extravergine', prep:'8 min: componi il piatto freddo proteico e lipidico bilanciato.' },
    { types:['keto'], time:'medium', budget:'normal', name:'Orata al cartoccio con olive, capperi e finocchi gratinati', base:'Filetto di orata, olive taggiasche, capperi, finocchi al forno con olio EVO', prep:'25 min: chiudi l\'orata nel cartoccio con aromi e cuoci in forno insieme ai finocchi.' },
    { types:['keto'], time:'advanced', budget:'luxury', name:'Gamberoni imperiali alla griglia con crema di avocado e asparagi al burro', base:'Gamberoni freschi, crema di avocado e lime, asparagi verdi, burro chiarificato', prep:'35 min: prepara la crema vellutata di avocado, salta gli asparagi e griglia i gamberoni.' }
  ]
};

function computeDietCalories(){
  const sex = $('#d-sex')?.value || DIET_STATE.sex;
  const age = +($('#d-age')?.value) || DIET_STATE.age;
  const w   = +($('#d-w')?.value)   || DIET_STATE.w;
  const h   = +($('#d-h')?.value)   || DIET_STATE.h;
  const act = +($('#d-act')?.value) || DIET_STATE.act;

  Object.assign(DIET_STATE, { sex, age, w, h, act });

  const bmr = sex === 'm' ? (10*w + 6.25*h - 5*age + 5) : (10*w + 6.25*h - 5*age - 161);
  const tdee = Math.round(bmr * act);
  const deltaMap = { cut: -450, recomp: -150, maint: 0, bulk: 300 };
  const target = Math.max(1200, tdee + (deltaMap[DIET_STATE.goal] ?? 0));

  let pPct = 0.30, cPct = 0.45, fPct = 0.25;
  if(DIET_STATE.type === 'highprot'){ pPct = 0.38; cPct = 0.37; fPct = 0.25; }
  else if(DIET_STATE.type === 'keto'){ pPct = 0.25; cPct = 0.08; fPct = 0.67; }
  else if(DIET_STATE.type === 'mediterranean'){ pPct = 0.22; cPct = 0.50; fPct = 0.28; }
  else if(DIET_STATE.type === 'vegan'){ pPct = 0.25; cPct = 0.50; fPct = 0.25; }

  const res = {
    bmr: Math.round(bmr),
    tdee,
    target,
    prot: Math.round((target * pPct) / 4),
    carb: Math.round((target * cPct) / 4),
    fat:  Math.round((target * fPct) / 9)
  };

  if($('#diet-bmr-val')) $('#diet-bmr-val').textContent = res.bmr;
  if($('#diet-tdee-val')) $('#diet-tdee-val').textContent = res.tdee;
  if($('#diet-target-val')) $('#diet-target-val').textContent = res.target;
  return res;
}

function pickBestMeal(mealKey, excludeName){
  const list = MEAL_DB[mealKey] || [];
  const byType = list.filter(m => m.types.includes(DIET_STATE.type));
  const pool = byType.length ? byType : list;

  // Livelli di priorità: 1) match esatto tempo+budget, 2) match budget, 3) match tempo, 4) tutto il pool dieta
  const tiers = [
    pool.filter(m => m.time === DIET_STATE.time && m.budget === DIET_STATE.budget),
    pool.filter(m => m.budget === DIET_STATE.budget),
    pool.filter(m => m.time === DIET_STATE.time),
    pool
  ];

  for(const tier of tiers){
    if(tier.length){
      const filtered = tier.length > 1 && excludeName ? tier.filter(m => m.name !== excludeName) : tier;
      return filtered[Math.floor(Math.random() * filtered.length)];
    }
  }
  return pool[0];
}

function renderDietPlan(savedPlan){
  const cal = computeDietCalories();
  const out = $('#diet-output');
  if(!out) return;

  const timeLabels   = { fast:'⚡ Pasto Veloce (5-10 min)', medium:'🍳 Media Durata (15-25 min)', advanced:'👨‍🍳 Avanzato (35+ min)' };
  const budgetLabels = { budget:'💶 Economico', normal:'💳 Normale', luxury:'💎 Luxury' };
  const typeLabels   = { omnivore:'Onnivora', mediterranean:'Mediterranea', highprot:'Iperproteica', vegetarian:'Vegetariana', vegan:'Vegana', keto:'Chetogenica' };

  const mealsData = savedPlan || MEAL_SPLITS.map(m => {
    const prevName = st.dietPlan?.meals?.find(x => x.key === m.key)?.dish?.name;
    return {
      key: m.key,
      label: m.label,
      pct: m.pct,
      dish: pickBestMeal(m.key, prevName)
    };
  });

  const cardsHtml = mealsData.map(m => {
    const mealKcal = Math.round(cal.target * m.pct);
    const mealP = Math.round(cal.prot * m.pct);
    const mealC = Math.round(cal.carb * m.pct);
    const mealF = Math.round(cal.fat * m.pct);
    const dish = m.dish;

    return `
      <div class="it" style="grid-template-columns:1fr;gap:8px;padding:16px">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px">
          <b style="font-size:18px;color:var(--pri)">${esc(m.label)} • ${mealKcal} kcal</b>
          <span class="mu" style="font-size:12px">P: <b>${mealP}g</b> • C: <b>${mealC}g</b> • G: <b>${mealF}g</b></span>
        </div>
        <div style="font-weight:700;font-size:16px">${esc(dish.name)}</div>
        <div class="mu" style="font-size:13px"><b>Ingredienti:</b> ${esc(dish.base)}</div>
        ${dish.prep ? `<div class="mu" style="font-size:12px;color:var(--ink)"><b>Preparazione:</b> ${esc(dish.prep)}</div>` : ''}
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:4px">
          <span class="tg" style="font-size:11px;margin:0">${typeLabels[DIET_STATE.type] || 'Bilanciata'}</span>
          <span class="tg" style="font-size:11px;margin:0">${timeLabels[dish.time] || timeLabels[DIET_STATE.time]}</span>
          <span class="tg" style="font-size:11px;margin:0">${budgetLabels[dish.budget] || budgetLabels[DIET_STATE.budget]}</span>
        </div>
      </div>`;
  }).join('');

  out.innerHTML = `
    <div class="calc-res" style="margin-top:4px">
      <div class="pct-card hi"><b>${cal.target} kcal</b><span>Fabbisogno Target</span></div>
      <div class="pct-card"><b>${cal.prot} g</b><span>Proteine (${Math.round((cal.prot*4/cal.target)*100)}%)</span></div>
      <div class="pct-card"><b>${cal.carb} g</b><span>Carboidrati (${Math.round((cal.carb*4/cal.target)*100)}%)</span></div>
      <div class="pct-card"><b>${cal.fat} g</b><span>Grassi (${Math.round((cal.fat*9/cal.target)*100)}%)</span></div>
    </div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(270px,1fr));gap:12px">
      ${cardsHtml}
    </div>`;

  st.dietPrefs = { ...DIET_STATE };
  st.dietPlan = { generatedAt: new Date().toISOString().slice(0,10), meals: mealsData };
  save();
}

function persistPersonalDietPrefs(){
  if(!currentUser) return;
  st.dietPrefs = { ...DIET_STATE };
  st.bodyProfile = Object.assign(st.bodyProfile || {}, {
    sex: DIET_STATE.sex,
    age: DIET_STATE.age,
    w: DIET_STATE.w,
    h: DIET_STATE.h,
    act: DIET_STATE.act,
    calGoal: DIET_STATE.goal
  });
  save();
}

function bindDietChips(containerId, stateKey, dataAttr){
  const box = document.getElementById(containerId);
  if(!box) return;
  box.addEventListener('click', ev => {
    const btn = ev.target.closest('.chip');
    if(!btn) return;
    box.querySelectorAll('.chip').forEach(c => c.classList.remove('on'));
    btn.classList.add('on');
    DIET_STATE[stateKey] = btn.dataset[dataAttr];
    computeDietCalories();
    persistPersonalDietPrefs();
    if(st.dietPlan && Array.isArray(st.dietPlan.meals) && st.dietPlan.meals.length){
      renderDietPlan(stateKey === 'goal' ? st.dietPlan.meals : null);
    }
  });
}

function syncDietChipsUI(){
  document.querySelectorAll('#diet-goal-chips .chip').forEach(c => c.classList.toggle('on', c.dataset.dgoal === DIET_STATE.goal));
  document.querySelectorAll('#diet-type-chips .chip').forEach(c => c.classList.toggle('on', c.dataset.dtype === DIET_STATE.type));
  document.querySelectorAll('#diet-time-chips .chip').forEach(c => c.classList.toggle('on', c.dataset.dtime === DIET_STATE.time));
  document.querySelectorAll('#diet-budget-chips .chip').forEach(c => c.classList.toggle('on', c.dataset.dbudget === DIET_STATE.budget));
  if($('#d-sex')) $('#d-sex').value = DIET_STATE.sex;
  if($('#d-age')) $('#d-age').value = DIET_STATE.age;
  if($('#d-w'))   $('#d-w').value   = DIET_STATE.w;
  if($('#d-h'))   $('#d-h').value   = DIET_STATE.h;
  if($('#d-act')) $('#d-act').value = String(DIET_STATE.act);
}

function initDietUI(){
  const bp = st.bodyProfile || defaultState().bodyProfile;
  if(currentUser && st.dietPrefs){
    Object.assign(DIET_STATE, st.dietPrefs);
  } else if(currentUser){
    Object.assign(DIET_STATE, {
      sex: bp.sex || 'm',
      age: bp.age ?? 28,
      w: bp.w ?? 75,
      h: bp.h ?? 178,
      act: bp.act ?? 1.55,
      goal: bp.calGoal || 'bulk'
    });
    if(Array.isArray(st.weights) && st.weights.length){
      const sorted = [...st.weights].sort((a,b) => a.date.localeCompare(b.date));
      DIET_STATE.w = sorted[sorted.length - 1].w;
    }
    st.dietPrefs = { ...DIET_STATE };
    save();
  } else {
    Object.assign(DIET_STATE, { sex:'m', age:28, w:75, h:178, act:1.55, goal:'bulk', type:'omnivore', time:'fast', budget:'normal' });
  }
  syncDietChipsUI();
  computeDietCalories();
  if(currentUser && st.dietPlan && Array.isArray(st.dietPlan.meals) && st.dietPlan.meals.length){
    renderDietPlan(st.dietPlan.meals);
  } else {
    const out = $('#diet-output');
    if(out) out.innerHTML = '<div class="empty"><p class="mu" style="margin:0">Imposta obiettivo, tipo di dieta, durata di preparazione e fascia di budget, poi premi <b>"Genera Dieta sul Fabbisogno"</b>.</p></div>';
  }
}

bindDietChips('diet-goal-chips',   'goal',   'dgoal');
bindDietChips('diet-type-chips',   'type',   'dtype');
bindDietChips('diet-time-chips',   'time',   'dtime');
bindDietChips('diet-budget-chips', 'budget', 'dbudget');

['#d-sex','#d-age','#d-w','#d-h','#d-act'].forEach(sel => {
  $(sel)?.addEventListener('input', () => {
    computeDietCalories();
    persistPersonalDietPrefs();
    if(st.dietPlan && Array.isArray(st.dietPlan.meals)){
      renderDietPlan(st.dietPlan.meals);
    }
  });
});

$('#gen-diet-btn')?.addEventListener('click', () => {
  renderDietPlan(null);
  toast('🥗 Piano alimentare generato sul tuo fabbisogno calorico!');
});

$('#shuffle-diet-btn')?.addEventListener('click', () => {
  renderDietPlan(null);
  toast('🎲 Nuove proposte gastronomiche generate!');
});

$('#sync-cal-btn')?.addEventListener('click', () => {
  if($('#cal-sex')) $('#d-sex').value = $('#cal-sex').value;
  if($('#cal-age')) $('#d-age').value = $('#cal-age').value;
  if($('#cal-h'))   $('#d-h').value   = $('#cal-h').value;
  if($('#cal-act')) $('#d-act').value = $('#cal-act').value;

  // Se ci sono pesate personali recenti usa l'ultima pesata, altrimenti il peso della sezione 4
  if(Array.isArray(st.weights) && st.weights.length){
    const sorted = [...st.weights].sort((a,b) => a.date.localeCompare(b.date));
    $('#d-w').value = sorted[sorted.length - 1].w;
  } else if($('#cal-w')){
    $('#d-w').value = $('#cal-w').value;
  }

  const mainGoal = $('#cal-goal')?.value;
  if(mainGoal){
    DIET_STATE.goal = mainGoal;
    syncDietChipsUI();
  }
  renderDietPlan(st.dietPlan?.meals || null);
  toast('🔄 Dati corporei e fabbisogno sincronizzati!');
});

applyProfileInputs();
initDietUI();