import { ArrowLeft, ShieldCheck } from 'lucide-react';

export type LegalPageKey = 'Mentions légales' | 'Conditions d’utilisation' | 'Confidentialité' | 'Cookies' | 'Avertissement opérationnel' | 'Données personnelles';

const pages: Record<LegalPageKey, { eyebrow: string; intro: string; sections: { title: string; body: string[] }[] }> = {
  'Mentions légales': {
    eyebrow: 'INFORMATIONS JURIDIQUES',
    intro: 'Les informations ci-dessous concernent le service BINÔME, accessible à l’adresse byquentin.github.io/Binome/. Elles sont établies pour un éditeur personne physique agissant à titre non professionnel.',
    sections: [
      { title: 'Édition du service', body: [
        'Nom public de l’éditeur : ByQuentin (pseudonyme).',
        'Statut : personne physique éditant le service à titre non professionnel, dans le cadre d’un projet personnel ouvert au public.',
        'Zone d’établissement : département de l’Allier, France. Aucune adresse personnelle n’est publiée.',
        'Contact : contact@byquentin.fr.',
        'Conformément à l’article 6, III, 2 de la loi n° 2004-575 du 21 juin 2004 pour la confiance dans l’économie numérique, l’éditeur non professionnel qui a communiqué ses éléments d’identification à son hébergeur peut préserver son anonymat dans les mentions publiques. Les informations d’identification requises ont été communiquées à l’hébergeur.'
      ]},
      { title: 'Hébergement', body: [
        'GitHub, Inc. — 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, États-Unis.',
        'Le site est publié au moyen du service GitHub Pages.'
      ]},
      { title: 'Services techniques', body: [
        'Base de données et authentification : Supabase. Projet hébergé dans la région eu-west-2 (Londres, Royaume-Uni).',
        'Authentification facultative via Google : le fournisseur Google intervient lorsque l’utilisateur choisit cette méthode de connexion.'
      ]},
      { title: 'Direction de la publication et contact', body: [
        'Responsable de publication : ByQuentin.',
        'Toute demande relative au service, à son contenu, à une question juridique ou à une donnée personnelle peut être adressée à contact@byquentin.fr.'
      ]}
    ]
  },
  'Conditions d’utilisation': {
    eyebrow: 'RÈGLES D’UTILISATION',
    intro: 'Les présentes conditions définissent les règles d’accès et d’utilisation de BINÔME. En naviguant sur le service ou en créant un compte, l’utilisateur reconnaît en avoir pris connaissance.',
    sections: [
      { title: 'Objet et accès au service', body: [
        'BINÔME est un projet personnel mis à disposition du public. Il propose notamment des fiches documentaires, des contenus de formation, des outils de calcul indicatifs et des quiz.',
        'L’accès aux contenus publics est libre. La création d’un compte est facultative et permet notamment de synchroniser les favoris et de participer aux quiz et classements.',
        'Le service est actuellement proposé gratuitement. L’éditeur peut faire évoluer, limiter ou interrompre certaines fonctionnalités, sous réserve des dispositions légales applicables.'
      ]},
      { title: 'Compte utilisateur', body: [
        'L’utilisateur s’engage à fournir une adresse e-mail valide, à choisir un nom affiché approprié et à préserver la confidentialité de ses moyens d’authentification.',
        'Un compte est personnel. Toute utilisation réalisée depuis le compte est réputée effectuée par son titulaire, sauf signalement d’un accès non autorisé.',
        'L’utilisateur peut supprimer directement son compte depuis son espace personnel, dans la rubrique « Suppression du compte ». La suppression est définitive et nécessite une confirmation explicite.'
      ]},
      { title: 'Utilisation autorisée', body: [
        'L’utilisateur s’engage à utiliser BINÔME conformément aux lois et règlements, à ne pas porter atteinte au fonctionnement ou à la sécurité du service, à ne pas tenter d’accéder à des données ou fonctions non autorisées et à ne pas détourner le service à des fins illicites.',
        'La reproduction, la redistribution ou l’exploitation commerciale des contenus du service sans autorisation préalable de leurs titulaires de droits est interdite, sous réserve des exceptions prévues par la loi.'
      ]},
      { title: 'Contenus et propriété intellectuelle', body: [
        'La structure, l’identité visuelle, les textes originaux, les quiz et les éléments propres à BINÔME sont protégés par les règles applicables de propriété intellectuelle. Les sources tierces restent la propriété de leurs auteurs ou organismes.',
        'Les références documentaires sont indiquées lorsqu’elles sont disponibles. Leur présence ne signifie pas que BINÔME est affilié, agréé ou validé par les organismes cités.'
      ]},
      { title: 'Disponibilité et responsabilité', body: [
        'BINÔME est fourni en l’état, sans garantie de disponibilité continue, d’absence d’erreur ou d’adéquation à un besoin opérationnel particulier. Des interruptions, corrections ou évolutions peuvent intervenir.',
        'Dans les limites autorisées par la loi, l’éditeur ne peut être tenu responsable des dommages résultant d’une utilisation inadaptée, d’une indisponibilité du service, d’une erreur de contenu ou d’une décision prise sur la seule base d’une fiche ou d’un outil.',
        'Aucune stipulation des présentes conditions n’a pour objet d’exclure une responsabilité qui ne pourrait légalement l’être.'
      ]},
      { title: 'Évolution des conditions et droit applicable', body: [
        'Les présentes conditions peuvent être modifiées afin de tenir compte de l’évolution du service ou de la réglementation. La date de mise à jour figure en bas de page.',
        'Les présentes conditions sont soumises au droit français. Les règles impératives de compétence juridictionnelle et de protection des consommateurs demeurent applicables lorsqu’elles concernent l’utilisateur.'
      ]}
    ]
  },
  'Confidentialité': {
    eyebrow: 'PROTECTION DES DONNÉES',
    intro: 'Cette politique explique quelles données personnelles sont utilisées par BINÔME, pourquoi elles le sont, auprès de quels prestataires et comment exercer vos droits.',
    sections: [
      { title: 'Responsable du traitement', body: [
        'Le responsable du traitement est l’éditeur du projet BINÔME, identifié publiquement sous le pseudonyme ByQuentin.',
        'Contact pour toute question ou demande relative aux données personnelles : contact@byquentin.fr.'
      ]},
      { title: 'Données traitées', body: [
        'Compte : adresse e-mail, nom affiché, identifiant technique du compte, rôle attribué, informations de création du compte et, pour les nouvelles inscriptions, version des conditions acceptées et horodatage de cette acceptation.',
        'Fonctionnalités : identifiants des fiches ajoutées aux favoris, réponses et dates de participation aux quiz, points associés et éventuels ajustements de score. Si vous envoyez un signalement, son type, son sujet, son contenu, la page concernée et son état de traitement sont également enregistrés.',
        'Connexion Google : si cette méthode est choisie, Google transmet les informations nécessaires à l’authentification, notamment un identifiant de compte et les informations de profil autorisées.',
        'Données techniques : informations de connexion et journaux techniques susceptibles d’être traités par les prestataires d’hébergement et de sécurité, notamment l’adresse IP, le navigateur et les requêtes nécessaires au fonctionnement du site.',
        'BINÔME ne demande pas de données de santé, de données opérationnelles nominatives ou de données sensibles. N’inscrivez pas de telles informations dans votre nom affiché ni dans un signalement. Les signalements ne doivent contenir aucune donnée personnelle de victime, photographie, donnée de santé ou information opérationnelle confidentielle.'
      ]},
      { title: 'Finalités et bases juridiques', body: [
        'Créer et gérer les comptes, authentifier les utilisateurs et fournir les favoris, quiz et classements : exécution du service demandé par l’utilisateur.',
        'Assurer la sécurité, prévenir les abus, diagnostiquer les erreurs et maintenir le service : intérêt légitime de l’éditeur à sécuriser et faire fonctionner le projet.',
        'Répondre aux demandes des utilisateurs et respecter les obligations légales : intérêt légitime ou obligation légale selon la demande.'
      ]},
      { title: 'Destinataires et prestataires', body: [
        'Les données nécessaires sont accessibles à l’éditeur habilité et aux prestataires techniques dans la limite de leurs fonctions. Les signalements sont accessibles aux comptes disposant d’un rôle Éditeur ou Admin pour leur traitement. Leur auteur peut demander des informations sur le suivi à contact@byquentin.fr.',
        'GitHub, Inc. fournit l’hébergement du site statique via GitHub Pages. GitHub peut traiter des données techniques et journaux liés à la consultation du site.',
        'Supabase fournit la base de données et l’authentification. La région principale du projet est eu-west-2, à Londres (Royaume-Uni). Supabase indique que les données principales de la base et de l’authentification sont hébergées dans la région choisie ; certaines opérations de support, de télémétrie ou de fonctionnement peuvent impliquer d’autres localisations selon sa documentation et ses sous-traitants.',
        'Google intervient uniquement si l’utilisateur choisit la connexion Google. Les traitements effectués par Google sont également soumis à ses propres conditions et à sa politique de confidentialité.'
      ]},
      { title: 'Durées de conservation', body: [
        'Les données du compte et les données fonctionnelles associées sont conservées pendant la durée d’existence du compte. Lors de la suppression, le profil, les favoris, les réponses aux quiz et les points rattachés au compte sont supprimés. Les signalements qui doivent encore être suivis peuvent être conservés avec leur lien au compte supprimé retiré, puis supprimés ou anonymisés lorsqu’ils ne sont plus nécessaires. Les délais techniques de sauvegarde et les obligations légales restent applicables.',
        'Les journaux techniques sont conservés selon les durées définies par les prestataires concernés et nécessaires à la sécurité et au fonctionnement de leurs services.',
        'Les demandes adressées par e-mail sont conservées le temps nécessaire à leur traitement et au suivi de la demande, puis archivées ou supprimées selon les obligations applicables.'
      ]},
      { title: 'Transferts hors Union européenne', body: [
        'Le projet Supabase est hébergé dans la région de Londres, au Royaume-Uni. GitHub, Inc. est établi aux États-Unis et Google peut traiter certaines données dans différents pays. Selon les traitements réalisés par ces prestataires, des données techniques ou d’authentification peuvent faire l’objet de traitements ou transferts internationaux encadrés par leurs engagements de protection des données et les mécanismes juridiques applicables.'
      ]},
      { title: 'Vos droits', body: [
        'Vous pouvez demander l’accès à vos données, leur rectification, leur effacement, la limitation du traitement ou, lorsque les conditions sont réunies, leur portabilité et vous opposer à certains traitements.',
        'Pour exercer vos droits, écrivez à contact@byquentin.fr depuis l’adresse associée au compte en précisant la demande. Une vérification raisonnable de votre identité pourra être demandée. Une réponse est apportée dans les délais prévus par le RGPD.',
        'Vous pouvez également introduire une réclamation auprès de la CNIL.'
      ]},
      { title: 'Sécurité et mise à jour', body: [
        'Des mesures techniques et organisationnelles adaptées sont mises en œuvre, notamment le recours à des prestataires spécialisés et à des connexions chiffrées. Aucun service en ligne ne peut toutefois garantir une sécurité absolue.',
        'Cette politique peut être mise à jour en cas d’évolution des traitements ou des obligations légales.'
      ]}
    ]
  },
  'Cookies': {
    eyebrow: 'TRACEURS ET STOCKAGE LOCAL',
    intro: 'BINÔME ne met actuellement en œuvre aucun outil publicitaire ni service de mesure d’audience tiers identifié dans son code applicatif.',
    sections: [
      { title: 'Stockage utilisé par l’application', body: [
        'Le stockage local du navigateur (localStorage) mémorise le thème choisi et le masquage du bandeau d’installation. Ces préférences restent sur votre appareil.',
        'Le client Supabase utilise le stockage du navigateur nécessaire au maintien de la session d’authentification lorsque vous vous connectez.',
        'Un service worker met en cache certains fichiers de l’application afin de permettre un chargement plus fiable et certaines utilisations hors connexion.'
      ]},
      { title: 'Cookies tiers', body: [
        'La connexion Google peut entraîner l’utilisation de cookies ou mécanismes de stockage par Google sur ses propres pages, selon les paramètres du navigateur et du compte Google.',
        'Aucun cookie publicitaire, pixel de publicité ou outil d’analyse d’audience tiers n’est volontairement intégré à BINÔME à la date de mise à jour de cette politique.'
      ]},
      { title: 'Vos choix', body: [
        'Vous pouvez effacer les données de site et le stockage local depuis les paramètres de votre navigateur. Cette action peut réinitialiser vos préférences et vous déconnecter.',
        'Le blocage du stockage nécessaire à l’authentification peut empêcher la connexion ou certaines fonctionnalités de fonctionner.'
      ]}
    ]
  },
  'Avertissement opérationnel': {
    eyebrow: 'À LIRE AVANT TOUT USAGE',
    intro: 'BINÔME est un outil indépendant de documentation et de formation. Il ne constitue pas un système officiel de commandement, de régulation, de conseil médical ou de conduite des opérations.',
    sections: [
      { title: 'Aucune affiliation institutionnelle', body: [
        'BINÔME est un projet personnel indépendant. Il n’est ni édité, ni validé, ni agréé par la DGSCGC, un SDIS, un SAMU, une autorité publique ou un organisme de formation, sauf mention expresse contraire pour une ressource précise.',
        'Les logos, doctrines, procédures et documents de tiers restent soumis aux droits et règles de leurs organismes respectifs.'
      ]},
      { title: 'Les référentiels et ordres opérationnels prévalent', body: [
        'Les fiches et quiz ont une vocation pédagogique et de rappel. Ils peuvent être incomplets, simplifiés, évoluer ou ne pas refléter une mise à jour locale ou nationale.',
        'En intervention, les textes en vigueur, les référentiels nationaux, les protocoles applicables, les consignes de votre SDIS, la formation reçue et les ordres de la chaîne de commandement prévalent toujours.',
        'En cas de doute, n’utilisez pas une fiche BINÔME pour arbitrer une décision opérationnelle : référez-vous à votre encadrement et aux documents officiels à jour.'
      ]},
      { title: 'Outils et calculs', body: [
        'Les calculateurs fournissent des estimations indicatives fondées sur les paramètres saisis et les hypothèses affichées. Ils ne remplacent pas les abaques, contrôles, procédures ou calculs validés par votre service.',
        'Un résultat numérique ne constitue jamais une garantie de sécurité, d’autonomie ou de faisabilité opérationnelle.'
      ]},
      { title: 'Urgence et responsabilité individuelle', body: [
        'BINÔME ne doit pas être utilisé pour déclencher ou gérer une alerte, transmettre un bilan réglementaire, commander des moyens ou remplacer les systèmes officiels.',
        'L’utilisateur demeure responsable de son appréciation, de ses actes et du respect de son cadre d’emploi, de ses compétences et des instructions reçues.'
      ]}
    ]
  },
  'Données personnelles': {
    eyebrow: 'GESTION DU COMPTE',
    intro: 'Vous gardez le contrôle de votre compte BINÔME. La suppression du compte est actuellement traitée sur demande auprès de l’éditeur.',
    sections: [
      { title: 'Demander la suppression', body: [
        'Envoyez un message à contact@byquentin.fr depuis l’adresse e-mail associée à votre compte, avec pour objet « Suppression de mon compte BINÔME ».',
        'Ne transmettez jamais votre mot de passe. Si nécessaire, une vérification complémentaire de l’identité pourra être demandée.',
        'Après vérification, le compte et les données fonctionnelles qui lui sont rattachées seront supprimés dans la mesure permise par la loi et sous réserve des délais techniques de sauvegarde ou de conservation obligatoire.'
      ]},
      { title: 'Autres demandes RGPD', body: [
        'Vous pouvez utiliser la même adresse pour demander une copie de vos données, leur rectification, une limitation de traitement ou exercer tout autre droit prévu par le RGPD.',
        'La demande est traitée dans les délais légaux. Une réponse peut nécessiter un délai supplémentaire dans les cas prévus par le règlement.'
      ]},
      { title: 'Avant de fermer votre compte', body: [
        'La suppression entraîne la perte de l’accès au compte, aux favoris synchronisés, à l’historique de participation aux quiz et aux points associés. Les contenus publics de BINÔME restent accessibles sans compte. Les signalements encore nécessaires à leur traitement peuvent être conservés sans rattachement au compte supprimé.',
        'Pour supprimer votre compte, ouvrez « Mon compte », descendez jusqu’à « Suppression du compte », saisissez exactement SUPPRIMER MON COMPTE puis confirmez. La demande est exécutée côté serveur à partir de votre session authentifiée ; le dernier compte administrateur est protégé contre une suppression accidentelle.'
      ]}
    ]
  }
};

export default function LegalPages({ page, onNavigate }: { page: LegalPageKey; onNavigate: (page: LegalPageKey) => void }) {
  const current = pages[page];
  const links = Object.keys(pages) as LegalPageKey[];
  return <section className="content legal-content">
    <div className="legal-heading">
      <span className="eyebrow">{current.eyebrow}</span>
      <h1>{page}</h1>
      <p>{current.intro}</p>
    </div>
    <div className="legal-assurance"><ShieldCheck size={18}/><span>Projet indépendant · Contact : <a href="mailto:contact@byquentin.fr">contact@byquentin.fr</a></span></div>
    <div className="legal-sections">
      {current.sections.map((section) => <article className="legal-section" key={section.title}>
        <h2>{section.title}</h2>
        {section.body.map((paragraph, index) => <p key={index}>{paragraph.includes('introduire une réclamation auprès de la CNIL') ? <>Vous pouvez également introduire une réclamation auprès de la <a href="https://www.cnil.fr" target="_blank" rel="noreferrer">CNIL</a>.</> : paragraph}</p>)}
      </article>)}
    </div>
    <div className="legal-nav">
      <div><span className="eyebrow">AUTRES DOCUMENTS</span><p>Consultez les autres informations juridiques de BINÔME.</p></div>
      <div className="legal-nav-links">{links.filter(item => item !== page).map(item => <button key={item} onClick={() => onNavigate(item)}>{item}</button>)}</div>
    </div>
    <p className="legal-updated">Dernière mise à jour : 1er janvier 2027 · Version 2.0</p>
    <button className="back-link legal-back" onClick={() => onNavigate('Mentions légales')}><ArrowLeft size={15}/> Retour aux mentions légales</button>
  </section>;
}
