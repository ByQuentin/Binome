import { useEffect, useState, type FormEvent } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { BookOpen, ClipboardList, Users, Plus, Save, Trash2, ArrowLeft, Shield } from 'lucide-react';

type AppRole = 'admin' | 'editeur' | 'vip' | 'pompier' | 'association' | 'civil';
type Sheet = { id:string; category:string; kind:'Révision'|'Formation'|'Urgence'|null; title:string; summary:string; body:string[]; tag:string; source:string|null; sort_order:number };
type Question = { id:string; category:string; question:string; answers:string[]; correct_index:number; explanation:string; sort_order:number };
type Member = { id:string; email:string|null; display_name:string|null; role:AppRole; organization_name:string|null; created_at:string };
type Props = { supabase:SupabaseClient; isAdmin:boolean; currentUserId:string; onContentChanged:()=>Promise<void> };
const roleLabels:Record<AppRole,string> = {admin:'Admin',editeur:'Éditeur',vip:'VIP',pompier:'Pompier',association:'Association',civil:'Civil'};
const sheetCategories = ['SUAP','INCENDIE','FEUX ESPACES NATURELS','SECOURS ROUTIER','INONDATION','ÉLECTRICITÉ','COMMANDEMENT'];
const quizCategories = ['SUAP','INCENDIE','SECOURS ROUTIER','DIV','CHEF D’ÉQUIPE','CHEF D’AGRÈS'];
const emptySheet = ():Sheet => ({id:'',category:'SUAP',kind:'Urgence',title:'',summary:'',body:[],tag:'',source:'',sort_order:0});
const emptyQuestion = ():Question => ({id:'',category:'SUAP',question:'',answers:['','',''],correct_index:0,explanation:'',sort_order:0});

export default function EditorPanel({supabase,isAdmin,currentUserId,onContentChanged}:Props) {
  const [tab,setTab] = useState<'Fiches'|'Quiz'|'Membres'>('Fiches');
  const [sheets,setSheets] = useState<Sheet[]>([]);
  const [questions,setQuestions] = useState<Question[]>([]);
  const [members,setMembers] = useState<Member[]>([]);
  const [sheetDraft,setSheetDraft] = useState<Sheet>(emptySheet());
  const [questionDraft,setQuestionDraft] = useState<Question>(emptyQuestion());
  const [memberDraft,setMemberDraft] = useState<Member|null>(null);
  const [selectedSheet,setSelectedSheet] = useState<string|null>(null);
  const [selectedQuestion,setSelectedQuestion] = useState<string|null>(null);
  const [selectedMember,setSelectedMember] = useState<string|null>(null);
  const [search,setSearch] = useState('');
  const [busy,setBusy] = useState(false);
  const [message,setMessage] = useState('');
  const [error,setError] = useState('');

  const loadData = async () => {
    setError('');
    const [s,q,m] = await Promise.all([
      supabase.from('content_sheets').select('*').order('sort_order').order('title'),
      supabase.from('quiz_questions').select('*').order('sort_order'),
      supabase.from('profiles').select('id,email,display_name,role,organization_name,created_at').order('created_at',{ascending:false})
    ]);
    if(s.error) setError('Chargement des fiches impossible : '+s.error.message);
    else setSheets((s.data??[]) as Sheet[]);
    if(q.error) setError('Chargement des quiz impossible : '+q.error.message);
    else setQuestions((q.data??[]).map((row:any)=>({...row,answers:Array.isArray(row.answers)?row.answers:[]})) as Question[]);
    if(m.error) setError('Chargement des membres impossible : '+m.error.message);
    else setMembers((m.data??[]) as Member[]);
  };
  useEffect(()=>{void loadData();},[]);

  const saveSheet = async (event:FormEvent) => {
    event.preventDefault();
    if(!sheetDraft.title.trim() || !sheetDraft.category.trim() || !sheetDraft.body.length) {setError('Renseignez le titre, la catégorie et au moins une étape.');return;}
    setBusy(true);setError('');setMessage('');
    const id=sheetDraft.id || 'fiche-'+Date.now().toString(36);
    const row={...sheetDraft,id,title:sheetDraft.title.trim(),summary:sheetDraft.summary.trim(),body:sheetDraft.body,source:sheetDraft.source?.trim()||null,updated_by:currentUserId,updated_at:new Date().toISOString(),sort_order:selectedSheet?sheetDraft.sort_order:sheets.length};
    const {error:e}=await supabase.from('content_sheets').upsert(row);
    setBusy(false);
    if(e){setError(e.message);return;}
    setMessage('Fiche enregistrée.');setSelectedSheet(id);await loadData();await onContentChanged();
  };
  const deleteSheet = async (id:string) => {
    if(!window.confirm('Supprimer définitivement cette fiche ?')) return;
    setBusy(true);const {error:e}=await supabase.from('content_sheets').delete().eq('id',id);setBusy(false);
    if(e){setError(e.message);return;}setSelectedSheet(null);setSheetDraft(emptySheet());setMessage('Fiche supprimée.');await loadData();await onContentChanged();
  };
  const saveQuestion = async (event:FormEvent) => {
    event.preventDefault();
    const rawAnswers=questionDraft.answers.map(a=>a.trim());
    const answers=rawAnswers.filter(Boolean);
    const correctIndex=rawAnswers.slice(0,questionDraft.correct_index).filter(Boolean).length;
    if(!questionDraft.question.trim()||answers.length<2||!rawAnswers[questionDraft.correct_index]||!rawAnswers[questionDraft.correct_index].trim()){setError('Une question doit contenir au moins deux réponses et une bonne réponse valide.');return;}
    setBusy(true);setError('');setMessage('');
    const id=questionDraft.id||'quiz-'+Date.now().toString(36);
    const row={id,category:questionDraft.category,question:questionDraft.question.trim(),answers,correct_index:correctIndex,explanation:questionDraft.explanation.trim(),sort_order:selectedQuestion?questionDraft.sort_order:questions.length,updated_by:currentUserId,updated_at:new Date().toISOString()};
    const {error:e}=await supabase.from('quiz_questions').upsert(row);
    setBusy(false);if(e){setError(e.message);return;}
    setMessage('Question enregistrée.');setSelectedQuestion(id);await loadData();await onContentChanged();
  };
  const deleteQuestion = async (id:string) => {
    if(!window.confirm('Supprimer définitivement cette question ?')) return;
    setBusy(true);const {error:e}=await supabase.from('quiz_questions').delete().eq('id',id);setBusy(false);
    if(e){setError(e.message);return;}setSelectedQuestion(null);setQuestionDraft(emptyQuestion());setMessage('Question supprimée.');await loadData();await onContentChanged();
  };
  const saveMember = async (event:FormEvent) => {
    event.preventDefault();if(!memberDraft)return;
    if(memberDraft.role==='association'&&!memberDraft.organization_name?.trim()){setError('Le nom de l’association est obligatoire.');return;}
    setBusy(true);setError('');setMessage('');
    const update:any={display_name:memberDraft.display_name?.trim()||null,organization_name:memberDraft.role==='association'?memberDraft.organization_name?.trim()||null:null};
    if(isAdmin) update.role=memberDraft.role;
    const {error:e}=await supabase.from('profiles').update(update).eq('id',memberDraft.id);
    setBusy(false);if(e){setError(e.message);return;}
    setMessage(isAdmin?'Membre mis à jour.':'Informations du membre mises à jour.');await loadData();
  };

  const selectSheet = (s:Sheet) => {setSelectedSheet(s.id);setSheetDraft({...s,body:[...s.body]});setError('');setMessage('');};
  const selectQuestion = (q:Question) => {setSelectedQuestion(q.id);setQuestionDraft({...q,answers:[...q.answers]});setError('');setMessage('');};
  const selectMember = (m:Member) => {setSelectedMember(m.id);setMemberDraft({...m});setError('');setMessage('');};

  return <section className="content editor-content">
    <div className="page-heading"><span className="eyebrow red">ADMINISTRATION BINÔME</span><h1>Espace édition</h1><p>Gérez les fiches, les quiz et les membres de la communauté.</p></div>
    <div className="editor-tabs">
      <button className={tab==='Fiches'?'active':''} onClick={()=>{setTab('Fiches');setError('');setMessage('');}}><BookOpen size={17}/> Fiches</button>
      <button className={tab==='Quiz'?'active':''} onClick={()=>{setTab('Quiz');setError('');setMessage('');}}><ClipboardList size={17}/> Quiz</button>
      <button className={tab==='Membres'?'active':''} onClick={()=>{setTab('Membres');setError('');setMessage('');}}><Users size={17}/> Membres <span>{members.length}</span></button>
    </div>
    {error&&<div className="editor-alert error">{error}</div>}{message&&<div className="editor-alert success">{message}</div>}
    {tab==='Fiches'&&<div className="editor-layout">
      <div className="editor-list-panel"><div className="editor-panel-head"><b>Toutes les fiches</b><button className="editor-add" onClick={()=>{setSelectedSheet(null);setSheetDraft(emptySheet());setError('');setMessage('');}}><Plus size={16}/> Nouvelle</button></div><input className="editor-search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Rechercher…"/><div className="editor-items">{sheets.filter(s=>(s.title+' '+s.category).toLowerCase().includes(search.toLowerCase())).map(s=><button key={s.id} className={selectedSheet===s.id?'selected':''} onClick={()=>selectSheet(s)}><span><b>{s.title}</b><small>{s.category}{s.kind?' · '+s.kind:''}</small></span><span>›</span></button>)}</div></div>
      <form className="editor-form" onSubmit={saveSheet}><div className="editor-form-head"><div><span className="eyebrow">CONTENU</span><h2>{selectedSheet?'Modifier la fiche':'Créer une fiche'}</h2></div>{selectedSheet&&<button type="button" className="editor-delete" onClick={()=>void deleteSheet(selectedSheet)} disabled={busy}><Trash2 size={16}/></button>}</div>
        <label>Catégorie<input required value={sheetDraft.category} onChange={e=>setSheetDraft({...sheetDraft,category:e.target.value.toUpperCase()})} list="editor-categories"/><datalist id="editor-categories">{sheetCategories.map(c=><option key={c} value={c}/>)}</datalist></label>
        <label>Type de fiche<select value={sheetDraft.kind??''} onChange={e=>setSheetDraft({...sheetDraft,kind:(e.target.value||null) as Sheet['kind']})}><option value="">Fiche classique</option><option value="Révision">Révision</option><option value="Formation">Formation</option><option value="Urgence">Urgence</option></select></label>
        <label>Titre<input required value={sheetDraft.title} onChange={e=>setSheetDraft({...sheetDraft,title:e.target.value})}/></label>
        <label>Résumé<input value={sheetDraft.summary} onChange={e=>setSheetDraft({...sheetDraft,summary:e.target.value})}/></label>
        <div className="editor-two-cols"><label>Étiquette<input value={sheetDraft.tag} onChange={e=>setSheetDraft({...sheetDraft,tag:e.target.value})}/></label><label>Ordre<input type="number" value={sheetDraft.sort_order} onChange={e=>setSheetDraft({...sheetDraft,sort_order:Number(e.target.value)})}/></label></div>
        <label>Étapes / contenu <small>Une ligne = une étape</small><textarea rows={9} required value={sheetDraft.body.join('\n')} onChange={e=>setSheetDraft({...sheetDraft,body:e.target.value.split('\n').map(x=>x.trim()).filter(Boolean)})}/></label>
        <label>Référence / source<input value={sheetDraft.source??''} onChange={e=>setSheetDraft({...sheetDraft,source:e.target.value})}/></label>
        <button className="primary-btn wide" disabled={busy}><Save size={16}/> {busy?'Enregistrement…':'Enregistrer la fiche'}</button>
      </form>
    </div>}
    {tab==='Quiz'&&<div className="editor-layout">
      <div className="editor-list-panel"><div className="editor-panel-head"><b>Toutes les questions</b><button className="editor-add" onClick={()=>{setSelectedQuestion(null);setQuestionDraft(emptyQuestion());setError('');setMessage('');}}><Plus size={16}/> Nouvelle</button></div><input className="editor-search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Rechercher…"/><div className="editor-items">{questions.filter(q=>(q.question+' '+q.category).toLowerCase().includes(search.toLowerCase())).map(q=><button key={q.id} className={selectedQuestion===q.id?'selected':''} onClick={()=>selectQuestion(q)}><span><b>{q.question}</b><small>{q.category}</small></span><span>›</span></button>)}</div></div>
      <form className="editor-form" onSubmit={saveQuestion}><div className="editor-form-head"><div><span className="eyebrow">ENTRAÎNEMENT</span><h2>{selectedQuestion?'Modifier la question':'Créer une question'}</h2></div>{selectedQuestion&&<button type="button" className="editor-delete" onClick={()=>void deleteQuestion(selectedQuestion)} disabled={busy}><Trash2 size={16}/></button>}</div>
        <label>Catégorie<input required value={questionDraft.category} onChange={e=>setQuestionDraft({...questionDraft,category:e.target.value.toUpperCase()})} list="quiz-categories"/><datalist id="quiz-categories">{quizCategories.map(c=><option key={c} value={c}/>)}</datalist></label>
        <label>Question<textarea required rows={3} value={questionDraft.question} onChange={e=>setQuestionDraft({...questionDraft,question:e.target.value})}/></label>
        <label>Réponses <small>Une réponse par ligne</small><textarea required rows={5} value={questionDraft.answers.join('\n')} onChange={e=>setQuestionDraft({...questionDraft,answers:e.target.value.split('\n')})}/></label>
        <label>Numéro de la bonne réponse<select value={questionDraft.correct_index} onChange={e=>setQuestionDraft({...questionDraft,correct_index:Number(e.target.value)})}>{questionDraft.answers.map((a,i)=><option key={i} value={i}>{String.fromCharCode(65+i)} — {a||'Réponse '+(i+1)}</option>)}</select></label>
        <label>Explication<textarea rows={3} value={questionDraft.explanation} onChange={e=>setQuestionDraft({...questionDraft,explanation:e.target.value})}/></label>
        <label>Ordre d’affichage<input type="number" value={questionDraft.sort_order} onChange={e=>setQuestionDraft({...questionDraft,sort_order:Number(e.target.value)})}/></label>
        <button className="primary-btn wide" disabled={busy}><Save size={16}/> {busy?'Enregistrement…':'Enregistrer la question'}</button>
      </form>
    </div>}
    {tab==='Membres'&&<div className="editor-layout members-editor">
      <div className="editor-list-panel"><div className="editor-panel-head"><b>Comptes membres</b><span>{members.length} compte(s)</span></div><input className="editor-search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Nom ou e-mail…"/><div className="editor-items">{members.filter(m=>(m.email+' '+m.display_name+' '+m.role).toLowerCase().includes(search.toLowerCase())).map(m=><button key={m.id} className={selectedMember===m.id?'selected':''} onClick={()=>selectMember(m)}><span><b>{m.display_name||'Sans nom'}</b><small>{m.email||m.id}</small></span><em>{roleLabels[m.role]}</em></button>)}</div></div>
      <form className="editor-form" onSubmit={saveMember}>{memberDraft?<><div className="editor-form-head"><div><span className="eyebrow">COMPTE MEMBRE</span><h2>Modifier le membre</h2></div><Shield size={22}/></div><label>Adresse e-mail<input value={memberDraft.email??''} readOnly/></label><label>Nom affiché<input value={memberDraft.display_name??''} maxLength={80} onChange={e=>setMemberDraft({...memberDraft,display_name:e.target.value})}/></label><label>Statut {isAdmin?<select value={memberDraft.role} onChange={e=>setMemberDraft({...memberDraft,role:e.target.value as AppRole})}><option value="civil">Civil</option><option value="pompier">Pompier</option><option value="association">Association</option><option value="vip">VIP</option><option value="editeur">Éditeur</option><option value="admin">Admin</option></select>:<input value={roleLabels[memberDraft.role]} readOnly/>}</label>{memberDraft.role==='association'&&<label>Nom de l’association<input required value={memberDraft.organization_name??''} onChange={e=>setMemberDraft({...memberDraft,organization_name:e.target.value})}/></label>}<p className="editor-permission-note">{isAdmin?'Vous pouvez modifier le statut de ce membre.':'Vous pouvez modifier ses informations, mais seul un administrateur peut changer son statut.'}</p><button className="primary-btn wide" disabled={busy}><Save size={16}/> {busy?'Enregistrement…':'Enregistrer le membre'}</button></>:<div className="editor-empty"><Users size={28}/><b>Sélectionnez un membre</b><span>Choisissez un compte dans la liste pour modifier ses informations.</span></div>}</form>
    </div>}
  </section>;
}
