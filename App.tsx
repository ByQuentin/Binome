import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  Activity, ArrowRight, BookOpen, Bookmark, BookmarkCheck, Check, ChevronRight,
  ClipboardList, Clock3, Flame, Gauge, HeartPulse, Home, Info, LogIn, LogOut,
  Menu, Search, Shield, Target, UserRound, Wrench, X, LockKeyhole, Save, Sun, Moon,
  Brain, Wind, Radio, Car, TreePine, LayoutGrid, Flag, Droplets, Zap
} from 'lucide-react';
import { createClient, type SupabaseClient, type User } from '@supabase/supabase-js';
import EditorPanel from './EditorPanel';
import SheetContent from './SheetContent';
import LegalPages, { type LegalPageKey } from './LegalPages';
import { extendedSheets } from './library';

type Page = 'Accueil' | 'Fiches' | 'Outils' | 'Quiz' | 'Favoris' | 'Membre' | 'Édition' | LegalPageKey;
type Sheet = { id: string; category: string; subcategory?: string | null; title: string; summary: string; body: string[]; tag: string; kind?: 'Révision' | 'Formation' | 'Urgence' | null; source?: string | null };
type QuizQuestion = { id: string; q: string; answers: string[]; explain: string };
type DailyAnswer = { selected_index: number; points: number; question_date: string; is_correct?: boolean; explanation?: string };
type AppRole = 'admin' | 'editeur' | 'vip' | 'pompier' | 'civil';
type MemberProfile = { display_name: string | null; role: AppRole; organization_name: string | null };
const roleLabels: Record<AppRole, string> = { admin: 'Admin', editeur: 'Éditeur', vip: 'VIP', pompier: 'Pompier', civil: 'Civil' };
type LeaderboardEntry = { rank_position:number; display_name:string; points:number; days_played:number };
type BeforeInstallPromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }> };

const initialSheets: Sheet[] = [
  { id:'suap-bilan-situation', category:'SUAP', kind:'Urgence', title:'Bilan initial', summary:'Les premiers repères à recueillir et transmettre.', tag:'PSE1', source:'RTN PSE — juillet 2026, processus général pour toute intervention.', body:['Sécuriser la zone et rechercher les dangers immédiats. Ne vous exposez pas et signalez tout danger non maîtrisable.','Identifier la nature de l’intervention, le nombre de victimes et les circonstances.','Au contact de la victime, rechercher une plainte et les menaces vitales selon les regards prévus au référentiel.','Traiter sans délai une hémorragie grave ou une obstruction des voies aériennes, dans le cadre de votre formation.','Transmettre un bilan structuré et demander les moyens ou avis nécessaires selon l’organisation de votre service.','Poursuivre les bilans et la surveillance : toute évolution peut modifier les priorités.'] },
  { id:'suap-bilan-formation', category:'SUAP', kind:'Formation', title:'Bilan initial', summary:'Comprendre la logique des regards et la hiérarchisation.', tag:'PSE1', source:'RTN PSE — juillet 2026, chapitre Bilans et logigramme « Pour toute intervention ».', body:['Le bilan s’inscrit dans une démarche progressive et répétée : il ne s’agit pas d’une simple liste de questions, mais d’une recherche hiérarchisée des informations utiles.','Le premier regard porte notamment sur le danger et le contexte : sécurité, nombre de victimes, informations disponibles et besoin de renforts.','Le deuxième regard permet d’identifier la plainte principale et de rechercher en priorité les menaces vitales, notamment l’hémorragie et la liberté des voies aériennes.','Les regards suivants approfondissent l’appréciation de l’état de la victime, les mesures utiles et la recherche d’éléments complémentaires selon le référentiel.','Le bilan doit être transmis de façon claire, concise et actualisée. Les informations importantes sont réévaluées après chaque action et pendant la surveillance.','Les logigrammes aident à visualiser la démarche ; ils ne remplacent pas le texte des références techniques nationales, qui prévaut.'] },
  { id:'suap-hemorragie-situation', category:'SUAP', kind:'Urgence', title:'Hémorragie', summary:'Reconnaître le saignement et agir sans délai.', tag:'PSE1', source:'RTN PSE — juillet 2026, LOGI/03 « Arrêter l’hémorragie ».', body:['Protégez-vous du sang et identifiez s’il s’agit d’une hémorragie externe ou extériorisée.','Pour une hémorragie externe, écartez les vêtements afin de localiser le saignement.','Si la compression est possible, commencez par une compression manuelle. Si elle est inefficace, posez un pansement compressif ; si elle est efficace et que vous devez libérer vos mains, posez également un pansement compressif.','Si la compression est impossible, recherchez une zone garrottable : si oui, posez un garrot ; sinon, utilisez une gaze hémostatique (SH) puis un pansement compressif.','Allongez la victime, réchauffez-la et surveillez l’apparition de signes de détresse circulatoire ainsi que l’efficacité du geste.','En cas de reprise du saignement, reprenez la prise en charge. Pour une hémorragie extériorisée, appliquez la conduite spécifique à sa localisation.'] },
  { id:'suap-hemorragie-formation', category:'SUAP', kind:'Formation', title:'Hémorragie', summary:'Comprendre les types de saignement et les moyens d’arrêt.', tag:'PSE1', source:'RTN PSE — juillet 2026, LOGI/03 et fiches techniques associées.', body:['Une hémorragie est une perte de sang pouvant entraîner une défaillance circulatoire. La priorité est de limiter rapidement cette perte tout en protégeant le secouriste du contact avec le sang.','Le référentiel distingue les hémorragies externes, visibles à travers une plaie, et les hémorragies extériorisées, dont le sang provient d’un orifice naturel. La conduite à tenir dépend de cette distinction et de la localisation.','Pour une hémorragie externe, le parcours dépend de la possibilité de compression, de son efficacité et de la possibilité de poser un garrot sur la zone concernée.','Le garrot et le méchage avec gaze hémostatique sont des techniques encadrées : connaître les indications, le matériel et la réalisation enseignés dans votre formation. Ne pas improviser une technique.','L’allongement, le réchauffement et la surveillance complètent l’arrêt du saignement. Rechercher une dégradation circulatoire et contrôler l’absence de reprise de l’hémorragie.','Une hémorragie extériorisée nécessite une conduite adaptée à l’orifice concerné ; ne pas transposer automatiquement les gestes d’une hémorragie externe.'] },
  { id:'suap-obstruction-situation', category:'SUAP', kind:'Urgence', title:'Obstruction des voies aériennes', summary:'Distinguer toux efficace et obstruction sévère.', tag:'PSE1', source:'RTN PSE — juillet 2026, LOGI/04 « Libérer les voies aériennes ».', body:['Recherchez une obstruction par corps étranger et appréciez l’efficacité de la toux.','Si la victime tousse efficacement : encouragez-la à tousser, installez-la dans une position adaptée et poursuivez l’intervention en surveillant son état.','Si la toux est inefficace ou absente et que la victime reste consciente : alternez 1 à 5 claques dans le dos et 1 à 5 compressions adaptées à la personne, en réévaluant après chaque séquence.','Les compressions sont abdominales chez l’adulte et l’enfant ; elles sont thoraciques chez le nourrisson et dans les situations particulières prévues par le référentiel (grossesse, obésité, personne alitée ou difficile à mobiliser).','En cas de perte de connaissance : alertez et engagez la réanimation selon le référentiel et votre niveau de formation.'] },
  { id:'suap-obstruction-formation', category:'SUAP', kind:'Formation', title:'Obstruction des voies aériennes', summary:'Comprendre les signes de gravité et les techniques adaptées.', tag:'PSE1', source:'RTN PSE — juillet 2026, LOGI/04 et fiches techniques associées.', body:['L’obstruction des voies aériennes par un corps étranger peut être partielle ou complète. L’efficacité de la toux est un repère essentiel pour orienter la conduite à tenir.','Lorsque la toux est efficace, elle reste le mécanisme à préserver : encourager la victime à tousser et éviter les gestes qui pourraient aggraver l’obstruction.','Lorsque la toux devient inefficace, le référentiel prévoit une alternance de claques dans le dos et de compressions. Le nombre de gestes par séquence et leur alternance doivent être respectés.','La technique de compression varie selon l’âge et la situation : abdominale pour l’adulte et l’enfant ; thoracique pour le nourrisson et certaines situations particulières. Les techniques doivent être maîtrisées en formation pratique.','Une perte de connaissance impose de basculer vers la prise en charge d’une victime inconsciente et la réanimation prévue par le référentiel, avec alerte.','L’obstruction peut aussi être liée à un œdème de Quincke : il s’agit d’une situation distincte, qui nécessite une évaluation de la détresse respiratoire et l’application des conduites et aides médicamenteuses prévues par le référentiel et les habilitations.'] },
  { id:'suap-inconscience-situation', category:'SUAP', kind:'Urgence', title:'Victime inconsciente', summary:'Vérifier la respiration et maintenir les voies aériennes libres.', tag:'PSE1', source:'RTN PSE — juillet 2026, processus général et LOGI/04 à 06.', body:['Vérifiez la sécurité, approchez-vous et appréciez l’état de conscience selon la technique enseignée.','Si la victime ne répond pas, recherchez immédiatement sa respiration et les autres signes prévus par le bilan.','Si elle respire : adaptez la conduite à l’origine. Si l’origine est connue et non traumatique, mettez-la en PLS. Si l’origine est inconnue ou traumatique, maintenez-la allongée, stabilisez le rachis cervical, libérez les voies aériennes par élévation du menton et demandez un avis médical ; suivez ensuite les consignes reçues pour la position.','Si elle ne respire pas normalement ou présente les signes d’un arrêt cardiaque : faites alerter et engagez sans délai la réanimation et le défibrillateur selon le référentiel.','Transmettez les informations utiles et réévaluez régulièrement l’état de la victime.'] },
  { id:'suap-inconscience-formation', category:'SUAP', kind:'Formation', title:'Victime inconsciente', summary:'Comprendre l’évaluation de la conscience et de la respiration.', tag:'PSE1', source:'RTN PSE — juillet 2026, chapitres Bilans, Libérer les voies aériennes et Réanimer.', body:['L’inconscience correspond à l’absence de réponse adaptée aux stimulations. Elle expose notamment à une obstruction des voies aériennes par perte du tonus musculaire ou encombrement.','Après avoir vérifié la sécurité, l’évaluation doit rapidement distinguer une victime inconsciente qui respire normalement d’une victime qui ne respire pas normalement. Cette distinction conditionne la suite de la prise en charge.','Chez une victime qui respire, la liberté des voies aériennes doit être assurée par la technique adaptée au contexte et au niveau de formation. Un traumatisme suspecté modifie les gestes à privilégier.','Une respiration absente ou anormale fait suspecter un arrêt cardiaque : la réanimation et l’utilisation du défibrillateur ne doivent pas être retardées.','La surveillance est continue : une victime initialement respirante peut évoluer vers un arrêt cardiaque. Toute modification doit entraîner une réévaluation et une adaptation immédiate de la conduite à tenir.'] },
  { id:'suap-acr-situation', category:'SUAP', kind:'Urgence', title:'Arrêt cardiaque', summary:'Déclencher immédiatement la chaîne de réanimation.', tag:'PSE1', source:'RTN PSE — juillet 2026, LOGI/00 « Pour toute intervention » et processus de réanimation.', body:['Confirmez l’absence de respiration normale selon la méthode enseignée et faites alerter immédiatement.','Demandez un défibrillateur dès que possible et faites débuter la réanimation sans délai.','Réalisez la réanimation et utilisez le défibrillateur en suivant ses consignes vocales et le référentiel en vigueur.','Limitez les interruptions et organisez le relais entre intervenants selon votre formation et les consignes du défibrillateur.','Poursuivez jusqu’au relais, à la reprise de signes de vie ou à une consigne différente, en réévaluant selon le référentiel.'] },
  { id:'suap-acr-formation', category:'SUAP', kind:'Formation', title:'Arrêt cardiaque', summary:'Comprendre la reconnaissance et la chaîne de survie.', tag:'PSE1', source:'RTN PSE — juillet 2026, chapitre Réanimer la victime.', body:['L’arrêt cardiaque est une urgence vitale. La reconnaissance repose sur l’évaluation de la conscience et de la respiration ; une respiration absente ou anormale doit conduire à engager la conduite à tenir prévue.','La précocité de l’alerte, de la réanimation cardio-pulmonaire et de la défibrillation est déterminante. Les actions doivent être coordonnées au sein de l’équipe.','La réanimation associe les compressions thoraciques et, selon la formation, les insufflations. Les paramètres techniques doivent être appris et entretenus en formation pratique ; cette fiche ne remplace pas leur apprentissage.','Le défibrillateur analyse le rythme et indique les actions à réaliser. Il faut suivre ses messages, s’assurer que personne ne touche la victime lors des analyses et des chocs, puis reprendre immédiatement la réanimation lorsque l’appareil le demande.','La qualité de la coordination, la limitation des interruptions, l’organisation des relais et la transmission au service receveur font partie intégrante de la prise en charge.'] },
  { id:'suap-avc-situation', category:'SUAP', kind:'Urgence', title:'Suspicion d’AVC', summary:'Repérer les signes et noter l’heure de début.', tag:'PSE2', source:'RTN PSE — juillet 2026, LOGI/12 « Prendre en charge un malaise », complément « AVC ou AIT » (PSE2).', body:['Recherchez les signes neurologiques évocateurs : asymétrie du visage, faiblesse d’un membre, trouble de la parole ou de la compréhension.','Relevez l’heure de début des signes et leur évolution.','Allongez strictement la victime, sur le dos ou sur le côté selon la situation.','Réalisez une glycémie capillaire et évaluez le score AVC selon votre formation et le matériel disponible.','Alertez et transmettez rapidement les signes, les résultats du bilan et les informations temporelles. Surveillez l’évolution et appliquez les consignes reçues.'] },
  { id:'suap-avc-formation', category:'SUAP', kind:'Formation', title:'Suspicion d’AVC', summary:'Comprendre les signes neurologiques et l’importance du temps.', tag:'PSE2', source:'RTN PSE — juillet 2026, LOGI/12, complément « AVC ou AIT » (PSE2).', body:['L’AVC et l’accident ischémique transitoire (AIT) relèvent d’une prise en charge spécifique indiquée dans le référentiel PSE2.','Les signes neurologiques peuvent comprendre une asymétrie faciale, un déficit moteur, des troubles de la parole ou de la compréhension. Ils peuvent être transitoires : leur disparition ne suffit pas à écarter une urgence.','La conduite complémentaire indiquée dans le logigramme est d’allonger strictement la victime (sur le dos ou sur le côté), de réaliser une glycémie capillaire et d’évaluer le score AVC.','Le secouriste décrit les signes, précise leur début et leur évolution, transmet les résultats du bilan et applique les consignes du médecin régulateur et les protocoles de son service.'] },
  { id:'incendie-etablissement', category:'INCENDIE', title:'Reconnaissance initiale', summary:'Repères généraux pour organiser une reconnaissance.', tag:'Mémo', body:['Prendre connaissance des informations disponibles.','Repérer les accès, les volumes et les risques apparents.','Rendre compte régulièrement au commandement.','Ne jamais dépasser le cadre de formation, des procédures et des ordres reçus.'] },
  { id:'sr-securisation', category:'SECOURS ROUTIER', title:'Sécurisation d’une intervention', summary:'Points de vigilance généraux autour d’un accident de circulation.', tag:'Terrain', body:['Protéger les intervenants et les victimes selon les consignes opérationnelles.','Identifier les risques liés à la circulation et aux véhicules.','Coordonner les actions avec les services présents.','Adapter le dispositif à l’évolution de la situation.'] },
  { id:'suap-bilan-revision', category:'SUAP', kind:'Révision', title:'Bilan initial', summary:'Les repères à retenir avant une intervention SUAP.', tag:'PSE1', source:'RTN PSE — juillet 2026, processus général.', body:['Sécurité : dangers, accès, nombre de victimes et renforts nécessaires.','Bilan : plainte principale, recherche des menaces vitales et évaluation selon les regards du référentiel.','Action : traiter les urgences identifiées dans le cadre de sa formation.','Transmission : bilan clair, hiérarchisé et actualisé ; réévaluer après chaque action.'] },
  { id:'suap-hemorragie-revision', category:'SUAP', kind:'Révision', title:'Hémorragie', summary:'Mémoriser les grandes options de prise en charge.', tag:'PSE1', source:'RTN PSE — juillet 2026, LOGI/03.', body:['Protéger le secouriste et identifier la nature du saignement.','Compression possible : compression manuelle puis pansement compressif selon efficacité.','Compression impossible : appliquer la conduite prévue pour garrot ou gaze hémostatique selon la situation et la formation.','Allonger, réchauffer, surveiller et transmettre ; conduite spécifique pour les hémorragies extériorisées.'] },
  { id:'suap-acr-revision', category:'SUAP', kind:'Révision', title:'Arrêt cardiaque', summary:'Les priorités à connaître et à entretenir.', tag:'PSE1', source:'RTN PSE — juillet 2026, chapitre Réanimer.', body:['Reconnaître l’absence de respiration normale selon le référentiel.','Faire alerter et demander un défibrillateur sans délai.','Débuter la réanimation et suivre les consignes du défibrillateur.','Limiter les interruptions, coordonner les relais et poursuivre jusqu’au relais ou consigne adaptée.'] },
  { id:'incendie-revision', category:'INCENDIE', kind:'Révision', title:'Incendie de structure — repères', summary:'Les notions essentielles à réviser avant l’engagement.', tag:'GDO', source:'DGSCGC — GDO Interventions sur les incendies de structures ; GTO applicables.', body:['Analyser le bâtiment, son usage, sa structure, ses volumes et les communications possibles.','Comprendre le développement du feu, les transferts thermiques et le comportement des fumées.','Identifier les risques de propagation, les phénomènes thermiques et les signes d’évolution défavorable.','La doctrine aide à construire le raisonnement ; les choix tactiques relèvent du commandement et des procédures locales.'] },
  { id:'incendie-formation', category:'INCENDIE', kind:'Formation', title:'Incendie de structure — comprendre le risque', summary:'Développement du feu, fumées et comportement du bâtiment.', tag:'GDO / GTO', source:'DGSCGC — GDO Interventions sur les incendies de structures et GTO correspondants.', body:['Le risque incendie résulte de l’interaction entre le combustible, le comburant, la source d’énergie et les caractéristiques du local ou du bâtiment.','Le développement dépend notamment de la ventilation, de la géométrie, des matériaux, des charges calorifiques et des communications entre volumes.','Les fumées sont un danger majeur : leur température, leur toxicité, leur opacité et leur dynamique doivent être prises en compte.','Les phénomènes thermiques à cinétique rapide imposent une lecture permanente des signes et une adaptation du dispositif.','Les techniques d’établissement, d’extinction, de ventilation et de sauvetage doivent être étudiées dans les GTO, entraînées et adaptées aux ordres reçus.'] },
  { id:'incendie-urgence', category:'INCENDIE', kind:'Urgence', title:'Incendie de structure — sécurité et compte rendu', summary:'Repères généraux pour une première appréciation et le compte rendu.', tag:'GDO / GTO', source:'DGSCGC — GDO Incendies de structures ; consignes SDIS prioritaires.', body:['Avant l’engagement : appliquer les consignes de sécurité, vérifier la mission, les moyens de protection et la cohérence de l’équipe.','Observer les fumées, flammes, ouvertures, propagation, personnes menacées, accès et risques particuliers sans s’exposer.','Rendre compte rapidement des constatations, des personnes en danger, des risques et des besoins ; actualiser toute évolution.','Ne pas engager, progresser ou modifier une technique hors formation, ordre reçu et procédures du SDIS.'] },
  { id:'sr-revision', category:'SECOURS ROUTIER', kind:'Révision', title:'Secours routier — repères', summary:'Les grands points à retenir sur un accident de circulation.', tag:'GDO SR', source:'DGSCGC — GDO Opérations de secours en milieu routier, juillet 2025.', body:['Sécuriser et analyser l’environnement routier avant toute action.','Identifier les véhicules, énergies et risques particuliers, notamment les motorisations alternatives.','Organiser la coordination et les zones de travail selon les consignes opérationnelles.','Adapter la réponse à la situation, aux ressources et aux informations constructeur disponibles.'] },
  { id:'sr-formation', category:'SECOURS ROUTIER', kind:'Formation', title:'Secours routier — analyse et désincarcération', summary:'Comprendre l’environnement, les véhicules et la réponse opérationnelle.', tag:'GDO SR', source:'DGSCGC — GDO Opérations de secours en milieu routier, juillet 2025.', body:['Le secours routier s’analyse dans son environnement global : circulation, infrastructures, météo, véhicules impliqués et risques induits.','Les nouvelles énergies et technologies imposent d’identifier les véhicules et de rechercher les informations fiables propres au modèle.','La stabilisation, l’accès à la victime, la protection des intervenants et la coordination conditionnent la sécurité des opérations.','Les techniques de dégagement et de désincarcération relèvent de formations, d’équipements et de procédures adaptés ; les guides d’intervention d’urgence constructeurs complètent l’analyse.','Le COS construit la réponse selon les spécificités de l’intervention, les ressources disponibles et les doctrines applicables.'] },
  { id:'sr-urgence', category:'SECOURS ROUTIER', kind:'Urgence', title:'Secours routier — sécurisation initiale', summary:'Repères de sécurité et d’organisation à l’arrivée.', tag:'GDO SR', source:'DGSCGC — GDO Opérations de secours en milieu routier, juillet 2025 ; consignes locales prioritaires.', body:['À l’arrivée, appliquer les consignes de protection et apprécier les dangers liés à la circulation et à l’environnement.','Signaler les risques immédiats et demander les moyens ou renforts nécessaires via la chaîne de commandement.','Identifier les véhicules et les énergies sans manipulation hasardeuse ; rechercher les informations disponibles.','Coordonner les actions avec les autres services et adapter le périmètre de sécurité aux consignes du COS.','Ne commencer les opérations techniques qu’avec les compétences, les équipements et les ordres adaptés.'] },
  { id:'radio-message', category:'COMMANDEMENT', kind:'Urgence', title:'Message radio structuré', summary:'Préparer une transmission courte et compréhensible.', tag:'Communication', body:['Qui appelle et à qui ?','Où se trouve l’équipe ?','Que constate-t-elle ?','Quels moyens ou actions sont nécessaires ?','Faire confirmer les informations importantes.'] }
];

initialSheets.push(...extendedSheets);

const quizSets: Record<string, QuizQuestion[]> = {
  'SUAP': [
    { id:'suap-1', q:'Lors d’une suspicion d’AVC, quelle information temporelle faut-il rechercher ?', answers:['L’heure du dernier repas','L’heure de début des signes ou la dernière heure connue sans symptôme','L’heure d’arrivée des secours','L’heure du dernier changement de tenue'], explain:'La notion de temps est déterminante pour l’évaluation et l’orientation. Appliquez le référentiel et les protocoles en vigueur.' },
    { id:'suap-2', q:'Quel est l’objectif principal d’un bilan transmis au médecin régulateur ?', answers:['Donner des informations structurées et utiles à la décision','Remplacer l’examen médical','Donner uniquement l’âge de la victime','Éviter de signaler les évolutions'], explain:'Le bilan doit être clair, complet, hiérarchisé et actualisé selon les procédures de votre service.' },
    { id:'suap-3', q:'Avant d’aborder une victime, quelle est la première préoccupation ?', answers:['Préparer le transport','Vérifier la sécurité de la zone et rechercher les dangers','Rechercher immédiatement ses papiers','Installer le matériel sans observation'], explain:'La sécurité des intervenants, de la victime et des tiers conditionne toute action.' },
    { id:'suap-4', q:'Une victime présente une hémorragie externe abondante. Quelle action prioritaire est attendue ?', answers:['Lui donner à boire','La faire marcher','Contrôler immédiatement le saignement selon le référentiel','Attendre le bilan complet avant d’agir'], explain:'Une hémorragie grave est une détresse vitale : sa prise en charge ne doit pas être retardée.' },
    { id:'suap-5', q:'Une personne consciente tousse efficacement après une fausse route. Quelle conduite générale adopter ?', answers:['L’encourager à tousser et surveiller son état','Réaliser immédiatement des compressions abdominales','Lui donner de l’eau','La placer systématiquement au sol'], explain:'Une toux efficace doit être encouragée. Surveillez l’évolution et appliquez le logigramme en vigueur.' },
    { id:'suap-6', q:'Pourquoi réévaluer régulièrement une victime pendant la prise en charge ?', answers:['Pour remplir davantage de documents','Parce que son état et les priorités peuvent évoluer','Pour éviter de transmettre un bilan','Uniquement pour vérifier son identité'], explain:'La surveillance permet de détecter rapidement une aggravation ou une amélioration et d’adapter la conduite.' },
    { id:'suap-7', q:'Lors d’un arrêt cardiaque, quel est l’intérêt du défibrillateur automatisé externe ?', answers:['Mesurer la tension artérielle','Remplacer durablement les compressions','Analyser le rythme et délivrer un choc si indiqué','Réchauffer la victime'], explain:'Le DAE guide l’analyse du rythme et indique si un choc est nécessaire. Reprenez immédiatement la RCP selon ses consignes.' },
    { id:'suap-8', q:'Quel élément doit figurer dans une transmission concernant une douleur ?', answers:['Uniquement le métier de la victime','La plainte, sa localisation, son début et son évolution','Une hypothèse diagnostique certaine','Le nom du premier témoin seulement'], explain:'Une description précise et factuelle de la plainte aide à l’évaluation médicale.' },
    { id:'suap-9', q:'Une victime inconsciente respire normalement. Quelle priorité reste essentielle ?', answers:['Lui faire boire de l’eau','La laisser seule quelques minutes','Assurer la liberté des voies aériennes et surveiller la respiration','La faire se relever'], explain:'La liberté des voies aériennes et la surveillance continue sont essentielles. La conduite dépend du contexte traumatique et du référentiel.' },
    { id:'suap-10', q:'Pourquoi noter l’heure d’apparition d’un symptôme ?', answers:['Pour organiser les relèves','Pour disposer d’un repère utile à l’évaluation et à l’orientation','Pour déterminer automatiquement un diagnostic','Pour remplacer les constantes'], explain:'La chronologie des signes peut influencer les décisions médicales, notamment dans certaines urgences neurologiques.' },
    { id:'suap-11', q:'Quel comportement adopter si l’état de la victime se dégrade ?', answers:['Attendre le prochain bilan prévu','Poursuivre exactement comme avant','Réévaluer, alerter et adapter la prise en charge dans son cadre de compétence','Interrompre toute surveillance'], explain:'Toute aggravation impose une réévaluation et une transmission rapide selon l’organisation des secours.' },
    { id:'suap-12', q:'Lors d’un bilan, pourquoi distinguer les faits observés des propos rapportés ?', answers:['Pour rendre la transmission plus longue','Pour identifier clairement l’origine et la fiabilité des informations','Pour éviter de transmettre les témoignages','Cela n’a aucune utilité'], explain:'Distinguer observation directe et information rapportée rend le bilan plus précis et exploitable.' }
  ],
  'INCENDIE': [
    { id:'inc-1', q:'Lors d’une reconnaissance, quelle priorité reste permanente ?', answers:['La rapidité à tout prix','La sécurité des intervenants et des personnes','La recherche du matériel','La limitation des communications'], explain:'La sécurité doit être réévaluée en continu, dans le respect des ordres et procédures opérationnelles.' },
    { id:'inc-2', q:'À quoi sert un compte rendu régulier au commandement ?', answers:['À partager l’évolution de la situation et les besoins','À clôturer automatiquement l’intervention','À éviter les communications radio','À remplacer la reconnaissance'], explain:'Les informations actualisées permettent au commandement d’adapter la réponse opérationnelle.' },
    { id:'inc-3', q:'Pourquoi les fumées d’incendie représentent-elles un danger majeur ?', answers:['Elles sont toujours visibles à distance','Elles peuvent être toxiques, chaudes et réduire la visibilité','Elles ne présentent un risque qu’à l’extérieur','Elles sont sans danger avec un casque'], explain:'Les fumées peuvent provoquer intoxication, brûlures et désorientation. L’engagement doit respecter les procédures et protections adaptées.' },
    { id:'inc-4', q:'Quel signe doit conduire à une réévaluation immédiate de la situation lors d’un feu de structure ?', answers:['Une évolution inhabituelle des fumées ou des signes de fragilisation','La présence d’un véhicule stationné','La couleur des uniformes','Le nombre de fenêtres déjà ouvertes'], explain:'Les signes d’évolution du feu et du bâtiment doivent être signalés et intégrés à l’analyse de risque.' },
    { id:'inc-5', q:'Pourquoi la ventilation opérationnelle doit-elle être coordonnée ?', answers:['Pour ouvrir toutes les issues le plus vite possible','Pour éviter toute communication entre équipes','Parce qu’elle peut modifier les flux d’air et le développement du feu','Parce qu’elle remplace l’extinction'], explain:'Une action de ventilation non coordonnée peut aggraver la situation. Elle s’intègre à une stratégie décidée et partagée.' },
    { id:'inc-6', q:'Avant de mettre en œuvre une alimentation en eau, que faut-il vérifier ?', answers:['Uniquement la couleur du raccord','La ressource disponible, le dispositif et les besoins annoncés','Que la pompe fonctionne sans surveillance','Que tous les établissements utilisent le même montage'], explain:'L’alimentation doit être adaptée aux ressources, aux matériels et aux besoins définis par le commandement.' },
    { id:'inc-7', q:'Quel est l’intérêt de maintenir le contact entre les équipes engagées ?', answers:['Partager les informations et permettre une réaction en cas de difficulté','Éviter les comptes rendus','Autoriser chacun à changer de mission librement','Réduire les contrôles de sécurité'], explain:'Le suivi des équipes et les communications contribuent à la sécurité et à la coordination.' },
    { id:'inc-8', q:'À quoi sert la reconnaissance des locaux et des accès ?', answers:['À choisir une décoration de façade','À identifier les enjeux, les cheminements et les dangers','À éviter d’informer le commandement','À déterminer la valeur du mobilier'], explain:'La reconnaissance apporte les éléments nécessaires à l’analyse et à la conduite de l’intervention.' },
    { id:'inc-9', q:'Après une exposition possible aux fumées, quelle attitude adopter ?', answers:['Ne rien signaler si aucun symptôme immédiat','Évaluer et signaler l’exposition selon la procédure, puis appliquer les mesures prévues','Reprendre immédiatement une nouvelle mission','Masquer l’exposition pour ne pas retarder l’équipe'], explain:'Une exposition doit être signalée et prise en compte. Les procédures de suivi et de décontamination s’appliquent.' },
    { id:'inc-10', q:'Pourquoi contrôler régulièrement la progression d’un établissement ?', answers:['Pour vérifier l’adéquation du dispositif et anticiper les difficultés','Pour accélérer sans tenir compte des pertes de charge','Pour éviter les échanges radio','Pour supprimer les points de contrôle'], explain:'Le contrôle de la progression, de l’alimentation et des conditions d’engagement contribue à la sécurité.' }
  ],
  'SECOURS ROUTIER': [
    { id:'sr-1', q:'Sur un accident de circulation, quel élément doit être réévalué en continu ?', answers:['La couleur des véhicules','Le risque lié à la circulation et à l’environnement','La marque des téléphones','Le modèle des vêtements'], explain:'Les risques peuvent évoluer. La protection des intervenants et des victimes doit être adaptée en permanence.' },
    { id:'sr-2', q:'Pourquoi coordonner les actions avec les autres services présents ?', answers:['Pour éviter les actions contradictoires et partager les informations','Pour multiplier les intervenants au même endroit','Pour retarder la prise en charge','Pour supprimer les comptes rendus'], explain:'La coordination améliore la sécurité et la cohérence de l’intervention.' },
    { id:'sr-3', q:'Avant toute action sur un véhicule accidenté, quelle démarche est essentielle ?', answers:['Commencer immédiatement la découpe','Identifier les risques et stabiliser le véhicule selon les consignes','Débrancher au hasard les câbles visibles','Déplacer le véhicule à la main'], explain:'La reconnaissance des dangers et la stabilisation adaptée précèdent les actions techniques.' },
    { id:'sr-4', q:'Pourquoi identifier l’énergie embarquée d’un véhicule ?', answers:['Pour connaître sa valeur commerciale','Pour adapter la sécurisation et éviter une intervention dangereuse','Pour choisir la couleur du balisage','Pour déterminer le nombre de témoins'], explain:'Les motorisations et stockages d’énergie présentent des risques spécifiques. Utilisez les informations et procédures adaptées.' },
    { id:'sr-5', q:'Quel document peut aider à connaître les zones de danger d’un véhicule ?', answers:['La carte grise uniquement','La fiche de secours du constructeur','Le carnet d’entretien du propriétaire uniquement','Un plan routier général'], explain:'La fiche de secours constructeur localise notamment des éléments utiles aux opérations de désincarcération.' },
    { id:'sr-6', q:'Quel est le but principal de la protection de la zone d’intervention ?', answers:['Faciliter le passage des curieux','Réduire le risque de suraccident et protéger les intervenants','Empêcher les autres secours d’accéder au site','Remplacer la signalisation réglementaire'], explain:'La protection de la zone vise à limiter l’exposition au trafic et aux dangers environnants, selon les consignes applicables.' },
    { id:'sr-7', q:'Que faire en présence d’un véhicule électrique ou hybride dont l’état est incertain ?', answers:['Couper tous les câbles orange','Appliquer les procédures spécifiques, identifier le véhicule et signaler le risque','Toucher la batterie pour vérifier sa température','Considérer qu’il n’y a aucun risque moteur arrêté'], explain:'Ne manipulez pas les composants haute tension. Identifiez le véhicule et appliquez les consignes spécialisées.' },
    { id:'sr-8', q:'Pourquoi surveiller un véhicule après une collision importante ?', answers:['Parce que certains risques peuvent évoluer après le choc','Uniquement pour relever son kilométrage','Pour vérifier la pression des pneus','Parce que le véhicule doit rester sous tension'], explain:'Les risques mécaniques, électriques ou thermiques peuvent évoluer. Maintenez la surveillance selon les procédures.' },
    { id:'sr-9', q:'Quel élément doit être transmis au commandement lors de la reconnaissance ?', answers:['Les éléments utiles sur les victimes, les dangers, les accès et les besoins','Uniquement la marque du véhicule','Une estimation du coût des réparations','Le nom du propriétaire seulement'], explain:'Une reconnaissance utile fournit une situation claire, les risques identifiés et les besoins opérationnels.' }
  ],
  'DIV': [
    { id:'div-1', q:'Quel est le but d’un message radio structuré ?', answers:['Transmettre une information claire et exploitable','Parler le plus longtemps possible','Éviter de préciser sa localisation','Remplacer les ordres du commandement'], explain:'Une transmission concise, organisée et actualisée facilite la coordination.' },
    { id:'div-2', q:'Que faire si une information opérationnelle importante n’a pas été comprise ?', answers:['Supposer qu’elle a été reçue','Demander une répétition ou une confirmation','Ne rien signaler','Changer de mission sans prévenir'], explain:'Les informations critiques doivent être confirmées afin de limiter les incompréhensions.' },
    { id:'div-3', q:'Lors d’une intervention impliquant un animal potentiellement dangereux, quelle priorité adopter ?', answers:['Tenter de le saisir immédiatement','Maintenir une distance de sécurité et demander les compétences adaptées','Laisser les témoins le manipuler','S’approcher pour identifier son propriétaire'], explain:'La sécurité des personnes prime. La capture ou la manipulation relève de personnels équipés et compétents.' },
    { id:'div-4', q:'Lors d’une inondation, pourquoi éviter de s’engager dans une eau dont la profondeur ou le courant sont inconnus ?', answers:['Parce que l’eau peut masquer des pièges et exercer une force importante','Parce que l’eau abîme uniquement les chaussures','Parce que la visibilité est toujours parfaite','Parce que le risque disparaît avec un véhicule'], explain:'La profondeur, le courant, les obstacles et les ouvertures masquées rendent l’eau dangereuse. Appliquez les consignes de sécurité.' },
    { id:'div-5', q:'Lors d’un bâchage après intempéries, quel point doit être anticipé ?', answers:['L’accès en hauteur, les conditions météo et la sécurisation de la zone','La rapidité au détriment des protections','Le déplacement des témoins sur la toiture','La suppression de toute reconnaissance'], explain:'Les interventions en hauteur et sur toiture exigent une évaluation des risques et des moyens adaptés.' },
    { id:'div-6', q:'Face à un danger non identifié sur intervention, quelle attitude est la plus adaptée ?', answers:['Le manipuler pour comprendre','S’en éloigner, protéger la zone et transmettre l’information','Demander à un témoin de le déplacer','Continuer sans en tenir compte'], explain:'Ne pas improviser face à un danger inconnu : protéger, alerter et attendre les moyens compétents.' },
    { id:'div-7', q:'Pourquoi rendre compte même lors d’une intervention apparemment simple ?', answers:['Pour assurer le suivi, signaler les risques et tracer les actions utiles','Pour occuper le canal radio','Pour éviter la coordination','Pour remplacer le bilan de fin d’intervention'], explain:'Le compte rendu permet au commandement de suivre la situation et d’adapter les moyens si nécessaire.' }
  ],
  'CHEF D’ÉQUIPE': [
    { id:'ce-1', q:'Quel rôle est essentiel pour un chef d’équipe ?', answers:['Veiller à la compréhension des missions et à la sécurité de l’équipe','Agir sans rendre compte','Ignorer l’évolution de la situation','Confier les décisions à un témoin'], explain:'Le chef d’équipe transmet les consignes, contrôle leur compréhension et rend compte selon l’organisation.' },
    { id:'ce-2', q:'Face à une évolution du risque, quelle attitude adopter ?', answers:['Poursuivre la mission sans changement','Réévaluer, adapter et rendre compte','Attendre la fin de la mission','Ne pas informer l’équipe'], explain:'L’analyse de situation est continue. Toute adaptation se fait dans le cadre du commandement et des procédures.' },
    { id:'ce-3', q:'Avant le départ en mission, que doit permettre un briefing ?', answers:['Clarifier l’objectif, les rôles, les risques et les communications','Donner uniquement l’adresse','Remplacer les vérifications du matériel','Éviter les questions de l’équipe'], explain:'Un briefing compris par tous facilite l’exécution de la mission et la sécurité collective.' },
    { id:'ce-4', q:'Un équipier signale une difficulté ou un danger. Que doit faire le chef d’équipe ?', answers:['Écarter le signalement pour garder le rythme','Écouter, évaluer, prendre les mesures adaptées et rendre compte','Attendre le bilan de fin','Demander de poursuivre sans vérification'], explain:'Les remontées terrain sont essentielles à la sécurité. Elles doivent être évaluées et traitées.' },
    { id:'ce-5', q:'Pourquoi vérifier la compréhension d’une consigne ?', answers:['Pour s’assurer que l’action attendue est comprise et réalisable','Pour ralentir volontairement l’intervention','Pour éviter les transmissions','Pour transférer la responsabilité à l’équipier'], explain:'Une consigne claire et comprise limite les erreurs et les actions contradictoires.' },
    { id:'ce-6', q:'Que faire si la mission dépasse les capacités ou les moyens de l’équipe ?', answers:['Improviser une technique non maîtrisée','Signaler la limite et demander les moyens ou renforts adaptés','Poursuivre sans en informer le chef d’agrès','Séparer l’équipe sans consigne'], explain:'L’équipe agit dans ses compétences et moyens. Les limites doivent être signalées rapidement.' },
    { id:'ce-7', q:'À quoi sert le contrôle de l’effectif et de la position des équipiers ?', answers:['À savoir où se trouve chacun et à maintenir la cohésion et la sécurité','À remplacer les communications radio','À éviter les relèves','À établir un classement individuel'], explain:'Le suivi de l’effectif et des positions est un élément de sécurité et de coordination.' }
  ],
  'CHEF D’AGRÈS': [
    { id:'ca-1', q:'Quelle est une responsabilité essentielle du chef d’agrès ?', answers:['Conduire et coordonner l’action de son agrès dans le cadre fixé','Remplacer le COS en toute circonstance','Ne jamais communiquer avec son équipe','Agir sans tenir compte de la mission'], explain:'Le chef d’agrès organise l’action de son agrès, veille à la sécurité et rend compte dans la chaîne de commandement.' },
    { id:'ca-2', q:'Pourquoi réaliser des comptes rendus réguliers ?', answers:['Pour informer le commandement de la situation, des actions et des besoins','Pour éviter toute traçabilité','Uniquement à la fin de l’intervention','Pour transmettre des informations non vérifiées'], explain:'Les comptes rendus permettent le suivi et l’adaptation du dispositif.' },
    { id:'ca-3', q:'À la prise de mission, quelle démarche doit guider le chef d’agrès ?', answers:['Comprendre la mission, apprécier les risques et organiser son agrès','Engager immédiatement tout le personnel sans consigne','Attendre que chaque équipier choisisse son poste','Ignorer les informations du commandement'], explain:'Le chef d’agrès traduit la mission en actions adaptées aux moyens, compétences et risques.' },
    { id:'ca-4', q:'Une information nouvelle remet en cause la stratégie en cours. Que doit faire le chef d’agrès ?', answers:['La conserver pour le bilan final','La transmettre et demander ou appliquer l’adaptation dans la chaîne de commandement','Poursuivre sans réévaluation','Modifier seul la mission générale'], explain:'Les informations déterminantes doivent remonter rapidement. L’action reste inscrite dans la chaîne de commandement.' },
    { id:'ca-5', q:'Pourquoi suivre les ressources et les besoins de son agrès ?', answers:['Pour anticiper les limites, la relève et les demandes de moyens','Pour éviter de demander du renfort','Pour connaître uniquement le nombre de véhicules','Pour remplacer le suivi des personnels'], explain:'Le suivi des ressources permet d’anticiper les besoins et de maintenir une action cohérente et sûre.' },
    { id:'ca-6', q:'Quel comportement est attendu lorsqu’un ordre paraît irréalisable en sécurité ?', answers:['L’exécuter sans rien signaler','Alerter immédiatement sur la difficulté et proposer les éléments utiles à la décision','L’ignorer sans informer personne','Demander aux équipiers de décider seuls'], explain:'Les limites opérationnelles doivent être exprimées clairement afin que le commandement puisse adapter la mission.' },
    { id:'ca-7', q:'Quel est l’objectif d’un compte rendu de fin d’action ?', answers:['Présenter les actions réalisées, les résultats et les difficultés rencontrées','Attribuer des notes aux victimes','Remplacer le compte rendu radio initial','Éviter toute transmission au commandement'], explain:'Le retour d’information permet le suivi opérationnel et contribue au retour d’expérience.' }
  ]
};
const nav: {label:Page; icon:any}[] = [
  {label:'Accueil',icon:Home},{label:'Fiches',icon:BookOpen},{label:'Outils',icon:Wrench},{label:'Quiz',icon:Target},{label:'Favoris',icon:Bookmark}
];
const nominalLoss: Record<string, {flow:number; loss:number}> = {
  '45': {flow:250,loss:1.5}, '70': {flow:500,loss:0.55}, '110': {flow:1000,loss:0.28}
};
const APP_VERSION = '0.25.0';
const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined) || 'https://jmljypcvhxhidmcuecik.supabase.co';
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) || 'sb_publishable_zFNLejwB5eGod9lREqaXlg_uhce60Q_';
const supabase: SupabaseClient = createClient(supabaseUrl, supabaseAnonKey);

type RouteState = { page:Page; intervention:boolean; section:'menu'|'fiches-suap'|'fiches-autre'|'commandement'|'tools'; sheetSlug:string|null; quizSlug:string|null };
const routeBase = import.meta.env.BASE_URL.replace(/\/$/,'');
function routeSlug(value:string) { return value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''); }
function sheetRouteSlug(sheet:Sheet) { const routeCategory=sheet.category==='AUTRE'?(({'Incendie':'INCENDIE','Secours routier':'SECOURS ROUTIER','Feux espaces naturels':'FEUX ESPACES NATURELS','Inondation':'INONDATION','Électricité':'ÉLECTRICITÉ'} as Record<string,string>)[sheet.subcategory??'']??'DIV'):sheet.category; return `${routeSlug(routeCategory)}/${routeSlug(sheet.title)}-${routeSlug(sheet.kind??'fiche')}`; }
function readAppRoute(pathname:string):RouteState {
  const relative = routeBase && pathname.startsWith(routeBase) ? pathname.slice(routeBase.length) : pathname;
  const parts = relative.split('/').filter(Boolean); const root = parts[0] ?? '';
  const base = {intervention:false,section:'menu' as const,sheetSlug:null as string|null,quizSlug:null as string|null};
  if(root==='intervention') { const sections:Record<string,RouteState['section']> = {suap:'fiches-suap',divers:'fiches-autre',commandement:'commandement',outils:'tools'}; return {...base,page:'Accueil',intervention:true,section:sections[parts[1]]??'menu',sheetSlug:parts.length>2?parts.slice(2).join('/'):null}; }
  if(root==='fiches') return {...base,page:'Fiches',sheetSlug:parts.length>1?parts.slice(1).join('/'):null};
  if(root==='outils') return {...base,page:'Outils'}; if(root==='quiz') return {...base,page:'Quiz',quizSlug:parts[1]??null};
  if(root==='favoris') return {...base,page:'Favoris'}; if(root==='membre') return {...base,page:'Membre'}; if(root==='edition') return {...base,page:'Édition'};
  const legalRoutes:Record<string,LegalPageKey> = {'mentions-legales':'Mentions légales','conditions-utilisation':'Conditions d’utilisation','confidentialite':'Confidentialité','cookies':'Cookies','avertissement-operationnel':'Avertissement opérationnel','donnees-personnelles':'Données personnelles'};
  if(legalRoutes[root]) return {...base,page:legalRoutes[root]};
  return {...base,page:'Accueil'};
}
function appPathFor(page:Page,opened:Sheet|null,intervention:boolean,section:RouteState['section'],interventionSheet:Sheet|null,quizCategory:string|null) {
  let path:string;
  if(intervention) { const sections:Record<RouteState['section'],string> = {menu:'','fiches-suap':'suap','fiches-autre':'divers',commandement:'commandement',tools:'outils'}; path='/intervention'+(sections[section]?'/'+sections[section]:'')+(interventionSheet?'/'+sheetRouteSlug(interventionSheet):''); }
  else if(opened) path='/fiches/'+sheetRouteSlug(opened);
  else if(page==='Quiz'&&quizCategory) path='/quiz/'+routeSlug(quizCategory);
  else path=({'Accueil':'/','Fiches':'/fiches','Outils':'/outils','Quiz':'/quiz','Favoris':'/favoris','Membre':'/membre','Édition':'/edition','Mentions légales':'/mentions-legales','Conditions d’utilisation':'/conditions-utilisation','Confidentialité':'/confidentialite','Cookies':'/cookies','Avertissement opérationnel':'/avertissement-operationnel','Données personnelles':'/donnees-personnelles'} as Record<Page,string>)[page];
  return `${routeBase}${path}` || '/';
}
const initialRoute = readAppRoute(window.location.pathname);
function localDateKey() {
  const d = new Date();
  return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
}

function dailyQuestionIndex(dateKey:string,total:number) {
  if(total<=0) return 0;
  const hashText=(value:string)=>{let hash=2166136261;for(let i=0;i<value.length;i++){hash^=value.charCodeAt(i);hash=Math.imul(hash,16777619);}return hash>>>0;};
  const [year,month,day]=dateKey.split('-').map(Number);
  const dayNumber=Math.floor(Date.UTC(year,month-1,day)/86400000);
  const gcd=(a:number,b:number):number=>b===0?a:gcd(b,a%b);
  let multiplier=total===52?37:((hashText('binome-daily-'+total)%total)||1);
  while(gcd(multiplier,total)!==1){multiplier=(multiplier+1)%total;if(multiplier===0)multiplier=1;}
  const offset=total===52?21:hashText('binome-offset-'+total)%total;
  return (((dayNumber%total)*multiplier)+offset)%total;
}

type SheetReportProps = { sheet:Sheet; supabase:SupabaseClient|null; user:User|null; onLogin:()=>void };
function SheetReport({sheet,supabase,user,onLogin}:SheetReportProps) {
  const [expanded,setExpanded] = useState(false);
  const [message,setMessage] = useState('');
  const [feedback,setFeedback] = useState('');
  const [busy,setBusy] = useState(false);
  const submit = async (event:FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if(!user||!supabase){setFeedback('Connectez-vous pour transmettre une erreur.');return;}
    if(message.trim().length<10){setFeedback('Décrivez l’erreur en au moins 10 caractères.');return;}
    setBusy(true);setFeedback('');
    const {error}=await supabase.from('user_reports').insert({
      user_id:user.id,
      category:'Erreur de contenu',
      subject:('Erreur dans la fiche : '+sheet.title).slice(0,120),
      message:message.trim(),
      page_path:window.location.pathname
    });
    setBusy(false);
    if(error){
      setFeedback(error.message.includes('Limite de signalements')?'Vous avez atteint la limite de signalements. Réessayez dans une heure.':'Envoi impossible. Vérifiez votre connexion puis réessayez.');
      return;
    }
    setMessage('');
    setFeedback('Merci ! Votre signalement a été transmis à l’équipe BINÔME. Il est maintenant en attente de traitement.');
  };
  return <section className="sheet-report-box" aria-label="Signaler une erreur dans cette fiche">
    <div className="sheet-report-header">
      <div className="sheet-report-symbol"><Flag size={18}/></div>
      <div className="sheet-report-copy"><b>Une erreur dans cette fiche ?</b><p>Aidez-nous à améliorer son contenu en nous indiquant ce qui doit être corrigé.</p></div>
      <button type="button" className="primary-btn sheet-report-trigger" onClick={()=>{setExpanded(value=>!value);setFeedback('');}}>{expanded?'Fermer':'Signaler une erreur'}</button>
    </div>
    {expanded&&(user?<form className="sheet-report-form" onSubmit={submit}>
      <label htmlFor={'sheet-report-message-'+sheet.id}>Description de l’erreur</label>
      <textarea id={'sheet-report-message-'+sheet.id} required minLength={10} maxLength={3000} rows={4} value={message} onChange={event=>setMessage(event.target.value)} placeholder="Indiquez le passage concerné et expliquez ce qui vous semble incorrect…"/>
      <p className="report-context">Ne transmettez aucune donnée personnelle de victime, donnée de santé, photographie ou information opérationnelle confidentielle.</p>
      <button className="primary-btn wide" disabled={busy||message.trim().length<10}>{busy?'Envoi…':'Envoyer le signalement'} <ArrowRight size={16}/></button>
    </form>:<div className="sheet-report-login"><p>Connectez-vous pour signaler une erreur dans cette fiche.</p><button type="button" className="primary-btn" onClick={onLogin}>Accéder à la connexion</button></div>)}
    {feedback&&<p className="auth-message sheet-report-feedback" role="status">{feedback}</p>}
  </section>;
}

function App() {
  const [page,setPage] = useState<Page>(initialRoute.page);
  const [routeReady,setRouteReady] = useState(!initialRoute.sheetSlug);
  const [pendingSheetSlug,setPendingSheetSlug] = useState<string|null>(initialRoute.sheetSlug);
  const [theme,setTheme] = useState<'dark'|'light'>(() => {
    try {
      const saved = window.localStorage.getItem('binome-theme');
      if (saved === 'dark' || saved === 'light') return saved;
      return window.matchMedia?.('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
    } catch { return 'dark'; }
  });
  const [isOnline,setIsOnline] = useState(() => navigator.onLine);
  const [installPrompt,setInstallPrompt] = useState<BeforeInstallPromptEvent|null>(null);
  const [showInstallHelp,setShowInstallHelp] = useState(false);
  const [installDismissed,setInstallDismissed] = useState(() => {
    try { return window.localStorage.getItem('binome-install-dismissed') === '1'; } catch { return false; }
  });
  const [isInstallableDevice,setIsInstallableDevice] = useState(false);
  const [isIosDevice,setIsIosDevice] = useState(false);
  const [query,setQuery] = useState('');
  const [globalQuery,setGlobalQuery] = useState('');
  const [globalSearchOpen,setGlobalSearchOpen] = useState(false);
  const [category,setCategory] = useState('TOUT');
  const [sheetMode,setSheetMode] = useState<'Formation'|'Urgence'>('Urgence');
  const [favorites,setFavorites] = useState<string[]>([]);
  const [sheets,setSheets] = useState<Sheet[]>(initialSheets.filter(s=>s.kind!=='Révision'));
  const [contentReady,setContentReady] = useState(false);
  const [quizSetsState,setQuizSetsState] = useState<Record<string,QuizQuestion[]>>(quizSets);
  const [opened,setOpened] = useState<Sheet|null>(null);
  const [quizCategory,setQuizCategory] = useState<string|null>(()=>initialRoute.quizSlug?Object.keys(quizSets).find(value=>routeSlug(value)===initialRoute.quizSlug)??null:null);
  const [quizIndex,setQuizIndex] = useState(0);
  const [quizAnswer,setQuizAnswer] = useState<number|null>(null);
  const [quizFeedback,setQuizFeedback] = useState<boolean|null>(null);
  const [dailyAnswer,setDailyAnswer] = useState<DailyAnswer|null>(null);
  const [totalPoints,setTotalPoints] = useState(0);
  const [dailySelection,setDailySelection] = useState<number|null>(null);
  const [leaderboardPeriod,setLeaderboardPeriod] = useState<'month'|'global'>('month');
  const [leaderboards,setLeaderboards] = useState<{month:LeaderboardEntry[];global:LeaderboardEntry[]}>({month:[],global:[]});
  const [user,setUser] = useState<User|null>(null);
  const [profile,setProfile] = useState<MemberProfile|null>(null);
  const [reportCounts,setReportCounts] = useState({pending:0,assistance:0});
  const [editorTargetSheetId,setEditorTargetSheetId] = useState<string|null>(null);
  const [authMode,setAuthMode] = useState<'login'|'signup'>('login');
  const [displayName,setDisplayName] = useState('');
  const [profileName,setProfileName] = useState('');
  const [newPassword,setNewPassword] = useState('');
  const [confirmPassword,setConfirmPassword] = useState('');
  const [settingsMessage,setSettingsMessage] = useState('');
  const [settingsBusy,setSettingsBusy] = useState(false);
  const [deleteConfirmText,setDeleteConfirmText] = useState('');
  const [deleteBusy,setDeleteBusy] = useState(false);
  const [email,setEmail] = useState('');
  const [password,setPassword] = useState('');
  const [authMessage,setAuthMessage] = useState('');
  const [authBusy,setAuthBusy] = useState(false);
  const [legalAccepted,setLegalAccepted] = useState(false);
  const [intervention,setIntervention] = useState(initialRoute.intervention);
  const [interventionSection,setInterventionSection] = useState<RouteState['section']>(initialRoute.section);
  const [interventionSheet,setInterventionSheet] = useState<Sheet|null>(null);
  const [interventionBlock,setInterventionBlock] = useState<string|null>(null);
  const goInterventionSection = (section: typeof interventionSection) => { if(profile?.role==='civil'&&(section==='fiches-autre'||section==='commandement')) return; setInterventionSection(section); setInterventionBlock(null); setInterventionSheet(null); setQuery(''); };
  const goInterventionMenu = () => { setInterventionSection('menu'); setInterventionBlock(null); setInterventionSheet(null); setQuery(''); };
  const [menuOpen,setMenuOpen] = useState(false);
  const [pulse,setPulse] = useState<number[]>([]);
  const [pulseStarted,setPulseStarted] = useState<number|null>(null);
  const [pulseRunning,setPulseRunning] = useState(false);
  const [pulseElapsed,setPulseElapsed] = useState(0);
  const [timerNow,setTimerNow] = useState(Date.now());
  const [diameter,setDiameter] = useState('45');
  const [flow,setFlow] = useState('250');
  const [length,setLength] = useState('40');
  const [elevation,setElevation] = useState('0');
  const [ariBottleVolume,setAriBottleVolume] = useState('6');
  const [ariPressure,setAriPressure] = useState('300');
  const [ariConsumption,setAriConsumption] = useState('100');
  const [floodArea,setFloodArea] = useState('100');
  const [floodDepth,setFloodDepth] = useState('20');

  useEffect(() => {
    try { window.localStorage.setItem('binome-theme',theme); } catch { /* Le thème reste utilisable sans stockage local. */ }
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content',theme==='dark'?'#111318':'#F1EBDD');
  },[theme]);

  useEffect(() => {
    const ua = navigator.userAgent || '';
    const ios = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const standalone = window.matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & {standalone?: boolean}).standalone === true;
    const mobile = window.matchMedia('(max-width: 767px)').matches || /Android|iPhone|iPad|iPod/i.test(ua);
    setIsIosDevice(ios);
    setIsInstallableDevice(mobile && !standalone);
    if (standalone) setInstallDismissed(true);
    const onBeforeInstall = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as BeforeInstallPromptEvent);
    };
    const onInstalled = () => { setInstallPrompt(null); setInstallDismissed(true); setShowInstallHelp(false); };
    window.addEventListener('beforeinstallprompt',onBeforeInstall);
    window.addEventListener('appinstalled',onInstalled);
    return () => { window.removeEventListener('beforeinstallprompt',onBeforeInstall); window.removeEventListener('appinstalled',onInstalled); };
  },[]);

  const installApp = async () => {
    if (!installPrompt) { setShowInstallHelp(true); return; }
    await installPrompt.prompt();
    const choice = await installPrompt.userChoice;
    if (choice.outcome === 'accepted') { setInstallPrompt(null); setInstallDismissed(true); }
  };

  const dismissInstallBanner = () => {
    setInstallDismissed(true);
    try { window.localStorage.setItem('binome-install-dismissed','1'); } catch { /* Le bandeau reste masqué pendant cette session. */ }
  };

  useEffect(() => {
    const updateConnection = () => setIsOnline(navigator.onLine);    window.addEventListener('online',updateConnection);
    window.addEventListener('offline',updateConnection);
    return () => { window.removeEventListener('online',updateConnection); window.removeEventListener('offline',updateConnection); };
  },[]);

  const refreshContent = async () => {    if (!supabase) return;
    const [sheetResult,quizResult] = await Promise.all([
      supabase.from('content_sheets').select('*').order('title',{ascending:true}),
      supabase.from('quiz_questions_public').select('*').order('sort_order')
    ]);
    if (!sheetResult.error && sheetResult.data?.length) {
      setSheets(sheetResult.data.filter((row:any)=>row.kind!=='Révision').map((row:any)=>({...row,body:Array.isArray(row.body)?row.body:[]})) as Sheet[]);
    }
    if (!quizResult.error && quizResult.data?.length) {
      const grouped:Record<string,QuizQuestion[]> = {};
      for (const row of quizResult.data as any[]) {
        if (!grouped[row.category]) grouped[row.category]=[];
        grouped[row.category].push({id:row.id,q:row.question,answers:Array.isArray(row.answers)?row.answers:[],explain:row.explanation??''});
      }
      for (const category of Object.keys(grouped)) grouped[category].sort((a,b)=>a.q.localeCompare(b.q,'fr'));
      setQuizSetsState(grouped);
    }
    setContentReady(true);
  };
  useEffect(()=>{void refreshContent();},[]);

  useEffect(() => {
    if (!pendingSheetSlug || !contentReady) return;
    const match = sheets.find(sheet => sheetRouteSlug(sheet) === pendingSheetSlug);
    if (match) { if (intervention) setInterventionSheet(match); else setOpened(match); }
    setPendingSheetSlug(null);
    setRouteReady(true);
  },[pendingSheetSlug,contentReady,sheets,intervention]);

  useEffect(() => {
    const onPopState = () => {
      const route = readAppRoute(window.location.pathname);
      setRouteReady(false); setPage(route.page); setIntervention(route.intervention);
      setInterventionSection(route.section); setOpened(null); setInterventionSheet(null);
      setPendingSheetSlug(route.sheetSlug);
      setQuizCategory(route.quizSlug ? Object.keys(quizSets).find(value=>routeSlug(value)===route.quizSlug)??null : null);
      setMenuOpen(false);
      if (!route.sheetSlug) setRouteReady(true);
    };
    window.addEventListener('popstate',onPopState);
    return () => window.removeEventListener('popstate',onPopState);
  },[]);

  useEffect(() => {
    if (!routeReady || pendingSheetSlug) return;
    const target = appPathFor(page,opened,intervention,interventionSection,interventionSheet,quizCategory);
    if (window.location.pathname !== target) window.history.pushState({},'',target);
  },[page,opened,intervention,interventionSection,interventionSheet,quizCategory,routeReady,pendingSheetSlug]);


  useEffect(() => {
    if (!supabase) return;
    let alive = true;
    supabase.auth.getSession().then(({data}) => { if (alive) setUser(data.session?.user ?? null); });
    const {data:{subscription}} = supabase.auth.onAuthStateChange((_event,session) => {
      setUser(session?.user ?? null);
    });
    return () => { alive = false; subscription.unsubscribe(); };
  }, []);
  useEffect(() => {
    if (!user) return;
    try {
      const acceptedAt=sessionStorage.getItem('binome-legal-accepted-at');
      if (acceptedAt) {
        sessionStorage.removeItem('binome-legal-accepted-at');
        void supabase.auth.updateUser({data:{legal_terms_version:'1.0',legal_accepted_at:acceptedAt}});
      }
    } catch { /* L’authentification ne dépend pas du stockage de session. */ }
  },[user]);

  useEffect(() => {
    let active = true;
    let checking = false;
    let fallbackTimer: number | undefined;
    const checkVersion = async () => {
      if (!navigator.onLine || checking) return;
      checking = true;
      try {
        const response = await fetch(`${import.meta.env.BASE_URL}version.json?check=${Date.now()}`, { cache: 'no-store' });
        if (!response.ok) return;
        const latest = await response.json() as { version?: string };
        if (!active || !latest.version || latest.version === APP_VERSION) {
          if (latest.version === APP_VERSION) sessionStorage.removeItem(`binome-update-attempted-${latest.version}`);
          return;
        }
        const currentParts = APP_VERSION.split('.').map(Number);
        const latestParts = latest.version.split('.').map(Number);
        const isNewer = latestParts.some((part, index) => part > (currentParts[index] ?? 0) && latestParts.slice(0, index).every((value, i) => value === (currentParts[i] ?? 0)));
        if (!isNewer) return;

        const attemptKey = `binome-update-attempted-${latest.version}`;
        if (sessionStorage.getItem(attemptKey)) return;
        sessionStorage.setItem(attemptKey, '1');

        const forceReload = () => {
          const url = new URL(import.meta.env.BASE_URL, window.location.origin);
          url.searchParams.set('v', latest.version!);
          window.location.replace(url.toString());
        };

        if ('serviceWorker' in navigator) {
          const registration = await navigator.serviceWorker.getRegistration();
          if (registration) {
            const onControllerChange = () => {
              if (fallbackTimer !== undefined) window.clearTimeout(fallbackTimer);
            };
            navigator.serviceWorker.addEventListener('controllerchange', onControllerChange, { once: true });
            fallbackTimer = window.setTimeout(forceReload, 10000);
            await registration.update();
            if (registration.waiting) registration.waiting.postMessage({ type: 'SKIP_WAITING' });
          } else {
            forceReload();
          }
        } else {
          forceReload();
        }
      } catch {
        // Une vérification échouée ne bloque jamais l'application, notamment hors connexion.
      } finally {
        checking = false;
      }
    };

    void checkVersion();
    const interval = window.setInterval(checkVersion, 60000);
    window.addEventListener('online', checkVersion);
    window.addEventListener('focus', checkVersion);
    return () => {
      active = false;
      window.clearInterval(interval);
      window.removeEventListener('online', checkVersion);
      window.removeEventListener('focus', checkVersion);
      if (fallbackTimer !== undefined) window.clearTimeout(fallbackTimer);
    };
  }, []);

  useEffect(() => {
    if (!supabase || !user) { setProfile(null); return; }
    let alive = true;
    supabase.from('profiles').select('display_name,role,organization_name').eq('id',user.id).maybeSingle().then(({data,error}) => {
      if (!alive) return;
      const nextProfile = !error && data ? data as MemberProfile : null;
      setProfile(nextProfile);
      if (nextProfile) {
        setProfileName(nextProfile.display_name ?? '');
      }
    });
    return () => { alive = false; };
  }, [user]);

  useEffect(() => {
    const role=profile?.role;
    if(!user || (role!=='admin' && role!=='editeur')) { setReportCounts({pending:0,assistance:0}); return; }
    let alive=true;
    const refreshReportCounts=async () => {
      const {data,error}=await supabase.from('user_reports').select('status').in('status',['En attente','Besoin assistance']);
      if(!alive || error) return;
      const rows=(data??[]) as {status:string}[];
      setReportCounts({
        pending:rows.filter(row=>row.status==='En attente').length,
        assistance:rows.filter(row=>row.status==='Besoin assistance').length
      });
    };
    void refreshReportCounts();
    const channel=supabase.channel('binome-report-counts')
      .on('postgres_changes',{event:'*',schema:'public',table:'user_reports'},()=>{void refreshReportCounts();})
      .subscribe();
    const interval=window.setInterval(()=>{void refreshReportCounts();},45000);
    const onFocus=()=>{if(document.visibilityState==='visible')void refreshReportCounts();};
    document.addEventListener('visibilitychange',onFocus);
    return ()=>{alive=false;window.clearInterval(interval);document.removeEventListener('visibilitychange',onFocus);void supabase.removeChannel(channel);};
  },[user?.id,profile?.role]);
  
  useEffect(() => {
    if(profile?.role==='civil' && (interventionSection==='fiches-autre'||interventionSection==='commandement')) {
      setInterventionSection('menu');
      setInterventionBlock(null);
      setInterventionSheet(null);
      setQuery('');
    }
    if(profile?.role==='civil' && opened && opened.category!=='SUAP') setOpened(null);
  },[profile,interventionSection,opened]);


  useEffect(() => {
    if (!user || !supabase) { setFavorites([]); setDailyAnswer(null); setTotalPoints(0); setLeaderboards({month:[],global:[]}); return; }
    let alive = true;
    const loadMemberData = async () => {
      const today = localDateKey();
      const [favResult,dailyResult,scoreResult,monthBoardResult,globalBoardResult] = await Promise.all([
        supabase!.from('user_favorites').select('sheet_id').eq('user_id',user.id),
        supabase!.from('daily_quiz_answers').select('selected_index,points,question_date').eq('user_id',user.id).eq('question_date',today).maybeSingle(),
        supabase!.rpc('get_quiz_points',{p_user_id:user.id}),
        supabase!.rpc('get_quiz_leaderboard',{p_period:'month'}),
        supabase!.rpc('get_quiz_leaderboard',{p_period:'global'})
      ]);
      if (!alive) return;
      if (!favResult.error) setFavorites((favResult.data ?? []).map(row=>row.sheet_id));
      if (!dailyResult.error && dailyResult.data) setDailyAnswer({...dailyResult.data,is_correct:Number(dailyResult.data.points)===2} as DailyAnswer);
      else setDailyAnswer(null);
      if (!scoreResult.error) setTotalPoints(Number(scoreResult.data??0));
      setLeaderboards({month:monthBoardResult.error?[]:(monthBoardResult.data??[]) as LeaderboardEntry[],global:globalBoardResult.error?[]:(globalBoardResult.data??[]) as LeaderboardEntry[]});
    };
    void loadMemberData();
    return () => { alive = false; };
  }, [user]);

  useEffect(() => {
    if (!pulseRunning) return;
    const id = window.setInterval(() => setTimerNow(Date.now()),100);
    return () => window.clearInterval(id);
  }, [pulseRunning]);

  const today = localDateKey();
  const categories = Object.keys(quizSetsState).sort((a,b)=>a.localeCompare(b,'fr'));
  const sheetCategories = useMemo(() => ['TOUT', ...Array.from(new Set(sheets.filter(s=>profile?.role!=='civil'||s.category==='SUAP').map(s=>s.category))).sort((a,b)=>a.localeCompare(b,'fr'))],[sheets,profile]);
  const dailyQuestions = useMemo(() => Object.keys(quizSetsState).sort((a,b)=>a.localeCompare(b,'fr')).flatMap(category=>[...(quizSetsState[category]??[])].sort((a,b)=>a.q.localeCompare(b.q,'fr'))),[quizSetsState]);
  const dailyQuestion = dailyQuestions[dailyQuestionIndex(today,dailyQuestions.length)] ?? Object.values(quizSets)[0][0];
  const dailyPoints = dailyAnswer?.points ?? 0;
  const globalNeedle=globalQuery.trim().toLocaleLowerCase('fr');
  const globalSheetResults=globalNeedle?sheets.filter(s=>(profile?.role!=='civil'||s.category==='SUAP')&&s.kind!=='Révision'&&`${s.title} ${s.summary} ${s.category} ${s.subcategory??''}`.toLocaleLowerCase('fr').includes(globalNeedle)).slice(0,5):[];
  const globalToolCatalog=[
    {id:'tool-pulse',title:'Compteur de pouls',description:'Mesure du pouls et chronomètre',keywords:'pouls bpm fréquence cardiaque'},
    {id:'tool-time',title:'Convertisseur de temps',description:'Minutes et secondes',keywords:'temps minute seconde conversion'},
    {id:'tool-ari',title:'Autonomie ARI',description:'Estimation de l’autonomie respiratoire',keywords:'ari air bouteille pression consommation'},
    {id:'tool-flood',title:'Volume d’inondation',description:'Estimation du volume d’eau',keywords:'inondation eau volume surface hauteur'},
    {id:'tool-loss',title:'Pertes de charge',description:'Estimation hydraulique des tuyaux',keywords:'hydraulique tuyau débit pression perte charge'}
  ];
  const globalToolResults=globalNeedle?globalToolCatalog.filter(t=>`${t.title} ${t.description} ${t.keywords}`.toLocaleLowerCase('fr').includes(globalNeedle)).slice(0,4):[];
  const globalQuizResults=globalNeedle?categories.flatMap(category=>(quizSetsState[category]??[]).filter(q=>`${q.q} ${category}`.toLocaleLowerCase('fr').includes(globalNeedle)).map(q=>({id:q.id,category,question:q.q}))).slice(0,4):[];
  const openGlobalSheet=(sheet:Sheet)=>{setGlobalSearchOpen(false);setGlobalQuery('');openSheet(sheet);};
  const openGlobalQuiz=(category:string)=>{setGlobalSearchOpen(false);setGlobalQuery('');if(!user){go('Membre');setAuthMessage('Connectez-vous pour accéder aux quiz.');return;}go('Quiz');setQuizCategory(category);setQuizIndex(0);setQuizAnswer(null);setQuizFeedback(null);};
  const openGlobalTool=(id:string)=>{setGlobalSearchOpen(false);setGlobalQuery('');go('Outils');window.setTimeout(()=>document.getElementById(id)?.scrollIntoView({behavior:'smooth',block:'center'}),80);};

  const filtered = useMemo(() => sheets.filter(s =>
    (profile?.role!=='civil' || s.category==='SUAP') &&
    (category==='TOUT' || s.category===category) &&
    (page!=='Fiches' || s.kind===sheetMode) &&
    (page!=='Favoris' || favorites.includes(s.id)) &&
    `${s.title} ${s.summary} ${s.category} ${s.subcategory??''}`.toLowerCase().includes(query.toLowerCase())
  ).sort((a,b)=>a.title.localeCompare(b.title,'fr')),[sheets,category,query,page,favorites,sheetMode,profile]);

  const switchOpenedMode = (mode:'Formation'|'Urgence') => {
    if (!opened || opened.kind===mode) return;
    const counterpart = sheets.find(sheet => sheet.category===opened.category && sheet.title===opened.title && sheet.kind===mode);
    if (!counterpart) return;
    setOpened(counterpart);
    setSheetMode(mode);
  };

  const go = (p:Page) => {
    if ((p==='Quiz' || p==='Favoris') && !user) { setPage('Membre'); setAuthMessage('Connectez-vous pour accéder à cette fonctionnalité.'); }
    else setPage(p);
    setOpened(null); setIntervention(false); setInterventionSheet(null); setInterventionSection('menu');
    setQuizCategory(null); setMenuOpen(false); setQuery(''); setCategory('TOUT'); setGlobalSearchOpen(false); setGlobalQuery('');
  };
  const openSheet = (sheet:Sheet) => { setPage('Fiches'); setIntervention(false); setOpened(sheet); setMenuOpen(false); };
  const openReportPage = (path:string) => {
    try {
      const target = new URL(path,window.location.origin);
      if (target.origin !== window.location.origin) return;
      window.open(target.href,'_blank','noopener,noreferrer');
    } catch { /* Un chemin invalide ne doit pas interrompre l’administration. */ }
  };
  const editReportedSheet = (path:string) => {
    try {
      const target = new URL(path,window.location.origin);
      if (target.origin !== window.location.origin) return;
      const route = readAppRoute(target.pathname);
      if (!route.sheetSlug) return;
      const targetSheet = sheets.find(sheet=>sheetRouteSlug(sheet)===route.sheetSlug);
      if (!targetSheet) return;
      setEditorTargetSheetId(targetSheet.id);
      go('Édition');
    } catch { /* Le lien du signalement ne correspond pas à une fiche connue. */ }
  };
  const toggleFav = async (id:string) => {
    if (!user || !supabase) { go('Membre'); return; }
    if (favorites.includes(id)) {
      const {error} = await supabase.from('user_favorites').delete().eq('user_id',user.id).eq('sheet_id',id);
      if (!error) setFavorites(current=>current.filter(x=>x!==id));
    } else {
      const {error} = await supabase.from('user_favorites').insert({user_id:user.id,sheet_id:id});
      if (!error) setFavorites(current=>[...current,id]);
    }
  };
  const submitAuth = async (event:FormEvent) => {
    event.preventDefault();
    if (!supabase || authBusy) return;
    if (authMode==='signup' && !legalAccepted) { setAuthMessage('Veuillez accepter les conditions d’utilisation et la politique de confidentialité.'); return; }
    setAuthBusy(true);
    setAuthMessage('');
    let timeoutId: number | undefined;
    try {
      const request = authMode==='signup'
        ? supabase.auth.signUp({email:email.trim(),password,options:{emailRedirectTo:window.location.origin + window.location.pathname,data:{display_name:displayName.trim(),legal_terms_version:'1.0',legal_accepted_at:new Date().toISOString()}}})
        : supabase.auth.signInWithPassword({email:email.trim(),password});
      const timeout = new Promise<never>((_,reject) => {
        timeoutId = window.setTimeout(() => reject(new Error('La connexion prend trop de temps. Vérifiez votre connexion Internet puis réessayez.')), 15000);
      });
      const result = await Promise.race([request,timeout]);
      if (result.error) setAuthMessage(result.error.message);
      else if (authMode==='signup' && !result.data.session) setAuthMessage('Compte créé. Vérifiez votre boîte mail pour confirmer votre adresse.');
      else {
        setUser(result.data.user);
        setAuthMessage('Connexion réussie.');
      }
    } catch (error) {
      setAuthMessage(error instanceof Error ? error.message : 'Impossible de se connecter. Vérifiez votre connexion puis réessayez.');
    } finally {
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
      setAuthBusy(false);
    }
  };
  const signInWithGoogle = async () => {
    if (!supabase || authBusy) return;
    if (authMode==='signup' && !legalAccepted) { setAuthMessage('Veuillez accepter les conditions d’utilisation et la politique de confidentialité.'); return; }
    try { sessionStorage.removeItem('binome-legal-accepted-at'); if (authMode==='signup') sessionStorage.setItem('binome-legal-accepted-at',new Date().toISOString()); } catch { /* La connexion reste possible. */ }
    setAuthBusy(true);
    setAuthMessage('');
    try {
      const {error} = await supabase.auth.signInWithOAuth({
        provider:'google',
        options:{redirectTo:window.location.origin + window.location.pathname}
      });
      if (error) setAuthMessage(error.message);
    } catch (error) {
      setAuthMessage(error instanceof Error ? error.message : 'Impossible de démarrer la connexion Google. Réessayez.');
    } finally {
      setAuthBusy(false);
    }
  };
  const saveProfile = async (event:FormEvent) => {
    event.preventDefault();
    if (!user || !supabase || !profile) return;
    setSettingsBusy(true); setSettingsMessage('');
    const {data,error} = await supabase.from('profiles').update({
      display_name:profileName.trim() || null,
      organization_name:null
    }).eq('id',user.id).select('display_name,role,organization_name').single();
    setSettingsBusy(false);
    if (error) setSettingsMessage(error.message);
    else { setProfile(data as MemberProfile); setSettingsMessage('Profil mis à jour.'); }
  };
  const changePassword = async (event:FormEvent) => {
    event.preventDefault();
    if (!supabase || newPassword.length < 8) { setSettingsMessage('Le nouveau mot de passe doit contenir au moins 8 caractères.'); return; }
    if (newPassword !== confirmPassword) { setSettingsMessage('Les deux mots de passe ne correspondent pas.'); return; }
    setSettingsBusy(true); setSettingsMessage('');
    const {error} = await supabase.auth.updateUser({password:newPassword});
    setSettingsBusy(false);
    if (error) setSettingsMessage(error.message);
    else { setNewPassword(''); setConfirmPassword(''); setSettingsMessage('Mot de passe modifié avec succès.'); }
  };
  const signOut = async () => { if (supabase) await supabase.auth.signOut(); setPage('Accueil'); };
  const saveDailyAnswer = async () => {
    if (!user || !supabase || dailySelection===null || dailyAnswer) return;
    const {data,error} = await supabase.rpc('submit_daily_quiz_answer',{p_question_id:dailyQuestion.id,p_selected_index:dailySelection,p_question_date:today});
    if (error) { setAuthMessage(error.message.includes('déjà répondu')?'Vous avez déjà répondu à la question du jour.':'Impossible d’enregistrer votre réponse. Réessayez.'); return; }
    const result = Array.isArray(data)?data[0]:data;
    if (!result) { setAuthMessage('La réponse n’a pas pu être confirmée.'); return; }
    const answer={selected_index:Number(result.selected_index),points:Number(result.points),question_date:result.question_date,is_correct:Boolean(result.is_correct),explanation:result.explanation??dailyQuestion.explain};
    setDailyAnswer(answer);setTotalPoints(current=>current+answer.points);setDailySelection(null);
  };
  const submitQuizAnswer = async (index:number) => {
    if (!supabase || quizAnswer!==null) return;
    const {data,error}=await supabase.rpc('check_quiz_answer',{p_question_id:currentQuestion.id,p_selected_index:index});
    if(error){setAuthMessage('Impossible de vérifier cette réponse. Réessayez.');return;}
    const result=Array.isArray(data)?data[0]:data;
    setQuizAnswer(index);setQuizFeedback(Boolean(result?.is_correct));
  };
  const deleteAccount = async () => {
    if(!user||!supabase||deleteConfirmText!=='SUPPRIMER MON COMPTE')return;
    if(!window.confirm('Cette action est définitive. Toutes les données liées à votre compte seront supprimées. Continuer ?'))return;
    setDeleteBusy(true);setSettingsMessage('');
    const {data,error}=await supabase.functions.invoke('delete-account',{body:{confirmation:'SUPPRIMER MON COMPTE'}});
    setDeleteBusy(false);
    if(error||!data?.success){
      let detail=data?.error??error?.message??'La suppression du compte a échoué.';
      try { if(error && 'context' in error && error.context instanceof Response) { const payload=await error.context.clone().json(); detail=payload?.error??detail; } } catch { /* Le message générique reste disponible. */ }
      setSettingsMessage(detail);return;
    }
    await supabase.auth.signOut({scope:'local'});
    setUser(null);setProfile(null);setFavorites([]);setDailyAnswer(null);setTotalPoints(0);setDeleteConfirmText('');
    setAuthMessage('Votre compte BINÔME a été supprimé.');setPage('Membre');
  };

  const pulseTap = () => {
    const now = Date.now();
    if (!pulseRunning) {
      setPulseStarted(now); setPulseElapsed(0); setTimerNow(now); setPulse([now]); setPulseRunning(true);
    } else setPulse(current=>[...current,now]);
  };
  const finishPulse = () => {
    if (!pulseRunning || pulseStarted===null) return;
    const elapsed = Date.now()-pulseStarted;
    setPulseElapsed(elapsed); setTimerNow(Date.now()); setPulseRunning(false);
  };
  const resetPulse = () => { setPulse([]); setPulseStarted(null); setPulseRunning(false); setPulseElapsed(0); };
  const elapsed = pulseRunning && pulseStarted!==null ? timerNow-pulseStarted : pulseElapsed;
  const bpm = pulse.length>1 && elapsed>0 ? Math.round((pulse.length-1)*60000/(pulse[pulse.length-1]-pulse[0])) : null;
  const lossBase = nominalLoss[diameter];
  const flowNumber = Math.max(0,Number(flow)||0);
  const lengthNumber = Math.max(0,Number(length)||0);
  const elevationNumber = Number(elevation)||0;
  const frictionLoss = lossBase.loss*Math.pow(flowNumber/lossBase.flow,2)*(lengthNumber/100);
  const elevationCorrection = elevationNumber/10;
  const totalAdditional = frictionLoss+elevationCorrection;
  const ariVolume = Math.max(0,Number(ariBottleVolume)||0);
  const ariStart = Math.max(0,Number(ariPressure)||0);
  const ariFlow = Math.max(0,Number(ariConsumption)||0);
  const ariUsableAir = ariVolume*ariStart;
  const ariDuration = ariFlow>0 ? ariUsableAir/ariFlow : 0;
  const ariMinutes = Math.floor(ariDuration);
  const ariSeconds = Math.floor((ariDuration-ariMinutes)*60);
  const floodAreaNumber = Math.max(0,Number(floodArea)||0);
  const floodDepthNumber = Math.max(0,Number(floodDepth)||0);
  const floodVolumeM3 = floodAreaNumber*floodDepthNumber/100;
  const floodVolumeLitres = floodVolumeM3*1000;
  const selectedQuiz = quizCategory ? (quizSetsState[quizCategory] ?? []) : [];
  const currentQuestion = selectedQuiz[quizIndex % Math.max(1,selectedQuiz.length)] ?? dailyQuestion;

  const suapTitleToBlock: Record<string,string> = {
    'Bilan initial':'CONSCIENCE',
    'Victime inconsciente':'CONSCIENCE',
    'Suspicion d’AVC':'CONSCIENCE',
    'Crise convulsive':'CONSCIENCE',
    'Malaise':'CONSCIENCE',
    'Malaise hypoglycémique':'CONSCIENCE',
    'Obstruction des voies aériennes':'VENTILATION',
    'Détresse respiratoire':'VENTILATION',
    'Réaction allergique grave':'VENTILATION',
    'Hémorragie':'CIRCULATION',
    'Arrêt cardiaque':'CIRCULATION',
    'Détresse circulatoire':'CIRCULATION',
    'Douleur thoracique':'CIRCULATION',
  };
  const suapBlocks: {key:string;label:string;icon:typeof Brain}[] = [
    {key:'CONSCIENCE',label:'Conscience',icon:Brain},
    {key:'VENTILATION',label:'Ventilation',icon:Wind},
    {key:'CIRCULATION',label:'Circulation',icon:HeartPulse},
  ];
  const autreCatToBlock = (subcategory:string) => subcategory==='Incendie'?'INCENDIE':subcategory==='Secours routier'?'SECOURS ROUTIER':subcategory==='Feux espaces naturels'?'FEN':subcategory==='Inondation'?'INONDATION':subcategory==='Électricité'?'ELECTRICITE':'DIV';
  const autreBlocks: {key:string;label:string;icon:typeof Brain}[] = [
    {key:'INCENDIE',label:'Incendie',icon:Flame},
    {key:'SECOURS ROUTIER',label:'Secours routier',icon:Car},
    {key:'FEN',label:'Feux espaces naturels',icon:TreePine},
    {key:'INONDATION',label:'Inondation',icon:Droplets},
    {key:'ELECTRICITE',label:'Électricité',icon:Zap},
    {key:'DIV',label:'Divers',icon:LayoutGrid},
  ];
  const commandementSheets = sheets.filter(s=>s.category==='COMMANDEMENT' && s.kind==='Urgence');
  const radioSheet = commandementSheets.find(s=>s.title.toLowerCase().includes('transmission')) ?? null;
  const procSheet = commandementSheets.find(s=>s.title.toLowerCase().includes('analyse')) ?? null;

  if (intervention) return <div className="intervention-shell" data-theme={theme}>
    <header className="intervention-header"><button className="intervention-brand" onClick={()=>{setIntervention(false);goInterventionMenu();}} aria-label="Retour à l’accueil"><img src={`${import.meta.env.BASE_URL}binome-icon.svg`} alt=""/><b>BINÔME</b></button><span>MODE INTERVENTION</span><div className="intervention-header-actions"><button className="theme-toggle" onClick={()=>setTheme(current=>current==='dark'?'light':'dark')} aria-label={theme==='dark'?'Activer le mode clair':'Activer le mode sombre'} title={theme==='dark'?'Mode clair':'Mode sombre'}>{theme==='dark'?<Sun size={17}/>:<Moon size={17}/>}</button><button onClick={()=>{if(interventionSection==='menu'){setIntervention(false);setInterventionSheet(null);}else{goInterventionMenu();}}}>{interventionSection==='menu'?'QUITTER':'ACCUEIL'}</button></div></header>
    <main className="intervention-content">
      {interventionSection==='menu'&&<><div className="intervention-intro"><span>ACCÈS RAPIDE</span><h1>De quoi avez-vous besoin ?</h1></div>
        <button className="intervention-action intervention-action-suap" onClick={()=>goInterventionSection('fiches-suap')}><HeartPulse/><span><b>Fiche mémo SUAP</b><small>Bilans, gestes et conduites à tenir secours à personne</small></span><ChevronRight/></button>
        {profile?.role!=='civil'&&<><button className="intervention-action intervention-action-autre" onClick={()=>goInterventionSection('fiches-autre')}><Flame/><span><b>Fiche mémo autre</b><small>Incendie, secours routier, feux d’espaces naturels et interventions diverses (animaux, inondations, bâchages…)</small></span><ChevronRight/></button>
        <button className="intervention-action intervention-action-commandement" onClick={()=>goInterventionSection('commandement')}><Radio/><span><b>Commandement</b><small>Procédures radio, de commandement et fiches mémo</small></span><ChevronRight/></button></>}
        <button className="intervention-action intervention-action-tools" onClick={()=>goInterventionSection('tools')}><Wrench/><span><b>Outils</b><small>Pouls et pertes de charge</small></span><ChevronRight/></button>
        <p className="intervention-warning">Mode simplifié : les fiches restent des aides-mémoires généraux et ne remplacent jamais les protocoles et ordres de votre SDIS.</p>
      </>}
      {(interventionSection==='fiches-suap'||interventionSection==='fiches-autre')&&<section className="intervention-section">
        {!interventionSheet && <button className="intervention-back" onClick={goInterventionMenu}>← Retour à l’accueil intervention</button>}
        <div className="intervention-intro"><span>{interventionSection==='fiches-suap'?'FICHES MÉMO · SUAP':'FICHES MÉMO · AUTRE'}</span><h1>{interventionSheet?interventionSheet.title:interventionBlock?interventionBlock:'Choisir une catégorie'}</h1></div>
        {interventionSheet ? <div className="intervention-open-sheet"><button className="intervention-back" onClick={()=>setInterventionSheet(null)}>← Retour aux fiches</button><p className="intervention-sheet-summary">{interventionSheet.summary}</p><SheetContent body={interventionSheet.body} className="intervention-sheet-body"/><SheetReport sheet={interventionSheet} supabase={supabase} user={user} onLogin={()=>go('Membre')}/></div>
        : interventionBlock ? <>
          <button className="intervention-back" onClick={()=>{setInterventionBlock(null);setQuery('');}}>← Retour aux catégories</button>
          <input className="intervention-search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Rechercher une fiche…"/>
          <div className="intervention-sheet-list">{sheets.filter(s => s.kind === 'Urgence' && (interventionSection==='fiches-suap' ? (s.subcategory?.toUpperCase()??suapTitleToBlock[s.title])===interventionBlock : s.category==='AUTRE' && autreCatToBlock(s.subcategory??'')===interventionBlock) && `${s.title} ${s.summary} ${s.category} ${s.subcategory??''}`.toLowerCase().includes(query.toLowerCase())).sort((a,b)=>a.title.localeCompare(b.title,'fr')).map(s=><button key={s.id} onClick={()=>setInterventionSheet(s)}><span><small>{s.subcategory??s.category}</small><b>{s.title}</b><em>{s.summary}</em></span><ChevronRight/></button>)}</div>
        </> : <div className="intervention-block-grid">
          {(interventionSection==='fiches-suap'?suapBlocks:autreBlocks).map(b=><button key={b.key} className="intervention-block-card" onClick={()=>setInterventionBlock(b.key)}><b.icon/><b>{b.label}</b></button>)}
        </div>}
      </section>}
      {interventionSection==='commandement'&&<section className="intervention-section">
        {!interventionSheet && <button className="intervention-back" onClick={goInterventionMenu}>← Retour à l’accueil intervention</button>}
        <div className="intervention-intro"><span>COMMANDEMENT</span><h1>{interventionSheet?interventionSheet.title:interventionBlock==='FICHES'?'Fiches mémo':'Choisir une rubrique'}</h1></div>
        {interventionSheet ? <><button className="intervention-back" onClick={()=>setInterventionSheet(null)}>← Retour</button><p className="intervention-sheet-summary">{interventionSheet.summary}</p><SheetContent body={interventionSheet.body} className="intervention-sheet-body"/><SheetReport sheet={interventionSheet} supabase={supabase} user={user} onLogin={()=>go('Membre')}/></>
        : interventionBlock==='FICHES' ? <>
          <button className="intervention-back" onClick={()=>{setInterventionBlock(null);setQuery('');}}>← Retour aux rubriques</button>
          <input className="intervention-search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Rechercher une fiche…"/>
          <div className="intervention-sheet-list">{commandementSheets.filter(s=>`${s.title} ${s.summary}`.toLowerCase().includes(query.toLowerCase())).map(s=><button key={s.id} onClick={()=>setInterventionSheet(s)}><span><small>{s.category}</small><b>{s.title}</b></span><ChevronRight/></button>)}</div>
        </> : <div className="intervention-block-grid">
          <button className="intervention-block-card" disabled={!radioSheet} onClick={()=>radioSheet&&setInterventionSheet(radioSheet)}><Radio/><b>Procédure radio</b></button>
          <button className="intervention-block-card" disabled={!procSheet} onClick={()=>procSheet&&setInterventionSheet(procSheet)}><ClipboardList/><b>Procédure de commandement</b></button>
          <button className="intervention-block-card" onClick={()=>setInterventionBlock('FICHES')}><BookOpen/><b>Fiches mémo</b></button>
        </div>}
      </section>}
      {interventionSection==='tools'&&<section className="intervention-section">
        <button className="intervention-back" onClick={goInterventionMenu}>← Retour à l’accueil intervention</button>
        <div className="intervention-intro"><span>OUTILS RAPIDES</span><h1>Outils d’intervention</h1></div>
        <div className="intervention-tool-card"><div className="intervention-tool-heading"><HeartPulse/><b>Compteur de pouls</b></div><div className="intervention-tool-stats"><strong>{bpm??'—'} <small>BPM</small></strong><span>{(Math.floor(elapsed/60000)).toString().padStart(2,'0')}:{(Math.floor(elapsed/1000)%60).toString().padStart(2,'0')}.{Math.floor((elapsed%1000)/100)} <small>CHRONO</small></span></div><button className="intervention-tap" onClick={pulseTap} disabled={!pulseRunning&&pulseElapsed>0}>{pulseRunning?'BATTEMENT':pulseElapsed>0?'MESURE TERMINÉE':'DÉMARRER'}</button>{pulseRunning&&<button className="intervention-finish" onClick={finishPulse}>FIN — ARRÊTER LE CHRONO</button>}<button className="intervention-reset" onClick={resetPulse}>Réinitialiser la mesure</button></div>
        <div className="intervention-tool-card"><div className="intervention-tool-heading"><Wrench/><b>Volume d’inondation</b></div><div className="intervention-tool-fields"><label>Surface (m²)<input type="number" min="0" step="0.1" value={floodArea} onChange={e=>setFloodArea(e.target.value)}/></label><label>Hauteur d’eau moyenne (cm)<input type="number" min="0" value={floodDepth} onChange={e=>setFloodDepth(e.target.value)}/></label></div><div className="intervention-loss-result"><span>Volume estimé · {Math.round(floodVolumeLitres).toLocaleString('fr-FR')} litres</span><strong>{floodVolumeM3.toFixed(2)} m³</strong></div><small className="intervention-tool-note">Surface × hauteur moyenne. Estimation indicative ; découpez les surfaces irrégulières en zones simples.</small></div>
        <div className="intervention-tool-card"><div className="intervention-tool-heading"><Flame/><b>Pertes de charge</b></div><div className="intervention-tool-fields"><label>Diamètre<select value={diameter} onChange={e=>{setDiameter(e.target.value);setFlow(String(nominalLoss[e.target.value].flow));}}><option value="45">45 mm</option><option value="70">70 mm</option><option value="110">110 mm</option></select></label><label>Débit (L/min)<input type="number" min="0" value={flow} onChange={e=>setFlow(e.target.value)}/></label><label>Longueur (m)<input type="number" min="0" value={length} onChange={e=>setLength(e.target.value)}/></label><label>Dénivelé (m)<input type="number" value={elevation} onChange={e=>setElevation(e.target.value)}/></label></div><div className="intervention-loss-result"><span>Perte estimée à ajouter à la pression de lance</span><strong>{totalAdditional.toFixed(2)} bar</strong></div><small className="intervention-tool-note">Estimation indicative hors accessoires. Appliquer les consignes et données validées par votre SDIS.</small></div>
      </section>}
    </main>
    <div className="intervention-quit-bar">
      <button className="intervention-quit-btn" onClick={()=>{if(interventionSection==='menu'){setIntervention(false);setInterventionSheet(null);}else{goInterventionMenu();}}}>
        {interventionSection==='menu'?'QUITTER LE MODE INTERVENTION':'← RETOUR À L’ACCÈS RAPIDE'}
      </button>
    </div>
  </div>;

  return <div className="app-shell" data-theme={theme}>
    <aside className={`sidebar ${menuOpen?'open':''}`}>
      <button type="button" className="brand" onClick={()=>go('Accueil')} aria-label="Retour à l’accueil"><img className="brand-logo" src={`${import.meta.env.BASE_URL}binome-icon.svg`} alt="Logo BINÔME"/><div><b>BINÔME</b><small>VOTRE ALLIÉ À CHAQUE INTERVENTION</small></div></button>
      <div className="side-label">ESPACE OPÉRATIONNEL</div>
      {nav.map(({label,icon:Icon})=><button key={label} className={`nav-item ${page===label?'active':''}`} onClick={()=>go(label)}><Icon size={18}/>{label}<ChevronRight size={15} className="nav-arrow"/></button>)}
      <button className={`nav-item member-nav ${page==='Membre'?'active':''}`} onClick={()=>go('Membre')}><UserRound size={18}/><span className="member-nav-copy"><b>{user?'Mon compte':'Espace membre'}</b>{user&&<small><i/> CONNECTÉ{profile?` · ${roleLabels[profile.role].toUpperCase()}`:''}</small>}</span><ChevronRight size={15} className="nav-arrow"/></button>
      {(profile?.role==='admin'||profile?.role==='editeur')&&<button className={`nav-item ${page==='Édition'?'active':''}`} onClick={()=>go('Édition')}><Shield size={18}/><span className="edition-nav-copy">Espace édition</span><span className="edition-nav-badges">{reportCounts.pending>0&&<span className="nav-alert-count pending" title={`${reportCounts.pending} signalement(s) en attente`}>{reportCounts.pending}</span>}{profile.role==='admin'&&reportCounts.assistance>0&&<span className="nav-alert-count assistance" title={`${reportCounts.assistance} signalement(s) en assistance`}>{reportCounts.assistance}</span>}</span><ChevronRight size={15} className="nav-arrow"/></button>}
      <div className="sidebar-bottom"><div className={`offline ${isOnline?'is-online':'is-offline'}`}><span className="online-dot"/> {isOnline?'Connexion disponible':'Hors ligne'}</div><small>VERSION {APP_VERSION}</small></div>
    </aside>
    {menuOpen && <button className="sidebar-backdrop" onClick={()=>setMenuOpen(false)} aria-label="Fermer le menu" />}
    <main className="main">
      <header className="topbar">
        <button className="mobile-menu icon-btn" onClick={()=>setMenuOpen(!menuOpen)} aria-label="Ouvrir le menu"><Menu/></button>
        <button className="crumb" onClick={()=>go('Accueil')} aria-label="Retour à l’accueil"><img src={`${import.meta.env.BASE_URL}binome-icon.svg`} alt=""/> BINÔME <span>/</span> {page.toUpperCase()}</button>
        <div className="top-actions">
          <label className="global-search-box"><Search size={16}/><input aria-label="Recherche globale" value={globalQuery} onFocus={()=>setGlobalSearchOpen(true)} onChange={e=>{setGlobalQuery(e.target.value);setGlobalSearchOpen(true);}} onKeyDown={e=>{if(e.key==='Escape')setGlobalSearchOpen(false);}} placeholder="Rechercher…"/><button type="button" onClick={()=>{setGlobalQuery('');setGlobalSearchOpen(false);}} aria-label="Effacer la recherche"><X size={14}/></button></label>
          <span className={`status ${isOnline?'is-online':'is-offline'}`}><i/> {isOnline?'En ligne':'Hors ligne'}</span>
          <button className="theme-toggle" onClick={()=>setTheme(current=>current==='dark'?'light':'dark')} aria-label={theme==='dark'?'Activer le mode clair':'Activer le mode sombre'} title={theme==='dark'?'Mode clair':'Mode sombre'}>{theme==='dark'?<Sun size={17}/>:<Moon size={17}/>}</button>
          <button className="account-btn" onClick={()=>go('Membre')} aria-label="Espace membre">{user?<UserRound size={17}/>:<LogIn size={17}/>}</button>
        </div>
      </header>
      {globalSearchOpen && <div className="global-search-overlay" onMouseDown={()=>setGlobalSearchOpen(false)}><div className="global-search-results" onMouseDown={e=>e.stopPropagation()}>
        {!globalQuery.trim() ? <p className="global-search-hint">Recherchez une fiche, un outil ou un quiz.</p> : <>
          {globalSheetResults.length>0&&<div className="global-search-group"><span>FICHES</span>{globalSheetResults.map(sheet=><button key={sheet.id} onClick={()=>openGlobalSheet(sheet)}><BookOpen size={16}/><span><b>{sheet.title}</b><small>{sheet.category} · {sheet.kind==='Formation'?'Formation':'Urgence'}</small></span><ChevronRight size={15}/></button>)}</div>}
          {globalToolResults.length>0&&<div className="global-search-group"><span>OUTILS</span>{globalToolResults.map(tool=><button key={tool.id} onClick={()=>openGlobalTool(tool.id)}><Wrench size={16}/><span><b>{tool.title}</b><small>{tool.description}</small></span><ChevronRight size={15}/></button>)}</div>}
          {globalQuizResults.length>0&&<div className="global-search-group"><span>QUIZ</span>{globalQuizResults.map(item=><button key={item.id} onClick={()=>openGlobalQuiz(item.category)}><Target size={16}/><span><b>{item.question}</b><small>{item.category}</small></span><ChevronRight size={15}/></button>)}</div>}
          {!globalSheetResults.length&&!globalToolResults.length&&!globalQuizResults.length&&<p className="global-search-hint">Aucun résultat pour cette recherche.</p>}
        </>}
      </div></div>}
      
      {isInstallableDevice && !installDismissed && <aside className="install-banner" role="region" aria-label="Installer BINÔME">
        <div className="install-app-icon"><img src={`${import.meta.env.BASE_URL}binome-icon.svg`} alt=""/></div>
        <div className="install-banner-copy"><b>Installer BINÔME</b><span>Ajoutez l’application à votre téléphone pour la retrouver facilement.</span></div>
        <div className="install-banner-actions"><button className="install-cta" onClick={()=>void installApp()}>Installer BINÔME</button><button className="install-dismiss" onClick={dismissInstallBanner} aria-label="Fermer"><X size={17}/></button></div>
      </aside>}
      {showInstallHelp && <div className="install-help-backdrop" role="presentation" onClick={()=>setShowInstallHelp(false)}>
        <section className="install-help-dialog" role="dialog" aria-modal="true" aria-labelledby="install-help-title" onClick={event=>event.stopPropagation()}>
          <button className="install-help-close" onClick={()=>setShowInstallHelp(false)} aria-label="Fermer"><X size={19}/></button>
          <div className="install-help-icon"><img src={`${import.meta.env.BASE_URL}binome-icon.svg`} alt=""/></div>
          <h2 id="install-help-title">Installer BINÔME</h2>
          {isIosDevice ? <><p>Sur iPhone ou iPad, Apple demande une dernière action :</p><ol><li>Appuyez sur <b>Partager</b> dans Safari.</li><li>Choisissez <b>Sur l’écran d’accueil</b>.</li><li>Appuyez sur <b>Ajouter</b>.</li></ol></> : <><p>Votre navigateur ne propose pas encore l’installation directe.</p><ol><li>Ouvrez le menu de votre navigateur.</li><li>Choisissez <b>Installer l’application</b> ou <b>Ajouter à l’écran d’accueil</b>.</li></ol></>}
          <button className="install-help-done" onClick={()=>setShowInstallHelp(false)}>Compris</button>
        </section>
      </div>}
      {opened ? <section className="content detail-view">
        <button className="back-link" onClick={()=>setOpened(null)}>← Retour aux fiches</button>
        <div className="detail-head"><div><span className="eyebrow">{opened.category}</span><h1>{opened.title}</h1><p>{opened.summary}</p></div>{user&&<button className="save-btn" onClick={()=>void toggleFav(opened.id)}>{favorites.includes(opened.id)?<BookmarkCheck/>:<Bookmark/>}</button>}</div>
        {(opened.kind==='Formation'||opened.kind==='Urgence')&&sheets.some(sheet=>sheet.category===opened.category&&sheet.title===opened.title&&sheet.kind===(opened.kind==='Formation'?'Urgence':'Formation'))&&<div className="detail-mode-switch" role="group" aria-label="Changer le mode de lecture"><button type="button" className={opened.kind==='Formation'?'selected formation':''} aria-pressed={opened.kind==='Formation'} onClick={()=>switchOpenedMode('Formation')}>Formation</button><button type="button" className={opened.kind==='Urgence'?'selected situation':''} aria-pressed={opened.kind==='Urgence'} onClick={()=>switchOpenedMode('Urgence')}>Urgence</button></div>}
        <div className="detail-card"><div className="card-kicker"><ClipboardList size={16}/> {opened.kind==='Urgence'?'CONDUITE À TENIR':opened.kind==='Formation'?'COMPRENDRE & APPROFONDIR':'POINTS CLÉS'}</div><SheetContent body={opened.body}/>{opened.source&&<p className="suap-source">Référence : {opened.source}</p>}</div>
        <div className="notice"><Info size={18}/><p><b>Information de formation.</b> Cette fiche est un aide-mémoire général. Elle ne remplace ni les référentiels, ni les protocoles, ni les ordres opérationnels de votre SDIS. Faites valider les contenus avant tout usage opérationnel.</p></div>
        <SheetReport sheet={opened} supabase={supabase} user={user} onLogin={()=>go('Membre')}/>
      </section> : <>
      {['Mentions légales','Conditions d’utilisation','Confidentialité','Cookies','Avertissement opérationnel','Données personnelles'].includes(page) && <LegalPages page={page as LegalPageKey} onNavigate={go}/>}
      {page==='Édition' && profile && (profile.role==='admin'||profile.role==='editeur') && <EditorPanel supabase={supabase} isAdmin={profile.role==='admin'} currentUserId={user?.id??''} onContentChanged={refreshContent} initialSheetId={editorTargetSheetId} onInitialSheetHandled={()=>setEditorTargetSheetId(null)} onOpenReportPage={openReportPage} onEditReportSheet={editReportedSheet}/>}
      {page==='Accueil' && <section className="content home-content">
        <div className="home-heading home-welcome-panel">
          <div className="home-heading-copy">
            <span className="eyebrow red">VOTRE QUOTIDIEN DE POMPIER</span>
            <h1>Préparer.<br/><em>Intervenir. Progresser.</em></h1>
            <p>Les bons repères, les bons outils et l’entraînement pour chaque mission.</p>
          </div>
          <div className={`home-connectivity ${isOnline?'online':'offline'}`}><i/>{isOnline?'Connecté':'Hors ligne'}</div>
        </div>
        <button type="button" className="home-intervention-strip" onClick={()=>{setInterventionSection('menu');setIntervention(true);}}>
          <div className="home-intervention-icon"><Flame size={19}/></div>
          <div className="home-intervention-copy"><span>MODE INTERVENTION</span><b>Les informations essentielles, sans détour.</b></div>
          <span className="home-intervention-cta">Ouvrir <ArrowRight size={16}/></span>
        </button>
        <div className="home-section-heading">
          <div><span>TOUT À PORTÉE DE MAIN</span><h2>Vos ressources</h2></div>
        </div>
        <div className="home-quick-links">
          <button className="home-quick-link" onClick={()=>go('Fiches')}>
            <span className="home-quick-icon"><BookOpen size={20}/></span>
            <span className="home-quick-copy"><b>Fiches mémo</b><small>Les repères par domaine</small></span>
            <ChevronRight size={17}/>
          </button>
          <button className="home-quick-link" onClick={()=>go('Outils')}>
            <span className="home-quick-icon"><Wrench size={20}/></span>
            <span className="home-quick-copy"><b>Outils pratiques</b><small>Calculs et chronomètres</small></span>
            <ChevronRight size={17}/>
          </button>
          <button className="home-quick-link" onClick={()=>go('Quiz')}>
            <span className="home-quick-icon"><Target size={20}/></span>
            <span className="home-quick-copy"><b>Entraînement</b><small>Entretenir ses connaissances</small></span>
            <ChevronRight size={17}/>
          </button>
        </div>
        <div className="home-section-heading home-latest-heading">
          <div><span>LES BONS RÉFLEXES</span><h2>À consulter</h2></div>
          <button className="text-link" onClick={()=>go('Fiches')}>Toutes les fiches <ArrowRight size={15}/></button>
        </div>
        <div className="sheet-list">{sheets.filter(s=>s.kind==='Urgence'&&(profile?.role!=='civil'||s.category==='SUAP')).slice(0,3).map(s=><SheetRow key={s.id} sheet={s} onOpen={openSheet} saved={favorites.includes(s.id)} onSave={toggleFav} canSave={!!user}/>)}</div>
      </section>}
      {(page==='Fiches'||page==='Favoris') && <section className="content fiches-content">
        <div className="page-heading"><span className="eyebrow">BASE DE CONNAISSANCES</span><h1>{page==='Favoris'?'Vos favoris':'Fiches mémo'}</h1><p>Retrouvez rapidement les repères classés par domaine.</p></div>
        <div className="search-wrap"><Search size={18}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Rechercher une fiche, un thème…"/>{query&&<button onClick={()=>setQuery('')}><X size={16}/></button>}</div>
        {page==='Fiches'&&<div className="chips">{sheetCategories.map(c=><button key={c} className={category===c?'selected':''} onClick={()=>setCategory(c)}>{c}</button>)}</div>}
        {page==='Fiches'&&<div className="suap-mode-switch" role="group" aria-label="Mode de consultation des fiches"><button className={sheetMode==='Formation'?'selected formation':''} onClick={()=>setSheetMode('Formation')}><b>Formation</b><small>Comprendre et approfondir</small></button><button className={sheetMode==='Urgence'?'selected situation':''} onClick={()=>setSheetMode('Urgence')}><b>Urgence</b><small>Retrouver les réflexes essentiels</small></button></div>}<div className="result-count">{filtered.length} FICHE{filtered.length>1?'S':''}</div>
        <div className="sheet-list">{filtered.map(s=><SheetRow key={s.id} sheet={s} onOpen={openSheet} saved={favorites.includes(s.id)} onSave={toggleFav} canSave={!!user}/>)}
          {filtered.length===0&&<div className="empty"><Bookmark size={26}/><b>Aucun résultat</b><span>Essayez un autre mot-clé ou une autre catégorie.</span></div>}
        </div>
      </section>}
      {page==='Outils' && <section className="content tools-content">
        <div className="page-heading"><span className="eyebrow">BOÎTE À OUTILS</span><h1>Outils pratiques</h1><p>Des fonctions simples, rapides et lisibles.</p></div>
        <div className="tool-grid">
          <div id="tool-pulse" className="tool-card pulse-card"><div className="tool-title"><div className="quick-icon red-bg"><HeartPulse/></div><div><b>Compteur de pouls</b><span>Appuyez à chaque battement</span></div></div><div className="pulse-stats"><div className="bpm-display"><strong>{bpm??'—'}</strong><span>BPM estimés</span></div><div className="stopwatch"><Clock3 size={16}/><strong>{(Math.floor(elapsed/60000)).toString().padStart(2,'0')}:{(Math.floor(elapsed/1000)%60).toString().padStart(2,'0')}.{Math.floor((elapsed%1000)/100)}</strong><small>CHRONO</small></div></div><button className="pulse-tap" onClick={pulseTap} disabled={!pulseRunning&&pulseElapsed>0}><Activity size={21}/>{pulseRunning?'BATTEMENT':pulseElapsed>0?'MESURE TERMINÉE':'DÉMARRER'}</button>{pulseRunning&&<button className="pulse-finish" onClick={finishPulse}>FIN <span>ARRÊTER LE CHRONO</span></button>}<div className="tool-foot"><span>{pulse.length} appui(s) enregistré(s)</span><button onClick={resetPulse}>Réinitialiser</button></div></div>
          <div id="tool-time" className="tool-card"><div className="tool-title"><div className="quick-icon"><Gauge/></div><div><b>Convertisseur de temps</b><span>Minutes et secondes</span></div></div><TimeConverter/></div>
          <div id="tool-ari" className="tool-card ari-card"><div className="tool-title"><div className="quick-icon red-bg"><Gauge/></div><div><b>Autonomie ARI</b><span>Calcul théorique — loi de Mariotte</span></div></div>
            <div className="ari-inputs">
              <label>Volume bouteille (L)<input type="number" min="0" step="0.1" value={ariBottleVolume} onChange={e=>setAriBottleVolume(e.target.value)}/></label>
              <label>Pression actuelle (bar)<input type="number" min="0" value={ariPressure} onChange={e=>setAriPressure(e.target.value)}/></label>
              
              <label>Consommation d’air (L/min)<input type="number" min="0" value={ariConsumption} onChange={e=>setAriConsumption(e.target.value)}/></label>
            </div>
            <div className="ari-results"><div><span>Air théorique total</span><b>{ariUsableAir.toFixed(0)} L</b></div><div className="ari-total"><span>Temps restant (réserve comprise)</span><strong>{ariFlow>0?ariMinutes+" min "+String(ariSeconds).padStart(2,'0')+" s":"—"}</strong></div></div>
            <p className="ari-note">Calcul : volume bouteille × pression actuelle ÷ consommation. Le temps affiché est réserve comprise. Valeurs initiales : bouteille 6 L, pression 300 bar et consommation 100 L/min. Ce débit n’est pas une valeur garantie : la consommation réelle varie fortement avec l’effort, le stress, la condition physique et les conditions d’intervention. Respectez les alarmes, les consignes de sécurité et les procédures de votre SDIS ; ce calcul ne remplace jamais la gestion opérationnelle de l’autonomie.</p>
          </div>
          <div id="tool-flood" className="tool-card"><div className="tool-title"><div className="quick-icon red-bg"><Wrench/></div><div><b>Volume d’inondation</b><span>Estimation du volume d’eau présent</span></div></div><div className="loss-inputs"><label>Surface concernée (m²)<input type="number" min="0" step="0.1" value={floodArea} onChange={e=>setFloodArea(e.target.value)}/></label><label>Hauteur d’eau moyenne (cm)<input type="number" min="0" step="1" value={floodDepth} onChange={e=>setFloodDepth(e.target.value)}/></label></div><div className="loss-results"><div><span>Volume estimé</span><strong>{floodVolumeM3.toFixed(2)} m³</strong></div><div className="loss-total"><span>Soit environ</span><strong>{Math.round(floodVolumeLitres).toLocaleString('fr-FR')} litres</strong></div></div><p className="loss-note">Calcul : surface au sol × hauteur moyenne d’eau. Pour une zone irrégulière, découpez-la en plusieurs surfaces simples et additionnez les volumes. Résultat indicatif, hors variations de niveau et volumes occupés par les objets.</p></div>
          <div id="tool-loss" className="tool-card loss-card"><div className="tool-title"><div className="quick-icon"><Flame/></div><div><b>Pertes de charge</b><span>Estimation hydraulique des tuyaux</span></div></div>
            <div className="loss-inputs"><label>Diamètre du tuyau<select value={diameter} onChange={e=>{setDiameter(e.target.value);setFlow(String(nominalLoss[e.target.value].flow));}}><option value="45">Ø 45 mm</option><option value="70">Ø 70 mm</option><option value="110">Ø 110 mm</option></select></label><label>Débit (L/min)<input type="number" min="0" value={flow} onChange={e=>setFlow(e.target.value)}/></label><label>Longueur (m)<input type="number" min="0" value={length} onChange={e=>setLength(e.target.value)}/></label><label>Dénivelé (m) <small>(+ montée / − descente)</small><input type="number" value={elevation} onChange={e=>setElevation(e.target.value)}/></label></div>
            <div className="loss-results"><div><span>Perte par frottement</span><b>{frictionLoss.toFixed(2)} bar</b></div><div><span>Correction dénivelé</span><b>{elevationCorrection>=0?'+':''}{elevationCorrection.toFixed(2)} bar</b></div><div className="loss-total"><span>À ajouter à la pression de lance</span><strong>{totalAdditional.toFixed(2)} bar</strong></div></div>
            <p className="loss-note">Repères : Ø45 = 1,50 bar/100 m à 250 L/min ; Ø70 = 0,55 à 500 L/min ; Ø110 = 0,28 à 1 000 L/min. Estimation pédagogique hors pertes des raccords, divisions et accessoires. Vérifiez les données de vos tuyaux et les consignes de votre SDIS.</p>
          </div>
        </div>
        <div className="notice"><Info size={18}/><p>Les outils sont des aides au calcul et à l’entraînement. Ils ne remplacent pas les consignes opérationnelles ni les données validées par votre SDIS.</p></div>
      </section>}
      {page==='Quiz' && <section className="content quiz-content">
        <div className="page-heading"><span className="eyebrow">ENTRAÎNEMENT</span><h1>Le quiz BINÔME</h1><p>Une question quotidienne, puis entraînez-vous par spécialité.</p></div>
        <div className="daily-card"><div className="daily-head"><div><span className="eyebrow red">QUESTION DU JOUR</span><h2>{new Date().toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'})}</h2></div><div className="daily-points"><strong>{totalPoints}</strong><span>POINTS CUMULÉS</span><small>Aujourd’hui : {dailyPoints}/2</small></div></div>
          <span className="quiz-pill">{dailyQuestion.id.split('-')[0].toUpperCase()}</span><h3>{dailyQuestion.q}</h3>
          <div className="answers">{dailyQuestion.answers.map((a,i)=><button key={i} disabled={!!dailyAnswer} className={`answer ${dailyAnswer?.selected_index===i?'chosen':''} ${dailyAnswer?.is_correct&&dailyAnswer.selected_index===i?'correct':''}`} onClick={()=>setDailySelection(i)}><span>{String.fromCharCode(65+i)}</span>{a}{dailyAnswer?.is_correct&&dailyAnswer.selected_index===i&&<Check size={18}/>}</button>)}</div>
          {dailyAnswer ? <div className={`explanation ${dailyAnswer.is_correct?'good':''}`}><b>{dailyAnswer.is_correct?'Bonne réponse · 2 points':'Réponse enregistrée · 1 point'}</b><p>{dailyAnswer.explanation||dailyQuestion.explain}</p></div> : <button className="primary-btn wide" disabled={dailySelection===null} onClick={()=>void saveDailyAnswer()}>Valider ma réponse <ArrowRight size={17}/></button>}
          <p className="points-rule">Barème : 1 point pour une réponse envoyée + 1 point si elle est correcte. Aucune réponse = 0 point. Une seule tentative par jour.</p>
        </div>
        <div className="leaderboard-section">
          <div className="section-title"><div><span className="eyebrow">LES MEILLEURS</span><h2>Classement</h2></div></div>
          <div className="leaderboard-tabs" role="group" aria-label="Période du classement">
            <button type="button" className={leaderboardPeriod==='month'?'active':''} aria-pressed={leaderboardPeriod==='month'} onClick={()=>setLeaderboardPeriod('month')}>Ce mois-ci</button>
            <button type="button" className={leaderboardPeriod==='global'?'active':''} aria-pressed={leaderboardPeriod==='global'} onClick={()=>setLeaderboardPeriod('global')}>Général</button>
          </div>
          <div className="leaderboard-list">
            {(leaderboards[leaderboardPeriod]??[]).length ? leaderboards[leaderboardPeriod].map(entry=><div className="leaderboard-row" key={entry.rank_position}><span className="leaderboard-rank">{String(entry.rank_position).padStart(2,'0')}</span><strong>{entry.display_name}</strong><span className="leaderboard-days">{entry.days_played} jour{entry.days_played>1?'s':''}</span><b>{entry.points} pts</b></div>) : <p className="leaderboard-empty">Le classement apparaîtra dès que des membres auront participé au quiz.</p>}
          </div>
          <p className="points-rule">Classement des membres uniquement : les comptes Admin n’y participent pas.</p>
        </div>
        <div className="section-title"><div><span className="eyebrow">À VOUS DE JOUER</span><h2>Choisir un quiz</h2></div></div>
        {!quizCategory ? <div className="category-grid">{categories.map((c,i)=><button className="category-card" key={c} onClick={()=>{setQuizCategory(c);setQuizIndex(0);setQuizAnswer(null);setQuizFeedback(null);}}><span className="category-number">{String(i+1).padStart(2,'0')}</span><b>{c}</b><small>{quizSetsState[c].length} questions · entraînement</small><ArrowRight/></button>)}</div> : <div className="quiz-card"><button className="back-link" onClick={()=>{setQuizCategory(null);setQuizAnswer(null);setQuizFeedback(null);}}>← Tous les quiz</button><div className="quiz-top"><span>{quizCategory}</span><span className="quiz-pill">QUESTION {quizIndex+1}</span></div><h2>{currentQuestion.q}</h2><div className="answers">{currentQuestion.answers.map((a,i)=><button key={i} disabled={quizAnswer!==null} className={`answer ${quizAnswer===i?'chosen':''} ${quizAnswer===i&&quizFeedback===true?'correct':''} ${quizAnswer===i&&quizFeedback===false?'incorrect':''}`} onClick={()=>void submitQuizAnswer(i)}><span>{String.fromCharCode(65+i)}</span>{a}{quizAnswer===i&&quizFeedback===true&&<Check size={18}/>}</button>)}</div>{quizAnswer!==null&&<div className={`explanation ${quizFeedback?'good':''}`}><b>{quizFeedback?'Bonne réponse':'À revoir'}</b><p>{currentQuestion.explain}</p></div>}<button className="primary-btn wide" disabled={quizAnswer===null} onClick={()=>{setQuizIndex(i=>(i+1)%selectedQuiz.length);setQuizAnswer(null);setQuizFeedback(null);}}>Question suivante <ArrowRight size={17}/></button></div>}
        <div className="notice"><Info size={18}/><p>Questions pédagogiques. Elles ne remplacent pas les référentiels en vigueur, les formations ni les procédures de votre SDIS.</p></div>
      </section>}
      {page==='Membre' && <section className="content member-content">
        <div className="page-heading"><span className="eyebrow">ESPACE PERSONNEL</span><h1>{user?'Bienvenue dans BINÔME':'Espace membre'}</h1><p>Un compte gratuit pour retrouver vos favoris et participer aux quiz.</p></div>
        {!supabase ? <div className="member-card setup-card"><div className="member-icon"><UserRound/></div><h2>Espace membre en préparation</h2><p>La connexion sécurisée sera activée après la configuration du service de comptes BINÔME.</p><span className="setup-status">CONFIGURATION TECHNIQUE À TERMINER</span></div> : user ? <div className="member-layout">
          <div className="member-card">
            <div className="member-icon"><UserRound/></div>
            <h2>{profile?.display_name ? `Bienvenue, ${profile.display_name}` : 'Vous êtes connecté'}</h2>
            <p>{user.email}</p>
            {profile&&<div className="profile-summary"><span className="profile-role">{roleLabels[profile.role]}</span></div>}
            <div className="member-benefits"><span><Check/> Quiz et question du jour</span><span><Check/> Favoris synchronisés</span></div>
            <button className="primary-btn wide" onClick={()=>void signOut()}><LogOut size={17}/> Se déconnecter</button>
          </div>
          {profile&&<div className="member-card settings-card">
            <div className="settings-heading"><div className="member-icon"><UserRound/></div><div><h2>Mon profil</h2><p>Modifiez vos informations et votre statut.</p></div></div>
            <form className="settings-form" onSubmit={saveProfile}>
              <label>Nom affiché<input value={profileName} maxLength={80} onChange={e=>setProfileName(e.target.value)} placeholder="Votre nom ou indicatif"/></label>
              <div className="privileged-role"><Shield size={17}/><span>Statut : <b>{roleLabels[profile.role]}</b><small>Seul un administrateur peut modifier le statut d’un membre.</small></span></div>
              <button className="primary-btn wide" disabled={settingsBusy}><Save size={16}/> Enregistrer mon profil</button>
            </form>
            <div className="settings-divider"></div>
            <div className="settings-heading"><div className="member-icon"><LockKeyhole/></div><div><h2>Mot de passe</h2><p>Choisissez un nouveau mot de passe sécurisé.</p></div></div>
            <form className="settings-form" onSubmit={changePassword}>
              <label>Nouveau mot de passe<input type="password" minLength={8} required autoComplete="new-password" value={newPassword} onChange={e=>setNewPassword(e.target.value)} placeholder="8 caractères minimum"/></label>
              <label>Confirmer le mot de passe<input type="password" minLength={8} required autoComplete="new-password" value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)} placeholder="Répétez le mot de passe"/></label>
              <button className="primary-btn wide" disabled={settingsBusy}><LockKeyhole size={16}/> Modifier mon mot de passe</button>
            </form>
            {settingsMessage&&<p className="auth-message">{settingsMessage}</p>}
            <div className="settings-divider"></div>
            <div className="settings-heading"><div className="member-icon"><Shield/></div><div><h2>Suppression du compte</h2><p>Cette action supprime définitivement votre compte et ses données personnelles.</p></div></div>
            <div className="account-delete-zone"><p>Vos favoris, réponses aux quiz et points seront supprimés. Les signalements encore nécessaires au suivi pourront être conservés sous forme anonymisée.</p><label>Pour confirmer, saisissez <b>SUPPRIMER MON COMPTE</b><input value={deleteConfirmText} onChange={e=>setDeleteConfirmText(e.target.value)} placeholder="SUPPRIMER MON COMPTE" autoComplete="off"/></label><button type="button" className="danger-btn" disabled={deleteBusy||deleteConfirmText!=='SUPPRIMER MON COMPTE'} onClick={()=>void deleteAccount()}>{deleteBusy?'Suppression en cours…':'Supprimer définitivement mon compte'}</button></div>
          </div>}
        </div> : <form className="member-card auth-form" onSubmit={submitAuth}>
          <div className="member-icon"><UserRound/></div><h2>{authMode==='login'?'Connexion':'Créer un compte'}</h2><p>Accès gratuit à vos quiz et favoris.</p>
          {authMode==='signup'&&<label>Nom affiché<input type="text" required maxLength={80} autoComplete="name" value={displayName} onChange={e=>setDisplayName(e.target.value)} placeholder="Votre nom ou indicatif"/></label>}
          {authMode==='signup'&&<div className="legal-acceptance"><input id="legal-acceptance" aria-label="Accepter les conditions d’utilisation et la politique de confidentialité" type="checkbox" checked={legalAccepted} onChange={e=>setLegalAccepted(e.target.checked)}/><span>J’accepte les <button type="button" className="inline-legal-link" onClick={()=>go('Conditions d’utilisation')}>conditions d’utilisation</button> et reconnais avoir lu la <button type="button" className="inline-legal-link" onClick={()=>go('Confidentialité')}>politique de confidentialité</button>.</span></div>}
          <label>Adresse e-mail<input type="email" required autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="vous@exemple.fr"/></label>
          <label>Mot de passe<input type="password" required minLength={8} autoComplete={authMode==='login'?'current-password':'new-password'} value={password} onChange={e=>setPassword(e.target.value)} placeholder="8 caractères minimum"/></label>
          <button className="primary-btn wide" disabled={authBusy}>{authBusy?'Patientez…':authMode==='login'?'Se connecter':'Créer mon compte'}</button>
          <div className="auth-or"><span></span> OU <span></span></div>
          <button type="button" className="google-btn" disabled={authBusy} onClick={()=>void signInWithGoogle()}><span className="google-mark">G</span> Continuer avec Google</button>
          <button type="button" className="text-link auth-switch" onClick={()=>{setAuthMode(authMode==='login'?'signup':'login');setAuthMessage('');}}>{authMode==='login'?'Pas encore de compte ? Créer un compte':'Déjà membre ? Se connecter'}</button>
          {authMessage&&<p className="auth-message">{authMessage}</p>}
        </form>}
        {authMessage&&!supabase&&<p className="auth-message">{authMessage}</p>}
      </section>}
      </>}
      <footer className="app-footer"><span>© 2027 BINÔME · Projet indépendant, non affilié à un SDIS.</span><nav aria-label="Informations juridiques"><button onClick={()=>go('Mentions légales')}>Mentions légales</button><button onClick={()=>go('Conditions d’utilisation')}>Conditions d’utilisation</button><button onClick={()=>go('Confidentialité')}>Confidentialité</button><button onClick={()=>go('Cookies')}>Cookies</button><button onClick={()=>go('Avertissement opérationnel')}>Avertissement opérationnel</button><button onClick={()=>go('Données personnelles')}>Données personnelles</button></nav></footer>
    </main>
  </div>;
}

function SheetRow({sheet,onOpen,saved,onSave,canSave}:{sheet:Sheet;onOpen:(s:Sheet)=>void;saved:boolean;onSave:(id:string)=>void;canSave:boolean}) {
  return <div className="sheet-row"><button className="sheet-main" onClick={()=>onOpen(sheet)}><div className="sheet-icon"><BookOpen size={19}/></div><div className="sheet-info"><span>{sheet.category}</span><b>{sheet.title}</b><small>{sheet.summary}</small></div><ChevronRight size={18}/></button>{canSave&&<button className="row-save" onClick={()=>void onSave(sheet.id)} aria-label="Ajouter aux favoris">{saved?<BookmarkCheck size={18}/>:<Bookmark size={18}/>}</button>}</div>;
}
function TimeConverter(){
  const [minutes,setMinutes]=useState(''); const [seconds,setSeconds]=useState('');
  const total=(Number(minutes)||0)*60+(Number(seconds)||0);
  return <><div className="time-inputs"><label>Minutes<input type="number" min="0" value={minutes} onChange={e=>setMinutes(e.target.value)} placeholder="0"/></label><label>Secondes<input type="number" min="0" max="59" value={seconds} onChange={e=>setSeconds(e.target.value)} placeholder="0"/></label></div><div className="converted"><span>Total</span><b>{total} secondes</b></div></>;
}
export default App;
