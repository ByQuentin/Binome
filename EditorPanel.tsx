import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { BookOpen, ClipboardList, Users, Plus, Save, Trash2, Shield, Search, FileText, Tag, Eye, Pencil, ExternalLink, Layers, CheckCircle2, Bold, Italic, Heading2, Heading3, List, ListOrdered, Quote, MinusCircle, UserRound, Mail, CalendarDays, ShieldCheck, Award, Flag, ChevronRight } from 'lucide-react';
import SheetContent from './SheetContent';

type AppRole = 'admin' | 'editeur' | 'vip' | 'pompier' | 'civil';
type Sheet = { id:string; category:string; subcategory:string|null; kind:'Révision'|'Formation'|'Urgence'|null; title:string; summary:string; body:string[]; tag:string; source:string|null; sort_order:number };
type Question = { id:string; category:string; question:string; answers:string[]; correct_index:number; explanation:string; sort_order:number };
type Member = { id:string; email:string|null; display_name:string|null; role:AppRole; organization_name:string|null; created_at:string };
type ReportStatus = 'En attente'|'Pris en compte'|'Besoin assistance'|'Non résolu'|'Pas un bug'|'Résolu';
type ReportFolder = ReportStatus|'Tous';
const reportFolders:ReportFolder[] = ['En attente','Pris en compte','Besoin assistance','Non résolu','Pas un bug','Résolu','Tous'];
type Report = {id:string;user_id:string|null;category:string;subject:string;message:string;page_path:string|null;status:ReportStatus;admin_note:string|null;created_at:string;updated_at:string};
type Props = { supabase:SupabaseClient; isAdmin:boolean; currentUserId:string; onContentChanged:()=>Promise<void>; initialSheetId?:string|null; onInitialSheetHandled:()=>void; onOpenReportPage:(path:string)=>void; onEditReportSheet:(path:string)=>void };
const roleLabels:Record<AppRole,string> = {admin:'Admin',editeur:'Éditeur',vip:'VIP',pompier:'Pompier',civil:'Civil'};
const sheetCategories = ['SUAP','AUTRE','COMMANDEMENT'];
const sheetSubcategories:Record<string,string[]> = {SUAP:['Conscience','Ventilation','Circulation'],AUTRE:['Incendie','Secours routier','Feux espaces naturels','Inondation','Électricité','Divers']};
const quizCategories = ['SUAP','INCENDIE','SECOURS ROUTIER','DIV','CHEF D’ÉQUIPE','CHEF D’AGRÈS'].sort((a,b)=>a.localeCompare(b,'fr'));
const emptySheet = ():Sheet => ({id:'',category:'SUAP',subcategory:'',kind:'Urgence',title:'',summary:'',body:[],tag:'',source:'',sort_order:0});
const emptyQuestion = ():Question => ({id:'',category:'SUAP',question:'',answers:['','','',''],correct_index:0,explanation:'',sort_order:0});
const routeSlug = (value:string) => value.normalize('NFD').split('').filter(char=>{const code=char.charCodeAt(0);return code<768||code>879;}).join('').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const sheetRouteSlug = (sheet:Sheet) => { const routeCategory=sheet.category==='AUTRE'?(({'Incendie':'INCENDIE','Secours routier':'SECOURS ROUTIER','Feux espaces naturels':'FEUX ESPACES NATURELS','Inondation':'INONDATION','Électricité':'ÉLECTRICITÉ'} as Record<string,string>)[sheet.subcategory??'']??'DIV'):sheet.category; return `${routeSlug(routeCategory)}/${routeSlug(sheet.title)}-${routeSlug(sheet.kind??'fiche')}`; };

export default function EditorPanel({supabase,isAdmin,currentUserId,onContentChanged,initialSheetId,onInitialSheetHandled,onOpenReportPage,onEditReportSheet}:Props) {
  const [tab,setTab] = useState<'Fiches'|'Quiz'|'Membres'|'Signalements'>('Fiches');
  const [sheets,setSheets] = useState<Sheet[]>([]);
  const [questions,setQuestions] = useState<Question[]>([]);
  const [members,setMembers] = useState<Member[]>([]);
  const [reports,setReports] = useState<Report[]>([]);
  const [selectedReport,setSelectedReport] = useState<string|null>(null);
  const [reportFolder,setReportFolder] = useState<ReportFolder>('En attente');
  const [reportNote,setReportNote] = useState('');
  const [sheetDraft,setSheetDraft] = useState<Sheet>(emptySheet());
  const [questionDraft,setQuestionDraft] = useState<Question>(emptyQuestion());
  const [memberDraft,setMemberDraft] = useState<Member|null>(null);
  const [memberPoints,setMemberPoints] = useState<number|null>(null);
  const [pointsToRemove,setPointsToRemove] = useState('');
  const [pointsReason,setPointsReason] = useState('');
  const [selectedSheet,setSelectedSheet] = useState<string|null>(null);
  const [selectedQuestion,setSelectedQuestion] = useState<string|null>(null);
  const [selectedMember,setSelectedMember] = useState<string|null>(null);
  const [search,setSearch] = useState('');
  const [categoryFilter,setCategoryFilter] = useState('Toutes');
  const [subcategoryFilter,setSubcategoryFilter] = useState('Toutes');
  const [questionCategoryFilter,setQuestionCategoryFilter] = useState('Toutes');
  const [previewContent,setPreviewContent] = useState(false);
  const bodyInputRef = useRef<HTMLTextAreaElement>(null);
  const insertFormatting = (before:string,after='') => {
    const input=bodyInputRef.current;
    if(!input)return;
    const start=input.selectionStart;
    const end=input.selectionEnd;
    const value=sheetDraft.body.join('\n\n');
    const selected=value.slice(start,end);
    const hasSelection=end>start;
    const replacement=hasSelection?before+selected+after:before+after;
    const next=value.slice(0,start)+replacement+value.slice(end);
    setSheetDraft({...sheetDraft,body:next.split(/\n\s*\n/).map(x=>x.trim()).filter(Boolean)});
    requestAnimationFrame(()=>{input.focus();const cursor=hasSelection?start+replacement.length:start+before.length;input.setSelectionRange(cursor,cursor);});
  };
  const [busy,setBusy] = useState(false);
  const [message,setMessage] = useState('');
  const [error,setError] = useState('');

  const loadData = async () => {
    setError('');
    const [s,q,m,r] = await Promise.all([
      supabase.from('content_sheets').select('*').order('title',{ascending:true}),
      supabase.rpc('get_editor_quiz_questions'),
      supabase.from('profiles').select('id,email,display_name,role,organization_name,created_at').order('created_at',{ascending:false}),
      supabase.from('user_reports').select('*').order('created_at',{ascending:false})
    ]);
    if(s.error) setError('Chargement des fiches impossible : '+s.error.message);
    else setSheets((s.data??[]) as Sheet[]);
    if(q.error) setError('Chargement des quiz impossible : '+q.error.message);
    else setQuestions((q.data??[]).map((row:any)=>({...row,answers:Array.isArray(row.answers)?row.answers:[]})).sort((a:any,b:any)=>a.category.localeCompare(b.category,'fr')||a.question.localeCompare(b.question,'fr')) as Question[]);
    if(m.error) setError('Chargement des membres impossible : '+m.error.message);
    else setMembers((m.data??[]) as Member[]);
    if(r.error) setError('Chargement des signalements impossible : '+r.error.message);
    else setReports((r.data??[]) as Report[]);
  };
  useEffect(()=>{void loadData();},[]);

  const saveSheet = async (event:FormEvent) => {
    event.preventDefault();
    if(!sheetDraft.title.trim() || !sheetDraft.category.trim() || !sheetDraft.body.some(part=>part.trim())) {setError('Renseignez le titre, la catégorie et le contenu de la fiche.');return;}
    if(sheetDraft.category!=='COMMANDEMENT'&&!sheetDraft.subcategory) {setError('Choisissez une sous-catégorie pour cette fiche.');return;}
    setBusy(true);setError('');setMessage('');
    const id=sheetDraft.id || 'fiche-'+Date.now().toString(36);
    const row={...sheetDraft,id,subcategory:sheetDraft.category==='COMMANDEMENT'?null:sheetDraft.subcategory||null,title:sheetDraft.title.trim(),summary:sheetDraft.summary.trim(),body:sheetDraft.body,source:sheetDraft.source?.trim()||null,updated_by:currentUserId,updated_at:new Date().toISOString(),sort_order:selectedSheet?sheetDraft.sort_order:sheets.length};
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
    const answers=questionDraft.answers.map(a=>a.trim());
    if(!questionDraft.category.trim()||!questionDraft.question.trim()||answers.length!==4||answers.some(a=>!a)||questionDraft.correct_index<0||questionDraft.correct_index>3){setError('Renseignez la catégorie, la question et les quatre réponses, puis désignez la bonne réponse.');return;}
    setBusy(true);setError('');setMessage('');
    const id=questionDraft.id||'quiz-'+Date.now().toString(36);
    const sortedInCategory=[...questions.filter(q=>q.category===questionDraft.category&&q.id!==id),{id,question:questionDraft.question.trim()}].sort((a,b)=>a.question.localeCompare(b.question,'fr'));
    const sortOrder=sortedInCategory.findIndex(q=>q.id===id)+1;
    const row={id,category:questionDraft.category,question:questionDraft.question.trim(),answers,correct_index:questionDraft.correct_index,explanation:questionDraft.explanation.trim(),sort_order:sortOrder,updated_by:currentUserId,updated_at:new Date().toISOString()};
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
    setBusy(true);setError('');setMessage('');
    const update:any={display_name:memberDraft.display_name?.trim()||null,organization_name:null};
    if(isAdmin) update.role=memberDraft.role;
    const {error:e}=await supabase.from('profiles').update(update).eq('id',memberDraft.id);
    setBusy(false);if(e){setError(e.message);return;}
    setMessage(isAdmin?'Membre mis à jour.':'Informations du membre mises à jour.');await loadData();
  };

  const selectSheet = (s:Sheet) => {setSelectedSheet(s.id);setSheetDraft({...s,body:[...s.body]});setPreviewContent(false);setError('');setMessage('');};
  useEffect(()=>{
    if(!initialSheetId || !sheets.length) return;
    const target=sheets.find(sheet=>sheet.id===initialSheetId);
    if(target){setTab('Fiches');setSearch('');setCategoryFilter('Toutes');selectSheet(target);}
    else setError('La fiche associée à ce signalement est introuvable.');
    onInitialSheetHandled();
  },[initialSheetId,sheets]);
  const selectSheetGroup = (group:{variants:Sheet[]}) => {
    const chosen=group.variants.find(s=>s.kind==='Urgence')??group.variants.find(s=>s.kind==='Formation')??group.variants[0];
    if(chosen) selectSheet(chosen);
  };
  const switchSheetKind = (kind:'Formation'|'Urgence') => {
    const existing=sheets.find(s=>s.category===sheetDraft.category&&s.subcategory===sheetDraft.subcategory&&s.title===sheetDraft.title&&s.kind===kind);
    if(existing){selectSheet(existing);return;}
    setSelectedSheet(null);
    setSheetDraft({...sheetDraft,id:'',kind});
    setPreviewContent(false);
    setError('');
    setMessage('');
  };
  const selectQuestion = (q:Question) => {setSelectedQuestion(q.id);setQuestionDraft({...q,answers:[...q.answers]});setError('');setMessage('');};
  const selectMember = async (m:Member) => {
    setSelectedMember(m.id);setMemberDraft({...m});setError('');setMessage('');
    setMemberPoints(null);setPointsToRemove('');setPointsReason('');
    if(isAdmin && m.role!=='admin') {
      const {data,error:e}=await supabase.rpc('get_quiz_points',{p_user_id:m.id});
      if(e) setError('Impossible de charger les points : '+e.message);
      else setMemberPoints(Number(data??0));
    }
  };
  const updateReportStatus = async (id:string,status:Report['status']) => {
    const {error:e}=await supabase.from('user_reports').update({status,updated_at:new Date().toISOString()}).eq('id',id);
    if(e){setError('Impossible de modifier le statut : '+e.message);return;}
    setReports(current=>current.map(report=>report.id===id?{...report,status}:report));setReportFolder(status);setMessage('Statut du signalement mis à jour.');
  };
  const saveReportNote = async (id:string) => {
    const {error:e}=await supabase.from('user_reports').update({admin_note:reportNote.trim()||null,updated_at:new Date().toISOString()}).eq('id',id);
    if(e){setError('Impossible d’enregistrer la note : '+e.message);return;}
    setReports(current=>current.map(report=>report.id===id?{...report,admin_note:reportNote.trim()||null}:report));setMessage('Note interne enregistrée.');
  };
  const deleteReport = async (id:string) => {
    if(!isAdmin) return;
    if(!window.confirm('Supprimer définitivement ce signalement ? Cette action est irréversible.')) return;
    setBusy(true);setError('');setMessage('');
    const {data:deletedReports,error:e}=await supabase.from('user_reports').delete().eq('id',id).select('id');
    setBusy(false);
    if(e){setError('Impossible de supprimer le signalement : '+e.message);return;}
    if(!deletedReports||deletedReports.length===0){setError("Aucun signalement n’a été supprimé. Vérifiez que votre compte dispose bien du rôle Admin.");return;}
    setReports(current=>current.filter(report=>report.id!==id));
    setSelectedReport(null);setReportNote('');setMessage('Signalement supprimé définitivement.');
  };
  const removeMemberPoints = async () => {
    if(!memberDraft || !isAdmin || memberDraft.role==='admin') return;
    const amount=Number(pointsToRemove);
    if(!Number.isInteger(amount)||amount<=0){setError('Indiquez un nombre de points entier à retirer.');return;}
    if(!pointsReason.trim()){setError('Indiquez le motif du retrait.');return;}
    if(memberPoints!==null && amount>memberPoints){setError('Le retrait ne peut pas dépasser le solde actuel.');return;}
    if(!window.confirm('Retirer '+amount+' point(s) à '+(memberDraft.display_name||memberDraft.email||'ce membre')+' ?')) return;
    setBusy(true);setError('');setMessage('');
    const {data,error:e}=await supabase.rpc('admin_remove_quiz_points',{p_user_id:memberDraft.id,p_points:amount,p_reason:pointsReason.trim()});
    setBusy(false);
    if(e){setError(e.message);return;}
    setMemberPoints(Number(data??0));setPointsToRemove('');setPointsReason('');
    setMessage(amount+' point(s) retiré(s). Nouveau solde : '+Number(data??0)+' point(s).');
  };

  const sheetGroups = sheets.filter(s=>s.kind!=='Révision').reduce((groups,s)=>{
    const key=s.category+'::'+(s.subcategory??'')+'::'+s.title;
    const group=groups.find(item=>item.key===key);
    if(group) group.variants.push(s);
    else groups.push({key,title:s.title,category:s.category,subcategory:s.subcategory??null,summary:s.summary,variants:[s]});
    return groups;
  },[] as Array<{key:string;title:string;category:string;subcategory:string|null;summary:string;variants:Sheet[]}>).sort((a,b)=>a.title.localeCompare(b.title,'fr'));
  const filteredSheetGroups=sheetGroups.filter(group=>
    (group.title+' '+group.category+' '+(group.subcategory??'')+' '+group.summary).toLowerCase().includes(search.toLowerCase())&&
    (categoryFilter==='Toutes'||group.category===categoryFilter)&&
    (subcategoryFilter==='Toutes'||group.subcategory===subcategoryFilter)
  );
  const availableSheetSubcategories=categoryFilter==='Toutes'?[...new Set(sheetGroups.map(group=>group.subcategory).filter((value):value is string=>Boolean(value)))].sort((a,b)=>a.localeCompare(b,'fr')):(sheetSubcategories[categoryFilter]??[]);
  const availableQuizCategories=[...new Set([...quizCategories,...questions.map(q=>q.category)])].sort((a,b)=>a.localeCompare(b,'fr'));
  const filteredQuestions=questions.filter(q=>(q.question+' '+q.category).toLowerCase().includes(search.toLowerCase())&&(questionCategoryFilter==='Toutes'||q.category===questionCategoryFilter)).sort((a,b)=>a.category.localeCompare(b.category,'fr')||a.question.localeCompare(b.question,'fr'));
  const reportFolderCounts=reports.reduce((counts,report)=>{counts[report.status]=(counts[report.status]??0)+1;return counts;},{} as Record<ReportStatus,number>);
  const folderReports=reports.filter(report=>reportFolder==='Tous'||report.status===reportFolder);
  const filteredReports=folderReports.filter(r=>(r.subject+' '+r.category+' '+r.message+' '+r.status).toLowerCase().includes(search.toLowerCase()));
  const getReportedSheet=(report:Report):Sheet|null=>{
    if(report.category!=='Erreur de contenu'||!report.page_path) return null;
    try {
      const target=new URL(report.page_path,window.location.origin);
      if(target.origin!==window.location.origin) return null;
      const basePath=import.meta.env.BASE_URL.endsWith('/')?import.meta.env.BASE_URL.slice(0,-1):import.meta.env.BASE_URL;
      const pathname=basePath&&target.pathname.startsWith(basePath)?target.pathname.slice(basePath.length):target.pathname;
      const prefixes=['/fiches/','/intervention/suap/','/intervention/divers/','/intervention/commandement/'];
      const prefix=prefixes.find(value=>pathname.startsWith(value));
      const slug=prefix?pathname.slice(prefix.length):'';
      if(!slug) return null;
      return sheets.find(sheet=>sheetRouteSlug(sheet)===slug)??null;
    } catch { return null; }
  };

  return <section className="content editor-content">
    <div className="admin-heading"><div><span className="eyebrow red">BINÔME / ADMINISTRATION</span><h1>Centre d’administration</h1><p>Gérez les contenus et les accès de la communauté.</p></div><div className="admin-heading-mark"><Shield size={22}/><span>ZONE PRIVÉE</span></div></div>
    <div className="admin-overview"><div><span>FICHES</span><b>{sheetGroups.length}</b><small>Sujets disponibles</small></div><div><span>QUESTIONS</span><b>{questions.length}</b><small>Quiz disponibles</small></div><div><span>MEMBRES</span><b>{members.length}</b><small>Comptes enregistrés</small></div></div>
    <div className="editor-tabs">
      <button className={tab==='Fiches'?'active':''} onClick={()=>{setTab('Fiches');setError('');setMessage('');}}><BookOpen size={17}/> Fiches</button>
      <button className={tab==='Quiz'?'active':''} onClick={()=>{setTab('Quiz');setError('');setMessage('');}}><ClipboardList size={17}/> Quiz</button>
      <button className={tab==='Membres'?'active':''} onClick={()=>{setTab('Membres');setError('');setMessage('');}}><Users size={17}/> Membres <span>{members.length}</span></button>
      <button className={tab==='Signalements'?'active':''} onClick={()=>{setTab('Signalements');setError('');setMessage('');setSearch('');}}><Flag size={17}/> Signalements <span>{reports.filter(r=>r.status==='En attente').length}</span></button>
    </div>
    {error&&<div className="editor-alert error">{error}</div>}{message&&<div className="editor-alert success">{message}</div>}
    {tab==='Fiches'&&<div className="editor-layout">
      <div className="editor-list-panel editor-sheet-library"><div className="editor-panel-head"><div><span className="eyebrow">BIBLIOTHÈQUE</span><b>Toutes les fiches</b></div><button className="editor-add" onClick={()=>{setSelectedSheet(null);setSheetDraft(emptySheet());setPreviewContent(false);setError('');setMessage('');}}><Plus size={16}/> Nouvelle fiche</button></div><div className="editor-search-wrap"><Search size={16}/><input className="editor-search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Titre, mot-clé…"/></div><div className="editor-filter-label"><label>Catégorie<select value={categoryFilter} onChange={e=>{setCategoryFilter(e.target.value);setSubcategoryFilter('Toutes');}}><option value="Toutes">Toutes les catégories</option>{sheetCategories.map(c=><option key={c} value={c}>{c==='AUTRE'?'Autre':c}</option>)}</select></label><label>Sous-catégorie<select value={subcategoryFilter} onChange={e=>setSubcategoryFilter(e.target.value)}><option value="Toutes">Toutes les sous-catégories</option>{availableSheetSubcategories.map(value=><option key={value} value={value}>{value}</option>)}</select></label></div><div className="editor-list-count">{filteredSheetGroups.length} fiche(s) affichée(s) · tri alphabétique</div><div className="editor-items">{filteredSheetGroups.map(group=><button key={group.key} className={group.variants.some(s=>s.id===selectedSheet)||(!selectedSheet&&sheetDraft.title===group.title&&sheetDraft.category===group.category)?'selected':''} onClick={()=>selectSheetGroup(group)}><span className="editor-item-icon"><FileText size={16}/></span><span className="editor-item-copy"><b>{group.title}</b><small><Tag size={11}/>{group.category==='AUTRE'?'Autre':group.category}{group.subcategory?' · '+group.subcategory:''} · {group.variants.map(s=>s.kind||'Classique').join(' / ')}</small></span><span className="editor-item-arrow">›</span></button>)}</div></div>
      <form className="editor-form editor-sheet-editor" onSubmit={saveSheet}><div className="editor-form-head"><div><span className="eyebrow">{selectedSheet?'ÉDITION DU CONTENU':'NOUVEAU CONTENU'}</span><h2>{selectedSheet?'Modifier la fiche':'Créer une fiche'}</h2><p>Les champs essentiels sont regroupés pour une saisie rapide.</p></div>{selectedSheet&&<button type="button" className="editor-delete" onClick={()=>void deleteSheet(selectedSheet)} disabled={busy} title="Supprimer la fiche"><Trash2 size={16}/></button>}</div>
        <div className="editor-form-section"><div className="editor-section-title"><span>01</span><div><b>Identification</b><small>Classement et informations principales</small></div></div>
          <div className="editor-field-grid"><label>Catégorie <select required value={sheetDraft.category} onChange={e=>setSheetDraft({...sheetDraft,category:e.target.value,subcategory:''})}>{sheetCategories.map(c=><option key={c} value={c}>{c==='AUTRE'?'Autre':c}</option>)}</select></label><div className="editor-kind-picker"><span>Version à modifier</span><div><button type="button" className={sheetDraft.kind==='Formation'?'active':''} onClick={()=>switchSheetKind('Formation')}>Formation</button><button type="button" className={sheetDraft.kind==='Urgence'?'active':''} onClick={()=>switchSheetKind('Urgence')}>Urgence</button></div></div></div>
          {sheetDraft.category==='COMMANDEMENT'?<label>Sous-catégorie<input value="Aucune — classement Commandement" readOnly/></label>:<label>Sous-catégorie<select required value={sheetDraft.subcategory??''} onChange={e=>setSheetDraft({...sheetDraft,subcategory:e.target.value})}><option value="">Choisir une sous-catégorie</option>{(sheetSubcategories[sheetDraft.category]??[]).map(value=><option key={value} value={value}>{value}</option>)}</select></label>}
          <label>Titre de la fiche<input required maxLength={120} value={sheetDraft.title} onChange={e=>setSheetDraft({...sheetDraft,title:e.target.value})} placeholder="Ex. : Reconnaissance initiale"/></label>
          <label>Résumé <small>Phrase courte affichée dans la bibliothèque</small><input maxLength={220} value={sheetDraft.summary} onChange={e=>setSheetDraft({...sheetDraft,summary:e.target.value})} placeholder="Décrivez le contenu en quelques mots"/></label>
          <p className="editor-auto-sort-note">Les fiches sont classées automatiquement par ordre alphabétique du titre.</p>
        </div>
        <div className="editor-form-section editor-writing-section"><div className="editor-section-title"><span>02</span><div><b>Rédaction de la fiche</b><small>Un véritable espace de rédaction, sans contrainte de longueur de ligne</small></div></div>
          <div className="editor-writing-toolbar"><span><Pencil size={14}/> MISE EN FORME</span><button type="button" onClick={()=>setPreviewContent(!previewContent)}><Eye size={14}/>{previewContent?'Reprendre la rédaction':'Voir le rendu final'}</button></div>
          {!previewContent&&<div className="editor-format-tools" aria-label="Outils de mise en forme">
            <button type="button" title="Gras" onClick={()=>insertFormatting('**','**')}><Bold size={16}/></button>
            <button type="button" title="Italique" onClick={()=>insertFormatting('*','*')}><Italic size={16}/></button><span></span>
            <button type="button" title="Titre de section" onClick={()=>insertFormatting('## ')}><Heading2 size={16}/></button>
            <button type="button" title="Sous-titre" onClick={()=>insertFormatting('### ')}><Heading3 size={16}/></button><span></span>
            <button type="button" title="Liste à puces" onClick={()=>insertFormatting('- ')}><List size={16}/></button>
            <button type="button" title="Liste numérotée" onClick={()=>insertFormatting('1. ')}><ListOrdered size={16}/></button>
            <button type="button" title="Encadré À retenir" onClick={()=>insertFormatting('> ')}><Quote size={16}/></button>
          </div>}
          {previewContent?<div className="editor-writing-preview"><SheetContent body={sheetDraft.body}/>{!sheetDraft.body.length&&<span>Le rendu de votre fiche apparaîtra ici.</span>}</div>:<textarea ref={bodyInputRef} className="editor-body-input" aria-label="Contenu complet de la fiche" required rows={16} spellCheck value={sheetDraft.body.join('\n\n')} onChange={e=>setSheetDraft({...sheetDraft,body:e.target.value.split(/\n\s*\n/).map(x=>x.trim()).filter(Boolean)})} placeholder="Commencez par une courte introduction…\n\n## 1. Reconnaissance\nDécrivez les points essentiels.\n\n- Premier repère\n- Deuxième repère\n\n> À retenir : le message essentiel à garder en tête."/ >}
          <div className="editor-writing-foot"><span>{sheetDraft.body.join(' ').trim().length} caractères</span><span>{sheetDraft.body.filter(p=>p.trim()).length} bloc(s) de contenu</span></div>
        </div>
        <div className="editor-form-section"><div className="editor-section-title"><span>03</span><div><b>Références</b><small>Source documentaire ou référentiel</small></div></div><label>Référence / source<input value={sheetDraft.source??''} onChange={e=>setSheetDraft({...sheetDraft,source:e.target.value})} placeholder="Ex. : RTN PSE — juillet 2026"/></label></div>
        <div className="editor-save-row"><span><CheckCircle2 size={15}/> Les modifications ne sont publiées qu’après enregistrement.</span><button className="primary-btn" disabled={busy}><Save size={16}/> {busy?'Enregistrement…':'Enregistrer la fiche'}</button></div>
      </form>
    </div>}
    {tab==='Quiz'&&<div className="editor-layout">
      <div className="editor-list-panel editor-quiz-library">
        <div className="editor-panel-head"><div><span className="eyebrow">BANQUE DE QUESTIONS</span><b>Toutes les questions</b></div><button className="editor-add" onClick={()=>{setSelectedQuestion(null);setQuestionDraft(emptyQuestion());setError('');setMessage('');}}><Plus size={16}/> Nouvelle question</button></div>
        <div className="editor-search-wrap"><Search size={16}/><input className="editor-search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Question, catégorie…"/></div>
        <label className="editor-filter-label">Filtrer par catégorie<select value={questionCategoryFilter} onChange={e=>setQuestionCategoryFilter(e.target.value)}><option value="Toutes">Toutes les catégories</option>{availableQuizCategories.map(c=><option key={c} value={c}>{c}</option>)}</select></label>
        <div className="editor-list-count">{filteredQuestions.length} question(s) affichée(s) · tri par catégorie et ordre alphabétique</div>
        <div className="editor-items">{filteredQuestions.map(q=><button key={q.id} className={selectedQuestion===q.id?'selected':''} onClick={()=>selectQuestion(q)}><span className="editor-item-icon"><ClipboardList size={16}/></span><span className="editor-item-copy"><b>{q.question}</b><small>{q.category}</small></span><span className="editor-item-arrow">›</span></button>)}</div>
      </div>
      <form className="editor-form editor-quiz-editor" onSubmit={saveQuestion}>
        <div className="editor-form-head"><div><span className="eyebrow">GESTION DU QUIZ</span><h2>{selectedQuestion?'Modifier la question':'Créer une question'}</h2><p>Une question claire, quatre propositions et une seule bonne réponse.</p></div>{selectedQuestion&&<button type="button" className="editor-delete" onClick={()=>void deleteQuestion(selectedQuestion)} disabled={busy} title="Supprimer la question"><Trash2 size={16}/></button>}</div>
        <div className="editor-form-section"><div className="editor-section-title"><span>01</span><div><b>Identification</b><small>Classement automatique dans la bibliothèque</small></div></div>
          <label>Catégorie<select required value={questionDraft.category} onChange={e=>setQuestionDraft({...questionDraft,category:e.target.value})}>{availableQuizCategories.map(c=><option key={c} value={c}>{c}</option>)}</select></label>
          <p className="editor-auto-sort-note">Les questions sont classées automatiquement par catégorie, puis par ordre alphabétique.</p>
        </div>
        <div className="editor-form-section"><div className="editor-section-title"><span>02</span><div><b>Énoncé</b><small>Formulez une question précise et sans ambiguïté</small></div></div>
          <label>Question<textarea required rows={4} value={questionDraft.question} onChange={e=>setQuestionDraft({...questionDraft,question:e.target.value})} placeholder="Saisissez l’énoncé de la question…"/></label>
        </div>
        <div className="editor-form-section quiz-answers-section"><div className="editor-section-title"><span>03</span><div><b>Propositions de réponse</b><small>Sélectionnez directement la bonne réponse</small></div></div>
          <div className="quiz-answer-editor-list">{[0,1,2,3].map(i=><div className={`quiz-answer-editor-row ${questionDraft.correct_index===i?'is-correct':''}`} key={i}>
            <label className="quiz-answer-correct"><input type="radio" name="correctQuizAnswer" checked={questionDraft.correct_index===i} onChange={()=>setQuestionDraft({...questionDraft,correct_index:i})}/><span>{String.fromCharCode(65+i)}</span></label>
            <input aria-label={`Réponse ${String.fromCharCode(65+i)}`} required value={questionDraft.answers[i]??''} onChange={e=>setQuestionDraft({...questionDraft,answers:questionDraft.answers.map((a,index)=>index===i?e.target.value:a)})} placeholder={`Proposition ${String.fromCharCode(65+i)}`}/>
          </div>)}</div>
          <p className="editor-permission-note">Une seule proposition peut être désignée comme correcte.</p>
        </div>
        <div className="editor-form-section"><div className="editor-section-title"><span>04</span><div><b>Explication</b><small>Donnez le repère pédagogique à retenir</small></div></div>
          <label>Pourquoi cette réponse est-elle correcte ?<textarea rows={4} value={questionDraft.explanation} onChange={e=>setQuestionDraft({...questionDraft,explanation:e.target.value})} placeholder="Expliquez brièvement la réponse attendue…"/></label>
        </div>
        <div className="quiz-question-preview"><span>APERÇU DE LA QUESTION</span><h3>{questionDraft.question||'Votre question apparaîtra ici'}</h3><div>{questionDraft.answers.map((answer,i)=><p className={questionDraft.correct_index===i?'is-correct':''} key={i}><b>{String.fromCharCode(65+i)}</b>{answer||'Proposition à compléter'}{questionDraft.correct_index===i&&<em>Bonne réponse</em>}</p>)}</div></div>
        <div className="editor-save-row"><span><CheckCircle2 size={15}/> La question sera publiée dans les quiz et pourra être tirée pour la question du jour.</span><button className="primary-btn" disabled={busy}><Save size={16}/>{busy?'Enregistrement…':'Enregistrer la question'}</button></div>
      </form>
    </div>}
    {tab==='Signalements'&&<div className="reports-workspace">
      <aside className="editor-list-panel reports-directory"><div className="editor-panel-head"><div><span className="eyebrow">RETOURS UTILISATEURS</span><b>Dossiers de signalement</b></div><div className="members-total"><strong>{reports.length}</strong><span>DOSSIERS</span></div></div>
        <div className="reports-folders" aria-label="Classer les signalements par état">{reportFolders.map(folder=><button key={folder} type="button" className={reportFolder===folder?'active':''} onClick={()=>{setReportFolder(folder);setSelectedReport(null);setReportNote('');setSearch('');}}><span>{folder}</span><b>{folder==='Tous'?reports.length:reportFolderCounts[folder]??0}</b></button>)}</div>
        <div className="members-search"><Search size={16}/><input aria-label="Rechercher un dossier" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Sujet, type ou contenu…"/></div>
        <div className="editor-list-count">{filteredReports.length} dossier(s) dans « {reportFolder} »</div>
        <div className="reports-list">{filteredReports.map(r=><button key={r.id} className={selectedReport===r.id?'selected':''} onClick={()=>{setSelectedReport(r.id);setReportNote(r.admin_note??'');}}><span className={'report-status-dot status-'+r.status.toLowerCase().replace(' ','-')}/><span><b>{r.subject}</b><small>{r.category} · {new Date(r.created_at).toLocaleDateString('fr-FR')} · {r.status}</small></span><ChevronRight size={15}/></button>)}{filteredReports.length===0&&<p className="editor-empty">{search?'Aucun dossier correspondant.':'Aucun dossier dans cette catégorie.'}</p>}</div>
      </aside>
      <div className="report-detail-column">{(()=>{const report=filteredReports.find(r=>r.id===selectedReport);return report?<article className="editor-form report-detail"><span className="eyebrow">{report.category.toUpperCase()}</span><h2>{report.subject}</h2><p className="report-detail-date">Reçu le {new Date(report.created_at).toLocaleString('fr-FR')}</p><p className="report-detail-page">Signalé par : {members.find(member=>member.id===report.user_id)?.display_name||members.find(member=>member.id===report.user_id)?.email||(report.user_id?'Compte membre':'Compte supprimé ou anonymisé')}</p><div className="report-detail-message">{report.message}</div><p className="report-detail-page">Page concernée : {report.page_path||'Non précisée'}</p>{report.page_path&&<div className="report-action-row"><button type="button" className="report-open-page" onClick={()=>onOpenReportPage(report.page_path!)}><ExternalLink size={15}/> Accéder à la page</button>{getReportedSheet(report)&&<button type="button" className="report-edit-sheet" onClick={()=>onEditReportSheet(report.page_path!)}><Pencil size={15}/> Modifier la fiche</button>}</div>}{report.status==='Besoin assistance'&&!isAdmin?<div className="report-assistance-lock"><Shield size={17}/><div><b>Pris en charge par l’administrateur</b><p>Ce signalement a été transmis à l’administrateur. Seul lui peut désormais modifier son état ou son suivi.</p></div></div>:<><label>État du traitement<select value={report.status} onChange={e=>void updateReportStatus(report.id,e.target.value as ReportStatus)}><option>En attente</option><option>Pris en compte</option><option>Besoin assistance</option><option>Non résolu</option><option>Pas un bug</option><option>Résolu</option></select></label><label>Note interne<textarea rows={5} maxLength={2000} value={reportNote} onChange={e=>setReportNote(e.target.value)} placeholder="Suivi interne, réponse apportée, action réalisée…"/></label><button type="button" className="primary-btn" onClick={()=>void saveReportNote(report.id)}><Save size={16}/> Enregistrer la note</button></>}{isAdmin&&<button type="button" className="report-delete-btn" disabled={busy} onClick={()=>void deleteReport(report.id)}><Trash2 size={16}/> Supprimer définitivement le signalement</button>}</article>:<div className="editor-form members-empty-state"><div className="members-empty-icon"><Flag size={25}/></div><span className="eyebrow">SUIVI DES RETOURS</span><h2>Sélectionnez un signalement</h2><p>Les signalements envoyés depuis l’application apparaîtront ici pour être traités par l’équipe.</p></div>;})()}</div>
    </div>}
    {tab==='Membres'&&<div className="members-workspace">
      <aside className="editor-list-panel members-directory">
        <div className="members-directory-head"><div><span className="eyebrow">ANNUAIRE BINÔME</span><h2>Les membres</h2><p>Retrouvez et gérez les comptes de la communauté.</p></div><div className="members-total"><strong>{members.length}</strong><span>COMPTES</span></div></div>
        <div className="members-search"><Search size={16}/><input aria-label="Rechercher un membre" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Rechercher un nom ou e-mail…"/></div>
        <div className="members-list-meta"><span>{members.filter(m=>(m.email+' '+m.display_name+' '+m.role).toLowerCase().includes(search.toLowerCase())).length} résultat(s)</span><span>Inscription récente en premier</span></div>
        <div className="members-list">{members.filter(m=>(m.email+' '+m.display_name+' '+m.role).toLowerCase().includes(search.toLowerCase())).map(m=><button key={m.id} className={selectedMember===m.id?'selected':''} onClick={()=>selectMember(m)}><span className="members-avatar"><UserRound size={17}/></span><span className="members-list-copy"><b>{m.display_name||'Sans nom'}</b><small>{m.email||m.id}</small></span><span className={'member-role-pill role-'+m.role}>{roleLabels[m.role]}</span><span className="members-chevron">›</span></button>)}</div>
      </aside>
      <div className="members-detail-column">
        {memberDraft?<form className="editor-form members-detail" onSubmit={saveMember}>
          <div className="members-profile-head"><div className="members-profile-avatar"><UserRound size={25}/></div><div><span className="eyebrow">FICHE MEMBRE</span><h2>{memberDraft.display_name||'Membre sans nom'}</h2><p>{memberDraft.email||'Adresse e-mail indisponible'}</p></div><span className={'member-role-pill role-'+memberDraft.role}>{roleLabels[memberDraft.role]}</span></div>
          <div className="members-detail-stats"><div><Mail size={15}/><span><small>IDENTIFIANT</small><b>{memberDraft.email||'Non renseigné'}</b></span></div><div><CalendarDays size={15}/><span><small>INSCRIT LE</small><b>{memberDraft.created_at?new Date(memberDraft.created_at).toLocaleDateString('fr-FR',{day:'2-digit',month:'long',year:'numeric'}):'Date inconnue'}</b></span></div></div>
          <div className="members-section-heading"><span>01</span><div><b>Informations du compte</b><small>Identité et niveau d’accès</small></div></div>
          <label>Adresse e-mail<input value={memberDraft.email??''} readOnly/></label>
          <label>Nom affiché<input value={memberDraft.display_name??''} maxLength={80} onChange={e=>setMemberDraft({...memberDraft,display_name:e.target.value})} placeholder="Nom visible dans BINÔME"/></label>
          <label>Statut {isAdmin?<select value={memberDraft.role} onChange={e=>setMemberDraft({...memberDraft,role:e.target.value as AppRole})}><option value="civil">Civil</option><option value="pompier">Pompier</option><option value="vip">VIP</option><option value="editeur">Éditeur</option><option value="admin">Admin</option></select>:<input value={roleLabels[memberDraft.role]} readOnly/>}</label>
          <p className="editor-permission-note">{isAdmin?'Vous pouvez modifier le statut de ce membre.':'Vous pouvez modifier ses informations, mais seul un administrateur peut changer son statut.'}</p>
          <div className="members-save-bar"><span><ShieldCheck size={15}/> Les changements sont enregistrés après validation.</span><button className="primary-btn" disabled={busy}><Save size={16}/>{busy?'Enregistrement…':'Enregistrer'}</button></div>
          {isAdmin&&memberDraft.role!=='admin'&&<div className="member-points-adjustment">
            <div className="members-section-heading"><span><Award size={15}/></span><div><b>Points du quiz</b><small>Gestion du score de ce membre</small></div></div>
            <div className="member-points-balance">{memberPoints===null?'Chargement…':<><strong>{memberPoints}</strong><span>points au total</span></>}</div>
            <div className="members-points-fields"><label>Points à retirer<input type="number" min="1" max={memberPoints??undefined} step="1" value={pointsToRemove} onChange={e=>setPointsToRemove(e.target.value)} placeholder="Ex. : 5"/></label><label>Motif<textarea rows={2} maxLength={250} value={pointsReason} onChange={e=>setPointsReason(e.target.value)} placeholder="Expliquez brièvement la raison…"/></label></div>
            <button type="button" className="member-points-remove" disabled={busy||memberPoints===null||memberPoints<=0||!pointsToRemove||!pointsReason.trim()} onClick={()=>void removeMemberPoints()}><MinusCircle size={16}/>{busy?'Traitement…':'Retirer les points'}</button>
            <small className="editor-permission-note">Chaque retrait est enregistré et ne peut pas faire passer le solde sous zéro.</small>
          </div>}
        </form>:<div className="editor-form members-empty-state"><div className="members-empty-icon"><Users size={27}/></div><span className="eyebrow">GESTION DES COMPTES</span><h2>Sélectionnez un membre</h2><p>Choisissez un compte dans l’annuaire pour consulter ses informations, modifier son statut ou gérer ses points de quiz.</p></div>}
      </div>
    </div>}
  </section>;
}
