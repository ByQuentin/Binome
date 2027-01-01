import { useMemo, useState } from 'react';
import {
  Activity, ArrowRight, BookOpen, Bookmark, BookmarkCheck, Check, ChevronRight,
  ClipboardList, Flame, Gauge, HeartPulse, Home, Info, Menu, Search, Shield,
  Siren, Target, Wrench, X
} from 'lucide-react';

type Page = 'Accueil' | 'Fiches' | 'Outils' | 'Quiz' | 'Favoris';
type Sheet = { id: string; category: string; title: string; summary: string; body: string[]; tag: string };

const sheets: Sheet[] = [
  { id:'suap-bilan', category:'SUAP', title:'Bilan circonstanciel', summary:'Structurer les premières informations à l’arrivée sur les lieux.', tag:'Mémo', body:['Sécuriser la zone et rechercher les dangers immédiats.','Identifier le nombre de victimes et les circonstances.','Demander les renforts adaptés si nécessaire.','Transmettre un bilan clair, concis et actualisé.'] },
  { id:'suap-avc', category:'SUAP', title:'Suspicion d’AVC', summary:'Repères de reconnaissance et transmission.', tag:'À connaître', body:['Rechercher une asymétrie faciale.','Évaluer une faiblesse d’un membre.','Évaluer les troubles de la parole.','Noter l’heure de début ou la dernière heure connue sans symptômes.','Appliquer les protocoles et consignes de votre service.'] },
  { id:'incendie-etablissement', category:'INCENDIE', title:'Reconnaissance initiale', summary:'Repères généraux pour organiser une reconnaissance.', tag:'Mémo', body:['Prendre connaissance des informations disponibles.','Repérer les accès, les volumes et les risques apparents.','Rendre compte régulièrement au commandement.','Ne jamais dépasser le cadre de formation, des procédures et des ordres reçus.'] },
  { id:'sr-securisation', category:'SECOURS ROUTIER', title:'Sécurisation d’une intervention', summary:'Points de vigilance généraux autour d’un accident de circulation.', tag:'Terrain', body:['Protéger les intervenants et les victimes selon les consignes opérationnelles.','Identifier les risques liés à la circulation et aux véhicules.','Coordonner les actions avec les services présents.','Adapter le dispositif à l’évolution de la situation.'] },
  { id:'radio-message', category:'RADIO', title:'Message radio structuré', summary:'Préparer une transmission courte et compréhensible.', tag:'Communication', body:['Qui appelle et à qui ?','Où se trouve l’équipe ?','Que constate-t-elle ?','Quels moyens ou actions sont nécessaires ?','Faire confirmer les informations importantes.'] }
];

const questions = [
  { q:'Lors d’un bilan, quelle information est particulièrement importante en cas de suspicion d’AVC ?', answers:['La couleur des vêtements','L’heure de début des symptômes ou la dernière heure connue sans symptômes','La marque du téléphone'], correct:1, explain:'La notion de temps est déterminante. Appliquez toujours les protocoles en vigueur dans votre service.' },
  { q:'Quel est l’objectif d’un message radio structuré ?', answers:['Transmettre une information claire et exploitable','Parler le plus longtemps possible','Éviter de donner sa localisation'], correct:0, explain:'Une transmission concise, organisée et actualisée facilite la coordination.' },
  { q:'Face à un danger évolutif sur intervention, quelle attitude adopter ?', answers:['Poursuivre sans rendre compte','S’adapter, se mettre en sécurité et rendre compte','Attendre la fin de l’intervention'], correct:1, explain:'La sécurité des intervenants reste une priorité. Respectez la chaîne de commandement et les procédures locales.' }
];

const nav: {label:Page; icon:any}[] = [
  {label:'Accueil',icon:Home},{label:'Fiches',icon:BookOpen},{label:'Outils',icon:Wrench},{label:'Quiz',icon:Target},{label:'Favoris',icon:Bookmark}
];

function App() {
  const [page,setPage] = useState<Page>('Accueil');
  const [query,setQuery] = useState('');
  const [category,setCategory] = useState('TOUT');
  const [favorites,setFavorites] = useState<string[]>(() => JSON.parse(localStorage.getItem('binome-favs') || '[]'));
  const [opened,setOpened] = useState<Sheet|null>(null);
  const [quizIndex,setQuizIndex] = useState(0);
  const [answer,setAnswer] = useState<number|null>(null);
  const [pulse,setPulse] = useState<number[]>([]);
  const [started,setStarted] = useState<number|null>(null);
  const [menuOpen,setMenuOpen] = useState(false);

  const toggleFav = (id:string) => {
    const next = favorites.includes(id) ? favorites.filter(x=>x!==id) : [...favorites,id];
    setFavorites(next); localStorage.setItem('binome-favs',JSON.stringify(next));
  };
  const filtered = useMemo(() => sheets.filter(s =>
    (category==='TOUT' || s.category===category) &&
    (page!=='Favoris' || favorites.includes(s.id)) &&
    `${s.title} ${s.summary} ${s.category}`.toLowerCase().includes(query.toLowerCase())
  ),[category,query,page,favorites]);

  const go = (p:Page) => { setPage(p); setOpened(null); setMenuOpen(false); setQuery(''); setCategory('TOUT'); };
  const currentQuestion = questions[quizIndex % questions.length];
  const bpm = started && pulse.length > 1 ? Math.round((pulse.length-1)*60000/(pulse[pulse.length-1]-pulse[0])) : null;
  const pulseTap = () => {
    const now=Date.now();
    if (started && now-started>15000) { setPulse([now]); setStarted(now); return; }
    if (!started) setStarted(now);
    setPulse(prev=>[...prev,now]);
  };

  return <div className="app-shell">
    <aside className={`sidebar ${menuOpen?'open':''}`}>
      <div className="brand"><div className="brand-mark"><Shield size={25}/><span>✚</span></div><div><b>BINÔME</b><small>VOTRE ALLIÉ À CHAQUE INTERVENTION</small></div></div>
      <div className="side-label">ESPACE OPÉRATIONNEL</div>
      {nav.map(({label,icon:Icon})=><button key={label} className={`nav-item ${page===label?'active':''}`} onClick={()=>go(label)}><Icon size={18}/>{label}<ChevronRight size={15} className="nav-arrow"/></button>)}
      <div className="sidebar-bottom"><div className="offline"><span className="online-dot"/> Base locale active</div><small>VERSION DE DÉMARRAGE · 0.1.0</small></div>
    </aside>

    <main className="main">
      <header className="topbar">
        <button className="mobile-menu icon-btn" onClick={()=>setMenuOpen(!menuOpen)}><Menu/></button>
        <div className="crumb">BINÔME <span>/</span> {page.toUpperCase()}</div>
        <div className="top-actions"><span className="status"><i/> Mode préparation</span><button className="icon-btn" onClick={()=>go('Favoris')} aria-label="Favoris"><Bookmark size={18}/></button></div>
      </header>

      {opened ? <section className="content detail-view">
        <button className="back-link" onClick={()=>setOpened(null)}>← Retour aux fiches</button>
        <div className="detail-head"><div><span className="eyebrow">{opened.category}</span><h1>{opened.title}</h1><p>{opened.summary}</p></div><button className="save-btn" onClick={()=>toggleFav(opened.id)}>{favorites.includes(opened.id)?<BookmarkCheck/>:<Bookmark/>}</button></div>
        <div className="detail-card"><div className="card-kicker"><ClipboardList size={16}/> POINTS CLÉS</div><ol>{opened.body.map((line,i)=><li key={i}>{line}</li>)}</ol></div>
        <div className="notice"><Info size={18}/><p><b>Information de formation.</b> Cette fiche est un aide-mémoire général. Elle ne remplace ni les référentiels, ni les protocoles, ni les ordres opérationnels de votre SDIS. Faites valider les contenus avant tout usage opérationnel.</p></div>
      </section> : <>
      {page==='Accueil' && <section className="content">
        <div className="hero"><div className="hero-copy"><span className="eyebrow red">L’ESSENTIEL, À PORTÉE DE MAIN</span><h1>Votre binôme<br/><em>vous accompagne.</em></h1><p>Les bons repères, les outils utiles et l’entraînement au même endroit.</p><button className="primary-btn" onClick={()=>go('Fiches')}>Explorer les fiches <ArrowRight size={17}/></button></div><div className="hero-emblem"><div className="emblem-ring"><Shield size={82} strokeWidth={1.2}/><span>✚</span></div><small>PRÉPARER · AGIR · PROGRESSER</small></div><div className="hero-glow"/></div>
        <div className="section-title"><div><span className="eyebrow">ACCÈS RAPIDE</span><h2>Que recherchez-vous ?</h2></div></div>
        <div className="quick-grid">
          <button className="quick-card" onClick={()=>go('Fiches')}><div className="quick-icon red-bg"><BookOpen/></div><b>Fiches mémo</b><span>Repères par spécialité</span><ArrowRight/></button>
          <button className="quick-card" onClick={()=>go('Outils')}><div className="quick-icon"><Wrench/></div><b>Outils pratiques</b><span>Calculateurs & chronos</span><ArrowRight/></button>
          <button className="quick-card" onClick={()=>go('Quiz')}><div className="quick-icon"><Target/></div><b>Entraînement</b><span>Testez vos connaissances</span><ArrowRight/></button>
        </div>
        <div className="section-title"><div><span className="eyebrow">À DÉCOUVRIR</span><h2>Fiches récentes</h2></div><button className="text-link" onClick={()=>go('Fiches')}>Tout voir <ArrowRight size={15}/></button></div>
        <div className="sheet-list">{sheets.slice(0,3).map(s=><SheetRow key={s.id} sheet={s} onOpen={setOpened} saved={favorites.includes(s.id)} onSave={toggleFav}/>)}</div>
      </section>}

      {(page==='Fiches'||page==='Favoris') && <section className="content">
        <div className="page-heading"><span className="eyebrow">BASE DE CONNAISSANCES</span><h1>{page==='Favoris'?'Vos favoris':'Fiches mémo'}</h1><p>Retrouvez rapidement les repères classés par domaine.</p></div>
        <div className="search-wrap"><Search size={18}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Rechercher une fiche, un thème…"/>{query&&<button onClick={()=>setQuery('')}><X size={16}/></button>}</div>
        {page==='Fiches'&&<div className="chips">{['TOUT','SUAP','INCENDIE','SECOURS ROUTIER','RADIO'].map(c=><button key={c} className={category===c?'selected':''} onClick={()=>setCategory(c)}>{c}</button>)}</div>}
        <div className="result-count">{filtered.length} FICHE{filtered.length>1?'S':''}</div>
        <div className="sheet-list">{filtered.map(s=><SheetRow key={s.id} sheet={s} onOpen={setOpened} saved={favorites.includes(s.id)} onSave={toggleFav}/>)}
          {filtered.length===0&&<div className="empty"><Bookmark size={26}/><b>Aucun résultat</b><span>Essayez un autre mot-clé ou une autre catégorie.</span></div>}
        </div>
      </section>}

      {page==='Outils' && <section className="content">
        <div className="page-heading"><span className="eyebrow">BOÎTE À OUTILS</span><h1>Outils pratiques</h1><p>Des fonctions simples pour s’entraîner et préparer ses interventions.</p></div>
        <div className="tool-grid">
          <div className="tool-card"><div className="tool-title"><div className="quick-icon red-bg"><HeartPulse/></div><div><b>Compteur de pouls</b><span>Appuyez à chaque battement</span></div></div><div className="bpm-display"><strong>{bpm??'—'}</strong><span>BPM estimés</span></div><button className="primary-btn wide" onClick={pulseTap}> <Activity size={18}/> {started?'BATTEMENT':'DÉMARRER'}</button><div className="tool-foot">{pulse.length} appui(s) enregistré(s) <button onClick={()=>{setPulse([]);setStarted(null)}}>Réinitialiser</button></div></div>
          <div className="tool-card"><div className="tool-title"><div className="quick-icon"><Gauge/></div><div><b>Convertisseur de temps</b><span>Minutes et secondes</span></div></div><TimeConverter/></div>
          <div className="tool-card muted-tool"><div className="tool-title"><div className="quick-icon"><Flame/></div><div><b>Calculateur de pertes de charge</b><span>Prévu dans une prochaine version</span></div></div><span className="coming">BIENTÔT DISPONIBLE</span></div>
        </div>
        <div className="notice"><Info size={18}/><p>Les outils sont des aides au calcul et à l’entraînement. Vérifiez toujours les résultats et appliquez les procédures validées par votre SDIS.</p></div>
      </section>}

      {page==='Quiz' && <section className="content quiz-content">
        <div className="page-heading"><span className="eyebrow">ENTRAÎNEMENT</span><h1>Le quiz BINÔME</h1><p>Quelques questions pour entretenir vos connaissances.</p></div>
        <div className="quiz-card"><div className="quiz-top"><span>QUESTION {(quizIndex%questions.length)+1} / {questions.length}</span><span className="quiz-pill">GÉNÉRAL</span></div><div className="progress"><i style={{width:`${((quizIndex%questions.length)+1)/questions.length*100}%`}}/></div><h2>{currentQuestion.q}</h2><div className="answers">{currentQuestion.answers.map((a,i)=><button key={i} disabled={answer!==null} className={`answer ${answer===i?'chosen':''} ${answer!==null&&i===currentQuestion.correct?'correct':''}`} onClick={()=>setAnswer(i)}><span>{String.fromCharCode(65+i)}</span>{a}{answer!==null&&i===currentQuestion.correct&&<Check size={18}/>}</button>)}</div>
          {answer!==null&&<div className={`explanation ${answer===currentQuestion.correct?'good':''}`}><b>{answer===currentQuestion.correct?'Bonne réponse':'À revoir'}</b><p>{currentQuestion.explain}</p></div>}
          <button className="primary-btn wide" disabled={answer===null} onClick={()=>{setQuizIndex(x=>x+1);setAnswer(null)}}>Question suivante <ArrowRight size={17}/></button>
        </div>
      </section>}
      </>}
      <footer><span>© 2027 BINÔME</span><span>Une base de travail indépendante — non affiliée à un SDIS.</span></footer>
    </main>
  </div>;
}

function SheetRow({sheet,onOpen,saved,onSave}:{sheet:Sheet;onOpen:(s:Sheet)=>void;saved:boolean;onSave:(id:string)=>void}) {
  return <div className="sheet-row"><button className="sheet-main" onClick={()=>onOpen(sheet)}><div className="sheet-icon"><BookOpen size={19}/></div><div className="sheet-info"><span>{sheet.category} · {sheet.tag}</span><b>{sheet.title}</b><small>{sheet.summary}</small></div><ChevronRight size={18}/></button><button className="row-save" onClick={()=>onSave(sheet.id)} aria-label="Ajouter aux favoris">{saved?<BookmarkCheck size={18}/>:<Bookmark size={18}/>}</button></div>;
}
function TimeConverter(){
  const [minutes,setMinutes]=useState(''); const [seconds,setSeconds]=useState('');
  const total=(Number(minutes)||0)*60+(Number(seconds)||0);
  return <><div className="time-inputs"><label>Minutes<input type="number" min="0" value={minutes} onChange={e=>setMinutes(e.target.value)} placeholder="0"/></label><label>Secondes<input type="number" min="0" max="59" value={seconds} onChange={e=>setSeconds(e.target.value)} placeholder="0"/></label></div><div className="converted"><span>Total</span><b>{total} secondes</b></div></>;
}
export default App;
