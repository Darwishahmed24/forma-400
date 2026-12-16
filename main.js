/* ============================================================
   FORMA 400 – main.js
   Logica applicativa: libreria esercizi, generatore schede, calcolatori,
   area personale, dieta, AI Coach e Firebase Cloud Sync.
   Nota: script 'classico' di proposito (le funzioni devono restare globali
   per gli handler onclick generati a runtime).
   ============================================================ */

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

/* ============================================================================
   DATABASE COMPLETO: 100 ESERCIZI (Palestra, Corpo Libero & Calisthenics)
   ============================================================================ */
const D=[
  // --- GAMBE (24 esercizi) ---
  ['Squat a corpo libero (Air Squat)','squat','cl','qu gl ad',1,'Piedi larghi come le spalle, punte leggermente aperte. Scendi spingendo il bacino indietro finché le cosce sono parallele al suolo, poi spingi con i talloni per risalire.','Immagina di sederti su una sedia dietro di te e tieni il petto alto.','Ginocchia che cedono verso l’interno: spingile sempre in linea con le punte.'],
  ['Jump squat esplosivo','jump','cl','qu gl po',2,'Scendi in mezzo squat e salta esplosivamente verso l’alto estendendo completamente anche e caviglie. Atterra morbido sull’avampiede ammortizzando subito nella ripetizione successiva.','Ottimo per potenza esplosiva, calisthenics dinamico e condizionamento.','Atterrare a gambe rigide sovraccaricando le ginocchia.'],
  ['Pistol squat (Squat su una gamba)','pistol','cl','qu gl ad po',3,'In equilibrio su una gamba, porta l’altra tesa in avanti. Scendi fino a toccare il polpaccio con il femorale mantenendo il tallone a terra, poi risali con forza.','Skill regina del calisthenics per le gambe: inizia tenendoti a un supporto o scendendo su un box.','Alzare il tallone della gamba d’appoggio o incurvare eccessivamente la schiena.'],
  ['Shrimp squat','pistol','cl','qu gl',3,'Afferra il collo del piede posteriore dietro i glutei e scendi fino a sfiorare il pavimento con il ginocchio posteriore senza farlo rimbalzare, poi risali.','Richiede grande forza del quadricipite e controllo dell’equilibrio.','Lasciare cadere il ginocchio a terra di colpo.'],
  ['Wall sit (Sedia al muro isometrica)','squat','cl','qu gl',1,'Appoggia la schiena piatta contro una parete e scendi fino a portare le cosce parallele al pavimento (angolo 90° alle ginocchia). Mantieni la posizione respirando.','Ottima isometria per resistenza muscolare dei quadricipiti.','Appoggiare le mani sulle cosce per aiutarsi a sostenere il peso.'],
  ['Sissy squat a corpo libero','squat','cl','qu ad',3,'Sulle punte dei piedi, spingi le ginocchia in avanti mentre inclini il busto indietro mantenendo una linea retta dalle ginocchia alle spalle. Risali contraendo i quadricipiti.','Isolamento estremo per i quadricipiti nel calisthenics puro.','Piegare il bacino spezzando la linea retta del corpo.'],
  ['Goblet squat con manubrio','squat','mn','qu gl ad',1,'Tieni un manubrio contro il petto con entrambe le mani. Scendi in squat con i gomiti dentro le ginocchia, poi risali spingendo a terra.','Il peso davanti ti aiuta a restare dritto: ottimo per imparare il movimento.','Schiena che si incurva in basso: riduci la profondità finché la controlli.'],
  ['Goblet squat con kettlebell','squat','kb','qu gl ad',1,'Afferra la kettlebell per le corna al centro del petto. Scendi profondamente mantenendo i gomiti aderenti al busto e risali con controllo.','Ottimo per migliorare la mobilità di caviglie e anche.','Lasciare che il peso tiri il busto in avanti.'],
  ['Back squat con bilanciere','squat','bl','qu gl fe',2,'Bilanciere appoggiato sui trapezi, non sul collo. Irrigidisci il core, scendi almeno al parallelo e risali con forza.','Inspira prima di scendere e mantieni il core in tensione fino a risalita completata.','Ginocchia in dentro o talloni che si staccano: scegli un carico che controlli.'],
  ['Front squat con bilanciere','squat','bl','qu ad',3,'Bilanciere appoggiato sulle spalle davanti, gomiti alti. Scendi in squat con il busto verticale e risali spingendo i talloni.','Gomiti alti: se cadono, cade anche il bilanciere.','Busto che si sbilancia in avanti: lavora sulla mobilità delle caviglie.'],
  ['Affondi a corpo libero','lunge','cl','qu gl',1,'Fai un passo avanti lungo e scendi finché entrambe le ginocchia sono a circa 90°. Spingi sul tallone anteriore per tornare in piedi e alterna le gambe.','Busto verticale e sguardo in avanti aiutano l’equilibrio.','Passo troppo corto: il ginocchio va molto oltre la punta e si carica.'],
  ['Affondi camminati (Walking lunges)','lunge','mn','qu gl fe',2,'Con due manubri ai fianchi, avanza facendo un affondo dopo l’altro in modo fluido e continuo.','Mantieni il core attivo per evitare oscillazioni laterali ad ogni passo.','Sbattere il ginocchio posteriore sul pavimento.'],
  ['Affondi indietro (Reverse lunge)','lunge','mn','gl qu fe',1,'Fai un passo controllato all’indietro, appoggia l’avampiede e scendi finché il ginocchio sfiora terra. Risali spingendo con la gamba anteriore.','Meno stressante sulle ginocchia rispetto agli affondi in avanti.','Perdere l’allineamento del bacino durante il passo indietro.'],
  ['Affondi bulgari a corpo libero','lunge','cl','qu gl fe',2,'Appoggia il collo del piede posteriore su una sedia o panca. Scendi verticalmente finché la coscia anteriore è parallela al suolo e risali.','Versione calisthenics fondamentale per costruire forza unilaterale.','Sbilanciarsi in avanti caricando solo l’avampiede.'],
  ['Bulgarian split squat con manubri','lunge','mn','qu gl fe',2,'Collo del piede posteriore appoggiato su una panca, un manubrio per mano. Scendi verticalmente e risali spingendo sul tallone anteriore.','Un esercizio eccezionale per correggere asimmetrie tra le gambe.','Passo troppo corto che sposta tutto il carico sulla rotula.'],
  ['Affondi laterali (Cossack squat)','squat','cl','qu gl fe',2,'Gambe molto divaricate. Scendi su una gamba mantenendo l’altra completamente tesa con il tallone a terra, poi cambia lato.','Migliora contemporaneamente forza delle gambe e mobilità delle anche.','Sollevare il tallone della gamba piegata.'],
  ['Nordic hamstring curl','legcurl','cl','fe gl po',3,'In ginocchio con le caviglie bloccate sotto un supporto o da un compagno. Scendi lentamente in avanti mantenendo le anche estese finché riesci, poi aiutati con le mani a risalire.','Il miglior esercizio a corpo libero per prevenire infortuni ai femorali.','Flettere il bacino (sedere indietro) togliendo tensione ai femorali.'],
  ['Stacco rumeno con bilanciere','hinge','bl','fe gl lo',2,'Bilanciere vicino alle cosce, ginocchia appena flesse. Spingi il bacino indietro facendo scivolare il bilanciere lungo le gambe, poi risali contraendo i glutei.','È una cerniera: il bacino va indietro, il busto non “cade” in avanti.','Schiena arrotondata: scendi solo fin dove la tieni neutra.'],
  ['Stacco rumeno con manubri','hinge','mn','fe gl',1,'Manubri davanti alle cosce. Spingi il bacino indietro con la schiena piatta, scendi a metà tibia e risali stringendo i glutei.','Immagina di chiudere una porta con il sedere.','Piegare troppo le ginocchia: diventa uno squat.'],
  ['Stacco rumeno su una gamba','hinge','kb','fe gl ad',2,'In equilibrio su una gamba con una kettlebell nella mano opposta. Inclina il busto in avanti estendendo l’altra gamba dietro, poi risali.','Allena femorali, glutei e stabilità della caviglia.','Ruotare il bacino aprendo l’anca verso l’esterno.'],
  ['Kettlebell swing','swing','kb','gl fe ad sp',2,'Piedi più larghi delle spalle. Porta la kettlebell tra le gambe flettendo le anche, poi estendi esplosivamente il bacino proiettandola all’altezza delle spalle.','La spinta arriva dai glutei e dalle anche, le braccia sono solo corde.','Alzare il peso usando le spalle o piegare eccessivamente le ginocchia.'],
  ['Ponte glutei a terra (Glute bridge)','bridge','cl','gl fe',1,'Sdraiato con i piedi a terra vicino ai glutei. Spingi con i talloni e solleva il bacino fino ad allineare ginocchia, bacino e spalle; scendi piano.','Una pausa di un secondo in alto aumenta il lavoro dei glutei.','Inarcare la zona lombare: tieni le costole verso il basso.'],
  ['Ponte glutei su una gamba','bridge','cl','gl fe ad',2,'Sdraiato supino, una gamba sollevata verso l’alto e l’altra piegata con il tallone a terra. Spingi il bacino in alto contraendo il gluteo.','Raddoppia lo stimolo sui glutei senza bisogno di sovraccarichi.','Inclinare il bacino verso il lato della gamba sollevata.'],
  ['Hip thrust con bilanciere','bridge','bl','gl fe',2,'Schiena alta appoggiata a una panca, bilanciere sul bacino con un cuscino. Spingi con i piedi fino a una linea retta e scendi controllato.','Mento verso il petto: aiuta a non iperestendere la schiena.','Piedi troppo lontani o vicini: in alto gli stinchi devono essere verticali.'],
  ['Leg extension','legext','cb','qu',1,'Seduto alla macchina con il rullo sopra le caviglie. Estendi completamente le ginocchia contraendo i quadricipiti, poi scendi controllando il carico.','Ottimo esercizio di isolamento per rifinire i quadricipiti.','Slanciare il peso con la schiena staccandola dallo schienale.'],
  ['Leg curl sdraiato','legcurl','cb','fe po',1,'Sdraiato prono con il rullo dietro le caviglie. Fletti le ginocchia portando i talloni verso i glutei senza sollevare il bacino.','Mantieni le punte dei piedi a martello per attivare meglio i femorali.','Sollevare i fianchi dalla panca durante la concentrica.'],
  ['Calf raise a corpo libero (su gradino)','calf','cl','po',1,'Con gli avampiedi sul bordo di un rialzo. Scendi con i talloni sotto il livello del gradino e spingi fino alla massima estensione sulle punte.','Fai una pausa di 2 secondi in allungamento in basso per eliminare il rimbalzo tendineo.','Eseguire ripetizioni veloci e incomplete.'],
  ['Calf raise con manubrio','calf','mn','po',1,'In piedi con un manubrio in mano. Sali sulle punte il più in alto possibile, fai una pausa e scendi lentamente.','Ampio range e pausa in alto contano più del carico.','Rimbalzare: elimina lo slancio e controlla la discesa.'],

  // --- PETTO (16 esercizi) ---
  ['Flessioni classiche (Push-up)','push','cl','pe tr sp',1,'Mani poco più larghe delle spalle, corpo in linea retta dalla testa ai talloni. Scendi con il petto verso terra e spingi per risalire.','Tieni i gomiti a circa 45° rispetto al busto per proteggere le spalle.','Bacino che cede o sale: contrai addome e glutei.'],
  ['Flessioni facilitate (mani rialzate)','push','cl','pe tr sp',1,'Mani appoggiate su una panca, un muretto o un tavolo stabile. Mantieni il corpo rigido, scendi con il petto verso il supporto e spingi.','Perfetto per costruire la forza base prima dei push-up a terra.','Piegare solo il collo per avvicinare la testa al supporto.'],
  ['Flessioni declinate (piedi rialzati)','push','cl','pe sp tr',2,'Piedi appoggiati su una panca o un box e mani a terra. Scendi controllato portando il petto tra le mani e spingi con forza.','Aumenta il carico sulle braccia e colpisce maggiormente il petto alto.','Inarcare la zona lombare sotto il carico maggiore.'],
  ['Flessioni diamante (Diamond push-up)','push','cl','tr pe sp',2,'Mani unite sotto lo sterno formando un triangolo con pollici e indici. Scendi fino a sfiorare le mani con il petto ed estendi le braccia.','Variante calisthenics eccellente per tricipiti e parte interna del petto.','Allargare eccessivamente i gomiti durante la discesa.'],
  ['Archer push-up (Flessioni dell’arciere)','push','cl','pe tr sp',3,'Mani molto larghe. Scendi piegando un braccio mentre l’altro rimane completamente teso di lato, poi spingi per tornare al centro e alterna.','Propedeutica fondamentale per il piegamento su un braccio solo.','Ruotare il busto invece di mantenerlo parallelo al pavimento.'],
  ['Pseudo planche push-up','push','cl','pe sp tr ad',3,'Mani all’altezza dell’ombelico con le dita ruotate leggermente verso l’esterno. Sbilancia le spalle molto avanti rispetto ai polsi ed esegui il piegamento.','Esercizio chiave del calisthenics per costruire forza verso la Planche.','Perdere lo sbilanciamento in avanti durante la risalita.'],
  ['Flessioni esplosive (Clap push-up)','push','cl','pe tr sp',3,'Scendi controllato e spingi con la massima esplosività staccando le mani da terra (puoi battere le mani al petto) prima di ammortizzare la discesa.','Sviluppa potenza esplosiva dei pettorali e del sistema nervoso.','Atterrare con i gomiti bloccati o perdere la linea del core.'],
  ['Dips alle parallele (focus petto)','dip','sb','pe tr sp',2,'In sospensione sulle parallele, inclina il busto in avanti di circa 30° e porta leggermente avanti i piedi. Scendi fino a 90° ai gomiti e spingi.','L’inclinazione del busto massimizza il reclutamento del gran pettorale.','Scendere troppo oltre la mobilità della spalla rischiando infiammazioni.'],
  ['Dips agli anelli (Ring dips)','dip','sb','pe tr sp ad',3,'In appoggio sugli anelli con presa neutra. Scendi mantenendo gli anelli vicini al corpo e risali ruotando leggermente i palmi in avanti (RTO) in cima.','L’instabilità degli anelli attiva profondamente tutti gli stabilizzatori.','Lasciare che gli anelli si allontanino dal corpo.'],
  ['Panca piana con bilanciere','bench','bl','pe tr sp',2,'Scapole addotte e piedi ben piantati. Porta il bilanciere al petto in modo controllato e spingi fino a distendere le braccia.','Con carichi impegnativi fatti assistere da qualcuno.','Rimbalzare il bilanciere sul petto o staccare i glutei dalla panca.'],
  ['Panca inclinata con bilanciere','incline','bl','pe sp tr',2,'Panca regolata a 30-45°. Porta il bilanciere alla parte alta del petto (clavicole) e spingi verticalmente.','Enfatizza i fasci superiori del pettorale.','Staccare le scapole dalla panca in chiusura.'],
  ['Panca piana con manubri','bench','mn','pe sp tr',2,'Manubri sopra il petto, palmi in avanti. Scendi ai lati con i gomiti a circa 45° dal busto e spingi fino a riavvicinarli.','I manubri permettono un range più ampio del bilanciere.','Gomiti troppo larghi: sovraccaricano le spalle.'],
  ['Panca inclinata con manubri','incline','mn','pe sp tr',2,'Panca inclinata a 30-45°. Spingi i manubri verso l’alto sopra la parte alta del petto e scendi controllando l’apertura.','Ideale per sviluppare la parte superiore del pettorale.','Inclinazione eccessiva (oltre 45°) che trasforma l’esercizio in un lento spalle.'],
  ['Croci con manubri su panca','bench','mn','pe',1,'Sdraiato su panca con manubri sopra il petto e gomiti leggermente flessi. Apri le braccia ad arco fino a sentire un buon allungamento, poi richiudi.','Mantieni sempre lo stesso angolo al gomito per tutto il movimento.','Scendere troppo in basso stressando il tendine del bicipite.'],
  ['Croci ai cavi (Cable fly)','incline','cb','pe',2,'In piedi al centro dei cavi alti o medi, busto leggermente inclinato. Chiudi le braccia semi-flesse davanti al petto contraendo i pettorali.','Tensione costante per tutto l’arco di movimento.','Piegare eccessivamente i gomiti trasformando le croci in una spinta.'],
  ['Chest press alla macchina','cablerow','cb','pe tr sp',1,'Seduto con schiena ben aderente allo schienale e impugnature all’altezza del petto. Spingi in avanti distendendo le braccia e torna controllato.','Ottima per principianti o per portare le serie a cedimento in sicurezza.','Sollevare le spalle verso le orecchie durante la spinta.'],

  // --- SCHIENA (18 esercizi) ---
  ['Trazioni alla sbarra (Pull-up)','pull','sb','sc bi av',2,'Presa prona poco più larga delle spalle. Parti da braccia tese (dead hang) e tira finché il mento supera la sbarra, poi scendi controllato.','Inizia il movimento deprimendo le scapole prima di piegare i gomiti.','Dondolare le gambe (kipping) nelle trazioni di forza.'],
  ['Trazioni presa supina (Chin-up)','pull','sb','bi sc av',2,'Palmi rivolti verso di te alla larghezza delle spalle. Tira il petto verso la sbarra mantenendo i gomiti stretti, poi scendi fino a distensione completa.','Generalmente più accessibili dei pull-up grazie al maggior aiuto dei bicipiti.','Fermarsi a metà discesa senza estendere i gomiti.'],
  ['Trazioni australiane (Inverted row)','invrow','sb','sc bi trp',1,'Corpo inclinato sotto una sbarra bassa o anelli, talloni a terra. Tira il petto verso la sbarra mantenendo il corpo rigido come in un plank, poi scendi piano.','Esercizio fondamentale del calisthenics per costruire la trazione orizzontale.','Lasciare cadere il bacino o spingere la testa in avanti per toccare la sbarra.'],
  ['Trazioni agli anelli','pull','sb','sc bi av',2,'Afferra gli anelli sospesi. Tira portando gli anelli verso il petto e ruotando naturalmente i polsi durante la salita.','Movimento molto naturale e rispettoso delle articolazioni di polsi e gomiti.','Perdere il controllo della rotazione in discesa.'],
  ['Trazioni al petto esplosive','pull','sb','sc bi tr',3,'Tira con la massima velocità verso la sbarra portando il petto (o l’addome) all’altezza della sbarra stessa.','Propedeutica indispensabile per sbloccare il Muscle-up.','Tirare solo in verticale invece di creare una leggera traiettoria a "C".'],
  ['Muscle-up alla sbarra','muscleup','sb','sc pe tr bi',3,'Parti da appeso, esegui una trazione esplosiva portando il petto sopra la sbarra, ruota rapidamente i polsi in transizione e spingi in dip fino a braccia tese.','La skill dinamica simbolo del calisthenics: usa una falsa presa o un piccolo slancio controllato.','Passare un gomito alla volta ("chicken wing") stressando la spalla.'],
  ['Muscle-up agli anelli','muscleup','sb','sc pe tr bi',3,'Con falsa presa (false grip) sugli anelli, tira gli anelli allo sterno, porta le spalle in avanti sopra gli anelli e distendi le braccia in dip.','Richiede grande forza di trazione stretta e mobilità dei polsi.','Perdere la falsa presa durante la fase di tirata.'],
  ['Front lever (isometria / tuck)','frontlever','sb','sc ad tr',3,'Appeso alla sbarra a braccia tese, spingi la sbarra verso i fianchi portando il corpo completamente orizzontale e parallelo al suolo. Mantieni la posizione.','Inizia con le ginocchia al petto (Tuck Front Lever) e distendi gradualmente le gambe.','Piegare i gomiti o lasciare cadere il bacino sotto la linea delle spalle.'],
  ['Scapular pull-up (Attivazione scapolare)','pull','sb','sc trp',1,'Appeso alla sbarra a braccia completamente tese. Senza piegare i gomiti, abbassa e avvicina le scapole sollevando leggermente il corpo, poi rilascia.','Insegna la corretta attivazione dei dorsali e rinforza la presa.','Piegare i gomiti trasformandolo in una mezza trazione.'],
  ['Dead hang (Sospensione passiva/attiva)','pull','sb','av sc',1,'Resta appeso alla sbarra con presa salda per il tempo stabilito, mantenendo le spalle lontane dalle orecchie.','Migliora la forza della presa, decomprime la colonna e prepara alle trazioni.','Trattenere il respiro durante la tenuta.'],
  ['Superman hold a terra','superman','cl','lo gl sc',1,'Sdraiato prono con braccia tese avanti. Solleva contemporaneamente petto, braccia e gambe da terra contraendo lombari e glutei, poi mantieni.','Ottimo per rinforzare tutta la catena cinetica posteriore a corpo libero.','Iperestendere eccessivamente il collo guardando troppo in alto.'],
  ['Stacco da terra (Deadlift)','hinge','bl','sc gl fe lo',3,'Bilanciere sopra metà piede, schiena neutra. Spingi sul pavimento estendendo anche e ginocchia insieme e chiudi in piedi con i glutei contratti.','Tieni il bilanciere vicino alle gambe per tutta la corsa.','Tirare con la schiena anziché spingere con le gambe.'],
  ['Rematore con bilanciere','row','bl','sc bi lo',2,'Busto inclinato in avanti, schiena piatta. Tira il bilanciere verso l’ombelico avvicinando le scapole e scendi controllato.','Pensa a portare i gomiti indietro, non le mani.','Alzare il busto per aiutarsi: il carico è eccessivo.'],
  ['Rematore con manubri','row','mn','sc bi av',1,'Con il busto inclinato, tira i manubri verso i fianchi tenendo i gomiti vicini al corpo. Pausa breve e discesa lenta.','Stringi le scapole in alto per un secondo.','Spalle che si sollevano: tienile lontane dalle orecchie.'],
  ['Rematore con kettlebell (Gorilla row)','row','kb','sc bi ad',2,'Piedi larghi, busto inclinato in avanti con due kettlebell a terra. Tira una kettlebell verso il fianco mentre spingi l’altra sul pavimento, alternando.','Stabilizza enormemente il core e rinforza i dorsali.','Ruotare eccessivamente il tronco ad ogni tirata.'],
  ['Lat machine avanti','latpull','cb','sc bi',1,'Seduto con le ginocchia bloccate sotto i cuscinetti. Tira la sbarra verso la parte alta del petto adducendo e abbassando le scapole.','Pensa a portare i gomiti verso i fianchi, non tirare solo con le mani.','Inclinarsi troppo all’indietro usando il peso del corpo come contrappeso.'],
  ['Pulley basso (Seated row)','cablerow','cb','sc bi trp',1,'Seduto con schiena dritta e ginocchia leggermente flesse. Tira la maniglia verso l’addome chiudendo le scapole, poi distendi controllato.','Mantieni il petto aperto e non incurvare le spalle in avanti in chiusura.','Oscillare avanti e indietro con il busto.'],
  ['Scrollate con manubri (Shrugs)','shrug','mn','trp av',1,'In piedi con i manubri lungo i fianchi. Solleva le spalle verticalmente verso le orecchie, fai una pausa di 1 secondo e rilascia piano.','Non ruotare le spalle: il movimento è puramente verticale.','Usare pesi troppo elevati che riducono il range di movimento.'],

  // --- SPALLE (14 esercizi) ---
  ['Pike push-up (Piegamenti a V)','pike','cl','sp tr pe',2,'Mani a terra e bacino spinto molto in alto formando una "V" rovesciata. Piega i gomiti portando la fronte davanti alle mani e risali spingendo verso l’alto.','È la spinta verticale a corpo libero: base fondamentale per la verticale.','Portare la testa tra le mani invece che leggermente avanti formando un triangolo.'],
  ['Pike push-up con piedi rialzati','pike','cl','sp tr ad',2,'Piedi su un box o una sedia con busto quasi verticale. Scendi controllato con la testa verso terra e spingi fino a estendere le braccia.','Aumenta drasticamente il carico sui deltoidi simulando un lento avanti.','Inarcare la schiena o aprire troppo i gomiti.'],
  ['Handstand hold (Verticale al muro)','handstand','cl','sp tr ad av',2,'Mani a 15-20 cm dal muro, slancia le gambe in verticale appoggiando i talloni alla parete. Spingi attivamente il pavimento mantenendo addome e glutei contratti.','Guardati tra le mani e usa i polpastrelli per bilanciarti.','Lasciare cadere le spalle verso le orecchie (spinta passiva).'],
  ['Handstand push-up (Piegamenti in verticale)','handstand','cl','sp tr ad',3,'In verticale contro il muro, piega i gomiti scendendo controllato fino a sfiorare un cuscino con la testa, poi spingi esplosivamente fino a braccia tese.','Uno degli esercizi più potenti per la forza delle spalle nel calisthenics.','Scendere troppo velocemente impattando con la testa sul pavimento.'],
  ['Tuck Planche / Planche lean','planche','cl','sp pe tr ad',3,'Braccia completamente tese con gomiti bloccati, scapole protratte e spalle spinte molto avanti rispetto ai polsi. Solleva il corpo parallelo al suolo.','Skill iconica del calisthenics: inizia con il Planche Lean a terra prima di staccare i piedi.','Piegare anche leggermente i gomiti durante la tenuta.'],
  ['Military press con bilanciere','press','bl','sp tr ad',2,'In piedi, bilanciere all’altezza delle clavicole. Spingi sopra la testa passando vicino al viso e blocca in alto con core e glutei contratti.','Porta la testa un poco in avanti quando il bilanciere la supera.','Inarcare la schiena: se accade, il carico è troppo alto.'],
  ['Shoulder press con manubri','press','mn','sp tr',1,'Manubri ai lati delle spalle. Spingi verso l’alto avvicinandoli e scendi fino all’altezza delle orecchie.','Puoi farlo da seduto per ridurre i compensi.','Spalle alzate verso le orecchie: tienile basse e lontane.'],
  ['Arnold press con manubri','press','mn','sp tr',2,'Parti con i manubri davanti al viso e palmi verso di te. Mentre spingi verso l’alto, ruota i polsi portando i palmi in avanti in cima.','Coinvolge tutti e tre i fasci del deltoide in un unico movimento fluido.','Eseguire la rotazione in modo brusco con carichi eccessivi.'],
  ['Kettlebell press singolo','press','kb','sp tr ad',2,'Kettlebell in posizione di rack sul petto. Spingi verso l’alto mantenendo l’addome contratto per evitare di inclinarti lateralmente.','Il carico asimmetrico allena intensamente anche i muscoli stabilizzatori del core.','Piegare il polso all’indietro sotto il peso della sfera.'],
  ['Alzate laterali con manubri','raise','mn','sp',1,'Manubri lungo i fianchi, gomiti leggermente flessi. Solleva le braccia lateralmente fino all’altezza delle spalle e scendi lentamente.','Immagina di versare acqua da due brocche in alto (mignolo leggermente su).','Slanciare il busto o superare l’altezza delle spalle attivando troppo il trapezio.'],
  ['Alzate frontali con manubri','raise','mn','sp',1,'Manubri davanti alle cosce. Solleva le braccia tese fino all’altezza delle spalle e scendi lentamente.','Leggero e controllato: la spalla si stanca presto.','Slanciare con il busto: tieni il corpo fermo.'],
  ['Alzate posteriori a 90° (Rear delt fly)','row','mn','sp trp sc',1,'Busto inclinato quasi parallelo al suolo. Apri le braccia lateralmente con gomiti semi-flesi contraendo la parte posteriore delle spalle.','Essenziale per bilanciare il lavoro di spinta e migliorare la postura.','Usare lo slancio della schiena per sollevare i manubri.'],
  ['Face pull ai cavi','cablerow','cb','sp trp sc',1,'Cavo alto con corda. Tira verso il viso separando le estremità e portando i pollici all’indietro, ruotando esternamente le spalle.','Fondamentale per la salute della cuffia dei rotatori e la postura.','Tirare verso il petto basso anziché verso la fronte.'],
  ['Shoulder press alla macchina','press','cb','sp tr',1,'Seduto alla macchina con schiena ben appoggiata. Spingi le maniglie verso l’alto senza estendere violentemente i gomiti in cima.','Ottima per isolare i deltoidi senza dover stabilizzare il carico.','Staccare la zona lombare dallo schienale.'],

  // --- BRACCIA (14 esercizi) ---
  ['Pelican curl agli anelli / sbarra bassa','invrow','sb','bi av sp',3,'Corpo inclinato in avanti con presa supina sugli anelli dietro il busto. Piega i gomiti portando il corpo verso le mani mantenendo i gomiti fermi.','L’esercizio a corpo libero più intenso per i bicipiti in allungamento.','Lasciare cedere le spalle in avanti perdendo il controllo.'],
  ['Headbanger alla sbarra (Bicipiti)','pull','sb','bi sc av',3,'In trazione a presa supina con il mento sopra la sbarra. Estendi e fletti orizzontalmente i gomiti allontanando e riavvicinando la testa alla sbarra.','Altissima tensione meccanica sui bicipiti nel calisthenics.','Scendere verso il basso perdendo l’altezza rispetto alla sbarra.'],
  ['Dips su panca (Bench dips)','dip','cl','tr pe sp',1,'Mani appoggiate sul bordo di una panca dietro di te e talloni a terra. Scendi piegando i gomiti indietro fino a 90° e spingi per risalire.','Tieni la schiena vicina al bordo della panca per proteggere le spalle.','Scendere troppo in basso portando i gomiti molto oltre il busto.'],
  ['Bodyweight triceps extension (Tiger bend)','plank','cl','tr ad sp',2,'In posizione di plank sugli avambracci (o mani su un rialzo). Spingi sui palmi estendendo contemporaneamente entrambi i gomiti fino a sollevare gli avambracci.','Eccellente movimento di isolamento per i tricipiti a corpo libero.','Sollevare prima un braccio e poi l’altro invece di spingere insieme.'],
  ['Dips alle parallele (busto eretto)','dip','sb','tr pe sp',2,'Busto perfettamente verticale sulle parallele e gomiti stretti lungo i fianchi. Scendi fino a 90° e spingi fino al blocco articolare.','Mantenere il busto dritto sposta il focus quasi totalmente sui tricipiti.','Allargare i gomiti verso l’esterno.'],
  ['Curl con manubri alternato','curl','mn','bi av',1,'Gomiti fermi lungo i fianchi. Fletti le braccia portando i manubri verso le spalle, poi scendi lentamente.','Ruota il polso verso l’alto (supinazione) mentre sali.','Spingere i gomiti avanti o oscillare con il busto.'],
  ['Curl con bilanciere','curl','bl','bi av',1,'Presa alla larghezza delle spalle, gomiti vicini. Porta il bilanciere verso il petto e scendi senza perdere tensione.','Una discesa di tre secondi aumenta lo stimolo.','Slancio con la schiena: abbassa il carico.'],
  ['Hammer curl (presa a martello)','curl','mn','bi av',1,'Manubri impugnati con i palmi rivolti verso il corpo. Fletti il gomito mantenendo la presa neutra per colpire brachiale e avambraccio.','Ottimo per dare spessore al braccio e rinforzare la presa.','Aprire i gomiti verso l’esterno durante la salita.'],
  ['Curl su panca inclinata','curl','mn','bi',2,'Seduto su panca a 45-60° con le braccia che pendono perpendicolari al suolo. Fletti i gomiti senza portare i gomiti in avanti.','Allena il capo lungo del bicipite in massimo allungamento.','Spingere i gomiti in avanti per aiutarsi nella salita.'],
  ['Curl ai cavi bassi','curl','cb','bi av',1,'In piedi davanti al cavo basso con barra dritta o corda. Fletti i gomiti mantenendo tensione continua anche nel punto basso.','Il cavo mantiene il muscolo sotto tensione costante per tutto l’arco.','Oscillare con le spalle.'],
  ['French press con bilanciere (Skullcrusher)','bench','bl','tr',2,'Sdraiato su panca con bilanciere sopra le spalle. Piega solo i gomiti portando il bilanciere verso la fronte, poi estendi con controllo.','Tieni i gomiti puntati verso il soffitto senza aprirli.','Muovere le spalle avanti e indietro durante la serie.'],
  ['Estensioni sopra la testa con manubrio','ohe','mn','tr',1,'Un manubrio tenuto con due mani dietro la testa. Estendi le braccia verso l’alto e torna giù flettendo i gomiti.','Tieni i gomiti stretti e puntati in avanti.','Gomiti che si aprono: riducono il lavoro dei tricipiti.'],
  ['Pushdown ai cavi (Tricipiti)','pushdown','cb','tr',1,'Gomiti bloccati lungo i fianchi. Spingi la barra o la corda verso il basso fino a distendere completamente le braccia.','Apri leggermente le punte della corda in basso per il picco di contrazione.','Muovere i gomiti avanti e indietro coinvolgendo le spalle.'],
  ['Kickback tricipiti con manubrio','row','mn','tr',1,'Busto inclinato, gomito bloccato alto lungo il fianco. Estendi l’avambraccio all’indietro fino a tendere completamente il braccio.','Fai una pausa di 1 secondo a braccio teso per la massima contrazione.','Abbassare il gomito usando lo slancio.'],

  // --- CORE & ADDOMINALI (14 esercizi) ---
  ['Crunch a terra','crunch','cl','ad',1,'Sdraiato con le ginocchia piegate. Solleva spalle e parte alta della schiena contraendo l’addome, poi scendi piano.','Espira mentre sali, come per portare l’ombelico verso la colonna.','Tirare il collo con le mani: lo sguardo resta al soffitto.'],
  ['Plank sui gomiti','plank','cl','ad sp gl',1,'Appoggiato su avambracci e punte dei piedi, corpo in linea retta. Contrai addome e glutei e mantieni respirando.','Parti da 20-30 secondi e aggiungi tempo ogni settimana.','Bacino troppo alto o che cede: controlla l’allineamento.'],
  ['Plank laterale (Side plank)','plank','cl','ad sp gl',1,'In appoggio su un avambraccio e sul lato del piede, corpo allineato dalla testa ai talloni. Mantieni il bacino sollevato.','Allena in modo mirato obliqui e quadrato dei lombi.','Lasciare cadere il fianco verso il pavimento.'],
  ['Hollow body hold (Barchetta)','hollow','cl','ad',2,'Sdraiato supino, schiaccia completamente la zona lombare a terra. Solleva spalle, braccia tese dietro e gambe tese a pochi centimetri dal suolo.','La posizione fondamentale di tutto il calisthenics: senza hollow non c’è controllo.','Staccare la bassa schiena da terra inarcando la colonna.'],
  ['Hollow body rocks (Dondolii)','hollow','cl','ad',2,'Dalla posizione di Hollow Body Hold, dondola dolcemente avanti e indietro mantenendo rigida la curva del corpo senza spezzarla.','Allena la resistenza dinamica del core.','Slanciare le gambe per creare il dondolio.'],
  ['L-sit a terra / sulle parallele','lsit','cl','ad tr sp qu',3,'Seduto a terra con le mani accanto ai fianchi, spingi le spalle verso il basso e solleva bacino e gambe tese a 90° formando una "L".','Skill base del calisthenics: inizia tenendo una gamba piegata alla volta.','Incassare il collo tra le spalle invece di spingere attivamente verso il basso.'],
  ['V-sit (Chiusura a V avanzata)','lsit','cl','ad qu tr',3,'Dall’L-sit, solleva ulteriormente le gambe portandole il più vicino possibile al busto mantenendo le braccia tese e le ginocchia bloccate.','Richiede enorme forza dell’addome e flessibilità dei femorali.','Piegare le ginocchia per alzare di più i piedi.'],
  ['Dragon flag','dragon','cl','ad sc tr',3,'Sdraiato su una panca afferrando il bordo dietro la testa. Solleva tutto il corpo teso verso l’alto appoggiato solo sulle scapole e scendi lentamente tutto d’un pezzo.','Esercizio leggendario di forza pura per il core: inizia scendendo con una gamba piegata.','Piegare il bacino facendo scendere prima il sedere dei piedi.'],
  ['Leg raise sdraiato a terra','legraise','cl','ad',1,'Sdraiato supino con mani sotto i glutei. Solleva le gambe tese fino a 90° e scendi lentamente senza staccare la zona lombare da terra.','Schiaccia l’ombelico verso il pavimento per proteggere la schiena.','Inarcare la bassa schiena quando i piedi si avvicinano al suolo.'],
  ['Hanging knee raises (Ginocchia al petto)','hangknee','sb','ad av',1,'Appeso alla sbarra a braccia tese. Solleva le ginocchia verso il petto arrotolando il bacino verso l’alto, poi scendi senza dondolare.','Per attivare l’addome devi portare il pube verso lo sterno, non solo alzare le cosce.','Oscillare avanti e indietro con il corpo.'],
  ['Hanging leg raises (Toes to bar)','hangknee','sb','ad av sc',2,'Appeso alla sbarra, solleva le gambe completamente tese fino a toccare la sbarra con le punte dei piedi, poi scendi controllando la discesa.','Uno dei migliori esercizi alla sbarra per l’intero retto addominale.','Piegare le ginocchia o usare uno slancio eccessivo.'],
  ['Mountain climber controllato','plank','cl','ad sp qu',1,'In posizione di plank sulle mani, porta alternativamente un ginocchio verso il petto mantenendo il bacino basso e stabile.','Puoi eseguirlo lento per controllo del core o veloce per lavoro metabolico.','Alzare il sedere verso l’alto durante il movimento.'],
  ['Russian twist con kettlebell/peso','crunch','kb','ad',1,'Seduto con busto inclinato a 45° e piedi sollevati (o a terra). Ruota il tronco da un lato all’altro portando il peso verso i fianchi.','Ruota le spalle e la cassa toracica, non muovere solo le braccia.','Curvare eccessivamente la zona lombare.'],
  ['Crunch ai cavi alti (Cable crunch)','crunch','cb','ad',2,'In ginocchio davanti al cavo alto con corda dietro la nuca. Fletti la colonna portando i gomiti verso le cosce contraendo forte l’addome.','Permette di sovraccaricare progressivamente gli addominali come qualsiasi altro muscolo.','Spingere il sedere indietro sui talloni invece di arrotolare il busto.'],
  // --- NUOVI ESERCIZI GAMBE & GLUTEI (+32) ---
  ['Box squat con bilanciere','squat','bl','qu gl fe',2,'Scendi controllato fino a sederti su un box regolato al parallelo senza perdere tensione nel core, poi spingi esplosivamente per risalire.','Ottimo per insegnare a spingere il bacino indietro e migliorare la partenza dal punto morto.','Rilassare la schiena o rimbalzare sul box.'],
  ['Pause squat con bilanciere','squat','bl','qu gl ad',3,'Scendi in squat profondo e mantieni la posizione in basso per 2-3 secondi pieni mantenendo il core rigido prima di risalire.','Elimina il riflesso miotatico e costruisce forza pura in buca.','Perdere compattezza lombare durante la pausa.'],
  ['Zercher squat con bilanciere','squat','bl','qu gl ad sc',3,'Tieni il bilanciere nell’incavo dei gomiti davanti al busto. Scendi in squat profondo mantenendo il torso verticale e risali.','Potenzia contemporaneamente quadricipiti, core e parte alta della schiena.','Lasciare che i gomiti scendano verso le ginocchia.'],
  ['Sumo squat con manubrio','squat','mn','gl qu fe',1,'Piedi molto larghi con punte ruotate a 45°, un manubrio tenuto tra le gambe. Scendi verticalmente spingendo le ginocchia verso l’esterno.','Enfatizza glutei e adduttori rispetto allo squat classico.','Chiudere le ginocchia verso l’interno durante la spinta.'],
  ['Sumo squat con kettlebell','squat','kb','gl qu fe',1,'Posizione ampia con kettlebell afferrata a due mani. Scendi profondamente mantenendo il busto eretto e contrai i glutei in cima.','Ottimo esercizio per mobilità delle anche e interno coscia.','Inclinare eccessivamente il busto in avanti.'],
  ['Hack squat al bilanciere (dietro)','squat','bl','qu gl',2,'Bilanciere dietro le gambe afferrato con le mani. Solleva il carico estendendo ginocchia e anche mantenendo il busto più dritto possibile.','Isolamento intenso per i quadricipiti senza caricare la colonna vertebrale.','Sollevare i talloni da terra durante la spinta.'],
  ['Step-up su box a corpo libero','lunge','cl','qu gl',1,'Appoggia un piede su un gradino o box stabile. Spingi sul tallone della gamba rialzata per salire completamente senza darti slancio con il piede a terra.','Esercizio unilaterale fondamentale per stabilità del ginocchio e glutei.','Spingersi con il polpaccio della gamba a terra.'],
  ['Step-up con manubri','lunge','mn','qu gl fe',2,'Con due manubri ai fianchi, sali su un box alto fino al ginocchio e scendi lentamente controllando la fase negativa.','La discesa lenta (3 secondi) raddoppia lo stimolo muscolare.','Cadere velocemente verso il pavimento in discesa.'],
  ['Step-up laterale','lunge','cl','gl qu',1,'Posizionati di fianco al box, appoggia il piede più vicino e spingi lateralmente per salire, controllando l’allineamento del ginocchio.','Colpisce intensamente il medio gluteo stabilizzatore dell’anca.','Ruotare il busto o far collassare il ginocchio in dentro.'],
  ['Affondi incrociati (Curtsy lunge)','lunge','mn','gl qu',2,'Fai un passo indietro incrociando la gamba dietro l’altra come in un inchino, scendi finché il ginocchio sfiora terra e risali.','Allunga e attiva fortemente il medio e grande gluteo.','Ruotare il bacino perdendo la frontalità delle spalle.'],
  ['Split squat statico con manubri','lunge','mn','qu gl',1,'Mantieni i piedi fissi in posizione di affondo, scendi verticalmente e risali senza spostare i piedi tra una ripetizione e l’altra.','Ideale per concentrarsi sulla connessione mente-muscolo senza perdere equilibrio.','Accorciare eccessivamente la distanza tra i piedi.'],
  ['Affondi con deficit (piede anteriore rialzato)','lunge','mn','gl fe qu',2,'Appoggia il piede anteriore su un disco o rialzo di 5-8 cm ed esegui un affondo indietro aumentando la profondità di discesa.','Massimizza l’allungamento del gluteo nel punto più basso.','Perdere la neutralità della schiena in massima flessione.'],
  ['Skater squat','pistol','cl','qu gl ad',3,'Su una gamba sola, piega l’altra dietro senza afferrarla e scendi fino a sfiorare un cuscino a terra con il ginocchio posteriore.','Propedeutica intermedia perfetta tra affondi bulgari e pistol squat.','Sbilanciarsi troppo in avanti con le spalle.'],
  ['Box pistol squat','pistol','cl','qu gl ad',2,'Esegui uno squat su una gamba sola sedendoti su un box o una sedia dietro di te, poi risali senza slancio.','Permette di padroneggiare la forza unilaterale in totale sicurezza.','Lasciarsi cadere sul box negli ultimi centimetri.'],
  ['Stacco sumo con bilanciere','hinge','bl','gl fe lo qu',2,'Piedi molto larghi, punte in fuori e mani strette tra le ginocchia. Spingi il pavimento divaricando le ginocchia e chiudi con i glutei.','Riduce il braccio di leva sulla schiena e aumenta il lavoro di glutei e adduttori.','Alzare prima il bacino lasciando il bilanciere lontano dalle tibie.'],
  ['Stacco a gambe tese con bilanciere','hinge','bl','fe gl lo',2,'Ginocchia quasi completamente bloccate. Fletti solo l’anca spingendo il bacino indietro fino a sentire forte tensione nei femorali.','Ottimo per l’allungamento sotto carico della catena posteriore.','Curvare la zona toracica o lombare per scendere di più.'],
  ['Good morning con bilanciere','hinge','bl','fe gl lo',2,'Bilanciere sui trapezi come nello squat, ginocchia leggermente flesse. Inclina il busto in avanti mantenendo la schiena piatta fino al parallelo.','Rafforza enormemente erettori spinali, glutei e femorali.','Usare carichi eccessivi che compromettono la curva lombare.'],
  ['Good morning a corpo libero','hinge','cl','fe gl lo',1,'Mani dietro la nuca, spingi il bacino indietro mantenendo la schiena dritta fino a sentire tirare i femorali, poi risali.','Perfetto come riscaldamento specifico o per imparare la cerniera d’anca.','Piegare eccessivamente le ginocchia.'],
  ['Kettlebell suitcase deadlift','hinge','kb','gl fe ad lo',1,'Kettlebell appoggiata a lato di un piede. Afferrala con una mano mantenendo le spalle perfettamente livellate e sollevala.','Allena la catena posteriore e l’anti-flessione laterale del core.','Inclinarsi verso il lato del peso durante la salita.'],
  ['Hip thrust a corpo libero con pausa','bridge','cl','gl fe',1,'Schiena alta su una panca, spingi il bacino in alto e mantieni la contrazione massima dei glutei per 3 secondi ad ogni ripetizione.','Ottimo finisher metabolico per i glutei senza attrezzatura.','Spingere con la zona lombare invece di ruotare il bacino in retroversione.'],
  ['Hip thrust su una gamba (B-stance)','bridge','bl','gl fe',2,'Un piede in spinta piena, l’altro leggermente più avanti appoggiato solo sul tallone come stabilizzatore. Spingi il bilanciere verso l’alto.','Permette di caricare pesante focalizzando l’80% del lavoro su un gluteo alla volta.','Spingere simmetricamente con entrambi i piedi.'],
  ['Frog pump a terra','bridge','cl','gl',1,'Sdraiato supino, unisci le piante dei piedi lasciando cadere le ginocchia in fuori (a rana). Spingi il bacino in alto contraendo forte i glutei.','Isola il grande gluteo riducendo l’intervento dei femorali.','Staccare la testa o inarcare il collo.'],
  ['Pull-through ai cavi bassi','hinge','cb','gl fe',1,'Di spalle al cavo basso con corda tra le gambe. Fletti l’anca portando le mani indietro e poi estendi esplosivamente il bacino in avanti.','Insegna perfettamente la meccanica dell’estensione d’anca con tensione continua.','Tirare la corda con le braccia invece di spingere con le anche.'],
  ['Slanci posteriori al cavo (Kickback)','hinge','cb','gl',1,'Cavigliera collegata al cavo basso. Estendi la gamba tesa all’indietro contraendo il gluteo senza inarcare la schiena.','Ottimo isolamento per la parte alta del gluteo.','Oscillare con il busto per aumentare l’escursione.'],
  ['Abduzioni anca al cavo','lunge','cb','gl',1,'Di fianco al cavo basso con cavigliera sulla gamba esterna. Solleva la gamba lateralmente controllando il ritorno.','Colpisce direttamente il medio e piccolo gluteo.','Inclinare il tronco verso il lato opposto.'],
  ['Abduzioni anca a terra (Side lying leg raise)','plank','cl','gl ad',1,'Sdraiato su un fianco con gambe tese. Solleva la gamba superiore mantenendo la punta del piede leggermente rivolta verso il basso.','Esercizio semplice ma efficace per stabilità dell’anca e gluteo medio.','Portare la gamba in avanti flettendo l’anca.'],
  ['Fire hydrant (Slanci laterali in quadrupedia)','plank','cl','gl ad',1,'In quadrupedia con mani sotto le spalle. Solleva lateralmente un ginocchio piegato a 90° mantenendo il bacino parallelo al suolo.','Attivazione ideale pre-squat o per allenamento a casa.','Ruotare il bacino aprendo il fianco verso l’alto.'],
  ['Glute ham raise / Sliding leg curl','legcurl','cl','fe gl ad',2,'Supino con talloni su un panno scivoloso (o calzini), bacino sollevato in ponte. Distendi lentamente le gambe e richiamale verso i glutei.','Alternativa eccellente a corpo libero alla leg curl machine.','Far toccare i glutei a terra durante il movimento.'],
  ['Calf raise seduto con manubri','calf','mn','po',1,'Seduto su una panca con manubri appoggiati sopra le ginocchia e avampiedi su un rialzo. Solleva i talloni il più in alto possibile.','Allena in modo specifico il muscolo soleo del polpaccio.','Eseguire movimenti troppo rapidi senza pausa in alto.'],
  ['Calf raise su una gamba (Single leg)','calf','cl','po',2,'In equilibrio su un piede solo sul bordo di un gradino. Scendi in massimo allungamento e sali completamente sulla punta.','Raddoppia il carico sui polpacci usando solo il peso corporeo.','Piegare il ginocchio per aiutarsi nella spinta.'],
  ['Tibialis raise al muro','calf','cl','po',1,'Schiena appoggiata al muro e talloni a 30-40 cm dalla parete. Solleva le punte dei piedi verso le tibie mantenendo le gambe tese.','Rinforza il tibiale anteriore proteggendo ginocchia e caviglie.','Staccare i glutei dal muro durante la salita.'],
  ['Squat isometrico sulle punte','squat','cl','qu po ad',2,'Scendi in mezzo squat e solleva i talloni restando in equilibrio sugli avampiedi per il tempo indicato.','Sviluppa resistenza isometica di quadricipiti, polpacci e caviglie.','Perdere l’allineamento delle ginocchia.'],

  // --- NUOVI ESERCIZI PETTO (+24) ---
  ['Flessioni a presa larga (Wide push-up)','push','cl','pe sp tr',1,'Mani più larghe delle spalle di circa 15 cm per lato. Scendi con il petto fino a sfiorare il pavimento e spingi.','Aumenta il coinvolgimento dei fasci sternali del pettorale.','Aprire i gomiti a 90° rispetto al busto.'],
  ['Flessioni con fermo in basso (Pause push-up)','push','cl','pe tr sp',2,'Scendi fino a 2 cm dal pavimento, mantieni l’isometria per 2-3 secondi senza appoggiarti e risali esplosivamente.','Elimina il rimbalzo e costruisce forza nella fase più difficile.','Appoggiare il petto a terra rilassando i muscoli.'],
  ['Hindu push-up (Flessioni indiane)','pike','cl','pe sp tr sc',2,'Parti con il bacino alto a V, tuffati in avanti sfiorando il suolo con il petto fino ad estendere la schiena in alto, poi torna indietro.','Combina spinta del petto, deltoidi e mobilità della colonna.','Flettere le ginocchia perdendo fluidità nel movimento.'],
  ['Spiderman push-up','push','cl','pe ad tr sp',2,'Mentre scendi nel piegamento, porta un ginocchio lateralmente verso il gomito dello stesso lato, poi torna in posizione e alterna.','Unisce spinta orizzontale e attivazione intensa degli obliqui.','Alzare il bacino verso il soffitto durante la discesa.'],
  ['Typewriter push-up','push','cl','pe tr sp',3,'Scendi in piegamento largo e, rimanendo in basso, sposta il peso orizzontalmente da una mano all’altra prima di risalire.','Ottimo controllo scapolare e resistenza sotto tensione per il calisthenics.','Alzare il busto durante la traslazione laterale.'],
  ['Ring push-up (Flessioni agli anelli)','push','sb','pe tr sp ad',2,'Mani sugli anelli regolati vicino a terra. Scendi portando il petto tra gli anelli e risali chiudendoli leggermente in cima.','Range di movimento superiore ai piegamenti a terra e forte lavoro stabilizzatore.','Toccare gli avambracci contro le cinghie degli anelli.'],
  ['Panca piana presa stretta (Close-grip)','bench','bl','tr pe sp',2,'Afferra il bilanciere alla larghezza delle spalle. Scendi tenendo i gomiti aderenti al busto e spingi fino a distensione completa.','Ottimo esercizio multiarticolare per tricipiti e parte interna del petto.','Stringere eccessivamente le mani stressando i polsi.'],
  ['Panca declinata con bilanciere','bench','bl','pe tr sp',2,'Sdraiato su panca declinata (-15/-20°), porta il bilanciere verso la parte bassa dello sterno e spingi verticalmente.','Enfatizza i fasci inferiori del gran pettorale.','Far scivolare il bilanciere verso il collo.'],
  ['Panca declinata con manubri','bench','mn','pe tr sp',2,'Su panca declinata con un manubrio per mano. Scendi controllando l’apertura dei gomiti e spingi verso l’alto.','Permette una traiettoria convergente molto naturale per il petto basso.','Perdere il controllo dei manubri in discesa.'],
  ['Floor press con bilanciere','bench','bl','pe tr sp',2,'Sdraiato direttamente sul pavimento. Scendi finché i tricipiti toccano terra, fai una breve pausa e spingi verso l’alto.','Protegge le spalle limitando l’estensione posteriore e potenzia la chiusura.','Far rimbalzare i gomiti sul pavimento.'],
  ['Floor press con manubri','bench','mn','pe tr sp',1,'Sdraiato a terra con ginocchia piegate e un manubrio per mano. Scendi fino a toccare il suolo con i gomiti e spingi.','Ideale per allenarsi a casa in sicurezza senza panca.','Allargare troppo i gomiti lontano dal tronco.'],
  ['Spinte con manubri uniti (Squeeze press)','bench','mn','pe tr',2,'Su panca piana, premi costantemente i due manubri l’uno contro l’altro sopra il petto mentre li abbassi e li spingi verso l’alto.','Genera una contrazione isometrica continua dei pettorali.','Allentare la pressione tra i manubri durante la spinta.'],
  ['Croci su panca inclinata con manubri','incline','mn','pe sp',2,'Panca a 30°, gomiti leggermente flessi. Apri i manubri ad arco fino all’altezza delle spalle e richiudi sopra il petto alto.','Isolamento mirato per i fasci clavicolari del pettorale.','Usare pesi troppo elevati piegando eccessivamente i gomiti.'],
  ['Croci ai cavi dal basso (Low-to-high fly)','incline','cb','pe sp',2,'Cavi posizionati in basso. Porta le maniglie dal basso verso l’alto e l’interno davanti al viso contraendo il petto alto.','Ottima alternativa ai cavi per la parte superiore del pettorale.','Slanciare la schiena all’indietro.'],
  ['Croci ai cavi dall’alto (High-to-low fly)','incline','cb','pe tr',2,'Cavi posizionati in alto. Spingi le maniglie verso il basso e davanti all’ombelico mantenendo il busto leggermente inclinato.','Colpisce efficacemente i fasci sternali e inferiori del petto.','Incurvare le spalle in avanti in chiusura.'],
  ['Pullover con manubrio su panca','bench','mn','pe sc tr',2,'Sdraiato su panca, tieni un manubrio a due mani sopra il petto. Portalo indietro oltre la testa a braccia quasi tese e riportalo su.','Espande la gabbia toracica e allena pettorali, dorsali e dentato anteriore.','Inarcare eccessivamente la zona lombare mentre il peso scende.'],
  ['Dips su sbarra singola (Straight bar dips)','dip','sb','pe tr ad sp',3,'In appoggio sopra una sbarra dritta, scendi portando il petto verso la sbarra mentre inclini il busto avanti e spingi fino a braccia tese.','Esercizio fondamentale del calisthenics per consolidare la fase finale del muscle-up.','Allargare i gomiti dietro la schiena.'],
  ['Korean dips alle parallele/sbarra','dip','sb','pe tr sp sc',3,'Con la sbarra o le parallele dietro la schiena, scendi controllato estendendo le spalle e risali spingendo con forza.','Richiede grande mobilità delle spalle e forza in estensione posteriore.','Scendere troppo velocemente senza controllo articolare.'],
  ['Flessioni pliometriche su rialzo','push','cl','pe tr sp',2,'Mani appoggiate su un rialzo o step. Spingi esplosivamente fino a staccare le mani di qualche centimetro e ammortizza morbido.','Versione più sicura e accessibile dei clap push-up.','Bloccare i gomiti all’atterraggio.'],
  ['Incline cable press','incline','cb','pe sp tr',2,'Panca inclinata posta tra due cavi bassi. Spingi le maniglie verso l’alto e verso il centro seguendo la linea delle fibre alte del petto.','Tensione costante anche nel punto di massima contrazione in alto.','Perdere l’adduzione delle scapole.'],
  ['Pec deck (Butterfly machine)','cablerow','cb','pe',1,'Seduto alla macchina con avambracci sui cuscinetti (o maniglie). Chiudi le braccia davanti al petto senza staccare le spalle dallo schienale.','Isolamento puro dei pettorali ideale a fine allenamento.','Far toccare i pesi ad ogni ripetizione perdendo tensione.'],
  ['Flessioni con presa sfalsata (Staggered push-up)','push','cl','pe tr sp ad',2,'Una mano posizionata più avanti rispetto alla spalla e l’altra più indietro verso i fianchi. Esegui il piegamento e inverti al giro successivo.','Crea uno stimolo asimmetrico che prepara agli archer push-up.','Ruotare il bacino verso il lato più debole.'],
  ['Kettlebell floor press singolo','bench','kb','pe tr ad sp',2,'Sdraiato a terra con una kettlebell in una mano. Spingi verso l’alto stabilizzando la spalla e il core contro la rotazione.','Allena pettorale, tricipiti e stabilità anti-rotatoria del tronco.','Lasciare cadere il gomito bruscamente sul pavimento.'],
  ['Svend press in piedi con disco/manubrio','bench','mn','pe sp',1,'In piedi, premi un disco o un manubrio tra i palmi delle mani davanti al petto e distendi lentamente le braccia in avanti.','Ottimo esercizio di pompaggio e attivazione per il petto interno.','Alzare le spalle verso le orecchie durante l’estensione.'],

  // --- NUOVI ESERCIZI SCHIENA & DORSALI (+26) ---
  ['Trazioni presa neutra (Neutral grip pull-up)','pull','sb','sc bi av',2,'Palmi rivolti l’uno verso l’altro sulle prese parallele. Tira il petto verso le mani mantenendo i gomiti vicino ai fianchi.','La presa più ergonomica e sicura per polsi, gomiti e spalle.','Incrociare e dondolare le gambe durante la tirata.'],
  ['Trazioni presa larga (Wide grip pull-up)','pull','sb','sc trp av',2,'Mani nettamente più larghe delle spalle. Tira la parte alta del petto verso la sbarra aprendo i gomiti lateralmente.','Massimizza l’ampiezza del gran dorsale e del grande rotondo.','Accorciare il movimento fermandosi prima che il mento superi la sbarra.'],
  ['Trazioni isometriche in cima (Chin-over-bar hold)','pull','sb','sc bi av',2,'Salta o tirati fino a portare il mento sopra la sbarra e mantieni l’isometria tenendo le scapole depresse e i gomiti stretti.','Costruisce forza nel punto di chiusura delle trazioni.','Incassare il collo o allungare il mento verso l’alto.'],
  ['Trazioni negative lente (Eccentric pull-up)','pull','sb','sc bi av',1,'Salta fino a portare il mento sopra la sbarra e scendi il più lentamente possibile (4-6 secondi) fino a braccia completamente tese.','Il metodo migliore per sbloccare la prima trazione completa.','Lasciarsi cadere velocemente nella seconda metà della discesa.'],
  ['Archer pull-up (Trazioni dell’arciere)','pull','sb','sc bi av',3,'Presa molto larga. Tira portando il mento verso una mano mentre distendi completamente l’altro braccio di lato, poi alterna.','Propedeutica avanzata per la trazione ad un braccio (OAP).','Usare lo slancio delle gambe per spostarsi lateralmente.'],
  ['Commando pull-up','pull','sb','sc bi ad av',2,'Posizionati di fianco sotto la sbarra con presa sfalsata. Tira portando la sbarra prima verso una spalla e poi verso l’altra.','Coinvolge fortemente dorsali, brachiale e obliqui stabilizzatori.','Sbattere la testa contro la sbarra durante la salita.'],
  ['Trazioni australiane presa supina','invrow','sb','bi sc trp',1,'Corpo inclinato sotto una sbarra bassa con palmi rivolti verso di te. Tira l’addome verso la sbarra mantenendo il corpo dritto.','Ottima variante per rinforzare contemporaneamente dorsali e bicipiti.','Piegare i fianchi per facilitare la salita.'],
  ['Trazioni australiane con piedi rialzati','invrow','sb','sc bi trp ad',2,'Talloni appoggiati su una panca o box in modo da avere il corpo parallelo al suolo in cima alla tirata.','Aumenta sensibilmente la difficoltà delle trazioni orizzontali.','Lasciare cadere il bacino verso il pavimento.'],
  ['Back lever (isometria / tuck)','frontlever','sb','sc pe bi ad',3,'Appeso alla sbarra o agli anelli, ruota il corpo passando tra le braccia fino a portarlo orizzontale e parallelo a terra con la pancia in basso.','Skill classica del calisthenics che richiede grande condizionamento dei tendini del bicipite.','Piegare i gomiti per alleggerire la leva.'],
  ['Skin the cat (Passaggio completo alla sbarra/anelli)','frontlever','sb','sc sp ad pe',2,'Appeso, porta le ginocchia al petto, ruota il bacino indietro passando con le gambe tra le braccia fino in massima estensione dietro, poi torna indietro controllato.','Esercizio straordinario per mobilità delle spalle e forza del core.','Scendere troppo velocemente nella fase posteriore senza controllo.'],
  ['Front lever raises (Sollevamenti a braccia tese)','frontlever','sb','sc ad tr',3,'Appeso a braccia completamente tese, solleva il corpo rigido fino all’orizzontale spingendo la sbarra verso i fianchi, poi scendi piano.','Costruisce forza dinamica specifica per sbloccare il Front Lever.','Piegare le braccia per aiutarsi a sollevare il bacino.'],
  ['Rematore con manubrio su panca (Single arm row)','row','mn','sc bi trp',1,'Un ginocchio e una mano appoggiati sulla panca, schiena piatta. Tira il manubrio con l’altro braccio verso l’anca.','Permette di caricare pesante supportando la zona lombare.','Ruotare eccessivamente il busto per slanciare il peso.'],
  ['T-bar row / Landmine row','row','bl','sc trp bi',2,'Bilanciere incastrato in un angolo (landmine). Tira l’estremità carica verso lo sterno mantenendo la schiena neutra.','Traiettoria naturale e grande stabilità per lo spessore della schiena.','Arrotondare la parte alta della schiena in basso.'],
  ['Pendlay row (Rematore esplosivo da terra)','row','bl','sc trp bi lo',3,'Busto parallelo al suolo, il bilanciere riparte appoggiato a terra ad ogni ripetizione. Tira esplosivamente verso l’addome e riappoggia.','Sviluppa potenza esplosiva di tirata e forza isometica lombare.','Alzare il busto sopra il parallelo ad ogni tirata.'],
  ['Seal row (Rematore prono su panca)','row','mn','sc trp bi',2,'Sdraiato a pancia in giù su una panca rialzata. Tira i manubri verso i fianchi eliminando completamente qualsiasi slancio.','Isolamento puro della schiena senza stress sulla colonna vertebrale.','Staccare il petto dalla panca durante la tirata.'],
  ['Lat machine presa stretta (V-bar / Triangolo)','latpull','cb','sc bi',1,'Usa la maniglia triangolare a presa neutra. Tira verso lo sterno portando i gomiti vicini al busto e allunga bene in alto.','Ottimo allungamento del gran dorsale in fase eccentrica.','Dondolare eccessivamente indietro con il tronco.'],
  ['Lat machine presa supina','latpull','cb','bi sc',1,'Impugna la sbarra con palmi rivolti verso di te alla larghezza delle spalle. Tira verso la parte alta del petto.','Permette di usare carichi maggiori grazie alla forte sinergia dei bicipiti.','Curvare i polsi in chiusura.'],
  ['Pulldown a braccia tese (Straight-arm pulldown)','latpull','cb','sc tr ad',1,'In piedi davanti al cavo alto con barra o corda, braccia quasi tese. Spingi la barra verso le cosce contraendo i dorsali.','Isola il gran dorsale senza far intervenire i bicipiti.','Piegare i gomiti trasformandolo in un pushdown per tricipiti.'],
  ['Pulley singolo al cavo (Single arm cable row)','cablerow','cb','sc bi ad',2,'Seduto o in piedi davanti al cavo basso, tira una maniglia alla volta verso il fianco ruotando leggermente il polso.','Corregge asimmetrie tra lato destro e sinistro e attiva gli obliqui.','Ruotare eccessivamente le spalle perdendo controllo.'],
  ['Meadows row con bilanciere','row','bl','sc trp av',2,'Di fianco all’estremità di un bilanciere landmine, tira la manica del bilanciere verso l’anca aprendo il gomito.','Grande allungamento e attivazione del gran dorsale basso.','Tirare di strappo incurvando la zona lombare.'],
  ['Rack pull (Stacco dai rialzi)','hinge','bl','sc trp gl lo',3,'Bilanciere posizionato su rialzi appena sotto le ginocchia. Estendi anche e schiena portando le spalle indietro in chiusura.','Permette di sovraccaricare tutta la catena posteriore e i trapezi.','Iperestendere la schiena in cima al movimento.'],
  ['Hyperextension (Iperestensioni lombari)','superman','cl','lo gl fe',1,'Su panca romana o a terra, fletti il busto in avanti mantenendo la schiena neutra e risali fino all’allineamento con le gambe.','Rafforza erettori spinali, glutei e femorali.','Salire oltre la linea retta iperestendendo la colonna.'],
  ['Reverse snow angels a terra','superman','cl','trp sc sp lo',1,'Sdraiato prono con fronte sollevata di pochi cm. Porta le braccia tese dai fianchi fin sopra la testa disegnando un arco senza toccare terra.','Ottimo per postura, trapezio medio/inferiore e cuffia dei rotatori.','Sollevare troppo il collo guardando avanti.'],
  ['Y-T-W raise prono a terra o su panca','superman','cl','trp sp sc',1,'Prono con petto sollevato, disegna con le braccia le lettere Y, T e W strizzando le scapole ad ogni posizione.','Esercizio correttivo essenziale per prevenire infortuni alle spalle.','Usare pesi eccessivi o slanciare le braccia.'],
  ['Farmer walk (Camminata del contadino)','shrug','mn','trp av ad gl',1,'Cammina a passo deciso mantenendo due manubri o kettlebell pesanti ai fianchi, petto aperto e spalle basse.','Allena presa, trapezi, stabilità del core e resistenza generale.','Inclinarsi lateralmente o curvare le spalle in avanti.'],
  ['Scrollate con bilanciere (Barbell shrugs)','shrug','bl','trp av',1,'In piedi con bilanciere davanti alle cosce. Solleva verticalmente le spalle verso le orecchie, fai pausa e scendi controllato.','Costruisce forza e volume nella parte superiore del trapezio.','Piegare i gomiti per aiutarsi a sollevare il bilanciere.'],

  // --- NUOVI ESERCIZI SPALLE (+20) ---
  ['Wall walk (Camminata al muro verso verticale)','handstand','cl','sp tr ad pe',2,'Parti prono con i piedi contro il muro. Spingi in piegamento e cammina indietro con le mani mentre sali con i piedi fino a toccare il muro col petto.','Costruisce forza, resistenza delle spalle e confidenza nell’inversione.','Lasciare cedere la zona lombare a banana contro il muro.'],
  ['Handstand shoulder taps al muro','handstand','cl','sp ad tr av',3,'In verticale contro il muro, sposta il peso su una mano e tocca rapidamente la spalla opposta con l’altra mano, alternando.','Insegna a bilanciare il peso su un braccio solo in verticale.','Oscillare troppo velocemente sbattendo i piedi contro il muro.'],
  ['Crow pose / Frog stand (Equilibrio sulle mani)','planche','cl','sp av ad tr',2,'Accovacciato con le mani a terra, appoggia le ginocchia sopra i tricipiti, sbilanciati in avanti e solleva i piedi restando in equilibrio sulle mani.','La prima vera skill di equilibrio sulle mani del calisthenics.','Guardare verso i piedi invece che leggermente avanti alle mani.'],
  ['Planche lean (Sbilanciamento in avanti)','planche','cl','sp pe tr ad',2,'In posizione di plank sulle mani con braccia tese e scapole protratte, sposta le spalle più avanti possibile rispetto ai polsi e mantieni.','Rinforza i deltoidi anteriori e i tendini dei polsi per la Planche.','Piegare i gomiti o far cedere il bacino verso terra.'],
  ['Push press con bilanciere','press','bl','sp tr qu gl',2,'Bilanciere sulle clavicole. Esegui un rapido mezzo piegamento di ginocchia (dip) e spingi esplosivamente con gambe e braccia sopra la testa.','Permette di gestire carichi superiori al military press stretto.','Scendere troppo in basso nel caricamento delle gambe.'],
  ['Z-press con bilanciere o manubri','press','mn','sp tr ad',3,'Seduto a terra con gambe tese e divaricate a V, busto perfettamente verticale. Spingi i pesi sopra la testa senza alcun supporto alla schiena.','Elimina qualsiasi compenso delle gambe e richiede enorme stabilità del core.','Incurvare la zona lombare sedendosi sull’osso sacro.'],
  ['Landmine press singolo in piedi','press','bl','sp pe tr ad',2,'In piedi, spingi l’estremità del bilanciere obliquamente verso l’alto partendo dalla spalla fino a distendere il braccio.','Traiettoria ideale per chi ha fastidi alle spalle nelle spinte verticali pure.','Ruotare eccessivamente il tronco durante la spinta.'],
  ['Half-kneeling kettlebell press','press','kb','sp tr ad gl',2,'In ginocchio con una gamba avanti, spingi una kettlebell sopra la testa con il braccio opposto al ginocchio avanti.','Massimizza la stabilizzazione del bacino e del core durante la spinta.','Inarcare la zona lombare per chiudere la ripetizione.'],
  ['Bottoms-up kettlebell press','press','kb','sp av ad tr',3,'Impugna la kettlebell capovolta con la sfera rivolta verso l’alto e spingi lentamente sopra la testa mantenendo l’equilibrio.','Attiva intensamente cuffia dei rotatori, presa e stabilizzatori della spalla.','Usare un peso eccessivo perdendo l’allineamento del polso.'],
  ['Alzate laterali ai cavi (Cable lateral raise)','raise','cb','sp',2,'Di fianco al cavo basso, solleva il braccio lateralmente fino all’altezza della spalla mantenendo tensione costante anche in basso.','Il cavo offre resistenza uniforme rispetto ai manubri.','Slanciare il busto verso il lato opposto.'],
  ['Alzate laterali seduto con manubri','raise','mn','sp',1,'Seduto sul bordo di una panca con manubri lungo i fianchi. Solleva lateralmente fino a 90° eliminando lo slancio delle gambe.','Isola completamente il deltoide laterale.','Far toccare i manubri sotto le cosce tra una rep e l’altra.'],
  ['Alzate a Y con manubri su panca inclinata','raise','mn','sp trp',2,'Prono su panca a 45°, solleva le braccia tese in avanti formando una "Y" con i pollici rivolti verso l’alto.','Colpisce deltoide anteriore, laterale e trapezio inferiore.','Sollevare il petto dalla panca per aiutarsi.'],
  ['Tirate al mento con bilanciere presa larga','row','bl','sp trp bi',2,'Presa più larga delle spalle, tira il bilanciere verticalmente lungo il corpo fino all’altezza dello sterno portando i gomiti in alto.','La presa larga protegge l’articolazione della spalla rispetto alla presa stretta.','Portare i polsi più in alto dei gomiti.'],
  ['Tirate al mento con manubri','row','mn','sp trp',1,'Con due manubri davanti alle cosce, guida la salita con i gomiti portandoli all’altezza delle spalle.','Permette un movimento più libero e naturale per i polsi.','Usare lo slancio delle anche.'],
  ['Rear delt fly ai cavi incrociati','cablerow','cb','sp trp sc',2,'Afferra i cavi alti senza maniglie incrociando le braccia davanti al viso. Apri le braccia all’indietro contraendo i deltoidi posteriori.','Traiettoria perfetta per isolare la parte posteriore delle spalle.','Chiudere eccessivamente le scapole trasformandolo in un rematore.'],
  ['Face pull a corpo libero agli anelli / TRX','invrow','sb','sp trp sc bi',1,'Inclinato indietro tenendo gli anelli, tira le mani verso le tempie aprendo i gomiti e ruotando esternamente le spalle.','Ottima variante a corpo libero per rinforzare la catena posteriore alta.','Lasciare cadere i gomiti verso il basso.'],
  ['Lu raises (Alzate laterali complete sopra la testa)','raise','mn','sp trp',2,'Parti con manubri ai fianchi, esegui un’alzata laterale fino alle spalle, ruota i palmi in alto e prosegui fino a unire i manubri sopra la testa.','Allena l’intero arco di movimento del deltoide e del trapezio.','Usare manubri troppo pesanti compromettendo il controllo.'],
  ['Cuban press con manubri','press','mn','sp trp',2,'Solleva i gomiti a 90°, ruota gli avambracci verso l’alto (extrarotazione) e spingi sopra la testa, poi inverti il percorso.','Rafforza intensamente gli extrarotatori della cuffia dei rotatori.','Eseguire la rotazione in modo frettoloso.'],
  ['Bus driver con disco/manubrio','raise','mn','sp ad',1,'Tieni un disco o un manubrio a braccia tese davanti alle spalle e ruotalo a destra e sinistra come un volante.','Resistenza isometica e dinamica intensa per i deltoidi.','Inarcare la schiena per sostenere il peso davanti.'],
  ['Scapular push-up (Protrazione scapolare)','plank','cl','sp pe ad',1,'In plank sulle mani a braccia rigorosamente tese, avvicina le scapole facendo scendere il petto di pochi cm e poi spingi via il pavimento separandole.','Fondamentale per il dentato anteriore, la salute della spalla e la Planche.','Piegare i gomiti durante il movimento.'],

  // --- NUOVI ESERCIZI BRACCIA (+22) ---
  ['Curl di concentrazione con manubrio','curl','mn','bi',1,'Seduto con il gomito appoggiato all’interno della coscia. Fletti il braccio lentamente fino alla spalla senza muovere la spalla.','Elimina ogni possibilità di slancio massimizzando il picco del bicipite.','Appoggiare il tricipite invece dell’interno del gomito.'],
  ['Spider curl su panca inclinata','curl','mn','bi',2,'Prono con il petto appoggiato su una panca a 45° e braccia penzolanti verticali. Fletti i gomiti portando i manubri verso le spalle.','Massima tensione nella fase finale di accorciamento del bicipite.','Spingere i gomiti all’indietro durante la salita.'],
  ['Curl con bilanciere EZ / presa inversa (Reverse curl)','curl','bl','av bi',1,'Impugna il bilanciere con i palmi rivolti verso il basso (presa prona) e fletti i gomiti mantenendoli stretti ai fianchi.','Allena intensamente brachioradiale e muscoli estensori dell’avambraccio.','Aprire i gomiti verso l’esterno.'],
  ['Zottman curl con manubri','curl','mn','bi av',2,'Sali con presa supina (palmi in alto), ruota i polsi in cima in presa prona (palmi in basso) e scendi lentamente controllando.','Combina il lavoro dei bicipiti in salita e degli avambracci in discesa.','Ruotare i polsi prima di aver completato la salita.'],
  ['Preacher curl (Curl su panca Scott) con manubrio','curl','mn','bi',2,'Braccio appoggiato su uno schienale inclinato a 45°. Estendi quasi completamente il gomito e risali contraendo forte il bicipite.','Isolamento assoluto della parte bassa del bicipite.','Estendere violentemente il gomito in fondo con carichi pesanti.'],
  ['Bayesian curl ai cavi bassi','curl','cb','bi',2,'Di spalle al cavo basso con il braccio leggermente dietro il busto. Fletti il gomito portando la mano verso la spalla.','Allena il bicipite in massimo allungamento con tensione costante.','Portare il gomito avanti durante la flessione.'],
  ['Curl isometrico a 90° con manubri','curl','mn','bi av',1,'Mantieni i gomiti piegati esattamente a 90° con i manubri in mano per il tempo stabilito, tenendo le spalle basse.','Costruisce resistenza isometica nel punto di massima leva.','Appoggiare i gomiti contro l’addome per scaricare il peso.'],
  ['Ring bicep curl (Curl agli anelli)','invrow','sb','bi av ad',2,'Corpo inclinato indietro tenendo gli anelli a presa supina. Piega i gomiti portando le mani verso la fronte mantenendo i gomiti alti.','Ottimo movimento a corpo libero per i bicipiti modulabile con l’inclinazione.','Abbassare i gomiti verso i fianchi trasformandolo in un rematore.'],
  ['Hammer curl al cavo con corda','curl','cb','bi av',1,'Cavo basso con corda, palmi rivolti l’uno verso l’altro. Fletti i gomiti portando i pollici verso le spalle.','Tensione continua su brachiale e avambracci.','Oscillare con la schiena nelle ultime ripetizioni.'],
  ['Wrist curl (Flessione polsi con manubri/bilanciere)','curl','mn','av',1,'Avambracci appoggiati sulle cosce o su una panca con i palmi verso l’alto. Lascia scendere il peso sulle dita e richiudi flettendo i polsi.','Rafforza i flessori dell’avambraccio e migliora la presa alle trazioni.','Sollevare gli avambracci dall’appoggio.'],
  ['Reverse wrist curl (Estensione polsi)','curl','mn','av',1,'Avambracci appoggiati con i palmi rivolti verso il basso. Solleva il dorso delle mani verso l’alto estendendo i polsi.','Equilibra i muscoli dell’avambraccio prevenendo epicondiliti.','Usare carichi troppo pesanti con movimento incompleto.'],
  ['JM press con bilanciere','bench','bl','tr pe',3,'Ibrido tra panca stretta e french press: abbassa il bilanciere verso la gola/mento piegando i gomiti e spingi esplosivamente verso l’alto.','Costruisce una forza eccezionale nei tricipiti per panca e dips.','Perdere il controllo della traiettoria verso il viso.'],
  ['French press con manubri su panca','bench','mn','tr',2,'Sdraiato su panca con presa neutra. Piega i gomiti portando i manubri ai lati della testa ed estendi completamente verso l’alto.','Permette di lavorare ogni braccio in modo indipendente.','Aprire i gomiti verso l’esterno.'],
  ['Estensioni tricipiti sopra la testa ai cavi','ohe','cb','tr',2,'Di spalle al cavo basso o medio con corda dietro la testa. Estendi le braccia in avanti e verso l’alto mantenendo i gomiti fermi.','Allunga profondamente il capo lungo del tricipite sotto tensione continua.','Inarcare eccessivamente la zona lombare.'],
  ['Pushdown ai cavi presa inversa (Reverse grip)','pushdown','cb','tr',1,'Impugna la barra al cavo alto con palmi rivolti verso l’alto, gomiti stretti ai fianchi, ed estendi completamente le braccia.','Enfatizza il capo mediale del tricipite e la presa.','Staccare i gomiti dal busto durante la spinta.'],
  ['Pushdown singolo al cavo','pushdown','cb','tr',1,'Senza maniglia o con maniglia singola, estendi un braccio alla volta verso il basso mantenendo la spalla ferma.','Utile per correggere squilibri di forza tra tricipite destro e sinistro.','Ruotare la spalla in avanti in chiusura.'],
  ['Ring triceps extension (Estensioni agli anelli)','plank','sb','tr ad pe',2,'Inclinato in avanti con le mani sugli anelli. Piega i gomiti portando la fronte sotto le mani e spingi per distendere le braccia.','Versione calisthenics del french press modulabile con l’inclinazione.','Lasciare cedere il bacino incurvando la schiena.'],
  ['Flessioni sfinge (Sphinx push-up)','plank','cl','tr sp ad',2,'Dalla posizione di plank sugli avambracci con mani avanti, spingi sui palmi sollevando i gomiti fino a distendere le braccia.','Esercizio efficace per isolare i tricipiti ovunque senza attrezzi.','Allargare eccessivamente i gomiti lateralmente.'],
  ['Tate press con manubri su panca','bench','mn','tr pe',2,'Sdraiato su panca, manubri sopra il petto con palmi avanti. Piega i gomiti verso l’esterno portando i manubri a toccare lo sterno e spingi su.','Isolamento unico per i fasci laterali e mediali del tricipite.','Far rimbalzare i manubri sul petto.'],
  ['Dips su panca con piedi rialzati','dip','cl','tr pe sp',2,'Mani su una panca dietro di te e talloni appoggiati su un’altra panca di fronte. Scendi fino a 90° e risali.','Aumenta il carico rispetto ai bench dips con piedi a terra.','Scendere oltre la mobilità articolare della spalla.'],
  ['California press con bilanciere','bench','bl','tr pe',2,'Abbassa il bilanciere come in un french press verso la fronte, poi portalo al petto e spingi come in una panca stretta.','Permette di gestire carichi elevati sui tricipiti in sicurezza.','Perdere la stabilità dei gomiti durante la transizione.'],
  ['Dead hang presa asciugamano / spessa','pull','sb','av sc',2,'Appeso alla sbarra tenendo un asciugamano piegato (o presa spessa) per il tempo indicato.','Sviluppa una forza di presa straordinaria negli avambracci.','Trattenere il respiro durante l’isometria.'],

  // --- NUOVI ESERCIZI CORE, ADDOME & MOBILITÀ (+26) ---
  ['Dead bug (Insetto morto)','hollow','cl','ad',1,'Supino con braccia tese verso il soffitto e ginocchia piegate a 90°. Estendi contemporaneamente un braccio indietro e la gamba opposta avanti senza staccare la lombare da terra.','Il miglior esercizio per insegnare la stabilità profonda del core.','Inarcare la bassa schiena mentre la gamba scende.'],
  ['Bird dog (Equilibrio in quadrupedia)','superman','cl','ad lo gl',1,'In quadrupedia, estendi contemporaneamente il braccio destro avanti e la gamba sinistra indietro mantenendo il bacino perfettamente fermo.','Allena stabilità della colonna, lombari e glutei.','Alzare troppo la gamba inarcando la zona lombare.'],
  ['Ab wheel rollout (Ruota addominale / scivolamento)','plank','cl','ad sc tr',3,'In ginocchio con le mani sulla ruota (o su un panno scivoloso). Rotola in avanti mantenendo il bacino in retroversione finché riesci, poi richiama con l’addome.','Uno degli esercizi più intensi in assoluto per tutto il core anteriore.','Spingere il sedere indietro per risalire invece di tirare con gli addominali.'],
  ['Plank con tocco spalle (Shoulder taps)','plank','cl','ad sp gl',1,'In plank sulle mani con piedi larghi. Tocca alternativamente la spalla opposta con una mano cercando di non far oscillare minimamente il bacino.','Allena l’anti-rotazione del tronco.','Dondolare i fianchi a destra e sinistra ad ogni tocco.'],
  ['Plank RKC (Plank ad alta tensione)','plank','cl','ad gl qu',2,'In plank sugli avambracci, contrai con la massima forza possibile glutei, quadricipiti e addome tirando idealmente i gomiti verso i piedi.','Rende un plank da 20 secondi intenso quanto uno classico da 2 minuti.','Trattenere il respiro invece di fare brevi respiri diaframmatici.'],
  ['Body saw (Sega sul plank)','plank','cl','ad sp',2,'In plank sugli avambracci con i piedi su un panno o rullo. Spingi il corpo indietro verso i talloni e riportalo avanti sulle spalle.','Aumenta drasticamente la leva sull’addome rispetto al plank statico.','Lasciare cadere il bacino verso terra quando vai indietro.'],
  ['Side plank con abduzione gamba (Star plank)','plank','cl','ad gl sp',3,'In plank laterale sull’avambraccio o sulla mano, solleva la gamba superiore verso l’alto mantenendo l’equilibrio.','Sfida contemporaneamente obliqui, medio gluteo e spalla stabilizzatrice.','Ruotare il busto verso il pavimento.'],
  ['Side plank dip (Sollevamenti anca laterali)','plank','cl','ad',1,'In plank laterale sull’avambraccio, abbassa controllato il fianco verso terra fino a sfiorarlo e risali spingendo verso l’alto.','Allenamento dinamico mirato per gli obliqui.','Sbilanciarsi in avanti o indietro con le spalle.'],
  ['Bicycle crunch (Crunch bicicletta controllato)','crunch','cl','ad',1,'Supino con mani dietro la nuca, porta il gomito destro verso il ginocchio sinistro mentre distendi la gamba destra, alternando lentamente.','Attiva retto dell’addome e obliqui in sinergia.','Tirare il collo con le mani o muovere le gambe troppo velocemente.'],
  ['Reverse crunch (Crunch inverso)','legraise','cl','ad',1,'Supino con ginocchia piegate. Arrotola il bacino staccando l’osso sacro da terra e portando le ginocchia verso il petto, poi scendi piano.','Focalizza il lavoro sulla parte inferiore del retto addominale.','Usare lo slancio delle gambe per staccare il bacino.'],
  ['V-up (Chiusura a libro)','crunch','cl','ad qu',2,'Supino con braccia tese oltre la testa e gambe tese. Solleva contemporaneamente busto e gambe toccando le punte dei piedi con le mani.','Esercizio dinamico fondamentale per la ginnastica e il calisthenics.','Piegare le ginocchia o curvare eccessivamente la schiena.'],
  ['Tuck-up (Chiusura ginocchia al petto)','crunch','cl','ad',1,'Supino con braccia e gambe sollevate da terra. Chiuditi velocemente portando le ginocchia al petto e abbracciando gli stinchi, poi riapri in hollow.','Propedeutica ideale per imparare i V-up e l’Hollow body.','Appoggiare spalle e talloni a terra tra una ripetizione e l’altra.'],
  ['Flutter kicks (Sforbiciate basse)','legraise','cl','ad qu',1,'Supino con mani sotto i glutei e zona lombare ben schiacciata a terra. Alterna piccoli calci verticali con le gambe tese a pochi cm dal suolo.','Ottimo lavoro di resistenza per l’addome basso e i flessori dell’anca.','Alzare troppo le gambe o inarcare la bassa schiena.'],
  ['Scissor kicks (Sforbiciate orizzontali)','legraise','cl','ad',1,'Supino con gambe tese sollevate da terra e lombare aderente. Incrocia alternativamente una gamba sopra l’altra con movimento controllato.','Coinvolge anche gli adduttori oltre al retto addominale.','Staccare la zona lombare dal pavimento.'],
  ['Windshield wipers a terra (Tergicristalli)','legraise','cl','ad',2,'Supino con braccia larghe a T e gambe tese a 90° verso l’alto. Ruota lentamente le gambe a destra e a sinistra sfiorando il suolo senza staccare le spalle.','Potente esercizio rotatorio per gli obliqui.','Sollevare la spalla opposta durante la rotazione delle gambe.'],
  ['Hanging windshield wipers alla sbarra','hangknee','sb','ad sc av',3,'Appeso alla sbarra con i piedi portati all’altezza della sbarra stessa, ruota le gambe a destra e sinistra come un tergicristallo.','Esercizio avanzato del calisthenics per forza totale del core e presa.','Perdere l’altezza dei piedi durante la rotazione.'],
  ['L-sit alle parallele / rialzi (Tuck / Gambe tese)','lsit','sb','ad tr sp',2,'In appoggio sulle parallele a braccia tese e spalle depresse, solleva le gambe tese a 90° rispetto al busto e mantieni.','L’appoggio rialzato facilita il passaggio delle gambe rispetto all’L-sit a terra.','Incassare le spalle verso le orecchie.'],
  ['Pallof press al cavo (Anti-rotazione)','cablerow','cb','ad sp',1,'Di fianco al cavo medio con maniglia al centro del petto. Distendi le braccia in avanti resistendo alla trazione laterale del cavo senza ruotare il busto.','Esercizio d’élite per la stabilità funzionale del core.','Lasciare che il cavo ruoti le spalle verso l’attrezzo.'],
  ['Woodchopper al cavo alto (Taglialegna)','crunch','cb','ad sp',2,'In piedi di fianco al cavo alto. Tira la maniglia diagonalmente dall’alto verso il fianco opposto ruotando il tronco e il piede posteriore.','Allena la catena obliqua e la potenza rotatoria.','Tirare solo con le braccia senza ruotare il busto.'],
  ['Kettlebell Turkish get-up (Alzata turca)','press','kb','ad sp gl qu',3,'Da sdraiato con una kettlebell tenuta a braccio teso verso il soffitto, alzati completamente in piedi mantenendo sempre il braccio verticale e lo sguardo sul peso.','Esercizio completo per mobilità, stabilità della spalla e controllo del core.','Piegare il gomito del braccio che sostiene la kettlebell.'],
  ['Kettlebell windmill (Mulino a vento)','hinge','kb','ad fe gl sp',2,'Kettlebell spinta sopra la testa con un braccio. Inclina il busto lateralmente scendendo con l’altra mano verso il piede opposto mantenendo il peso verticale.','Migliora contemporaneamente mobilità dei femorali, stabilità della spalla e obliqui.','Distogliere lo sguardo dalla kettlebell in alto.'],
  ['Suitcase carry (Trasporto valigia ad una mano)','shrug','kb','ad trp av',1,'Cammina mantenendo una kettlebell o un manubrio pesante in una sola mano, resistendo alla tentazione di inclinarti verso quel lato.','Allena intensamente il quadrato dei lombi e gli obliqui.','Compensare inclinando le spalle dal lato opposto al carico.'],
  ['Copenhagen plank (Plank adduttori)','plank','cl','ad qu gl',2,'In plank laterale con la gamba superiore appoggiata su una panca e quella inferiore sospesa sotto di essa. Mantieni il corpo allineato.','Rafforza potentemente gli adduttori prevenendo pubalgie e strappi.','Far cadere il bacino verso il pavimento.'],
  ['Bear crawl (Camminata dell’orso)','plank','cl','ad sp qu',1,'In quadrupedia con le ginocchia sollevate di 3 cm da terra e schiena piatta. Avanza coordinando mano destra con piede sinistro e viceversa.','Condizionamento totale per core, spalle e coordinazione motoria.','Alzare il bacino verso l’alto perdendo la schiena piatta.'],
  ['Burpees completi','jump','cl','qu pe ad sp',2,'Scendi in squat, appoggia le mani a terra, slancia i piedi in plank, esegui un piegamento, richiama i piedi e salta verso l’alto battendo le mani.','Esercizio metabolico totale per resistenza cardiovascolare e muscolare.','Inarcare la zona lombare quando slanci i piedi in plank.'],
  ['Inchworm (Camminata sulle mani)','pike','cl','ad sp fe pe',1,'In piedi, piegati toccando terra con le mani, cammina avanti fino alla posizione di plank sulle mani, fai una pausa e torna indietro verso i piedi.','Ottimo esercizio dinamico per mobilità dei femorali, core e spalle.','Piegare eccessivamente le ginocchia nella fase di ritorno.']
,
  // --- NUOVE MACCHINE DA PALESTRA, FONDAMENTALI & SKILLS CALISTHENICS (+24) ---
  ['Leg press a 45° alla macchina','squat','cb','qu gl fe',1,'Seduto con schiena e bacino ben aderenti allo schienale, piedi alla larghezza delle spalle sulla pedana. Scendi fino a 90° alle ginocchia senza staccare il sacro e spingi.','Ottima alternativa sicura allo squat per caricare pesante sulle gambe.','Staccare il sedere dallo schienale o bloccare violentemente le ginocchia in cima.'],
  ['Hack squat alla macchina','squat','cb','qu gl',2,'Spalle sotto i cuscinetti e schiena appoggiata allo schienale inclinato. Scendi in profondità mantenendo i talloni ben piantati e spingi verso l’alto.','Massimizza lo stimolo sui quadricipiti con traiettoria guidata.','Alzare i talloni dalla pedana durante la discesa.'],
  ['Seated leg curl (Leg curl seduto)','legcurl','cb','fe',1,'Seduto alla macchina con il rullo sopra le cosce e il cuscinetto dietro le caviglie. Fletti le ginocchia portando i talloni sotto il sedile e torna lento.','Allena i femorali in massimo allungamento rispetto alla versione sdraiata.','Inarcare la zona lombare per aiutarsi nella flessione.'],
  ['Hip abductor machine (Macchina abduttori)','lunge','cb','gl',1,'Seduto con l’esterno delle cosce contro i cuscinetti. Divarica le gambe spingendo verso l’esterno, fai una pausa di 1 secondo e richiudi lentamente.','Isolamento mirato per medio e piccolo gluteo.','Usare lo slancio o staccare la schiena dallo schienale.'],
  ['Hip adductor machine (Macchina adduttori)','lunge','cb','qu gl',1,'Seduto con le gambe divaricate contro i cuscinetti interni. Chiudi le cosce verso il centro in modo controllato e riapri lentamente.','Rinforza gli adduttori e stabilizza il bacino per squat e stacchi.','Lasciar tornare il peso di colpo sbattendo i pacchi pesi.'],
  ['Standing calf machine (Polpacci in piedi)','calf','cb','po',1,'Spalle sotto gli appoggi e avampiedi sul gradino. Scendi con i talloni in massimo allungamento per 2 secondi e sali completamente sulle punte.','Colpisce principalmente il gastrocnemio grazie alle ginocchia tese.','Rimbalzare velocemente senza pausa in basso.'],
  ['Chest press convergente (Hammer)','incline','cb','pe tr sp',1,'Seduto con scapole addotte contro lo schienale. Spingi le maniglie in avanti seguendo la traiettoria convergente e torna controllato.','Ottima meccanica naturale che rispetta l’articolazione della spalla.','Spingere le spalle in avanti staccandole dallo schienale in chiusura.'],
  ['Shoulder press convergente alla macchina','press','cb','sp tr',1,'Seduto con impugnature all’altezza delle orecchie. Spingi verso l’alto mantenendo i gomiti leggermente avanti rispetto al busto.','Permette di spingere in sicurezza anche vicino al cedimento muscolare.','Inarcare la schiena spingendo con i piedi.'],
  ['T-bar row alla macchina (Chest supported)','row','cb','sc trp bi',1,'Petto appoggiato al supporto imbottito. Tira le maniglie verso il busto avvicinando le scapole, poi distendi completamente le braccia.','Elimina qualsiasi carico sulla zona lombare isolando il centro schiena.','Staccare il petto dal cuscinetto per slanciare il peso.'],
  ['Trap bar deadlift (Stacco con quadra bar)','hinge','bl','qu gl fe lo',2,'All’interno della quadra bar con presa neutra ai lati. Spingi con le gambe e estendi le anche contemporaneamente mantenendo la schiena neutra.','Più ergonomico dello stacco classico e ideale per sviluppare potenza generale.','Partire con il bacino troppo alto trasformandolo in uno stacco a gambe tese.'],
  ['Preacher curl con bilanciere EZ (Panca Scott)','curl','bl','bi av',2,'Braccia appoggiate sul cuscino inclinato. Estendi quasi completamente i gomiti e fletti portando il bilanciere verso le spalle.','Isolamento totale del bicipite senza possibilità di compenso.','Estendere di scatto i gomiti in basso con carichi elevati.'],
  ['Single-leg Romanian deadlift con manubri','hinge','mn','fe gl ad',2,'In equilibrio su una gamba con un manubrio per mano. Inclina il busto in avanti estendendo l’altra gamba dietro, poi risali.','Migliora simmetria, equilibrio e forza dei femorali.','Ruotare l’anca verso l’esterno perdendo l’allineamento.'],
  ['Close-grip lat pulldown con barra dritta','latpull','cb','sc trp bi',1,'Presa prona alla larghezza delle spalle. Tira la barra verso lo sterno portando i gomiti verso i fianchi e allunga bene in alto.','Ottimo focus sui fasci centrali e bassi del gran dorsale.','Dondolare all’indietro con il busto.'],
  ['One-arm push-up (Piegamento su un braccio)','push','cl','pe tr sp ad',3,'Piedi ben divaricati per stabilità, una mano a terra sotto il petto e l’altra dietro la schiena. Scendi controllato mantenendo il busto parallelo al suolo e spingi.','Skill avanzata di spinta monolaterale del calisthenics.','Ruotare eccessivamente il tronco apre il fianco verso l’alto.'],
  ['One-arm pull-up assistito / completo (OAP)','pull','sb','sc bi av ad',3,'Appeso alla sbarra con una mano (l’altra tiene il polso o un elastico/asciugamano). Tira portando il mento sopra la sbarra senza slanci.','L’apice della forza di tirata nel calisthenics: procedi per gradi con assistenza.','Perdere il controllo della spalla in partenza (dead hang passivo).'],
  ['Human flag (Bandiera umana alla spalliera)','frontlever','sb','ad sc sp tr',3,'Impugna due pioli verticali con la mano alta in tirata e la mano bassa in spinta. Solleva il corpo completamente teso e orizzontale rispetto al pavimento.','Skill spettacolare di forza laterale del core, dorsali e spalle.','Piegare il braccio inferiore che deve spingere via il palo.'],
  ['Elbow lever (Equilibrio sui gomiti)','planche','cl','ad sp tr pe',2,'Mani a terra con dita rivolte indietro o di lato, gomiti puntati nell’addome. Sbilanciati in avanti sollevando i piedi e distendendo il corpo orizzontale.','Ottima skill di equilibrio base per prendere confidenza con le leve a terra.','Trattenere il respiro o lasciare cadere le gambe verso il basso.'],
  ['90-degree push-up (Verticale to Planche)','handstand','cl','sp pe tr ad',3,'Dalla verticale sulle mani, piega i gomiti scendendo in avanti fino a portare il corpo parallelo a terra in bent-arm planche, poi spingi di nuovo in verticale.','Una delle combinazioni dinamiche più difficili del calisthenics.','Crollare con il bacino durante la transizione orizzontale.'],
  ['Maltese / Zanetti press (isometria agli anelli)','planche','sb','pe sp bi ad',3,'Agli anelli a braccia completamente tese e aperte lateralmente, mantieni il corpo orizzontale all’altezza degli anelli stessi.','Richiede anni di condizionamento specifico per tendini di bicipiti e spalle.','Piegare i gomiti anche di pochi gradi.'],
  ['Jefferson curl (Mobilità e forza catena posteriore)','hinge','bl','fe lo sc',2,'In piedi su un rialzo con un carico leggero. Arrotola lentamente la colonna una vertebra alla volta partendo dal mento fino a scendere oltre le punte dei piedi, poi risali.','Straordinario per flessibilità attiva dei femorali e salute della schiena.','Usare carichi pesanti o scendere velocemente senza controllo.'],
  ['Tuck front lever row (Rematore in front lever)','frontlever','sb','sc bi ad trp',3,'In sospensione orizzontale con ginocchia raccolte al petto (tuck front lever), tira il bacino verso la sbarra piegando i gomiti e torna a braccia tese.','Costruisce enorme forza di tirata orizzontale per sbloccare il Front Lever completo.','Lasciare cadere i fianchi sotto la linea delle spalle.'],
  ['Pseudo planche leans con piedi su rialzo','planche','cl','sp pe ad tr',2,'Piedi appoggiati su un rialzo all’altezza delle spalle, braccia tese e scapole protratte. Sbilancia le spalle avanti oltre i polsi mantenendo l’allineamento.','Simula esattamente l’angolo di spinta della Straddle e Full Planche.','Inarcare la zona lombare perdendo la retroversione del bacino.'],
  ['Cable woodchopper dal basso verso l’alto','crunch','cb','ad sp gl',2,'In piedi di fianco al cavo basso. Tira la maniglia diagonalmente dal basso verso l’alto sopra la spalla opposta ruotando tronco e bacino.','Allena la potenza rotatoria ascendente del core.','Piegare le braccia anziché ruotare la cassa toracica.'],
  ['Farmer walk ad una mano (Single-arm carry)','shrug','mn','ad trp av gl',1,'Cammina mantenendo un manubrio pesante in una sola mano lungo il fianco, tenendo le spalle perfettamente parallele al terreno.','Attiva profondamente il quadrato dei lombi e gli obliqui contro l’inclinazione.','Inclinarsi verso il lato del peso o compensare dall’altro lato.']
,
  // --- NUOVI ESERCIZI PER ARRIVARE A 350 (+72) ---
  // GAMBE & GLUTEI (+15)
  ['Belt squat alla macchina','squat','cb','qu gl fe',2,'Cintura collegata al carico basso tra le gambe, piedi alla larghezza delle spalle. Scendi in squat profondo mantenendo il busto eretto e spingi verso l’alto.','Allena pesantemente quadricipiti e glutei con zero compressione sulla colonna vertebrale.','Inclinarsi troppo in avanti perdendo la linea verticale del carico.'],
  ['Pendulum squat alla macchina','squat','cb','qu gl',2,'Schiena e spalle ben appoggiate allo schienale basculante. Scendi fino alla massima flessione delle ginocchia senza staccare i talloni e risali.','Curva di resistenza ideale per isolare i quadricipiti in massimo allungamento.','Alzare i talloni dalla pedana o bloccare le ginocchia in cima.'],
  ['Spanish squat (Squat con banda/supporto)','squat','cl','qu',1,'Con una fascia robusta dietro le ginocchia ancorata a un palo, sediti indietro mantenendo gli stinchi perfettamente verticali e risali.','Riduce lo stress sul tendine rotuleo massimizzando la contrazione del quadricipite.','Lasciare che le ginocchia superino le punte dei piedi.'],
  ['Hatfield squat (Safety bar con supporto mani)','squat','bl','qu gl fe',3,'Con bilanciere sulle spalle, usa le mani su un supporto davanti a te per stabilizzarti e scendi profondamente mantenendo il busto verticale.','Permette di sovraccaricare le gambe superando il punto critico di equilibrio.','Tirare eccessivamente con le braccia invece di spingere con le gambe.'],
  ['Cyclist squat (Talloni rialzati)','squat','mn','qu',2,'Talloni appoggiati su un rialzo di 3-5 cm, piedi stretti e un manubrio al petto. Scendi verticalmente portando le ginocchia avanti.','Enfatizza enormemente il vasto mediale e il retto femorale.','Incurvare la zona lombare in fondo alla discesa.'],
  ['Jefferson squat con bilanciere','squat','bl','qu gl ad',2,'Bilanciere posizionato longitudinalmente tra le gambe, una mano davanti e una dietro. Scendi mantenendo il torso dritto e solleva il carico.','Ottimo movimento asimmetrico per quadricipiti, adduttori e stabilità del core.','Ruotare il bacino durante la fase di spinta.'],
  ['Poliquin step-up (Rialzo tallone)','lunge','mn','qu',2,'Su un piano inclinato o con tallone rialzato su un disco, scendi toccando leggermente terra con il tallone dell’altra gamba e risali.','Rinforza il vasto mediale e protegge l’articolazione del ginocchio.','Spingersi con il piede a terra anziché controllare con la gamba in appoggio.'],
  ['Petersen step-up','lunge','cl','qu po',2,'In piedi su un gradino, solleva il tallone della gamba d’appoggio sull’avampiede mentre scendi lentamente con l’altra gamba.','Esercizio d’élite per stabilità della rotula e forza del quadricipite distale.','Perdere l’allineamento tra ginocchio e secondo dito del piede.'],
  ['Glute-ham developer (GHD sit-up / raise)','legcurl','cb','fe gl lo',3,'Bloccato sul GHD con le ginocchia dietro il cuscinetto, estendi le ginocchia scendendo in orizzontale e risali contraendo femorali e glutei.','Allena contemporaneamente i femorali sia come flessori del ginocchio che estensori d’anca.','Iperestendere la zona lombare nella risalita.'],
  ['Reverse hyperextension alla macchina','bridge','cb','gl fe lo',2,'Prono con il bacino sul bordo del cuscinetto, solleva le gambe verso l’alto estendendo le anche fino all’orizzontale e controlla la discesa.','Decomprime la colonna lombare mentre potenzia glutei e catena posteriore.','Slanciare le gambe troppo in alto inarcando la schiena.'],
  ['45-degree back extension (focus glutei)','hinge','cl','gl fe lo',1,'Su panca romana a 45°, ruota leggermente i piedi in fuori, arrotonda la parte alta della schiena e risali spingendo il bacino contro il cuscinetto.','Sposta il focus dai lombari ai glutei e ai femorali.','Iperestendere il collo e la bassa schiena in cima.'],
  ['Single-leg hip thrust con manubrio','bridge','mn','gl fe ad',2,'Schiena alta su panca, un manubrio appoggiato sull’anca della gamba in spinta e l’altra gamba sollevata. Spingi il bacino in alto.','Elimina squilibri di forza tra gluteo destro e sinistro.','Ruotare il bacino verso il lato libero.'],
  ['Kettlebell clean (Girata al petto)','swing','kb','gl fe sp av',2,'Dallo swing tra le gambe, guida la kettlebell vicino al corpo ruotando il polso per riceverla dolcemente in posizione di rack sul petto.','Sviluppa potenza esplosiva delle anche e coordinazione globale.','Far sbattere la kettlebell sull’avambraccio in chiusura.'],
  ['Kettlebell snatch (Strappo ad un braccio)','swing','kb','gl fe sp sc',3,'Proietta la kettlebell dall’oscillazione tra le gambe direttamente sopra la testa in un unico movimento fluido infilando la mano nella maniglia.','Esercizio balistico completo per potenza, fiato e stabilità della spalla.','Tirare con il bicipite invece di usare la spinta esplosiva del bacino.'],
  ['Donkey calf raise (Polpacci a busto flesso)','calf','cb','po',2,'Busto inclinato a 90° con avampiedi su un rialzo. Scendi in profondo allungamento e sali completamente sulle punte.','Pre-allunga il gastrocnemio aumentandone la capacità di contrazione.','Piegare le ginocchia durante la spinta.'],

  // PETTO (+12)
  ['Guillotine press con bilanciere','bench','bl','pe sp',3,'Su panca piana con presa larga, abbassa il bilanciere verso la parte alta dello sterno/clavicole aprendo i gomiti e spingi su.','Massimo allungamento dei fasci clavicolari del pettorale; usa carichi moderati.','Usare pesi massimali senza controllo articolare della spalla.'],
  ['Spoto press con bilanciere','bench','bl','pe tr sp',2,'Abbassa il bilanciere fino a fermarti a 2-3 cm dal petto per 2 secondi pieni mantenendo massima tensione, poi spingi esplosivamente.','Potenzia l’uscita dal punto morto della panca piana.','Rilassare le scapole durante il fermo a mezz’aria.'],
  ['Larsen press (Panca piana gambe tese)','bench','bl','pe tr sp',2,'Esegui la panca piana mantenendo le gambe completamente tese e sollevate dalla panca per eliminare la spinta dei piedi (leg drive).','Aumenta il lavoro puro di petto, tricipiti e stabilità del tronco.','Perdere l’equilibrio laterale sulla panca.'],
  ['Landmine chest press in ginocchio','incline','bl','pe sp tr',2,'In ginocchio davanti all’estremità del bilanciere landmine, spingi il carico obliquamente verso l’alto con entrambe le mani unite.','Ottima contrazione di picco del petto alto senza stress sulle spalle.','Inarcare la zona lombare spingendo il peso avanti.'],
  ['Dips con sovraccarico (Weighted dips)','dip','sb','pe tr sp',3,'Con cintura da zavorra o manubrio tra le caviglie, inclina leggermente il busto avanti, scendi a 90° ai gomiti e spingi fino al blocco.','Uno dei costruttori di massa più efficaci per petto basso e tricipiti.','Scendere a strattoni con carichi elevati.'],
  ['Bulgarian ring dips (Dips larghi agli anelli)','dip','sb','pe sp tr',3,'Agli anelli, scendi ruotando i palmi verso l’interno e aprendo leggermente i gomiti verso l’esterno per massimizzare l’allungamento del petto.','Stimolo profondo sui pettorali superiore a qualsiasi croce ai cavi.','Perdere la stabilità delle spalle nel punto più basso.'],
  ['Archer ring push-up','push','sb','pe tr sp ad',3,'Flessioni agli anelli in cui un braccio piega e l’altro si distende completamente lateralmente lungo la linea delle spalle.','Propedeutica avanzata del calisthenics verso la Maltese e la Iron Cross.','Lasciare cadere il bacino durante l’apertura laterale.'],
  ['Panca piana con manubri alternata','bench','mn','pe tr ad',2,'Tieni entrambi i manubri sopra il petto e abbassane uno alla volta mentre l’altro resta bloccato in isometria in alto.','Aumenta il tempo sotto tensione e sfida la stabilità anti-rotatoria.','Abbassare il braccio che dovrebbe restare fermo in alto.'],
  ['Hex press con manubri su panca inclinata','incline','mn','pe tr',2,'Su panca a 30°, tieni due manubri esagonali premuti l’uno contro l’altro e spingili verso l’alto mantenendo la pressione costante.','Forte attivazione della parte alta e interna del gran pettorale.','Separare i manubri durante la discesa.'],
  ['Cable crossover in piedi (Incrocio cavi)','incline','cb','pe',2,'Cavi alti, un passo avanti per stabilità. Chiudi le braccia incrociando leggermente i polsi davanti all’ombelico per la massima contrazione.','Permette di superare la linea mediana del corpo completando la funzione del pettorale.','Piegare troppo i gomiti trasformando il movimento in una spinta.'],
  ['Machine incline chest press','incline','cb','pe sp tr',1,'Seduto alla macchina inclinata con schienale ben aderente, spingi le maniglie verso l’alto e l’interno con controllo.','Ideale per isolare il petto superiore in totale sicurezza.','Alzare le spalle verso le orecchie in chiusura.'],
  ['Plyo push-up su palla medica / rialzo','push','cl','pe tr sp',3,'Parti con le mani sul pavimento, spingi esplosivamente atterrando con le mani su un rialzo di 10-15 cm, poi torna a terra.','Allena l’esplosività dei pettorali e la reattività neuromuscolare.','Atterrare con gomiti rigidi o polsi non allineati.'],

  // SCHIENA & DORSALI (+15)
  ['Trazioni con sovraccarico (Weighted pull-up)','pull','sb','sc bi av',3,'Con cintura e dischi o giubbotto zavorrato, tira il petto fino alla sbarra mantenendo le scapole depresse e scendi controllato.','Il re degli esercizi di tirata verticale per forza e spessore dorsale.','Dondolare le gambe per superare il punto critico.'],
  ['L-sit pull-up (Trazioni a squadra)','pull','sb','sc ad bi av',3,'Mantieni le gambe tese a 90° rispetto al busto (posizione L-sit) per tutta l’esecuzione delle trazioni alla sbarra.','Elimina ogni slancio delle gambe e allena intensamente dorsali e addominali.','Abbassare i piedi durante la fase di tirata.'],
  ['Typewriter pull-up alla sbarra','pull','sb','sc bi av',3,'Tirati sopra la sbarra e, mantenendo il mento alto, sposta il busto orizzontalmente da una mano all’altra prima di scendere.','Costruisce resistenza isometica e controllo unilaterale per l’OAP.','Scendere sotto la sbarra durante la traslazione.'],
  ['Around the world pull-up','pull','sb','sc bi ad av',3,'Sali verso la mano destra, trasla orizzontalmente verso la mano sinistra, scendi e inverti il giro alla ripetizione successiva.','Massimo controllo scapolare e forza su tutti gli angoli di tirata.','Eseguire il cerchio di scatto senza controllare la discesa.'],
  ['Mantle chin-up (Trazione asimmetrica)','pull','sb','sc bi tr av',3,'Una mano impugna la sbarra e l’altra afferra più in basso il montante verticale o un asciugamano. Tira portando la spalla alla sbarra.','Ottima propedeutica intermedia verso la trazione ad un braccio.','Ruotare eccessivamente il tronco durante la salita.'],
  ['Ice cream makers (Transizione front lever)','frontlever','sb','sc ad tr bi',3,'Parti con il mento sopra la sbarra, distendi lentamente le braccia portando il corpo orizzontale in front lever e risali in trazione.','Ponte perfetto tra trazioni esplosive e Front Lever statico.','Lasciare cadere il bacino verso il basso durante la distensione.'],
  ['Victorian cross (isometria agli anelli)','frontlever','sb','sc pe bi ad',3,'Agli anelli a braccia tese lungo i fianchi, mantieni il corpo completamente orizzontale e supino all’altezza degli anelli.','Una delle skill più avanzate e spettacolari della ginnastica e del calisthenics.','Piegare i gomiti per compensare la leva estrema.'],
  ['Chest-supported dumbbell row (Rematore su panca)','row','mn','sc trp bi',1,'Sdraiato prono su panca inclinata a 30-45°, tira due manubri verso i fianchi stringendo le scapole senza staccare il petto.','Isolamento pulito dei dorsali e del trapezio medio senza caricare i lombari.','Incurvare i polsi o alzare le spalle verso le orecchie.'],
  ['Kroc row (Rematore pesante ad un braccio)','row','mn','sc trp av bi',3,'Con una mano appoggiata al rack, esegui serie ad alte ripetizioni con un manubrio pesante mantenendo controllo scapolare.','Sviluppa forza di presa, spessore della schiena e resistenza mentale.','Perdere completamente la neutralità della schiena.'],
  ['Helms row con manubri','row','mn','sc trp bi',2,'Petto appoggiato al bordo superiore di una panca quasi verticale, tira i manubri verso le tasche dei pantaloni.','Enfatizza i fasci bassi del gran dorsale riducendo lo slancio.','Tirare i manubri verso il petto alto coinvolgendo troppo i trapezi.'],
  ['Yates row (Rematore con presa supina)','row','bl','sc bi trp',2,'Busto inclinato a circa 45° e presa inversa (palmi avanti). Tira il bilanciere verso l’ombelico mantenendo i gomiti vicini al busto.','Permette di gestire carichi elevati coinvolgendo fortemente il gran dorsale basso.','Raddrizzare completamente il busto trasformandolo in una scrollata.'],
  ['Lat pulldown singolo al cavo (Single-arm)','latpull','cb','sc bi',2,'In ginocchio o seduto davanti al cavo alto, tira una maniglia verso il fianco ruotando il polso da prono a supino in chiusura.','Permette di allungare al massimo il gran dorsale sul piano frontale.','Inclinare eccessivamente il busto di lato per tirare il peso.'],
  ['Meadows pulldown / Kayak row ai cavi','latpull','cb','sc ad tr',2,'In piedi davanti al cavo alto con barra dritta, spingi la barra alternativamente verso l’anca destra e sinistra come pagaiando.','Allena gran dorsale, dentato anteriore e obliqui in sinergia.','Piegare i gomiti durante la spinta verso le anche.'],
  ['Kelso shrugs su panca inclinata','shrug','mn','trp sc',2,'Prono su panca inclinata a 45° a braccia tese, avvicina le scapole tra loro senza piegare i gomiti e rilascia lentamente.','Isola trapezio medio e romboidi con massima precisione.','Piegare le braccia trasformandolo in un rematore.'],
  ['Snatch-grip deadlift (Stacco presa larga)','hinge','bl','sc trp gl fe lo',3,'Impugna il bilanciere con presa molto larga. Spingi sul pavimento mantenendo la schiena piatta e chiudi contraendo glutei e trapezi.','Aumenta il range di movimento e il lavoro su parte alta della schiena e femorali.','Arrotondare la parte alta della schiena in partenza.'],

  // SPALLE (+10)
  ['Handstand push-up libero (Freestanding HSPU)','handstand','cl','sp tr ad av',3,'In verticale libera senza muro, piega i gomiti controllando l’equilibrio sui polpastrelli fino a sfiorare terra con la testa e spingi su.','La massima espressione di forza e controllo equilibristico delle spalle nel calisthenics.','Perdere la linea del core inarcando la schiena.'],
  ['Handstand push-up su parallele (Deep HSPU)','handstand','sb','sp tr ad',3,'In verticale sulle parallele contro il muro, scendi con la testa sotto il livello delle mani aumentando l’escursione e spingi fino al blocco.','Massimizza l’ipertrofia e la forza dei deltoidi rispetto alla versione a terra.','Scendere troppo oltre la mobilità della spalla.'],
  ['Tuck planche push-up','planche','cl','sp pe tr ad',3,'In sospensione sulle mani con ginocchia raccolte al petto (tuck planche), piega i gomiti portando le spalle avanti e spingi fino al blocco.','Costruisce la forza dinamica necessaria per i piegamenti in Straddle e Full Planche.','Appoggiare i piedi a terra tra una ripetizione e l’altra.'],
  ['Straddle planche (isometria)','planche','cl','sp pe tr ad',3,'Braccia completamente tese, spalle spinte avanti ai polsi e gambe divaricate parallele al suolo in linea con il bacino.','Tappa fondamentale prima della Full Planche a gambe unite.','Piegare i gomiti o alzare il bacino sopra la linea delle spalle.'],
  ['Behind-the-neck press leggero (Lento dietro)','press','bl','sp trp',2,'Seduto, abbassa il bilanciere controllato fino all’altezza delle orecchie dietro la testa e spingi verticalmente; richiede ottima mobilità.','Colpisce intensamente deltoide laterale e posteriore; evita se hai rigidità alle spalle.','Scendere fino al collo con carichi pesanti.'],
  ['Bradford press con bilanciere','press','bl','sp tr',2,'Spingi il bilanciere appena sopra la testa portandolo alternativamente davanti alle clavicole e dietro la nuca senza bloccare i gomiti in cima.','Mantiene i deltoidi sotto tensione continua senza pause.','Usare pesi eccessivi o sbattere il bilanciere sulle spalle.'],
  ['Vikings press alla macchina / landmine','press','bl','sp tr pe',2,'In piedi davanti al bilanciere landmine con adattatore a due mani, spingi il carico obliquamente verso l’alto.','Traiettoria molto sicura che permette di caricare pesante senza dolori articolari.','Inarcare eccessivamente la zona lombare.'],
  ['Cable Y-raise (Alzate a Y ai cavi incrociati)','raise','cb','sp trp',2,'Di fronte ai cavi bassi incrociati, solleva le braccia tese in avanti e in fuori disegnando una "Y" fino sopra la testa.','Allena deltoide laterale, anteriore e trapezio inferiore in allungamento.','Slanciare il busto all’indietro.'],
  ['Dumbbell lean-away lateral raise','raise','mn','sp',2,'Con una mano tieniti a un supporto inclinando il busto di lato e solleva il manubrio con l’altro braccio fino all’orizzontale.','Cambia la curva di resistenza rendendo massima la tensione nella parte alta.','Oscillare con il tronco per avviare il movimento.'],
  ['Reverse pec deck (Deltoidi posteriori alla macchina)','cablerow','cb','sp trp sc',1,'Seduto al contrario sulla pec deck con il petto contro lo schienale, apri le braccia all’indietro mantenendo i gomiti leggermente flessi.','Isolamento chirurgico dei deltoidi posteriori.','Chiudere le scapole prima di muovere le braccia.'],

  // BRACCIA (+10)
  ['Waiter curl con manubrio (Curl del cameriere)','curl','mn','bi',1,'Impugna un manubrio con entrambi i palmi sotto il disco superiore come un vassoio e fletti i gomiti mantenendo i polsi piatti.','Enfatizza il capo breve del bicipite e riduce il coinvolgimento degli avambracci.','Piegare i polsi verso di sé durante la salita.'],
  ['Drag curl con bilanciere','curl','bl','bi sp',2,'Fai scorrere il bilanciere aderente al busto portando i gomiti indietro mentre fletti le braccia fino al petto.','Isola il capo lungo del bicipite eliminando la flessione anteriore della spalla.','Alzare le spalle verso le orecchie in cima.'],
  ['Cross-body hammer curl con manubri','curl','mn','bi av',1,'Porta alternativamente il manubrio diagonalmente davanti al petto verso la spalla opposta con presa neutra.','Colpisce intensamente il brachiale spingendo in fuori il bicipite.','Ruotare il busto durante il movimento.'],
  ['Incline cable curl (Curl su panca ai cavi)','curl','cb','bi',2,'Panca a 45° posta davanti al cavo basso. Fletti i gomiti mantenendo le braccia dietro il busto sotto tensione continua.','Combina il massimo allungamento del curl inclinato con la resistenza costante del cavo.','Spingere i gomiti avanti nella fase concentrica.'],
  ['Reverse grip barbell curl su panca Scott','curl','bl','av bi',2,'Appoggiato alla panca Scott con presa prona (palmi in basso), fletti i polsi e i gomiti verso le spalle.','Sviluppa estensori dell’avambraccio e brachioradiale.','Usare pesi eccessivi che piegano i polsi indietro.'],
  ['Pinwheel curl con manubri','curl','mn','bi av',1,'Simile al cross-body curl ma mantenendo il manubrio perfettamente verticale durante tutto l’arco di movimento.','Rafforza presa, avambracci e brachiale.','Slanciare i manubri con le spalle.'],
  ['Rolling dumbbell triceps extension','bench','mn','tr',2,'Sdraiato su panca, piega i gomiti portando i manubri verso le spalle, ruota leggermente i gomiti indietro e poi estendi verso l’alto.','Permette di gestire carichi maggiori rispetto al classico french press.','Allargare i gomiti lateralmente.'],
  ['Overhead cable triceps extension (Unilaterale)','ohe','cb','tr',2,'Di fianco o di spalle al cavo basso, estendi un braccio sopra la testa mantenendo il gomito puntato al soffitto.','Allungamento profondo del capo lungo del tricipite.','Inarcare la zona lombare.'],
  ['Cross-body cable triceps extension','pushdown','cb','tr',2,'Di fianco al cavo alto senza maniglia, afferra il fermacavo ed estendi il braccio diagonalmente verso il fianco opposto.','Segue perfettamente l’allineamento anatomico delle fibre del tricipite.','Spostare il gomito avanti e indietro.'],
  ['Korean dips agli anelli','dip','sb','tr pe sp',3,'Con gli anelli posizionati dietro la schiena, scendi controllato estendendo le spalle e risali fino a braccia tese.','Rafforza i tricipiti e la mobilità delle spalle in estensione posteriore.','Scendere troppo velocemente senza controllo.'],

  // CORE & ADDOME (+10)
  ['L-sit to Handstand (Press to handstand)','handstand','cl','ad sp tr sc',3,'Dalla posizione di L-sit a terra o sulle parallele, spingi le spalle in avanti, solleva il bacino chiudendo le gambe al petto e distendi in verticale.','Una delle transizioni più iconiche di forza e controllo del calisthenics.','Slanciare le gambe invece di sollevare il bacino con forza controllata.'],
  ['Manna (isometria avanzata)','lsit','cl','ad tr sp sc',3,'Dall’L-sit, spingi le spalle indietro e solleva il bacino sempre più in alto fino a portare le gambe orizzontali sopra le spalle.','Skill di livello olimpico per addome, tricipiti e deltoidi posteriori.','Incurvare i gomiti durante la spinta.'],
  ['Hanging L-sit / Leg raise isometrico alla sbarra','hangknee','sb','ad av qu',2,'Appeso alla sbarra a braccia tese, solleva le gambe unite e tese a 90° rispetto al busto e mantieni l’isometria.','Allena contemporaneamente presa, compressione addominale e flessori dell’anca.','Oscillare avanti e indietro con il corpo.'],
  ['Garhammer raise alla sbarra','hangknee','sb','ad',2,'Appeso alla sbarra, porta le ginocchia al petto e muovile solo nella metà superiore dell’arco arrotolando forte il bacino.','Elimina il lavoro dei flessori dell’anca isolando il retto addominale.','Lasciare scendere le gambe fino in basso perdendo la retroversione.'],
  ['Ab wheel rollout in piedi (Standing rollout)','plank','cl','ad sc tr lo',3,'In piedi con gambe tese, rotola avanti con la ruota addominale fino a portare il corpo parallelo a pochi cm da terra e richiama con il core.','Massima difficoltà per la parete addominale e i dorsali.','Cedere con la zona lombare a banana.'],
  ['GHD sit-up','crunch','cb','ad qu',3,'Bloccato sul GHD, scendi controllato fino all’orizzontale e risali esplosivamente toccando i cuscinetti dei piedi.','Potente esercizio dinamico per addominali e flessori dell’anca.','Iperestendere eccessivamente la schiena in discesa.'],
  ['McGill curl-up','crunch','cl','ad',1,'Supino con una gamba tesa e l’altra piegata, mani sotto la zona lombare per mantenerne la curva naturale; solleva solo testa e spalle di pochi cm.','Esercizio riabilitativo d’élite per rinforzare l’addome senza stressare i dischi lombari.','Appiattire forzatamente la bassa schiena o tirare il collo.'],
  ['Stir the pot (Mescola la pentola su fitball/anelli)','plank','sb','ad sp gl',2,'In plank con gli avambracci appoggiati sugli anelli bassi o su una fitball, disegna piccoli cerchi con i gomiti mantenendo il bacino immobile.','Sfida intensamente gli stabilizzatori profondi del core.','Lasciare oscillare i fianchi a destra e sinistra.'],
  ['Landmine 180s (Rotazioni bilanciere)','crunch','bl','ad sp',2,'In piedi, tieni l’estremità del bilanciere landmine a braccia quasi tese e ruotalo da un fianco all’altro controllando la discesa con gli obliqui.','Sviluppa forza rotatoria e anti-rotatoria del tronco.','Ruotare i piedi invece di far lavorare il core.'],
  ['Stomach vacuum (Trasverso dell’addome)','hollow','cl','ad',1,'In piedi o in quadrupedia, espira tutta l’aria dai polmoni e risucchia l’ombelico verso la colonna vertebrale mantenendo la contrazione per 15-20 secondi.','Tonifica il muscolo trasverso profondo migliorando postura e controllo del punto vita.','Trattenere il respiro gonfiando il petto invece di svuotare l’addome.'],
  // --- NUOVI ESERCIZI CROSSFIT, WEIGHTLIFTING OLY, GYMNASTICS & METCON (+50) ---
  ['Thruster con bilanciere (CrossFit)','press','bl','qu gl sp tr',2,'Bilanciere sulle spalle in front rack: scendi in front squat completo e usa la spinta delle gambe per proiettare esplosivamente il bilanciere sopra la testa in un unico movimento fluido.','Movimento simbolo dei WOD CrossFit (es. Fran): coordina respiro e spinta d’anca.','Fermarsi tra lo squat e la spinta delle braccia perdendo inerzia.'],
  ['Thruster con manubri (Dumbbell Thruster)','press','mn','qu gl sp tr',2,'Con due manubri appoggiati sulle spalle, esegui uno squat profondo e spingi esplosivamente i manubri sopra la testa fino a estensione completa.','Ottima variante CrossFit per sviluppare resistenza muscolare e fiato.','Lasciare cadere i gomiti in avanti durante la discesa in squat.'],
  ['Wall Ball Shots (Lanci alla palla medica - CrossFit)','squat','cl','qu gl sp ad',1,'Tieni una palla medica al petto davanti a un muro, scendi in squat completo e spingi esplosivamente lanciando la palla a 3 metri d’altezza, riprendendola al volo.','Fondamentale nei WOD metabolici (es. Karen): mantieni un ritmo costante.','Abbassare le mani durante il volo della palla sprecando energie.'],
  ['Power Clean con bilanciere (Girata di potenza - CrossFit)','hinge','bl','gl fe trp sp',3,'Parti da terra come nello stacco, accelera esplosivamente estendendo anche e spalle (tripla estensione) e ricevi il bilanciere sulle clavicole in mezzo squat.','Base della pesistica olimpica nel CrossFit per sviluppare potenza pura.','Tirare anticipatamente con le braccia prima di completare la spinta delle anche.'],
  ['Squat Clean con bilanciere (Girata in accosciata - CrossFit)','squat','bl','qu gl fe trp',3,'Tira il bilanciere da terra con estensione esplosiva d’anca e infilati rapidamente sotto il carico ricevendolo in front squat profondo prima di risalire.','Permette di gestire carichi più elevati rispetto al Power Clean nei WOD pesanti.','Ricevere il bilanciere con i gomiti bassi e la schiena curva.'],
  ['Hang Power Clean con bilanciere (CrossFit)','hinge','bl','gl fe trp sp',2,'Parti con il bilanciere sopra le ginocchia (hang), carica le anche indietro ed estendi esplosivamente ricevendo il bilanciere sulle spalle.','Ottimo per ciclare ripetizioni veloci nei WOD CrossFit (touch-and-go).','Spingere il bilanciere in avanti invece di tenerlo aderente al corpo.'],
  ['Clean & Jerk (Slancio olimpico - CrossFit)','press','bl','qu gl sp tr',3,'Esegui una girata alle spalle (Clean) seguita da una spinta esplosiva sopra la testa con sforbiciata o dip delle gambe (Jerk) fino al blocco articolare.','L’alzata olimpica completa per eccellenza nei benchmark CrossFit (Grace, Clean & Jerk ladder).','Spingere solo di braccia senza usare il dip e drive delle gambe.'],
  ['Push Jerk con bilanciere (CrossFit)','press','bl','sp tr qu gl',2,'Bilanciere sulle spalle: esegui un rapido piegamento di ginocchia, spingi esplosivamente verso l’alto e infilati sotto il bilanciere piegando nuovamente le ginocchia prima di distendere.','Consente di sollevare carichi superiori al Push Press risparmiando le spalle.','Non ri-estendere completamente le ginocchia a bilanciere bloccato sopra la testa.'],
  ['Split Jerk (Spinta con sforbiciata - CrossFit)','press','bl','sp tr qu gl',3,'Dalle spalle, carica le gambe e spingi il bilanciere sopra la testa atterrando contemporaneamente con un piede avanti e uno dietro per abbassare il baricentro.','Tecnica olimpica di massima stabilità per carichi massimali sopra la testa.','Atterrare con i piedi sulla stessa linea perdendo equilibrio laterale.'],
  ['Power Snatch con bilanciere (Strappo di potenza - CrossFit)','press','bl','gl fe sp trp',3,'Presa molto larga sul bilanciere a terra. Estendi esplosivamente anche e spalle portando il bilanciere direttamente sopra la testa in un solo tempo senza fermarti alle spalle.','Alzata tecnica ed esplosiva cardine del CrossFit (es. Isabel, Randy).','Allontanare il bilanciere dal busto facendolo descrivere un arco ampio in avanti.'],
  ['Squat Snatch con bilanciere (CrossFit)','squat','bl','qu gl sp trp',3,'Strappa il bilanciere da terra con presa larga e scendi rapidamente in overhead squat ricevendo il peso a braccia tese sopra la testa, poi risali.','Richiede massima mobilità di spalle, caviglie e potenza esplosiva.','Perdere la stabilità delle spalle in buca durante la ricezione.'],
  ['Hang Power Snatch con bilanciere (CrossFit)','press','bl','gl fe sp trp',2,'Parti con bilanciere a presa larga sopra le ginocchia, estendi le anche e porta il bilanciere direttamente sopra la testa in un unico movimento rapido.','Ideale per imparare la traiettoria verticale dello strappo nei WOD.','Tirare con i bicipiti piegando presto i gomiti.'],
  ['Overhead Squat con bilanciere (CrossFit)','squat','bl','qu gl ad sp',3,'Mantieni il bilanciere bloccato a braccia tese sopra la testa con presa larga mentre esegui uno squat completo sotto il parallelo.','Test definitivo di mobilità globale, equilibrio e forza del core nel CrossFit.','Lasciare che il bilanciere cada in avanti o chiudere le ginocchia in dentro.'],
  ['Dumbbell Snatch alternato (Strappo manubrio - CrossFit)','press','mn','gl fe sp ad',2,'Manubrio a terra tra i piedi: stacca con schiena piatta, estendi esplosivamente le anche e porta il manubrio direttamente sopra la testa cambiando mano ad ogni ripetizione.','Classico esercizio dei CrossFit Open per resistenza cardiovascolare e potenza.','Incurvare la schiena per raccogliere il manubrio da terra a ogni ripetizione.'],
  ['Devil Press con manubri (CrossFit)','jump','mn','pe sp gl fe',3,'Esegui un burpee con le mani su due manubri a terra, richiama i piedi e slancia esplosivamente entrambi i manubri da terra fin sopra la testa come uno snatch.','Uno degli esercizi metabolici più intensi di tutto il CrossFit.','Sollevare i manubri con la schiena curva anziché spingere con le anche.'],
  ['Man Makers con manubri (CrossFit)','row','mn','pe sc sp qu',3,'Combina in una sola ripetizione: piegamento sui manubri, rematore destro, rematore sinistro, squat clean e thruster sopra la testa.','Allenamento full-body totale ad altissimo dispendio calorico.','Perdere l’allineamento del bacino durante i rematori in plank.'],
  ['Cluster (Squat Clean + Thruster - CrossFit)','press','bl','qu gl sp tr',3,'Esegui una girata in accosciata completa (Squat Clean) partendo da terra e trasforma direttamente la risalita in un Thruster sopra la testa senza pause.','Combina forza pesante da terra e spinta metabolica sopra la testa.','Fermarsi alle spalle interrompendo la fluidità della spinta.'],
  ['Sumo Deadlift High Pull (SDHP - CrossFit)','row','bl','gl fe trp sp',2,'Piedi molto larghi e presa stretta al centro del bilanciere. Estendi esplosivamente anche e gambe e tira il bilanciere fino alle clavicole con gomiti alti.','Movimento fondazionale CrossFit (es. Fight Gone Bad) per catena posteriore e tirata.','Alzare i polsi sopra i gomiti o tirare prima di estendere le anche.'],
  ['Kettlebell American Swing (Swing sopra la testa - CrossFit)','swing','kb','gl fe sp ad',2,'Come lo swing russo, ma proietta la kettlebell fino a portarla completamente capovolta sopra la testa a braccia tese con bicipiti accanto alle orecchie.','Standard ufficiale delle gare CrossFit per massima escursione articolare.','Iperestendere la zona lombare in cima al movimento.'],
  ['Kettlebell Goblet Walking Lunges (CrossFit)','lunge','kb','qu gl ad',2,'Tieni una kettlebell al petto in posizione goblet e avanza eseguendo affondi camminati continui toccando leggermente terra con il ginocchio posteriore.','Ottimo per resistenza delle gambe e stabilità del tronco nei WOD lunghi.','Appoggiare i gomiti sulle cosce per riposarsi in basso.'],
  ['Overhead Walking Lunges (Affondi sopra la testa - CrossFit)','lunge','bl','qu gl sp ad',3,'Mantieni un bilanciere o un disco bloccato a braccia tese sopra la testa mentre esegui affondi camminati lunghi e controllati.','Sfida intensamente spalle, core ed equilibrio delle gambe sotto fatica.','Piegare i gomiti o lasciar cadere il busto in avanti.'],
  ['Box Jump (Salti sul box - CrossFit)','jump','cl','qu gl po',2,'Davanti a un box pliometrico, carica le braccia e salta con entrambi i piedi atterrando morbido sopra il box, poi estendi completamente le anche in cima.','Esercizio pliometrico cardine dei WOD CrossFit per esplosività.','Scendere saltando all’indietro velocemente aumentando lo stress sul tendine d’Achille.'],
  ['Burpee Box Jump Over (CrossFit)','jump','cl','qu pe sp po',3,'Esegui un burpee con petto a terra di fronte al box, salta sopra il box e scendi dall’altro lato continuando senza fermarti.','Movimento metabolico ad altissima intensità tipico delle competizioni CrossFit.','Non toccare completamente con petto e cosce a terra nel burpee.'],
  ['Bar Facing Burpees (Burpees frontali al bilanciere - CrossFit)','jump','cl','qu pe ad sp',2,'Esegui un burpee perpendicolare al bilanciere con petto a terra, richiama i piedi e salta a piedi pari oltre il bilanciere.','Standard ufficiale dei WOD CrossFit Open per condizionamento rapido.','Inciampare sul bilanciere per mancanza di spinta verticale nel salto.'],
  ['Kipping Pull-up (Trazioni dinamiche CrossFit)','pull','sb','sc bi ad sp',2,'Appeso alla sbarra, alterna fluidamente la posizione di Arch e Hollow per generare uno slancio d’anca che proietta il mento sopra la sbarra.','Permette di eseguire molte ripetizioni consecutive nei WOD ad alta intensità.','Iniziare il kipping senza avere prima una solida base di trazioni strette.'],
  ['Butterfly Pull-up (Trazioni a farfalla - CrossFit)','pull','sb','sc bi ad sp',3,'Esegui un movimento circolare continuo alla sbarra collegando direttamente la discesa in avanti con la spinta verso l’alto senza pause.','La tecnica più veloce nel CrossFit competitivo per i WOD ad alto volume.','Perdere il controllo delle spalle in basso subendo strappi articolari.'],
  ['Chest-to-Bar Pull-up (Trazioni al petto - CrossFit)','pull','sb','sc bi av ad',3,'Tira con maggiore ampiezza rispetto al pull-up classico fino a toccare fisicamente la sbarra con lo sterno sotto le clavicole.','Standard richiesto nei WOD CrossFit avanzati.','Fermarsi con il mento sopra la sbarra senza toccare il petto.'],
  ['Bar Muscle-up (Muscle-up dinamico CrossFit)','muscleup','sb','sc pe tr ad',3,'Sfrutta un potente kipping alla sbarra per portare i fianchi verso l’alto, ruota rapidamente le spalle sopra la sbarra e distendi le braccia in dip.','Skill regina della ginnastica CrossFit nei WOD avanzati.','Tirare troppo presto verso la sbarra bloccando la traiettoria verticale.'],
  ['Ring Muscle-up (Muscle-up agli anelli CrossFit)','muscleup','sb','sc pe tr ad',3,'Dalla sospensione sugli anelli, genera uno swing controllato, porta gli anelli allo sterno con transizione rapida e spingi in dip fino al blocco.','Richiede coordinazione, forza esplosiva e controllo totale degli anelli.','Aprire gli anelli lateralmente durante la fase di transizione.'],
  ['Toes-to-Bar dinamici (Kipping T2B - CrossFit)','hangknee','sb','ad sc av',2,'Appeso alla sbarra, coordina lo swing di spalle (hollow/arch) per portare contemporaneamente entrambe le punte dei piedi a toccare la sbarra tra le mani.','Movimento fondamentale della ginnastica CrossFit per resistenza dell’addome e presa.','Toccare la sbarra con un piede solo o fuori dalle mani.'],
  ['Kipping Handstand Push-up (HSPU dinamici - CrossFit)','handstand','cl','sp tr ad',3,'In verticale al muro, scendi con la testa a terra, porta le ginocchia al petto e calcia esplosivamente verso l’alto mentre spingi con le braccia.','Consente di mantenere ritmi elevati nei WOD con alto volume di verticale.','Scendere troppo velocemente impattando con la testa al suolo.'],
  ['Handstand Walk (Camminata sulle mani - CrossFit)','handstand','cl','sp ad tr av',3,'Sali in verticale libera, sbilancia leggermente le spalle in avanti e cammina sulle mani mantenendo addome e glutei contratti per evitare oscillazioni.','Skill acrobatica iconica del CrossFit per equilibrio e resistenza delle spalle.','Inarcare eccessivamente la schiena (posizione a banana) perdendo controllo.'],
  ['Double Unders (Salti doppi con la corda - CrossFit)','calf','cl','po av sp',2,'Salta leggermente più in alto rispetto al salto singolo e fai passare la corda due volte sotto i piedi per ogni singolo salto ruotando solo i polsi.','Esercizio cardio-coordinativo presente in quasi tutti i WOD CrossFit.','Allargare le braccia o piegare le ginocchia in avanti durante il salto.'],
  ['Single Unders (Salti singoli veloci con corda - CrossFit)','calf','cl','po av',1,'Salta sulle punte dei piedi con rimbalzi elastici e rapidi facendo passare la corda una volta per salto con gomiti vicini ai fianchi.','Ottimo riscaldamento metabolico e base per imparare i Double Unders.','Saltare troppo in alto sprecando energie inutilmente.'],
  ['Pistol Squat alternati (CrossFit WOD)','pistol','cl','qu gl ad po',3,'Esegui uno squat completo su una gamba sola fino a portare l’anca sotto il parallelo, risali completamente e alterna subito con l’altra gamba.','Standard ufficiale delle competizioni CrossFit per forza unilaterale.','Non estendere completamente l’anca in cima prima di cambiare gamba.'],
  ['GHD Sit-up esplosivi (CrossFit)','crunch','cb','ad qu',3,'Bloccato sul GHD, scendi toccando terra dietro di te con le mani e risali esplosivamente estendendo le ginocchia per toccare i cuscinetti dei piedi.','Potente esercizio per resistenza addominale; aumenta il volume molto gradualmente.','Iperestendere violentemente la colonna senza attivare prima gli addominali.'],
  ['Sit-up AbMat a farfalla (CrossFit Sit-up)','crunch','cl','ad',1,'Supino con piante dei piedi unite e ginocchia aperte (cuscino lombare dietro la schiena). Tocca terra dietro la testa con le mani e risali toccando le punte dei piedi.','Standard ufficiale CrossFit (es. Angie, Annie) per ripetizioni veloci dell’addome.','Non portare le spalle oltre la linea verticale delle anche in chiusura.'],
  ['Hollow Rocks (Dondolii ginnici CrossFit)','hollow','cl','ad',2,'In posizione di Hollow Body Hold con lombare schiacciata a terra, mantieni la forma a barchetta rigida mentre dondoli avanti e indietro senza fermarti.','Fondamento della ginnastica CrossFit per trasferire forza agli swing alla sbarra.','Spezzare l’angolo del bacino o piegare le ginocchia durante il dondolio.'],
  ['Bear Complex (Sequenza Bilanciere CrossFit)','press','bl','qu gl sc sp',3,'Complesso senza posare il bilanciere: Power Clean + Front Squat + Push Press + Back Squat + Push Press dietro la nuca.','Sfida totale di forza resistente, grip e capacità aerobica.','Posare il bilanciere a terra prima di aver completato tutte e 5 le alzate.'],
  ['Farmer Carry pesante (Trasporto WOD CrossFit)','shrug','kb','trp av ad gl',1,'Afferra due kettlebell o manubri pesanti e cammina velocemente per la distanza prevista mantenendo spalle basse e core compatto.','Allena presa, trapezio e stabilità del tronco sotto affaticamento respiratorio.','Inclinarsi in avanti o lasciar sbattere i pesi contro le gambe.'],
  ['Sandbag / MedBall Clean (Girata palla zavorrata - CrossFit)','squat','cl','gl fe sc qu',2,'Solleva una palla medica pesante o sacco da terra estendendo esplosivamente le anche e infilati sotto in squat per riceverla al petto.','Simula il sollevamento di oggetti reali e potenziamento della catena posteriore.','Arrotondare la schiena sollevando il peso solo con le braccia.'],
  ['Rope Climb (Arrampicata alla fune - CrossFit)','pull','sb','sc bi av ad',3,'Afferra la fune in alto, bloccala tra i piedi (J-hook o S-wrap), spingi con le gambe mentre tiri con le braccia fino a toccare la trave in cima.','Esercizio iconico del CrossFit che unisce presa, trazione e coordinazione.','Scendere lasciando scivolare la corda sulle mani senza frenare con i piedi.'],
  ['Vogatore / Row Sprint (MetCon CrossFit)','cablerow','cb','sc qu gl fe',1,'Spingi prima con le gambe, inclina leggermente il busto indietro e tira la maniglia allo sterno; torna avanti invertendo l’ordine (braccia, busto, gambe).','Motore aerobico e anaerobico fondamentale in tutti i box CrossFit.','Tirare con le braccia prima di aver completato la spinta delle gambe.'],
  ['Assault Bike / Air Bike Sprint (CrossFit)','cablerow','cb','qu gl pe sc',2,'Coordina spinta e tirata delle braccia con la pedalata delle gambe alla massima potenza per intervalli brevi o calorie target.','Genera uno stimolo metabolico immediato su tutto il corpo senza impatto articolare.','Oscillare eccessivamente con le spalle disperdendo energia.'],
  ['SkiErg (Sci di fondo ergometro - CrossFit)','latpull','cb','sc tr ad gl',1,'Afferra le maniglie alte, alzati leggermente sulle punte e tira verso il basso flettendo le anche e attivando dorsali, tricipiti e addominali.','Ottimo strumento CrossFit per condizionamento upper-body e core.','Tirare solo piegando i gomiti senza usare la flessione del tronco.'],
  ['Sled Push (Spinta slitta pesante - CrossFit)','lunge','cl','qu gl po ad',2,'Mani sui montanti della slitta, busto inclinato a 45° e braccia tese o flesse; spingi con passi potenti e continui mantenendo il core rigido.','Sviluppa forza delle gambe e capacità lattacida senza fase eccentrica.','Alzare troppo il bacino perdendo trazione sull’avampiede.'],
  ['Sled Pull (Traino slitta all’indietro - CrossFit)','squat','cl','qu fe gl av',2,'Di fronte alla slitta tenendo la corda o le cinghie, cammina all’indietro a passi corti mantenendo una leggera accosciata e tensione continua.','Potenzia i quadricipiti e protegge le ginocchia in modo eccellente.','Inclinarsi eccessivamente indietro rischiando di perdere equilibrio.'],
  ['Turkish Get-Up pesante (CrossFit)','press','kb','ad sp gl qu',3,'Da sdraiato con una kettlebell bloccata a braccio teso, esegui tutti i passaggi fino alla posizione eretta mantenendo lo sguardo fisso sul peso.','Costruisce stabilità articolare e controllo corporeo completo.','Affrettare i passaggi perdendo l’allineamento verticale del braccio.'],
  ['Dumbbell Box Step-Overs (CrossFit)','lunge','mn','qu gl po',2,'Con due manubri ai fianchi, sali su un box pliometrico e scendi dal lato opposto mantenendo un passo fluido e regolare.','Esercizio resistente per gambe e presa molto frequente nei WOD a squadre o lunghi.','Appoggiare i manubri sulle cosce per darsi slancio.'],
  ['Syncro Burpees / Lateral Burpees over Dumbbell (CrossFit)','jump','mn','qu pe ad sp',2,'Esegui un burpee parallelamente a un manubrio a terra e salta lateralmente a piedi pari oltre il manubrio ad ogni ripetizione.','Classico movimento veloce dei WOD CrossFit da fare ovunque.','Saltare un piede alla volta invece che a piedi pari uniti.']

];

const EX=D.map((d,i)=>({i,n:d[0],p:d[1],e:d[2],m:d[3].split(' '),l:d[4],d:d[5],t:d[6],r:d[7],g:GR[d[3].split(' ')[0]]}));
$('#ex-count').textContent=EX.length+' ESERCIZI';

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
  const tx='SCHEDA ALLENAMENTO FORMA 400\n============================\n\n'+st.plan.map(p=>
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
        `python -m http.server 8000\ne apri http://localhost:8000/forma_400_ai_v15.html`,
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
    return `<div class="msg bot">Ciao! Sono l'assistente di base di FORMA 400. Posso fornirti risposte fisse e informazioni molto generiche su esercizi, progressioni e calcolatori.\n\n🔒 Per informazioni avanzate, analisi personalizzate e intelligenza artificiale generativa, registrati e registra la tua API Gemini personale.</div>`;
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
        baseAnswer = `💪 Alcuni esercizi generali per ${matchedGrp}:\n${sample}\n\nConsulta la Sezione 2 per vedere tutti i 400 esercizi.`;
      } else {
        baseAnswer = `ℹ️ Risposta automatica FORMA 400:\n` +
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
      ? '\n💡 Soluzione: il file è aperto con file:// e il browser blocca le chiamate API esterne. Avvia un server locale nella cartella del file (es. `python -m http.server 8000` oppure Live Server di VS Code) e aprilo su http://localhost:8000/forma_400_ai_v15.html.'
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
    let cloudUser = window.FormaCloud ? await window.FormaCloud.loadUser(user) : null;

    if(authMode === 'register'){
      if(db[user] || cloudUser){
        errEl.textContent = 'Questo username esiste già. Passa alla scheda "Accedi" oppure scegli un altro nome.';
        errEl.style.display = 'block';
        return;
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
      toast(`✨ Profilo "${user}" creato e sincronizzato su cloud!`);
    } else {
      const record = cloudUser || db[user];
      if(!record || record.passHash !== hashPass(pass)){
        errEl.textContent = 'Credenziali non valide. Controlla username e password oppure crea un nuovo profilo.';
        errEl.style.display = 'block';
        return;
      }
      db[user] = {
        passHash: record.passHash,
        created: record.created || new Date().toISOString().slice(0,10),
        data: record.data || defaultState()
      };
      saveUsersDB(db);
      currentUser = user;
      localStorage.setItem(SESSION_KEY, user);
      loadUserState();
      $('#auth-dlg').close();
      applyProfileInputs(); cfg(); lib(); plan(); renderChatHistory(); renderWeights(); initDietUI(); updateAuthUI(); updateAiModeUI();
      toast(`🔓 Bentornato ${user}! Dati sincronizzati dal cloud.`);
    }
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = prevBtnTxt;
  }
});

document.addEventListener('click', ev => {
  if(ev.target.closest('#logout-btn')){
    currentUser = null;
    localStorage.removeItem(SESSION_KEY);
    loadUserState();
    applyProfileInputs(); cfg(); lib(); plan(); renderChatHistory(); renderWeights(); initDietUI(); updateAuthUI(); updateAiModeUI();
    toast('🚪 Disconnesso. Spazio personale protetto.');
  }
});

updateAuthUI();

/* ============================================================================
   HELPER CONDIVISO GEMINI API (USATO DA AI COACH E GENERATORE DIETA)
   ============================================================================ */
async function askGeminiWithFallback(apiKey, promptText){
  const cleanKey = sanitizeApiKey(apiKey);
  if(!cleanKey) throw new Error('API Key Gemini mancante.');
  let modelsToTry = ['gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-2.5-pro', 'gemini-3.1-flash-lite-preview'];
  try {
    const listRes = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(cleanKey)}`, {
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
      return await callGeminiModel(cleanKey, m, promptText);
    }catch(e){
      lastErr = e;
    }
  }
  throw lastErr || new Error('Nessun modello Gemini disponibile.');
}

/* ============================================================================
   GENERATORE DIETA SU MISURA & FABBISOGNO CALORICO (AREA PERSONALE v15)
   ============================================================================ */
const DIET_STATE = {
  sex: 'm',
  age: 28,
  w: 75,
  h: 178,
  act: 1.55,
  goal: 'bulk',       // cut | recomp | maint | bulk
  type: 'omnivore',   // omnivore | mediterranean | highprot | vegetarian | vegan | keto | alternative
  altNotes: '',       // preferenze dieta completamente alternativa
  mealsCount: 3,      // 2 | 3 | 4 pasti principali
  snacksCount: 1,     // 0 | 1 | 2 | 3 spuntini
  time: 'fast',       // fast | medium | advanced
  budget: 'normal'    // budget | normal | luxury
};

function buildMealSlots(mealsCount, snacksCount){
  const mCnt = Math.max(2, Math.min(4, Number(mealsCount) || 3));
  const sCnt = Math.max(0, Math.min(3, Number(snacksCount) ?? 1));

  const mainDefs = mCnt === 2
    ? [
        { key: 'pranzo', label: '🍝 Pranzo Principale', dbKey: 'pranzo', weight: 1.05 },
        { key: 'cena',   label: '🌙 Cena Principale',   dbKey: 'cena',   weight: 0.95 }
      ]
    : mCnt === 3
    ? [
        { key: 'colazione', label: '☀️ Colazione', dbKey: 'colazione', weight: 0.75 },
        { key: 'pranzo',    label: '🍝 Pranzo',    dbKey: 'pranzo',    weight: 1.15 },
        { key: 'cena',      label: '🌙 Cena',      dbKey: 'cena',      weight: 0.90 }
      ]
    : [
        { key: 'colazione', label: '☀️ Colazione',            dbKey: 'colazione', weight: 0.70 },
        { key: 'pranzo',    label: '🍝 Pranzo',               dbKey: 'pranzo',    weight: 1.05 },
        { key: 'pasto_extra', label: '⚡ Pasto Post-WO / Extra', dbKey: 'pranzo',  weight: 0.70 },
        { key: 'cena',      label: '🌙 Cena',                 dbKey: 'cena',      weight: 0.85 }
      ];

  const snackLabels = ['🥜 Spuntino Mattina', '🍎 Spuntino Pomeriggio', '🥛 Spuntino Serale / Pre-Nanna'];
  const snackDefs = Array.from({ length: sCnt }, (_, idx) => ({
    key: 'spuntino_' + (idx + 1),
    label: sCnt === 1 ? '🥜 Spuntino' : (snackLabels[idx] || `🥜 Spuntino ${idx + 1}`),
    dbKey: 'spuntino',
    weight: 0.42
  }));

  // Ordine cronologico naturale nella giornata
  const ordered = [];
  if(mCnt >= 3) ordered.push(mainDefs[0]); // Colazione
  if(sCnt >= 1 && mCnt >= 3) ordered.push(snackDefs[0]); // Spuntino mattina
  ordered.push(mCnt === 2 ? mainDefs[0] : mainDefs[1]); // Pranzo
  if(sCnt === 1 && mCnt === 2) ordered.push(snackDefs[0]);
  if(sCnt >= 2) ordered.push(snackDefs[1]); // Spuntino pomeriggio
  if(mCnt === 4) ordered.push(mainDefs[2]); // Pasto Post-WO / Extra
  ordered.push(mainDefs[mainDefs.length - 1]); // Cena
  if(sCnt >= 3) ordered.push(snackDefs[2]); // Spuntino pre-nanna

  const totalWeight = ordered.reduce((acc, s) => acc + s.weight, 0) || 1;
  return ordered.map(s => ({
    key: s.key,
    label: s.label,
    dbKey: s.dbKey,
    pct: s.weight / totalWeight
  }));
}

const MEAL_DB = {
  colazione: [
    { types:['omnivore','mediterranean','highprot','vegetarian'], time:'fast', budget:'budget', name:'Porridge d\'avena con latte e uova sode', base:'Fiocchi d\'avena, latte parzialmente scremato, 2 uova sode, cannella', prep:'5 min: scalda l\'avena nel latte (microonde/pentolino) e abbina uova sode già pronte.' },
    { types:['omnivore','mediterranean','highprot','vegetarian'], time:'fast', budget:'normal', name:'Yogurt greco 0%, muesli croccante e frutti di bosco', base:'Yogurt greco 0%, muesli integrale senza zuccheri, mirtilli, miele, mandorle', prep:'3 min: assembla lo yogurt greco in ciotola con muesli, frutta fresca e mandorle.' },
    { types:['omnivore','mediterranean','highprot'], time:'fast', budget:'luxury', name:'Toast di segale artigianale con salmone selvaggio, avocado e uova bio', base:'Pane di segale a lievitazione naturale, salmone selvaggio affumicato, avocado Hass, uova bio', prep:'8 min: tosta il pane, disponi avocado a fette, salmone selvaggio e uova strapazzate morbide.' },
    { types:['omnivore','mediterranean','highprot','vegetarian'], time:'medium', budget:'budget', name:'Crepes proteiche di albume e farina d\'avena con marmellata 100% frutta', base:'Albume d\'uovo, farina d\'avena, composta di frutta senza zuccheri aggiunti', prep:'15 min: frusta albume e avena, cuoci in padella antiaderente 2 min per lato e farcisci.' },
    { types:['omnivore','mediterranean','highprot','vegetarian'], time:'medium', budget:'normal', name:'Pancake proteici avena, albume, banana e burro d\'arachidi', base:'Farina d\'avena, albumi, banana matura, burro d\'arachidi 100%', prep:'18 min: frulla gli ingredienti, cuoci i pancake a fuoco dolce e guarnisci con burro d\'arachidi.' },
    { types:['omnivore','mediterranean','highprot','vegetarian'], time:'advanced', budget:'normal', name:'Torta morbida in padella con ricotta, avena, mele e cannella', base:'Ricotta vaccina, fiocchi d\'avena, mela renetta, 1 uovo, lievito per dolci', prep:'35 min: amalgama l\'impasto e cuoci coperto a fiamma bassissima fino a doratura.' },
    { types:['omnivore','mediterranean','highprot','vegetarian'], time:'advanced', budget:'luxury', name:'French toast brioche proteico con crema di ricotta, pistacchio di Bronte e lamponi', base:'Pan brioche integrale artigianale, albume, ricotta fresca, crema pura di pistacchio DOP, lamponi', prep:'35 min: immergi le fette nell\'albume aromatizzato alla vaniglia, rosola nel burro chiarificato e farcisci.' },
    { types:['vegan','alternative'], time:'fast', budget:'budget', name:'Avena istantanea con bevanda di soia e semi di lino', base:'Fiocchi d\'avena, bevanda di soia senza zuccheri, semi di lino macinati, banana', prep:'5 min: idrata i fiocchi d\'avena nella bevanda di soia calda e aggiungi banana e semi.' },
    { types:['vegan','alternative'], time:'fast', budget:'normal', name:'Yogurt di soia al naturale con granola proteica e frutti rossi', base:'Yogurt di soia senza zuccheri, granola croccante, lamponi, noci', prep:'3 min: versa lo yogurt in tazza e completa con granola e frutta.' },
    { types:['vegan','alternative'], time:'medium', budget:'normal', name:'Tofu scramble alla curcuma su pane di grano saraceno con avocado', base:'Tofu al naturale, curcuma, pane di grano saraceno tostato, avocado, pomodorini', prep:'15 min: sbriciola il tofu in padella con curcuma e pepe nero e servilo su pane tostato.' },
    { types:['vegan','alternative'], time:'advanced', budget:'luxury', name:'Chia pudding al cocco con proteine di pisello, mango fresco e noci pecan', base:'Semi di chia, latte di cocco bio, isolato proteico vegano, mango maturo, noci pecan', prep:'35 min (+ riposo): monta la crema al cocco e chia e stratifica con dadolata di mango e noci pecan.' },
    { types:['keto','alternative'], time:'fast', budget:'budget', name:'Uova strapazzate al burro ghee con pancetta croccante', base:'3 uova intere, burro ghee senza lattosio, bacon croccante, caffè amaro', prep:'7 min: rosola il bacon in padella e strapazza le uova nel fondo di cottura.' },
    { types:['keto'], time:'medium', budget:'normal', name:'Omelette al formaggio stagionato, spinacini e semi di zucca', base:'3 uova, formaggio grattugiato, spinaci freschi, olio EVO, semi di zucca', prep:'15 min: appassisci gli spinaci, versa le uova sbattute con formaggio e piega l\'omelette.' },
    { types:['keto'], time:'advanced', budget:'luxury', name:'Uova alla Benedict keto su cialda di parmigiano con salmone selvaggio e avocado', base:'Uova bio in camicia, cialda croccante di Parmigiano 36 mesi, salmone selvaggio, salsa olandese', prep:'35 min: prepara le cialde al forno, monta la salsa olandese a bagnomaria e impiatta con uova in camicia.' },
    { types:['alternative'], time:'fast', budget:'normal', name:'Gallette di riso integrale con crema di mandorle 100%, albume strapazzato e kiwi', base:'Gallette di riso integrale, albumi pastorizzati, crema di mandorle tostate, kiwi fresco', prep:'6 min: cuoci gli albumi in padella antiaderente e abbinali alle gallette con crema di mandorle e kiwi.' },
    { types:['alternative'], time:'medium', budget:'normal', name:'Porridge salato di grano saraceno con salmone affumicato, zucchine e semi di zucca', base:'Fiocchi di grano saraceno, salmone affumicato, zucchine grattugiate, olio EVO, semi di zucca', prep:'15 min: cuoci il grano saraceno in acqua o brodo vegetale e completa con salmone e zucchine.' }
  ],
  pranzo: [
    { types:['omnivore','mediterranean','highprot'], time:'fast', budget:'budget', name:'Riso basmati, tonno al naturale, ceci e olio EVO', base:'Riso basmati precotto/veloce, tonno al naturale, ceci in vetro, olio extravergine d\'oliva', prep:'8 min: scalda il riso e unisci tonno sgocciolato, ceci e olio EVO a crudo.' },
    { types:['omnivore','mediterranean','highprot','alternative'], time:'fast', budget:'normal', name:'Bowl di pollo grigliato, quinoa, edamame e avocado', base:'Petto di pollo a straccetti, quinoa già cotta, edamame, avocado, salsa tamari senza glutine', prep:'10 min: salta gli straccetti di pollo e componi la bowl con quinoa, edamame e avocado.' },
    { types:['omnivore','mediterranean','highprot','alternative'], time:'fast', budget:'luxury', name:'Tartare di tonno rosso pinna gialla con riso Venere, mango e olio EVO DOP', base:'Tonno rosso abbattuto freschissimo, riso Venere, avocado Hass, olio EVO monocultivar', prep:'10 min: condisci la tartare al coltello con lime ed erba cipollina e servila con riso Venere.' },
    { types:['omnivore','mediterranean','highprot'], time:'medium', budget:'budget', name:'Pasta integrale con sgombro al naturale, pomodorini e olive', base:'Pasta integrale, filetti di sgombro, pomodorini datterini, olive nere, olio EVO', prep:'15 min: cuoci la pasta e saltala in padella con pomodorini, olive e sgombro sfilettato.' },
    { types:['omnivore','mediterranean','highprot'], time:'medium', budget:'normal', name:'Pasta integrale con ragù bianco di tacchino e zucchine', base:'Pasta di grano duro integrale, macinato di tacchino, zucchine, parmigiano 24 mesi', prep:'20 min: rosola macinato di tacchino e zucchine a cubetti, poi manteca con la pasta.' },
    { types:['omnivore','mediterranean','highprot'], time:'advanced', budget:'normal', name:'Lasagna proteica di zucchine, ricotta magra e macinato magro di manzo', base:'Sfoglie integrali/zucchine grigliate, macinato magro di manzo, ricotta, passata di pomodoro', prep:'45 min: prepara il ragù magro, stratifica gli ingredienti e inforna a 190°C per 25 min.' },
    { types:['omnivore','mediterranean','highprot','alternative'], time:'advanced', budget:'luxury', name:'Filetto di ricciola scottato con riso Venere, asparagi e emulsione agli agrumi', base:'Filetto di ricciola fresca, riso Venere integrale, asparagi verdi, olio EVO DOP, arancia bio', prep:'40 min: cuoci il riso Venere, sbollenta gli asparagi e scotta la ricciola mantenendola succosa al cuore.' },
    { types:['vegetarian'], time:'fast', budget:'budget', name:'Insalatona di farro, feta greca, pomodorini e olive', base:'Farro perlato precotto, formaggio feta, pomodorini, olive taggiasche, olio EVO', prep:'7 min: mescola il farro con feta a cubetti, verdure fresche e olio EVO.' },
    { types:['vegetarian'], time:'medium', budget:'normal', name:'Pasta integrale con pesto di basilico, ricotta fresca e pinoli', base:'Pasta integrale, pesto genovese, ricotta vaccina, pinoli tostati', prep:'15 min: cuoci la pasta e manteca fuori dal fuoco con pesto e ricotta cremosi.' },
    { types:['vegetarian'], time:'advanced', budget:'luxury', name:'Risotto allo zafferano con burrata pugliese e granella di nocciole', base:'Riso Carnaroli riserva, pistilli di zafferano, burrata fresca, nocciole IGP del Piemonte', prep:'35 min: tosta e sfuma il Carnaroli, porta a cottura con brodo vegetale e manteca con burrata.' },
    { types:['vegan','alternative'], time:'fast', budget:'budget', name:'Cous cous di mais e riso con lenticchie, carote e tahina', base:'Cous cous senza glutine, lenticchie cotte, carote julienne, salsa tahina e limone', prep:'8 min: reidrata il cous cous con acqua bollente e condisci con lenticchie e crema tahina.' },
    { types:['vegan','alternative'], time:'medium', budget:'normal', name:'Tempeh glassato al tamari con riso jasmine e broccoli al vapore', base:'Tempeh biologico, riso jasmine, broccoli, salsa tamari, semi di sesamo', prep:'20 min: rosola il tempeh a fettine fino a doratura e servilo con riso e broccoli.' },
    { types:['vegan','alternative'], time:'advanced', budget:'luxury', name:'Filetto di seitan artigianale ai funghi porcini con polenta taragna', base:'Seitan bio artigianale, funghi porcini freschi, farina di grano saraceno, olio EVO DOP', prep:'40 min: trifola i porcini con timo, scotta il seitan e impiatta su polenta taragna fumante.' },
    { types:['keto'], time:'fast', budget:'normal', name:'Insalata Caesar con pollo, scaglie di parmigiano, uova e avocado', base:'Petto di pollo, lattuga romana, parmigiano reggiano, uovo sodo, avocado, olio EVO', prep:'10 min: assembla tutti gli ingredienti già pronti e condisci con emulsione di olio EVO e limone.' },
    { types:['keto'], time:'medium', budget:'budget', name:'Burger di manzo alla piastra con cheddar, zucchine trifolate e maionese', base:'Hamburger di manzo, formaggio cheddar, zucchine, maionese, insalata verde', prep:'18 min: cuoci i burger alla piastra, fondi il cheddar sopra e accompagna con zucchine.' },
    { types:['keto'], time:'advanced', budget:'luxury', name:'Tagliata di manzo Fassona con rucola, burrata pugliese e gherigli di noce', base:'Controfiletto scelto di Fassona, rucola selvatica, burrata fresca, noci, olio EVO', prep:'35 min: porta la carne a temperatura, sigilla in ghisa, lascia riposare e servi con burrata.' },
    { types:['alternative'], time:'medium', budget:'normal', name:'Poke bowl alternativa con salmone scottato, patate dolci, edamame e alga nori', base:'Salmone fresco a cubetti, patate dolci al forno, edamame, cetrioli, sesamo, olio di sesamo', prep:'20 min: cuoci le patate dolci a dadini, scotta il salmone e componi la bowl.' }
  ],
  spuntino: [
    { types:['omnivore','mediterranean','highprot','vegetarian'], time:'fast', budget:'budget', name:'Pane integrale con ricotta magra e miele', base:'Pane integrale a fette, ricotta vaccina, un cucchiaino di miele millefiori', prep:'3 min: spalma la ricotta sul pane e aggiungi un filo di miele.' },
    { types:['omnivore','mediterranean','highprot'], time:'fast', budget:'normal', name:'Shake proteico Whey con banana e mandorle', base:'Proteine del siero (Whey), banana matura, mandorle pelate', prep:'2 min: shakera le proteine in acqua/latte e accompagna con banana e mandorle.' },
    { types:['omnivore','mediterranean','highprot','alternative'], time:'fast', budget:'luxury', name:'Bresaola della Valtellina IGP, Parmigiano 36 mesi e noci', base:'Bresaola punta d\'anca IGP, scaglie di Parmigiano Reggiano 36 mesi, noci di Sorrento', prep:'4 min: impiattamento espresso a freddo con un filo d\'olio EVO.' },
    { types:['omnivore','mediterranean','highprot','vegetarian'], time:'medium', budget:'normal', name:'Mug cake proteica al cacao e burro d\'arachidi', base:'Farina d\'avena, albume/proteine, cacao amaro, burro d\'arachidi 100%', prep:'12 min: mescola in tazza e cuoci 2 minuti al microonde.' },
    { types:['vegan','alternative'], time:'fast', budget:'budget', name:'Hummus di ceci con gallette di mais e carote', base:'Hummus di ceci, gallette di mais, bastoncini di carota fresca', prep:'3 min: spalma l\'hummus sulle gallette e accompagna con carote croccanti.' },
    { types:['vegan','alternative'], time:'medium', budget:'luxury', name:'Smoothie bowl cacao crudo, proteine vegetali, anacardi e cocco', base:'Proteine vegane al cacao, crema di anacardi bio, scaglie di cocco, frutti rossi', prep:'12 min: frulla fino a ottenere una crema densa e decora con cocco e frutta.' },
    { types:['keto','alternative'], time:'fast', budget:'normal', name:'Noci macadamia, cioccolato fondente 90% e cubetti di parmigiano', base:'Noci macadamia, cioccolato extra fondente 90%, Parmigiano Reggiano', prep:'2 min: porziona gli ingredienti per uno spuntino pratico a basso indice glicemico.' },
    { types:['alternative'], time:'fast', budget:'normal', name:'Edamame al vapore con sale marino integrale e semi di zucca tostati', base:'Fagioli di soia edamame, semi di zucca tostati, olio EVO', prep:'5 min: scalda gli edamame al vapore e condisci con semi di zucca e un filo d\'olio.' },
    { types:['alternative'], time:'fast', budget:'budget', name:'Mela croccante, crema di anacardi 100% e lupini in salamoia', base:'Mela verde o fuji, crema pura di anacardi, lupini decorticati', prep:'2 min: spuntino 100% vegetale, senza glutine e senza lattosio.' }
  ],
  cena: [
    { types:['omnivore','mediterranean','highprot'], time:'fast', budget:'budget', name:'Frittata di albumi e uova con patate al microonde e spinaci', base:'2 uova + 150ml albume, patate lesse/al vapore, spinaci freschi, olio EVO', prep:'10 min: cuoci le patate a cubetti al microonde e prepara la frittata morbida in padella.' },
    { types:['omnivore','mediterranean','highprot'], time:'fast', budget:'normal', name:'Petto di pollo alla piastra con cous cous veloce e zucchine', base:'Fettine di petto di pollo, cous cous precotto, zucchine a rondelle, olio EVO', prep:'10 min: griglia il pollo e accompagna con cous cous reidratato in 5 minuti.' },
    { types:['omnivore','mediterranean','highprot','alternative'], time:'medium', budget:'normal', name:'Salmone al forno con patate dolci e fagiolini', base:'Trancio di salmone, patate dolci americane, fagiolini, limone ed erbe aromatiche', prep:'22 min: inforna salmone e patate dolci a cubetti a 200°C e servi con fagiolini.' },
    { types:['omnivore','mediterranean','highprot','alternative'], time:'advanced', budget:'normal', name:'Pollo al curry leggero con latte di cocco, zenzero e riso basmati', base:'Bocconcini di pollo, latte di cocco light, curry, zenzero fresco, riso basmati', prep:'35 min: rosola le spezie, stufa il pollo nel latte di cocco e servi con basmati.' },
    { types:['omnivore','mediterranean','highprot','alternative'], time:'advanced', budget:'luxury', name:'Filetto di manzo alla piastra con purè di patate viola e tartufo nero', base:'Filetto di manzo scelto, patate viola, olio EVO DOP, scaglie di tartufo nero pregiato', prep:'40 min: prepara la vellutata di patate viola, scotta il filetto al sangue/media cottura e rifinisci al tartufo.' },
    { types:['vegetarian'], time:'fast', budget:'budget', name:'Fiocchi di latte con pane di segale, pomodori e olio EVO', base:'Fiocchi di latte magri, pane di segale integrale, pomodori cuore di bue, origano', prep:'5 min: servi i fiocchi di latte conditi con origano e olio EVO accanto al pane tostato.' },
    { types:['vegetarian'], time:'medium', budget:'normal', name:'Burger di legumi e quinoa con zucchine grigliate e scamorza', base:'Burger vegetale proteico, zucchine alla griglia, scamorza affumicata, pane integrale', prep:'18 min: griglia burger e zucchine, fondi una fettina di scamorza e servi con pane.' },
    { types:['vegetarian'], time:'advanced', budget:'luxury', name:'Parmigiana leggera al forno con provola affumicata dei Monti Lattari e basilico', base:'Melanzane grigliate, passata di datterini, provola affumicata, Parmigiano 36 mesi', prep:'45 min: griglia le melanzane, alterna gli strati in teglia e gratina al forno.' },
    { types:['vegan','alternative'], time:'fast', budget:'budget', name:'Zuppa di legumi misti con crostini di mais e olio EVO', base:'Zuppa pronta di fagioli, lenticchie e ceci, crostini senza glutine, olio EVO', prep:'8 min: scalda la zuppa di legumi e completa con crostini e olio a crudo.' },
    { types:['vegan','alternative'], time:'medium', budget:'normal', name:'Curry di ceci, spinaci e latte di cocco con riso basmati', base:'Ceci cotti, spinaci freschi, latte di cocco, curry dolce, riso basmati', prep:'20 min: lascia insaporire ceci e spinaci nella salsa al cocco e servi con riso.' },
    { types:['vegan','alternative'], time:'advanced', budget:'luxury', name:'Tofu affumicato marinato al miso con riso nero e funghi shiitake', base:'Tofu affumicato bio, pasta di miso bianco, riso nero integrale, funghi shiitake', prep:'40 min: marina il tofu nel miso, saltalo con funghi shiitake e impiatta su riso nero.' },
    { types:['keto'], time:'fast', budget:'budget', name:'Tonno al naturale, uova sode, olive e insalata mista con olio EVO', base:'Filetti di tonno, 2 uova sode, olive verdi, misticanza, olio extravergine', prep:'8 min: componi il piatto freddo proteico e lipidico bilanciato.' },
    { types:['keto','alternative'], time:'medium', budget:'normal', name:'Orata al cartoccio con olive, capperi e finocchi gratinati', base:'Filetto di orata, olive taggiasche, capperi, finocchi al forno con olio EVO', prep:'25 min: chiudi l\'orata nel cartoccio con aromi e cuoci in forno insieme ai finocchi.' },
    { types:['keto','alternative'], time:'advanced', budget:'luxury', name:'Gamberoni imperiali alla griglia con crema di avocado e asparagi al burro', base:'Gamberoni freschi, crema di avocado e lime, asparagi verdi, burro chiarificato', prep:'35 min: prepara la crema vellutata di avocado, salta gli asparagi e griglia i gamberoni.' }
  ]
};

function computeDietCalories(){
  const sex = $('#d-sex')?.value || DIET_STATE.sex;
  const age = +($('#d-age')?.value) || DIET_STATE.age;
  const w   = +($('#d-w')?.value)   || DIET_STATE.w;
  const h   = +($('#d-h')?.value)   || DIET_STATE.h;
  const act = +($('#d-act')?.value) || DIET_STATE.act;
  const altNotes = $('#d-alt-notes')?.value ?? DIET_STATE.altNotes;

  Object.assign(DIET_STATE, { sex, age, w, h, act, altNotes });

  const bmr = sex === 'm' ? (10*w + 6.25*h - 5*age + 5) : (10*w + 6.25*h - 5*age - 161);
  const tdee = Math.round(bmr * act);
  const deltaMap = { cut: -450, recomp: -150, maint: 0, bulk: 300 };
  const target = Math.max(1200, tdee + (deltaMap[DIET_STATE.goal] ?? 0));

  let pPct = 0.30, cPct = 0.45, fPct = 0.25;
  if(DIET_STATE.type === 'highprot'){ pPct = 0.38; cPct = 0.37; fPct = 0.25; }
  else if(DIET_STATE.type === 'keto'){ pPct = 0.25; cPct = 0.08; fPct = 0.67; }
  else if(DIET_STATE.type === 'mediterranean'){ pPct = 0.22; cPct = 0.50; fPct = 0.28; }
  else if(DIET_STATE.type === 'vegan'){ pPct = 0.25; cPct = 0.50; fPct = 0.25; }
  else if(DIET_STATE.type === 'alternative'){ pPct = 0.28; cPct = 0.44; fPct = 0.28; }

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

function pickBestMeal(dbKey, excludeNames){
  const list = MEAL_DB[dbKey] || [];
  const byType = list.filter(m => m.types.includes(DIET_STATE.type));
  const pool = byType.length ? byType : list;
  const exSet = new Set(Array.isArray(excludeNames) ? excludeNames : (excludeNames ? [excludeNames] : []));

  const tiers = [
    pool.filter(m => m.time === DIET_STATE.time && m.budget === DIET_STATE.budget),
    pool.filter(m => m.budget === DIET_STATE.budget),
    pool.filter(m => m.time === DIET_STATE.time),
    pool
  ];

  for(const tier of tiers){
    if(tier.length){
      const filtered = tier.filter(m => !exSet.has(m.name));
      const candidates = filtered.length ? filtered : tier;
      return candidates[Math.floor(Math.random() * candidates.length)];
    }
  }
  return pool[0];
}

function renderDietPlan(savedPlan, sourceBadge){
  const cal = computeDietCalories();
  const out = $('#diet-output');
  if(!out) return;

  const timeLabels   = { fast:'⚡ Pasto Veloce (5-10 min)', medium:'🍳 Media Durata (15-25 min)', advanced:'👨‍🍳 Avanzato (35+ min)' };
  const budgetLabels = { budget:'💶 Economico', normal:'💳 Normale', luxury:'💎 Luxury' };
  const typeLabels   = { omnivore:'Onnivora', mediterranean:'Mediterranea', highprot:'Iperproteica', vegetarian:'Vegetariana', vegan:'Vegana', keto:'Chetogenica', alternative:'Alternativa / Custom' };

  const slots = buildMealSlots(DIET_STATE.mealsCount, DIET_STATE.snacksCount);
  const usedNames = (st.dietPlan?.meals || []).map(x => x.dish?.name).filter(Boolean);

  const mealsData = savedPlan || slots.map(m => {
    const dish = pickBestMeal(m.dbKey, usedNames);
    if(dish?.name) usedNames.push(dish.name);
    return {
      key: m.key,
      label: m.label,
      pct: m.pct,
      dish
    };
  });

  const badgeText = sourceBadge || st.dietPlan?.source || 'Motore Nutrizionale FORMA';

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
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
      <span class="mu" style="font-size:13px">Struttura giornata: <b>${DIET_STATE.mealsCount} pasti principali</b> + <b>${DIET_STATE.snacksCount} ${DIET_STATE.snacksCount===1?'spuntino':'spuntini'}</b>${DIET_STATE.altNotes ? ' • Vincoli: <b>'+esc(DIET_STATE.altNotes)+'</b>' : ''}</span>
      <span class="tg" style="background:var(--pan);color:var(--pri);font-weight:700;margin:0">${esc(badgeText)}</span>
    </div>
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
  st.dietPlan = { generatedAt: new Date().toISOString().slice(0,10), source: badgeText, meals: mealsData };
  save();
}

async function generateDietWithGemini(completelyAlternative){
  const statusEl = $('#diet-ai-status');
  const userApiKey = currentUser ? sanitizeApiKey(st.geminiKey) : '';

  if(completelyAlternative){
    DIET_STATE.type = 'alternative';
    syncDietChipsUI();
  }

  if(!currentUser || !userApiKey){
    if(statusEl) statusEl.innerHTML = 'ℹ️ Nessuna API Key Gemini collegata: ho generato un menu alternativo dal database locale. Per proposte infinite e personalizzate con AI, registra la tua API Key nella <b>Sezione 9 (AI Coach)</b>.';
    renderDietPlan(null, completelyAlternative ? '✨ Dieta Alternativa (Database Locale)' : 'Motore Nutrizionale FORMA');
    toast(completelyAlternative ? '✨ Dieta completamente alternativa generata!' : '🍽️ Menu generato!');
    return;
  }

  const cal = computeDietCalories();
  const slots = buildMealSlots(DIET_STATE.mealsCount, DIET_STATE.snacksCount);
  const prevMealsList = (st.dietPlan?.meals || []).map(m => m.dish?.name).filter(Boolean).join(', ') || 'Nessuno';

  const typeNames = {
    omnivore: 'Onnivora bilanciata',
    mediterranean: 'Mediterranea',
    highprot: 'Iperproteica sportiva',
    vegetarian: 'Vegetariana',
    vegan: 'Vegana 100% vegetale',
    keto: 'Low-Carb / Chetogenica',
    alternative: 'Completamente alternativa, creativa e diversa dal solito'
  };
  const timeNames = { fast: 'veloci (5-10 minuti)', medium: 'media durata (15-25 minuti)', advanced: 'elaborati/gourmet (35+ minuti)' };
  const budgetNames = { budget: 'economico', normal: 'normale', luxury: 'luxury/ricercato' };

  const btnAi = $('#gen-gemini-diet-btn');
  const btnAlt = $('#alt-diet-btn');
  if(btnAi) btnAi.disabled = true;
  if(btnAlt) btnAlt.disabled = true;
  if(statusEl) statusEl.textContent = '⏳ Sto chiedendo alla tua API Gemini un piano alimentare su misura e super variato...';

  const prompt = `Sei un nutrizionista sportivo e chef esperto. Genera un piano alimentare giornaliero in italiano COMPLETAMENTE VARIATO e originale.
Dati utente:
- Obiettivo: ${DIET_STATE.goal} | Target calorico: ${cal.target} kcal (Proteine ~${cal.prot}g, Carboidrati ~${cal.carb}g, Grassi ~${cal.fat}g)
- Stile alimentare: ${typeNames[DIET_STATE.type] || DIET_STATE.type}
- Richieste / esclusioni / dieta alternativa: ${DIET_STATE.altNotes || (completelyAlternative ? 'Proponi piatti completamente diversi, originali e alternativi ai soliti riso e pollo' : 'Nessuna restrizione extra, massima varietà gastronomica')}
- Numero di pasti principali: ${DIET_STATE.mealsCount} e numero di spuntini: ${DIET_STATE.snacksCount}
- Tempo di preparazione: ${timeNames[DIET_STATE.time]}
- Fascia di budget: ${budgetNames[DIET_STATE.budget]}
- Piatti già proposti in precedenza da NON ripetere assolutamente: [${prevMealsList}]

Genera esattamente ${slots.length} pasti corrispondenti a questi slot:
${slots.map((s, idx) => `${idx + 1}. "${s.label}" (~${Math.round(cal.target * s.pct)} kcal)`).join('\n')}

Rispondi SOLO con un array JSON valido (senza markdown, senza backtick, senza testo fuori dal JSON) con esattamente ${slots.length} oggetti nel seguente formato:
[
  {
    "name": "Nome del piatto creativo e appetitoso",
    "base": "Elenco ingredienti con grammature indicative calibrate sulle kcal dello slot",
    "prep": "Breve istruzione pratica di preparazione"
  }
]`;

  try{
    const rawReply = await askGeminiWithFallback(userApiKey, prompt);
    const cleaned = rawReply.replace(/```json/gi, '').replace(/```/g, '').trim();
    const firstBracket = cleaned.indexOf('[');
    const lastBracket = cleaned.lastIndexOf(']');
    if(firstBracket === -1 || lastBracket === -1) throw new Error('Formato risposta AI non valido.');
    const parsed = JSON.parse(cleaned.slice(firstBracket, lastBracket + 1));
    if(!Array.isArray(parsed) || !parsed.length) throw new Error('Lista pasti vuota.');

    const aiMeals = slots.map((s, idx) => {
      const item = parsed[idx] || parsed[parsed.length - 1];
      return {
        key: s.key,
        label: s.label,
        pct: s.pct,
        dish: {
          name: String(item.name || 'Piatto su misura AI'),
          base: String(item.base || 'Ingredienti bilanciati secondo fabbisogno'),
          prep: String(item.prep || ''),
          time: DIET_STATE.time,
          budget: DIET_STATE.budget
        }
      };
    });

    const badge = completelyAlternative ? '✨ AI Gemini • Dieta Alternativa' : '✨ Generato con AI Gemini';
    renderDietPlan(aiMeals, badge);
    if(statusEl) statusEl.textContent = '✅ Piano alimentare personalizzato generato tramite la tua API Gemini!';
    toast('✨ Dieta su misura generata con Gemini!');
  }catch(err){
    if(statusEl) statusEl.textContent = `⚠️ Fallback su database locale (${err.message}).`;
    renderDietPlan(null, completelyAlternative ? '✨ Dieta Alternativa (Locale)' : 'Motore Nutrizionale FORMA');
    toast('⚠️ Gemini non raggiungibile al momento: usato generatore locale.');
  }finally{
    if(btnAi) btnAi.disabled = false;
    if(btnAlt) btnAlt.disabled = false;
  }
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

function bindDietChips(containerId, stateKey, dataAttr, isNumeric){
  const box = document.getElementById(containerId);
  if(!box) return;
  box.addEventListener('click', ev => {
    const btn = ev.target.closest('.chip');
    if(!btn) return;
    box.querySelectorAll('.chip').forEach(c => c.classList.remove('on'));
    btn.classList.add('on');
    const rawVal = btn.dataset[dataAttr];
    DIET_STATE[stateKey] = isNumeric ? Number(rawVal) : rawVal;
    if(stateKey === 'type'){
      const altWrap = $('#alt-diet-wrap');
      if(altWrap) altWrap.style.display = DIET_STATE.type === 'alternative' ? 'block' : 'none';
    }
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
  document.querySelectorAll('#diet-meals-chips .chip').forEach(c => c.classList.toggle('on', Number(c.dataset.dmeals) === Number(DIET_STATE.mealsCount)));
  document.querySelectorAll('#diet-snacks-chips .chip').forEach(c => c.classList.toggle('on', Number(c.dataset.dsnacks) === Number(DIET_STATE.snacksCount)));
  document.querySelectorAll('#diet-time-chips .chip').forEach(c => c.classList.toggle('on', c.dataset.dtime === DIET_STATE.time));
  document.querySelectorAll('#diet-budget-chips .chip').forEach(c => c.classList.toggle('on', c.dataset.dbudget === DIET_STATE.budget));
  const altWrap = $('#alt-diet-wrap');
  if(altWrap) altWrap.style.display = DIET_STATE.type === 'alternative' ? 'block' : 'none';
  if($('#d-alt-notes')) $('#d-alt-notes').value = DIET_STATE.altNotes || '';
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
      goal: bp.calGoal || 'bulk',
      mealsCount: 3,
      snacksCount: 1,
      altNotes: ''
    });
    if(Array.isArray(st.weights) && st.weights.length){
      const sorted = [...st.weights].sort((a,b) => a.date.localeCompare(b.date));
      DIET_STATE.w = sorted[sorted.length - 1].w;
    }
    st.dietPrefs = { ...DIET_STATE };
    save();
  } else {
    Object.assign(DIET_STATE, { sex:'m', age:28, w:75, h:178, act:1.55, goal:'bulk', type:'omnivore', altNotes:'', mealsCount:3, snacksCount:1, time:'fast', budget:'normal' });
  }
  syncDietChipsUI();
  computeDietCalories();
  if(currentUser && st.dietPlan && Array.isArray(st.dietPlan.meals) && st.dietPlan.meals.length){
    renderDietPlan(st.dietPlan.meals);
  } else {
    const out = $('#diet-output');
    if(out) out.innerHTML = '<div class="empty"><p class="mu" style="margin:0">Imposta obiettivo, tipo di dieta (anche completamente alternativa), numero di pasti e spuntini, poi premi <b>"Genera Dieta sul Fabbisogno"</b> o <b>"Genera Varietà con AI Gemini"</b>.</p></div>';
  }
}

bindDietChips('diet-goal-chips',   'goal',        'dgoal',   false);
bindDietChips('diet-type-chips',   'type',        'dtype',   false);
bindDietChips('diet-meals-chips',  'mealsCount',  'dmeals',  true);
bindDietChips('diet-snacks-chips', 'snacksCount', 'dsnacks', true);
bindDietChips('diet-time-chips',   'time',        'dtime',   false);
bindDietChips('diet-budget-chips', 'budget',      'dbudget', false);

['#d-sex','#d-age','#d-w','#d-h','#d-act','#d-alt-notes'].forEach(sel => {
  $(sel)?.addEventListener('input', () => {
    computeDietCalories();
    persistPersonalDietPrefs();
    if(sel !== '#d-alt-notes' && st.dietPlan && Array.isArray(st.dietPlan.meals)){
      renderDietPlan(st.dietPlan.meals);
    }
  });
});

$('#gen-diet-btn')?.addEventListener('click', () => {
  renderDietPlan(null);
  toast('🥗 Piano alimentare generato sul tuo fabbisogno calorico!');
});

$('#gen-gemini-diet-btn')?.addEventListener('click', () => {
  generateDietWithGemini(false);
});

$('#alt-diet-btn')?.addEventListener('click', () => {
  generateDietWithGemini(true);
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


/* ============================================================
   FIREBASE CLOUD SYNC — nuova logica di configurazione chiave
   ============================================================
   La API key NON è scritta in questo file e NON sta nel repository.
   - Produzione (GitHub Pages): il workflow .github/workflows/deploy-pages.yml
     genera "firebase-config.js" dal Secret FIREBASE_API_KEY al momento del deploy.
   - Sviluppo locale: copia "firebase-config.example.js" in "firebase-config.js"
     (già presente in .gitignore) e incolla la tua chiave.
   - Senza chiave l'app funziona regolarmente in modalità solo locale (localStorage).
   ============================================================ */
const FORMA_FB_CFG = (typeof window.FORMA_FIREBASE_CONFIG === 'object' && window.FORMA_FIREBASE_CONFIG) || null;
const FORMA_FB_API_KEY = (FORMA_FB_CFG && String(FORMA_FB_CFG.apiKey || '').trim()) || '';
const formaCloudSDK = { app: null, db: null, fs: null };
let formaCloudReady = null;

function formaCloudInit() {
  if (formaCloudReady) return formaCloudReady;
  formaCloudReady = (async () => {
    if (!FORMA_FB_API_KEY) {
      console.warn('[FORMA] Firebase API key non configurata (manca firebase-config.js): sync cloud disattivata, l\'app funziona in modalità locale.');
      return false;
    }
    try {
      // Import dinamico: l'SDK viene caricato solo se la chiave esiste
      const [appMod, fsMod] = await Promise.all([
        import('https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js'),
        import('https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js')
      ]);
      const firebaseConfig = {
        apiKey: FORMA_FB_API_KEY,
        authDomain: 'forma-400.firebaseapp.com',
        projectId: 'forma-400',
        storageBucket: 'forma-400.firebasestorage.app',
        messagingSenderId: '295829141279',
        appId: '1:295829141279:web:df331f498af3c28557222a'
      };
      formaCloudSDK.app = appMod.initializeApp(firebaseConfig);
      formaCloudSDK.db = fsMod.getFirestore(formaCloudSDK.app);
      formaCloudSDK.fs = fsMod;
      return true;
    } catch (err) {
      console.warn('[FORMA] Inizializzazione Firebase non riuscita:', err);
      return false;
    }
  })();
  return formaCloudReady;
}

window.FormaCloud = {
  async saveUser(username, record) {
    if (!username) return;
    if (!(await formaCloudInit())) return;
    try {
      const { doc, setDoc, serverTimestamp } = formaCloudSDK.fs;
      await setDoc(doc(formaCloudSDK.db, 'users', username), {
        passHash: record.passHash,
        created: record.created || new Date().toISOString().slice(0, 10),
        data: record.data,
        updatedAt: serverTimestamp()
      }, { merge: true });
    } catch (err) {
      console.warn('Firebase save error:', err);
    }
  },
  async loadUser(username) {
    if (!username) return null;
    if (!(await formaCloudInit())) return null;
    try {
      const { doc, getDoc } = formaCloudSDK.fs;
      const snap = await getDoc(doc(formaCloudSDK.db, 'users', username));
      return snap.exists() ? snap.data() : null;
    } catch (err) {
      console.warn('Firebase load error:', err);
      return null;
    }
  }
};

// Sincronizza l'utente attivo dal cloud dopo l'avvio
if (typeof window.syncActiveUserFromCloud === 'function') {
  window.syncActiveUserFromCloud();
}
