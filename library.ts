export type LibrarySheet = { id:string; category:string; kind:'Révision'|'Formation'|'Urgence'; title:string; summary:string; body:string[]; tag:string; source:string };

// Synthèses pédagogiques référencées. Les fiches Urgence restent des repères conservatoires, pas des procédures d'exécution.
export const extendedSheets: LibrarySheet[] = [
  {
    "id": "lib-incendie-fumees-révision",
    "category": "INCENDIE",
    "kind": "Révision",
    "title": "Fumées d’incendie",
    "summary": "Comprendre le danger des fumées et ses conséquences.",
    "body": [
      "Toute fumée est dangereuse, quelle que soit sa couleur ou son opacité apparente.",
      "Les risques comprennent toxicité, chaleur, irritants, particules et réduction de visibilité.",
      "La composition dépend des combustibles, des conditions de combustion et de la ventilation.",
      "L’absence de fumée visible ne signifie pas absence de danger."
    ],
    "tag": "GDO / GTO",
    "source": "DGSCGC — GDO Incendies de structures (2026), GTO Engagement en milieu vicié, Établissements et techniques d’extinction, Ventilation opérationnelle ; GDO Toxicité des fumées."
  },
  {
    "id": "lib-incendie-fumees-formation",
    "category": "INCENDIE",
    "kind": "Formation",
    "title": "Fumées d’incendie",
    "summary": "Comprendre le danger des fumées et ses conséquences.",
    "body": [
      "Les fumées résultent de la combustion et de la pyrolyse ; leur composition varie selon les matériaux et les conditions du feu.",
      "Le monoxyde de carbone et d’autres composés peuvent provoquer une intoxication grave ; certains effets peuvent être retardés.",
      "Les particules et aérosols contribuent aux atteintes respiratoires et peuvent transporter des substances toxiques.",
      "La couleur ne permet pas d’identifier de façon fiable la composition ni le niveau de toxicité.",
      "La protection respiratoire, la limitation de l’exposition, la décontamination adaptée et le suivi post-exposition s’inscrivent dans la doctrine et les procédures du service."
    ],
    "tag": "GDO / GTO",
    "source": "DGSCGC — GDO Incendies de structures (2026), GTO Engagement en milieu vicié, Établissements et techniques d’extinction, Ventilation opérationnelle ; GDO Toxicité des fumées."
  },
  {
    "id": "lib-incendie-fumees-urgence",
    "category": "INCENDIE",
    "kind": "Urgence",
    "title": "Fumées d’incendie",
    "summary": "Comprendre le danger des fumées et ses conséquences.",
    "body": [
      "Considérer toute fumée comme dangereuse et éviter toute exposition non protégée.",
      "Signaler immédiatement toute suspicion d’intoxication ou exposition, même si les signes sont faibles ou absents.",
      "Ne pas retirer une protection respiratoire ni pénétrer dans une zone enfumée hors mission, équipement, formation et ordre adaptés.",
      "Rendre compte au commandement et appliquer les consignes de prise en charge et de décontamination du service."
    ],
    "tag": "GDO / GTO",
    "source": "DGSCGC — GDO Incendies de structures (2026), GTO Engagement en milieu vicié, Établissements et techniques d’extinction, Ventilation opérationnelle ; GDO Toxicité des fumées."
  },
  {
    "id": "lib-incendie-ventilation-révision",
    "category": "INCENDIE",
    "kind": "Révision",
    "title": "Ventilation opérationnelle",
    "summary": "Comprendre les flux d’air, les fumées et la coordination.",
    "body": [
      "La ventilation agit sur les flux gazeux et thermiques d’un bâtiment.",
      "Les notions d’entrant, de sortant et de veine d’air sont fondamentales.",
      "Ventiler peut protéger, désenfumer ou participer à l’attaque : l’objectif doit être explicite.",
      "Une action de ventilation isolée peut aggraver la situation si elle n’est pas coordonnée."
    ],
    "tag": "GDO / GTO",
    "source": "DGSCGC — GDO Incendies de structures (2026), GTO Engagement en milieu vicié, Établissements et techniques d’extinction, Ventilation opérationnelle ; GDO Toxicité des fumées."
  },
  {
    "id": "lib-incendie-ventilation-formation",
    "category": "INCENDIE",
    "kind": "Formation",
    "title": "Ventilation opérationnelle",
    "summary": "Comprendre les flux d’air, les fumées et la coordination.",
    "body": [
      "La ventilation opérationnelle agit sur les différences de pression et les mouvements de gaz dans les volumes.",
      "L’ouverture ou la fermeture des ouvrants modifie les cheminements de l’air, des fumées et des gaz chauds.",
      "Le GTO distingue plusieurs objectifs : protéger un volume, désenfumer un volume non touché par le feu ou agir sur les fumées et le foyer dans une tactique d’attaque.",
      "La reconnaissance prend en compte la structure des volumes, les cheminements, le vent, les ouvrants, les sortants et le cloisonnement.",
      "Le COS précise l’objectif, les moyens, les emplacements, les actions concomitantes, la chronologie et les règles de sécurité."
    ],
    "tag": "GDO / GTO",
    "source": "DGSCGC — GDO Incendies de structures (2026), GTO Engagement en milieu vicié, Établissements et techniques d’extinction, Ventilation opérationnelle ; GDO Toxicité des fumées."
  },
  {
    "id": "lib-incendie-ventilation-urgence",
    "category": "INCENDIE",
    "kind": "Urgence",
    "title": "Ventilation opérationnelle",
    "summary": "Comprendre les flux d’air, les fumées et la coordination.",
    "body": [
      "Ne pas ouvrir, fermer ou mettre en œuvre un ventilateur de sa propre initiative si cela modifie les flux de fumées.",
      "Rendre compte des ouvrants, du vent, des cheminements de fumées et de toute évolution observée.",
      "Ne pas se placer dans un cheminement de fumées ni dans un sortant ; respecter les consignes de sécurité et l’ordre de ventilation.",
      "La ventilation d’attaque et l’antiventilation sont des choix tactiques coordonnés par le commandement, pas des gestes isolés."
    ],
    "tag": "GDO / GTO",
    "source": "DGSCGC — GDO Incendies de structures (2026), GTO Engagement en milieu vicié, Établissements et techniques d’extinction, Ventilation opérationnelle ; GDO Toxicité des fumées."
  },
  {
    "id": "lib-incendie-etablissements-révision",
    "category": "INCENDIE",
    "kind": "Révision",
    "title": "Établissements et alimentation en eau",
    "summary": "Repères sur la continuité hydraulique et la défense incendie.",
    "body": [
      "Un établissement doit répondre à la mission, au débit et à la durée nécessaires.",
      "L’alimentation en eau doit être anticipée et surveillée dans la durée.",
      "Les besoins en eau dépendent du risque et des règles départementales de DECI.",
      "Les valeurs indicatives ne remplacent pas le RDDECI ni les consignes du SDIS."
    ],
    "tag": "GDO / GTO",
    "source": "DGSCGC — GDO Incendies de structures (2026), GTO Engagement en milieu vicié, Établissements et techniques d’extinction, Ventilation opérationnelle ; GDO Toxicité des fumées."
  },
  {
    "id": "lib-incendie-etablissements-formation",
    "category": "INCENDIE",
    "kind": "Formation",
    "title": "Établissements et alimentation en eau",
    "summary": "Repères sur la continuité hydraulique et la défense incendie.",
    "body": [
      "Le choix d’un établissement dépend de la distance, du dénivelé, des débits attendus, des pertes de charge et des contraintes du terrain.",
      "Le GTO distingue les établissements, les alimentations de dispositifs hydrauliques et les configurations particulières.",
      "Une ressource cartographiée peut être indisponible ou insuffisante le jour de l’intervention ; sa disponibilité doit être confirmée.",
      "Les besoins en eau sont fixés par le règlement départemental de défense extérieure contre l’incendie (RDDECI).",
      "Les valeurs de débit ou de volume des guides sont indicatives et adaptées par chaque département."
    ],
    "tag": "GDO / GTO",
    "source": "DGSCGC — GDO Incendies de structures (2026), GTO Engagement en milieu vicié, Établissements et techniques d’extinction, Ventilation opérationnelle ; GDO Toxicité des fumées."
  },
  {
    "id": "lib-incendie-etablissements-urgence",
    "category": "INCENDIE",
    "kind": "Urgence",
    "title": "Établissements et alimentation en eau",
    "summary": "Repères sur la continuité hydraulique et la défense incendie.",
    "body": [
      "Rendre compte rapidement d’une alimentation insuffisante, instable ou interrompue.",
      "Ne pas modifier un établissement ou une alimentation sans coordination avec le chef d’agrès et le commandement.",
      "Surveiller les risques liés aux engins, aux tuyaux, aux circulations et aux variations de pression.",
      "Appliquer les consignes hydrauliques du service et les ordres reçus."
    ],
    "tag": "GDO / GTO",
    "source": "DGSCGC — GDO Incendies de structures (2026), GTO Engagement en milieu vicié, Établissements et techniques d’extinction, Ventilation opérationnelle ; GDO Toxicité des fumées."
  },
  {
    "id": "lib-feux-espaces-naturels-lecture-feu-révision",
    "category": "FEUX ESPACES NATURELS",
    "kind": "Révision",
    "title": "Lecture d’un feu d’espace naturel",
    "summary": "Facteurs de propagation et lecture générale du terrain.",
    "body": [
      "La propagation dépend du combustible, de la topographie et des conditions météorologiques.",
      "Le vent, la pente, l’exposition et la continuité de la végétation modifient le comportement du feu.",
      "La situation peut évoluer rapidement ; l’observation doit être continue.",
      "La sécurité et les possibilités de repli restent prioritaires."
    ],
    "tag": "GNR FDF / GTO",
    "source": "DGSCGC — GNR Feux de forêts, version 1.2 (2024) et GTO Lutte contre les feux de forêts et d’espaces naturels."
  },
  {
    "id": "lib-feux-espaces-naturels-lecture-feu-formation",
    "category": "FEUX ESPACES NATURELS",
    "kind": "Formation",
    "title": "Lecture d’un feu d’espace naturel",
    "summary": "Facteurs de propagation et lecture générale du terrain.",
    "body": [
      "Le comportement d’un feu d’espace naturel résulte de l’interaction entre combustible, relief et météorologie.",
      "La nature, la quantité, l’humidité et la continuité des végétaux influencent l’intensité et la vitesse de propagation.",
      "La pente peut accélérer la propagation vers l’amont ; le vent peut modifier brutalement la direction et l’intensité du front.",
      "Les changements météorologiques, les sautes de feu, les fumées et la visibilité doivent être intégrés à l’analyse.",
      "Les choix tactiques, les distances de sécurité, les zones de sécurité et les itinéraires relèvent des guides, de la formation et des ordres du COS."
    ],
    "tag": "GNR FDF / GTO",
    "source": "DGSCGC — GNR Feux de forêts, version 1.2 (2024) et GTO Lutte contre les feux de forêts et d’espaces naturels."
  },
  {
    "id": "lib-feux-espaces-naturels-lecture-feu-urgence",
    "category": "FEUX ESPACES NATURELS",
    "kind": "Urgence",
    "title": "Lecture d’un feu d’espace naturel",
    "summary": "Facteurs de propagation et lecture générale du terrain.",
    "body": [
      "Avant tout engagement, identifier les consignes, le secteur, les communications, les itinéraires et les possibilités de repli.",
      "Surveiller en permanence le vent, la pente, les fumées, les changements de comportement et les évolutions du terrain.",
      "Rendre compte sans délai de toute évolution défavorable ou perte de visibilité/communication.",
      "Ne pas s’engager dans une zone exposée sans mission, qualification, protection et dispositif de sécurité définis."
    ],
    "tag": "GNR FDF / GTO",
    "source": "DGSCGC — GNR Feux de forêts, version 1.2 (2024) et GTO Lutte contre les feux de forêts et d’espaces naturels."
  },
  {
    "id": "lib-feux-espaces-naturels-securite-fdf-révision",
    "category": "FEUX ESPACES NATURELS",
    "kind": "Révision",
    "title": "Sécurité des intervenants en feu de végétation",
    "summary": "Préparation, vigilance et gestion de l’exposition.",
    "body": [
      "La sécurité repose sur la connaissance du secteur, les communications et l’anticipation.",
      "Le feu et la météo peuvent changer plus vite que le dispositif ne se déplace.",
      "Les personnels doivent connaître les consignes de repli et les zones de sécurité.",
      "La fatigue, la chaleur, la fumée et l’hydratation influencent la capacité opérationnelle."
    ],
    "tag": "GNR FDF / GTO",
    "source": "DGSCGC — GNR Feux de forêts, version 1.2 (2024) et GTO Lutte contre les feux de forêts et d’espaces naturels."
  },
  {
    "id": "lib-feux-espaces-naturels-securite-fdf-formation",
    "category": "FEUX ESPACES NATURELS",
    "kind": "Formation",
    "title": "Sécurité des intervenants en feu de végétation",
    "summary": "Préparation, vigilance et gestion de l’exposition.",
    "body": [
      "La préparation de l’engagement comprend la compréhension de la mission, du secteur, des risques, des moyens de protection et des communications.",
      "Le relief et les voies d’accès conditionnent les déplacements et les possibilités de repli.",
      "La chaleur, la fumée, la déshydratation et l’effort prolongé peuvent dégrader les capacités des intervenants.",
      "Les zones de sécurité et les itinéraires de repli doivent être définis, connus, accessibles et réévalués selon la situation.",
      "La doctrine FDF et les consignes du SDIS déterminent les dispositifs et conduites spécifiques."
    ],
    "tag": "GNR FDF / GTO",
    "source": "DGSCGC — GNR Feux de forêts, version 1.2 (2024) et GTO Lutte contre les feux de forêts et d’espaces naturels."
  },
  {
    "id": "lib-feux-espaces-naturels-securite-fdf-urgence",
    "category": "FEUX ESPACES NATURELS",
    "kind": "Urgence",
    "title": "Sécurité des intervenants en feu de végétation",
    "summary": "Préparation, vigilance et gestion de l’exposition.",
    "body": [
      "Respecter strictement les consignes de secteur, les communications et les ordres de repli.",
      "Signaler immédiatement fatigue anormale, malaise, exposition à la fumée, blessure ou perte de contact.",
      "En cas d’évolution menaçante, rendre compte et appliquer la procédure de repli prévue par le commandement.",
      "Ne jamais improviser un itinéraire ni franchir une zone de feu ou de fumée sans ordre et conditions de sécurité adaptés."
    ],
    "tag": "GNR FDF / GTO",
    "source": "DGSCGC — GNR Feux de forêts, version 1.2 (2024) et GTO Lutte contre les feux de forêts et d’espaces naturels."
  },
  {
    "id": "lib-secours-routier-reconnaissance-sr-révision",
    "category": "SECOURS ROUTIER",
    "kind": "Révision",
    "title": "Reconnaissance d’un accident de circulation",
    "summary": "Structurer l’analyse initiale d’une scène routière.",
    "body": [
      "La scène routière est dynamique : circulation, météo, infrastructures et véhicules évoluent.",
      "Identifier le nombre de véhicules, les occupants, les énergies et les risques secondaires.",
      "Rechercher les informations fiables sur les modèles et leurs systèmes de sécurité.",
      "La protection des intervenants et des victimes conditionne toute action."
    ],
    "tag": "GDO SR",
    "source": "DGSCGC — GDO Opérations de secours en milieu routier (2025)."
  },
  {
    "id": "lib-secours-routier-reconnaissance-sr-formation",
    "category": "SECOURS ROUTIER",
    "kind": "Formation",
    "title": "Reconnaissance d’un accident de circulation",
    "summary": "Structurer l’analyse initiale d’une scène routière.",
    "body": [
      "La reconnaissance prend en compte l’environnement routier, les voies de circulation, les obstacles, la visibilité, la météo et les risques de suraccident.",
      "Identifier les véhicules, leur motorisation, les énergies embarquées, les dispositifs de sécurité et les éventuelles marchandises dangereuses.",
      "Le nombre de victimes, leur localisation, leur état et les contraintes d’accès orientent l’organisation des secours.",
      "Les guides d’intervention d’urgence constructeurs apportent des informations spécifiques au modèle ; les pictogrammes et informations de secours doivent être recherchés lorsque disponibles.",
      "La sectorisation et la coordination des actions sont organisées dans la chaîne de commandement."
    ],
    "tag": "GDO SR",
    "source": "DGSCGC — GDO Opérations de secours en milieu routier (2025)."
  },
  {
    "id": "lib-secours-routier-reconnaissance-sr-urgence",
    "category": "SECOURS ROUTIER",
    "kind": "Urgence",
    "title": "Reconnaissance d’un accident de circulation",
    "summary": "Structurer l’analyse initiale d’une scène routière.",
    "body": [
      "Se protéger de la circulation et appliquer le balisage et le dispositif prévus par le commandement.",
      "Rendre compte du nombre de véhicules et de victimes, des risques de circulation, des énergies et des dangers particuliers.",
      "Ne pas manipuler un véhicule ou un système inconnu sans compétence, information et ordre adaptés.",
      "Signaler toute évolution du trafic, incendie, fuite, instabilité ou danger secondaire."
    ],
    "tag": "GDO SR",
    "source": "DGSCGC — GDO Opérations de secours en milieu routier (2025)."
  },
  {
    "id": "lib-secours-routier-energies-sr-révision",
    "category": "SECOURS ROUTIER",
    "kind": "Révision",
    "title": "Véhicules et énergies embarquées",
    "summary": "Identifier les motorisations et éviter les risques électriques et mécaniques.",
    "body": [
      "Ne pas déduire la motorisation uniquement de l’apparence du véhicule.",
      "Les véhicules hybrides et électriques comportent des circuits haute tension et des batteries spécifiques.",
      "Identifier le modèle et consulter les informations de secours du constructeur.",
      "Ne pas sectionner, percer ou manipuler des éléments sans procédure spécialisée."
    ],
    "tag": "GDO SR",
    "source": "DGSCGC — GDO Opérations de secours en milieu routier (2025)."
  },
  {
    "id": "lib-secours-routier-energies-sr-formation",
    "category": "SECOURS ROUTIER",
    "kind": "Formation",
    "title": "Véhicules et énergies embarquées",
    "summary": "Identifier les motorisations et éviter les risques électriques et mécaniques.",
    "body": [
      "Les véhicules modernes peuvent associer plusieurs sources d’énergie : carburant, gaz, hydrogène, batteries haute tension, systèmes pyrotechniques et dispositifs de retenue.",
      "L’identification du modèle et de la motorisation est essentielle ; les informations de secours du constructeur précisent les zones et précautions propres au véhicule.",
      "Les batteries peuvent présenter des risques électriques, thermiques, de dégagement gazeux et de ré-inflammation.",
      "Les airbags, prétensionneurs et autres dispositifs pyrotechniques peuvent rester dangereux après le choc.",
      "Les techniques de stabilisation, de neutralisation et de dégagement sont réservées aux personnels formés, aux outils adaptés et aux consignes du COS."
    ],
    "tag": "GDO SR",
    "source": "DGSCGC — GDO Opérations de secours en milieu routier (2025)."
  },
  {
    "id": "lib-secours-routier-energies-sr-urgence",
    "category": "SECOURS ROUTIER",
    "kind": "Urgence",
    "title": "Véhicules et énergies embarquées",
    "summary": "Identifier les motorisations et éviter les risques électriques et mécaniques.",
    "body": [
      "Identifier le véhicule sans toucher aux câbles, batteries, réservoirs ou composants endommagés.",
      "Signaler tout dégagement de fumée, bruit, chaleur, fuite, odeur ou évolution inhabituelle.",
      "Éloigner les personnes des zones de danger selon les consignes du commandement et demander les spécialistes nécessaires.",
      "Utiliser les informations de secours constructeur ; ne jamais improviser une neutralisation électrique ou mécanique."
    ],
    "tag": "GDO SR",
    "source": "DGSCGC — GDO Opérations de secours en milieu routier (2025)."
  },
  {
    "id": "lib-risques-chimiques-identification-rch-révision",
    "category": "RISQUES CHIMIQUES",
    "kind": "Révision",
    "title": "Identifier un risque chimique ou biologique",
    "summary": "Reconnaître les indices sans s’exposer ni manipuler.",
    "body": [
      "Une fuite, un nuage, des étiquettes, des plaques ou des symptômes groupés peuvent signaler un risque technologique.",
      "L’absence d’odeur ou de signe visible ne garantit jamais l’absence de danger.",
      "La météo, le vent, la source et les informations du site sont des éléments d’analyse.",
      "Les personnels non spécialistes appliquent les mesures conservatoires et attendent les spécialistes."
    ],
    "tag": "GNR RCH",
    "source": "DGSCGC — GNR Risques chimiques et biologiques (2006). Référentiel ancien : vérifier les mises à jour et procédures locales avant tout emploi."
  },
  {
    "id": "lib-risques-chimiques-identification-rch-formation",
    "category": "RISQUES CHIMIQUES",
    "kind": "Formation",
    "title": "Identifier un risque chimique ou biologique",
    "summary": "Reconnaître les indices sans s’exposer ni manipuler.",
    "body": [
      "L’analyse initiale combine les informations de l’alerte, la nature de l’événement, les produits potentiels, les installations, les victimes et les conditions météorologiques.",
      "Les étiquettes, plaques de danger, documents de transport, fiches de données de sécurité et informations de l’exploitant peuvent aider à caractériser le risque ; leur collecte doit se faire sans exposition.",
      "Les produits peuvent être toxiques, corrosifs, inflammables, réactifs, asphyxiants ou présenter plusieurs dangers simultanés.",
      "Les gaz et vapeurs peuvent être invisibles ; l’odorat n’est pas un détecteur fiable et ne doit pas servir à tester l’atmosphère.",
      "La caractérisation, les mesures et les choix de protection relèvent des spécialistes RCH et de la chaîne de commandement."
    ],
    "tag": "GNR RCH",
    "source": "DGSCGC — GNR Risques chimiques et biologiques (2006). Référentiel ancien : vérifier les mises à jour et procédures locales avant tout emploi."
  },
  {
    "id": "lib-risques-chimiques-identification-rch-urgence",
    "category": "RISQUES CHIMIQUES",
    "kind": "Urgence",
    "title": "Identifier un risque chimique ou biologique",
    "summary": "Reconnaître les indices sans s’exposer ni manipuler.",
    "body": [
      "Ne pas approcher la source ni toucher un contenant, liquide, poudre, équipement ou victime potentiellement contaminés sans protection et consigne adaptées.",
      "S’éloigner du danger, empêcher l’accès du public et rendre compte des indices observés depuis une position sûre.",
      "Transmettre les informations disponibles : plaques, étiquettes, météo, direction du vent, nombre de personnes et symptômes, sans aller les rechercher en zone dangereuse.",
      "Demander les moyens spécialisés et appliquer le zonage et les consignes du COS."
    ],
    "tag": "GNR RCH",
    "source": "DGSCGC — GNR Risques chimiques et biologiques (2006). Référentiel ancien : vérifier les mises à jour et procédures locales avant tout emploi."
  },
  {
    "id": "lib-risques-chimiques-zonage-rch-révision",
    "category": "RISQUES CHIMIQUES",
    "kind": "Révision",
    "title": "Zonage et organisation d’une intervention RCH",
    "summary": "Comprendre l’exclusion, le contrôle d’accès et la décontamination.",
    "body": [
      "Le zonage sépare les zones de danger, de soutien et les espaces accessibles.",
      "Le périmètre initial est conservatoire et évolue avec les informations et mesures des spécialistes.",
      "Les accès doivent être contrôlés et les déplacements tracés.",
      "La décontamination et la gestion des matériels contaminés font partie de l’intervention."
    ],
    "tag": "GNR RCH",
    "source": "DGSCGC — GNR Risques chimiques et biologiques (2006). Référentiel ancien : vérifier les mises à jour et procédures locales avant tout emploi."
  },
  {
    "id": "lib-risques-chimiques-zonage-rch-formation",
    "category": "RISQUES CHIMIQUES",
    "kind": "Formation",
    "title": "Zonage et organisation d’une intervention RCH",
    "summary": "Comprendre l’exclusion, le contrôle d’accès et la décontamination.",
    "body": [
      "Le GNR RCH décrit un zonage destiné à limiter l’exposition des intervenants et des populations et à organiser les flux.",
      "La zone d’exclusion contient la source de danger et son accès est réservé aux personnels autorisés et protégés selon la mission.",
      "Des zones de soutien et des points de contrôle permettent d’organiser le commandement, les moyens, les victimes et les flux.",
      "Le dimensionnement et l’évolution des périmètres dépendent du produit, de la source, des mesures, de la météo, du relief et des plans applicables.",
      "Le sas, la décontamination, le suivi des intervenants et la gestion des déchets doivent être intégrés au dispositif."
    ],
    "tag": "GNR RCH",
    "source": "DGSCGC — GNR Risques chimiques et biologiques (2006). Référentiel ancien : vérifier les mises à jour et procédures locales avant tout emploi."
  },
  {
    "id": "lib-risques-chimiques-zonage-rch-urgence",
    "category": "RISQUES CHIMIQUES",
    "kind": "Urgence",
    "title": "Zonage et organisation d’une intervention RCH",
    "summary": "Comprendre l’exclusion, le contrôle d’accès et la décontamination.",
    "body": [
      "Respecter le périmètre de sécurité et les points de contrôle définis par le COS.",
      "Ne pas franchir un balisage ni déplacer une personne ou un matériel potentiellement contaminés hors consigne.",
      "Signaler toute entrée ou sortie non prévue, exposition possible ou rupture de protection.",
      "Laisser les spécialistes définir les zones, les équipements, les mesures et la décontamination."
    ],
    "tag": "GNR RCH",
    "source": "DGSCGC — GNR Risques chimiques et biologiques (2006). Référentiel ancien : vérifier les mises à jour et procédures locales avant tout emploi."
  },
  {
    "id": "lib-risques-radiologiques-rayonnement-contamination-révision",
    "category": "RISQUES RADIOLOGIQUES",
    "kind": "Révision",
    "title": "Irradiation et contamination",
    "summary": "Distinguer exposition et présence de matière radioactive.",
    "body": [
      "Irradiation : exposition à un rayonnement provenant d’une source ; elle peut cesser lorsque l’on s’éloigne ou que la source est protégée.",
      "Contamination : présence de substances radioactives sur ou dans une personne, un objet ou un milieu.",
      "Un appareil de mesure adapté et les spécialistes sont nécessaires pour caractériser le risque.",
      "Ne pas toucher, déplacer ou ouvrir une source suspecte."
    ],
    "tag": "GNR RAD",
    "source": "DGSCGC — GNR Risques radiologiques, version 1.2 (mise à jour 2020)."
  },
  {
    "id": "lib-risques-radiologiques-rayonnement-contamination-formation",
    "category": "RISQUES RADIOLOGIQUES",
    "kind": "Formation",
    "title": "Irradiation et contamination",
    "summary": "Distinguer exposition et présence de matière radioactive.",
    "body": [
      "L’irradiation correspond à l’exposition à un rayonnement ionisant ; la contamination correspond au dépôt ou à l’incorporation de matière radioactive.",
      "Une personne irradiée n’est pas automatiquement contaminée et ne constitue pas nécessairement une source de contamination pour autrui.",
      "La contamination externe peut concerner la peau et les vêtements ; la contamination interne peut résulter d’une inhalation, ingestion ou blessure contaminante.",
      "La mesure et l’interprétation du risque nécessitent des instruments adaptés, une méthode et des personnels formés.",
      "La radioprotection repose notamment sur la réduction du temps d’exposition, l’augmentation de la distance et l’interposition d’écrans adaptés, selon les consignes des spécialistes."
    ],
    "tag": "GNR RAD",
    "source": "DGSCGC — GNR Risques radiologiques, version 1.2 (mise à jour 2020)."
  },
  {
    "id": "lib-risques-radiologiques-rayonnement-contamination-urgence",
    "category": "RISQUES RADIOLOGIQUES",
    "kind": "Urgence",
    "title": "Irradiation et contamination",
    "summary": "Distinguer exposition et présence de matière radioactive.",
    "body": [
      "Ne pas toucher ni déplacer un objet ou colis suspect pouvant contenir une source radioactive.",
      "Éloigner le public et limiter les déplacements inutiles selon les consignes du commandement.",
      "Signaler les personnes potentiellement exposées, les contacts, les blessures et les mouvements déjà effectués.",
      "Ne pas improviser de décontamination ou de mesure ; attendre les spécialistes RAD et suivre le zonage."
    ],
    "tag": "GNR RAD",
    "source": "DGSCGC — GNR Risques radiologiques, version 1.2 (mise à jour 2020)."
  },
  {
    "id": "lib-risques-radiologiques-zonage-rad-révision",
    "category": "RISQUES RADIOLOGIQUES",
    "kind": "Révision",
    "title": "Zonage radiologique et suivi",
    "summary": "Comprendre les zones, sas et contrôles.",
    "body": [
      "Le zonage radiologique organise les zones accessibles, de soutien et d’intervention.",
      "Les limites sont définies à partir des mesures, du contexte et des consignes spécialisées.",
      "Le sas est un passage contrôlé entre zones.",
      "Le suivi des personnes et du matériel est indispensable."
    ],
    "tag": "GNR RAD",
    "source": "DGSCGC — GNR Risques radiologiques, version 1.2 (mise à jour 2020)."
  },
  {
    "id": "lib-risques-radiologiques-zonage-rad-formation",
    "category": "RISQUES RADIOLOGIQUES",
    "kind": "Formation",
    "title": "Zonage radiologique et suivi",
    "summary": "Comprendre les zones, sas et contrôles.",
    "body": [
      "Le GNR RAD décrit une organisation en zones permettant de protéger le public, d’organiser les soutiens et de contrôler l’accès à la zone présentant le risque.",
      "Le zonage prend en compte la nature de l’événement, la topographie, les bâtiments et les conditions météorologiques.",
      "Le sas constitue un passage obligé pour contrôler les flux et organiser les procédures prévues par le dispositif.",
      "Les mesures radiologiques, la dosimétrie, la protection et la conduite à tenir sont définies par les personnels compétents et le COS.",
      "La gestion des victimes, des intervenants, des matériels et des déchets doit être tracée selon les procédures applicables."
    ],
    "tag": "GNR RAD",
    "source": "DGSCGC — GNR Risques radiologiques, version 1.2 (mise à jour 2020)."
  },
  {
    "id": "lib-risques-radiologiques-zonage-rad-urgence",
    "category": "RISQUES RADIOLOGIQUES",
    "kind": "Urgence",
    "title": "Zonage radiologique et suivi",
    "summary": "Comprendre les zones, sas et contrôles.",
    "body": [
      "Respecter le balisage, les points de contrôle et les instructions du COS.",
      "Ne pas franchir le zonage ni emporter de matériel potentiellement contaminé sans autorisation.",
      "Signaler toute exposition possible et conserver les informations sur les personnes, lieux et durées d’exposition.",
      "Attendre les consignes des spécialistes RAD pour les mesures, le suivi et la décontamination."
    ],
    "tag": "GNR RAD",
    "source": "DGSCGC — GNR Risques radiologiques, version 1.2 (mise à jour 2020)."
  },
  {
    "id": "lib-sauvetage-d-blaiement-reconnaissance-sde-révision",
    "category": "SAUVETAGE-DÉBLAIEMENT",
    "kind": "Révision",
    "title": "Reconnaissance d’un site effondré",
    "summary": "Collecter les renseignements avant toute action.",
    "body": [
      "La reconnaissance initiale précède les actions de sauvetage.",
      "Recueillir auprès des témoins l’heure du sinistre, la nature du bâtiment, les plans et le nombre potentiel de victimes.",
      "Identifier les dangers secondaires et les zones de rassemblement possibles.",
      "Le personnel non spécialisé évolue sous la prise en charge de l’unité SDE."
    ],
    "tag": "GNR SDE / GDO",
    "source": "DGSCGC — GNR Sauvetage-déblaiement, version 1.1 (mise à jour 2020), GDO et GTO milieux effondrés ou instables."
  },
  {
    "id": "lib-sauvetage-d-blaiement-reconnaissance-sde-formation",
    "category": "SAUVETAGE-DÉBLAIEMENT",
    "kind": "Formation",
    "title": "Reconnaissance d’un site effondré",
    "summary": "Collecter les renseignements avant toute action.",
    "body": [
      "La reconnaissance initiale vise à comprendre le sinistre, collecter les renseignements et identifier les priorités de recherche et de sauvetage.",
      "Les témoins peuvent renseigner l’heure de l’événement, l’usage du bâtiment, sa disposition, les plans, les occupants et les victimes potentielles.",
      "L’analyse recherche les dangers liés au sinistre et les dangers secondaires : instabilité, réseaux, incendie, matières dangereuses et conditions environnementales.",
      "Le COS organise le dispositif en liaison avec le responsable SDE ; les équipes spécialisées structurent les secteurs et les actions.",
      "Les personnels non spécialisés amenés à évoluer sur le site sont pris en charge par l’unité ou la section SDE."
    ],
    "tag": "GNR SDE / GDO",
    "source": "DGSCGC — GNR Sauvetage-déblaiement, version 1.1 (mise à jour 2020), GDO et GTO milieux effondrés ou instables."
  },
  {
    "id": "lib-sauvetage-d-blaiement-reconnaissance-sde-urgence",
    "category": "SAUVETAGE-DÉBLAIEMENT",
    "kind": "Urgence",
    "title": "Reconnaissance d’un site effondré",
    "summary": "Collecter les renseignements avant toute action.",
    "body": [
      "Ne pas pénétrer dans un bâtiment effondré ou menaçant ruine sans reconnaissance, évaluation du risque et autorisation du commandement.",
      "Rester hors des zones instables et signaler les bruits, mouvements, fissures, chutes ou évolutions observés.",
      "Transmettre les renseignements des témoins sans retarder la mise en sécurité des personnes.",
      "Demander les spécialistes SDE et appliquer le périmètre et les consignes définis."
    ],
    "tag": "GNR SDE / GDO",
    "source": "DGSCGC — GNR Sauvetage-déblaiement, version 1.1 (mise à jour 2020), GDO et GTO milieux effondrés ou instables."
  },
  {
    "id": "lib-sauvetage-d-blaiement-stabilite-sde-révision",
    "category": "SAUVETAGE-DÉBLAIEMENT",
    "kind": "Révision",
    "title": "Instabilité des structures et dangers secondaires",
    "summary": "Comprendre pourquoi le site peut évoluer après l’effondrement.",
    "body": [
      "Un effondrement peut laisser des éléments en équilibre précaire et des volumes instables.",
      "Les vibrations, déplacements, intempéries et interventions peuvent modifier la stabilité.",
      "Les réseaux et dangers secondaires doivent être recherchés.",
      "Le déplacement de décombres et l’étaiement sont des actions spécialisées."
    ],
    "tag": "GNR SDE / GDO",
    "source": "DGSCGC — GNR Sauvetage-déblaiement, version 1.1 (mise à jour 2020), GDO et GTO milieux effondrés ou instables."
  },
  {
    "id": "lib-sauvetage-d-blaiement-stabilite-sde-formation",
    "category": "SAUVETAGE-DÉBLAIEMENT",
    "kind": "Formation",
    "title": "Instabilité des structures et dangers secondaires",
    "summary": "Comprendre pourquoi le site peut évoluer après l’effondrement.",
    "body": [
      "Un site effondré présente des risques évolutifs : éléments suspendus, murs instables, planchers fragilisés, vides, réseaux endommagés et matériaux dangereux.",
      "Les sollicitations supplémentaires, vibrations, charges, intempéries ou modifications de l’environnement peuvent provoquer un nouvel effondrement.",
      "La reconnaissance doit être continue et les informations de stabilité partagées avec le responsable SDE.",
      "Les opérations de dégagement, d’étaiement, de percement et de progression nécessitent une méthode, des compétences, du matériel et un commandement spécialisés.",
      "Les victimes peuvent présenter des traumatismes, des compressions prolongées et des risques médicaux particuliers ; la coordination médicale est essentielle."
    ],
    "tag": "GNR SDE / GDO",
    "source": "DGSCGC — GNR Sauvetage-déblaiement, version 1.1 (mise à jour 2020), GDO et GTO milieux effondrés ou instables."
  },
  {
    "id": "lib-sauvetage-d-blaiement-stabilite-sde-urgence",
    "category": "SAUVETAGE-DÉBLAIEMENT",
    "kind": "Urgence",
    "title": "Instabilité des structures et dangers secondaires",
    "summary": "Comprendre pourquoi le site peut évoluer après l’effondrement.",
    "body": [
      "Interdire l’accès aux structures instables et ne pas déplacer les décombres de sa propre initiative.",
      "Signaler immédiatement toute évolution de structure, réseau, incendie, fuite ou risque secondaire.",
      "Ne pas créer de vibrations ni ajouter de charge dans une zone fragilisée sans consigne spécialisée.",
      "Rester disponible pour la reconnaissance, l’alerte et la sécurisation dans les limites de sa mission."
    ],
    "tag": "GNR SDE / GDO",
    "source": "DGSCGC — GNR Sauvetage-déblaiement, version 1.1 (mise à jour 2020), GDO et GTO milieux effondrés ou instables."
  },
  {
    "id": "lib-grimp-analyse-grimp-révision",
    "category": "GRIMP",
    "kind": "Révision",
    "title": "Reconnaissance en milieu périlleux",
    "summary": "Analyser l’environnement et les limites d’accès.",
    "body": [
      "Identifier le milieu : hauteur, profondeur, paroi, ouvrage ou accès difficile.",
      "Évaluer les dangers objectifs et les possibilités d’accès et de repli.",
      "Une sensibilisation ne vaut pas qualification opérationnelle.",
      "Le commandement sollicite le conseiller et les équipes compétentes."
    ],
    "tag": "GNR GRIMP",
    "source": "DGSCGC — GNR Groupe de reconnaissance et d’intervention en milieu périlleux, version 1.1 (mise à jour 2020)."
  },
  {
    "id": "lib-grimp-analyse-grimp-formation",
    "category": "GRIMP",
    "kind": "Formation",
    "title": "Reconnaissance en milieu périlleux",
    "summary": "Analyser l’environnement et les limites d’accès.",
    "body": [
      "Les interventions en milieu périlleux exigent une reconnaissance du site, de l’environnement, des accès, des conditions météorologiques et des risques objectifs.",
      "L’évaluation distingue les possibilités d’accès, les contraintes d’évolution, les zones d’exposition et les moyens de secours nécessaires.",
      "La formation IMP1 sensibilise à la reconnaissance et à l’intervention en milieu périlleux sous présence effective d’un conseiller ; elle ne se confond pas avec les compétences opérationnelles d’un équipier spécialisé.",
      "Les opérations GRIMP s’appuient sur une équipe constituée, des compétences contrôlées, du matériel vérifié et des procédures de service.",
      "La coordination avec le COS et les autres spécialités conditionne la sécurité et la cohérence du sauvetage."
    ],
    "tag": "GNR GRIMP",
    "source": "DGSCGC — GNR Groupe de reconnaissance et d’intervention en milieu périlleux, version 1.1 (mise à jour 2020)."
  },
  {
    "id": "lib-grimp-analyse-grimp-urgence",
    "category": "GRIMP",
    "kind": "Urgence",
    "title": "Reconnaissance en milieu périlleux",
    "summary": "Analyser l’environnement et les limites d’accès.",
    "body": [
      "Ne pas s’engager dans le vide, sur une paroi ou dans un accès périlleux sans qualification, équipement et mission adaptés.",
      "Sécuriser l’approche et empêcher les accès non autorisés selon les consignes du commandement.",
      "Transmettre la localisation, l’état de la victime, les accès, la météo et les dangers observés depuis une position sûre.",
      "Demander le GRIMP et attendre les consignes de l’équipe spécialisée."
    ],
    "tag": "GNR GRIMP",
    "source": "DGSCGC — GNR Groupe de reconnaissance et d’intervention en milieu périlleux, version 1.1 (mise à jour 2020)."
  },
  {
    "id": "lib-grimp-securite-grimp-révision",
    "category": "GRIMP",
    "kind": "Révision",
    "title": "Sécurité et matériel en milieu périlleux",
    "summary": "Principes de contrôle et de gestion du risque.",
    "body": [
      "La sécurité repose sur des systèmes adaptés, contrôlés et utilisés par des personnels formés.",
      "Un matériel endommagé, douteux ou non identifié doit être écarté et signalé.",
      "Les ancrages et systèmes ne s’improvisent pas.",
      "Le contrôle croisé et la communication sont essentiels."
    ],
    "tag": "GNR GRIMP",
    "source": "DGSCGC — GNR Groupe de reconnaissance et d’intervention en milieu périlleux, version 1.1 (mise à jour 2020)."
  },
  {
    "id": "lib-grimp-securite-grimp-formation",
    "category": "GRIMP",
    "kind": "Formation",
    "title": "Sécurité et matériel en milieu périlleux",
    "summary": "Principes de contrôle et de gestion du risque.",
    "body": [
      "Les systèmes de progression et de secours sont construits selon les règles de la spécialité et les procédures validées du SDIS.",
      "Le choix des ancrages, cordages, connecteurs, dispositifs et redondances dépend du site, des efforts et de la méthode retenue par les spécialistes.",
      "Le contrôle du matériel avant et après utilisation, la traçabilité, l’entretien et le retrait des équipements douteux sont essentiels.",
      "Les vérifications croisées, les communications et la gestion des charges constituent des barrières de sécurité.",
      "Cette fiche ne décrit aucune manœuvre de cordage : les gestes techniques doivent être appris, évalués et entretenus en formation GRIMP."
    ],
    "tag": "GNR GRIMP",
    "source": "DGSCGC — GNR Groupe de reconnaissance et d’intervention en milieu périlleux, version 1.1 (mise à jour 2020)."
  },
  {
    "id": "lib-grimp-securite-grimp-urgence",
    "category": "GRIMP",
    "kind": "Urgence",
    "title": "Sécurité et matériel en milieu périlleux",
    "summary": "Principes de contrôle et de gestion du risque.",
    "body": [
      "Ne jamais improviser un ancrage, un amarrage, une descente ou un système de retenue.",
      "Ne pas utiliser un matériel dont l’état, l’identification ou l’historique sont incertains.",
      "Éloigner les personnes du bord, du vide ou de la zone de chute selon les consignes.",
      "Attendre l’équipe GRIMP et ne pas interférer avec ses installations."
    ],
    "tag": "GNR GRIMP",
    "source": "DGSCGC — GNR Groupe de reconnaissance et d’intervention en milieu périlleux, version 1.1 (mise à jour 2020)."
  },
  {
    "id": "lib-inondation-types-inondation-révision",
    "category": "INONDATION",
    "kind": "Révision",
    "title": "Comprendre les phénomènes d’inondation",
    "summary": "Identifier la cinétique, l’emprise et l’évolution des eaux.",
    "body": [
      "Une inondation peut provenir d’un débordement, du ruissellement, d’une remontée de nappe ou d’une submersion.",
      "La vitesse de montée, la hauteur, le courant et la durée sont des paramètres différents.",
      "Une eau apparemment calme peut masquer un danger important.",
      "Les évolutions doivent être suivies à partir de données fiables et d’observations sûres."
    ],
    "tag": "CEREMA / gestion de crise",
    "source": "Cerema — Se préparer à faire face aux inondations, guide pratique PCS (2019) ; Ministère de l’Intérieur, exercice Hydros 2026."
  },
  {
    "id": "lib-inondation-types-inondation-formation",
    "category": "INONDATION",
    "kind": "Formation",
    "title": "Comprendre les phénomènes d’inondation",
    "summary": "Identifier la cinétique, l’emprise et l’évolution des eaux.",
    "body": [
      "Le risque d’inondation se caractérise par son origine, son emprise géographique, la vitesse de montée, la hauteur d’eau, la vitesse du courant et la durée de submersion.",
      "Les inondations à cinétique rapide laissent peu de temps pour anticiper ; les inondations lentes peuvent durer et affecter durablement les infrastructures.",
      "Plusieurs phénomènes peuvent se combiner, notamment ruissellement et débordement de cours d’eau.",
      "Les informations hydrométriques, météorologiques et de terrain doivent être croisées ; VigiCrues et les services compétents peuvent contribuer à l’analyse.",
      "L’évaluation de la situation doit être réalisée depuis des points sûrs, sans exposition inutile."
    ],
    "tag": "CEREMA / gestion de crise",
    "source": "Cerema — Se préparer à faire face aux inondations, guide pratique PCS (2019) ; Ministère de l’Intérieur, exercice Hydros 2026."
  },
  {
    "id": "lib-inondation-types-inondation-urgence",
    "category": "INONDATION",
    "kind": "Urgence",
    "title": "Comprendre les phénomènes d’inondation",
    "summary": "Identifier la cinétique, l’emprise et l’évolution des eaux.",
    "body": [
      "Ne pas pénétrer à pied ou en véhicule dans une zone inondée ou un courant dont la sécurité n’est pas établie.",
      "Se méfier des regards, fossés, obstacles, câbles, réseaux et chaussées endommagées sous l’eau.",
      "Rendre compte de la hauteur observée, de la vitesse de montée, du courant, des personnes menacées et des accès coupés depuis un point sûr.",
      "Respecter le périmètre et les consignes du COS ; les sauvetages aquatiques relèvent des personnels et moyens qualifiés."
    ],
    "tag": "CEREMA / gestion de crise",
    "source": "Cerema — Se préparer à faire face aux inondations, guide pratique PCS (2019) ; Ministère de l’Intérieur, exercice Hydros 2026."
  },
  {
    "id": "lib-inondation-organisation-inondation-révision",
    "category": "INONDATION",
    "kind": "Révision",
    "title": "Organisation des secours en inondation",
    "summary": "Priorités humaines, secteurs et suivi de la situation.",
    "body": [
      "La priorité est la sauvegarde des vies humaines et la mise en sécurité des personnes.",
      "L’évolution des eaux peut couper les itinéraires et isoler des secteurs.",
      "Le recensement des personnes, l’accessibilité et les besoins doivent être actualisés.",
      "La coordination interservices et la transmission sont déterminantes."
    ],
    "tag": "CEREMA / gestion de crise",
    "source": "Cerema — Se préparer à faire face aux inondations, guide pratique PCS (2019) ; Ministère de l’Intérieur, exercice Hydros 2026."
  },
  {
    "id": "lib-inondation-organisation-inondation-formation",
    "category": "INONDATION",
    "kind": "Formation",
    "title": "Organisation des secours en inondation",
    "summary": "Priorités humaines, secteurs et suivi de la situation.",
    "body": [
      "La réponse opérationnelle tient compte de la cinétique de l’événement, de l’emprise, des enjeux humains, des accès et de la disponibilité des moyens.",
      "Le recensement des personnes menacées, des personnes isolées, des établissements sensibles et des besoins d’évacuation doit être actualisé.",
      "La sectorisation et les points de situation facilitent la coordination entre secours, autorités, gestionnaires de réseaux et services techniques.",
      "Les itinéraires doivent être réévalués ; une voie accessible à un instant donné peut devenir impraticable.",
      "Les opérations spécialisées en eaux vives, sauvetage aquatique et pompage lourd nécessitent personnels, matériels et commandement adaptés."
    ],
    "tag": "CEREMA / gestion de crise",
    "source": "Cerema — Se préparer à faire face aux inondations, guide pratique PCS (2019) ; Ministère de l’Intérieur, exercice Hydros 2026."
  },
  {
    "id": "lib-inondation-organisation-inondation-urgence",
    "category": "INONDATION",
    "kind": "Urgence",
    "title": "Organisation des secours en inondation",
    "summary": "Priorités humaines, secteurs et suivi de la situation.",
    "body": [
      "Prioriser l’alerte et la mise en sécurité des personnes sans exposer les intervenants.",
      "Ne pas franchir une route submergée, un pont fermé ou une zone dont la portance et le courant sont inconnus.",
      "Transmettre les personnes menacées, les accès coupés, les risques électriques et l’évolution du niveau d’eau.",
      "Demander les moyens spécialisés et suivre la sectorisation et les ordres du COS."
    ],
    "tag": "CEREMA / gestion de crise",
    "source": "Cerema — Se préparer à faire face aux inondations, guide pratique PCS (2019) ; Ministère de l’Intérieur, exercice Hydros 2026."
  },
  {
    "id": "lib--lectricit--risque-electrique-révision",
    "category": "ÉLECTRICITÉ",
    "kind": "Révision",
    "title": "Comprendre le risque électrique",
    "summary": "Repérer les sources et les situations dangereuses.",
    "body": [
      "Le danger électrique peut être invisible et ne nécessite pas de contact direct.",
      "Une ligne tombée au sol, un équipement endommagé ou une eau en contact avec l’électricité sont des situations à risque.",
      "La mise hors tension doit être confirmée par le gestionnaire ou le personnel habilité.",
      "Ne pas toucher la victime ou l’installation tant que le danger électrique n’est pas écarté."
    ],
    "tag": "GDO Électricité",
    "source": "DGSCGC — GDO Opérations de secours en présence d’électricité (2026)."
  },
  {
    "id": "lib--lectricit--risque-electrique-formation",
    "category": "ÉLECTRICITÉ",
    "kind": "Formation",
    "title": "Comprendre le risque électrique",
    "summary": "Repérer les sources et les situations dangereuses.",
    "body": [
      "Le risque dépend notamment de la tension, du chemin du courant, de l’environnement, de l’humidité et des possibilités de contact ou d’arc électrique.",
      "Les réseaux aériens, souterrains, installations photovoltaïques, batteries et équipements de stockage présentent des configurations particulières.",
      "Une installation supposée coupée peut rester alimentée par une autre source ou se réalimenter automatiquement.",
      "La mise en sécurité, la consignation et la vérification d’absence de tension relèvent du gestionnaire de réseau ou du personnel habilité selon l’installation.",
      "Le GDO encadre la coordination entre secours et exploitants ; les distances et périmètres ne doivent pas être improvisés."
    ],
    "tag": "GDO Électricité",
    "source": "DGSCGC — GDO Opérations de secours en présence d’électricité (2026)."
  },
  {
    "id": "lib--lectricit--risque-electrique-urgence",
    "category": "ÉLECTRICITÉ",
    "kind": "Urgence",
    "title": "Comprendre le risque électrique",
    "summary": "Repérer les sources et les situations dangereuses.",
    "body": [
      "Ne pas approcher une ligne électrique tombée au sol, un équipement endommagé ou une zone potentiellement sous tension.",
      "Empêcher l’accès du public et signaler précisément le danger au commandement.",
      "Ne pas toucher une victime en contact potentiel avec une source électrique tant que la mise en sécurité n’est pas confirmée.",
      "Demander le gestionnaire de réseau et les personnels habilités ; appliquer le périmètre défini."
    ],
    "tag": "GDO Électricité",
    "source": "DGSCGC — GDO Opérations de secours en présence d’électricité (2026)."
  },
  {
    "id": "lib--lectricit--installations-electriques-révision",
    "category": "ÉLECTRICITÉ",
    "kind": "Révision",
    "title": "Installations photovoltaïques et stockage",
    "summary": "Identifier les sources multiples et les risques persistants.",
    "body": [
      "Les panneaux photovoltaïques peuvent produire de l’électricité en présence de lumière.",
      "Les batteries de stockage peuvent présenter des risques électriques et thermiques persistants.",
      "L’arrêt d’un onduleur ne garantit pas la mise hors tension de tous les conducteurs.",
      "Rechercher les informations du site et du fabricant via les personnes compétentes."
    ],
    "tag": "GDO Électricité",
    "source": "DGSCGC — GDO Opérations de secours en présence d’électricité (2026)."
  },
  {
    "id": "lib--lectricit--installations-electriques-formation",
    "category": "ÉLECTRICITÉ",
    "kind": "Formation",
    "title": "Installations photovoltaïques et stockage",
    "summary": "Identifier les sources multiples et les risques persistants.",
    "body": [
      "Une installation photovoltaïque comprend des modules, des câbles en courant continu, des onduleurs et parfois des batteries de stockage.",
      "La production peut persister en présence de lumière ; la mise à l’arrêt d’un équipement ne signifie pas nécessairement que toutes les parties sont hors tension.",
      "Les systèmes de stockage électrochimique peuvent présenter des risques de choc électrique, d’incendie, de dégagement gazeux et de ré-inflammation.",
      "L’identification des organes de coupure, des schémas et des procédures propres au site nécessite l’intervention de personnes compétentes.",
      "Les opérations doivent être coordonnées avec le gestionnaire, l’exploitant et les personnels habilités selon le GDO et les consignes locales."
    ],
    "tag": "GDO Électricité",
    "source": "DGSCGC — GDO Opérations de secours en présence d’électricité (2026)."
  },
  {
    "id": "lib--lectricit--installations-electriques-urgence",
    "category": "ÉLECTRICITÉ",
    "kind": "Urgence",
    "title": "Installations photovoltaïques et stockage",
    "summary": "Identifier les sources multiples et les risques persistants.",
    "body": [
      "Ne pas manipuler les panneaux, câbles, onduleurs, batteries ou coffrets endommagés.",
      "Considérer qu’une installation peut rester sous tension malgré une coupure apparente.",
      "Signaler la présence de photovoltaïque ou de stockage d’énergie et demander l’exploitant ou les spécialistes.",
      "Ne pas engager d’action technique sur l’installation hors compétence et consigne explicite."
    ],
    "tag": "GDO Électricité",
    "source": "DGSCGC — GDO Opérations de secours en présence d’électricité (2026)."
  },
  {
    "id": "lib-cynotechnie-equipe-cyno-révision",
    "category": "CYNOTECHNIE",
    "kind": "Révision",
    "title": "Rôle de l’équipe cynotechnique",
    "summary": "Comprendre les missions et les limites de l’équipe maître-chien.",
    "body": [
      "Le binôme maître-chien/chien constitue une équipe spécialisée.",
      "La mission dépend du type de recherche, du terrain et des conditions d’engagement.",
      "Le chien est un moyen de recherche, pas une garantie de localisation.",
      "La sécurité, le repos et le suivi du chien font partie de la mission."
    ],
    "tag": "GNR Cynotechnie",
    "source": "DGSCGC — GNR Cynotechnie, version 1.1 (2020) ; doctrine et consignes départementales."
  },
  {
    "id": "lib-cynotechnie-equipe-cyno-formation",
    "category": "CYNOTECHNIE",
    "kind": "Formation",
    "title": "Rôle de l’équipe cynotechnique",
    "summary": "Comprendre les missions et les limites de l’équipe maître-chien.",
    "body": [
      "La cynotechnie mobilise les capacités olfactives et comportementales du chien dans un cadre opérationnel défini.",
      "Les missions et méthodes diffèrent selon la spécialité de recherche et le contexte : personnes ensevelies, personnes égarées ou autres missions prévues par l’organisation.",
      "Le maître-chien prépare, conduit et interprète le travail du chien, tout en rendant compte au commandement.",
      "La fiabilité de la recherche dépend du vent, de la météo, du terrain, des odeurs parasites, de la fatigue et des conditions d’accès.",
      "L’équipe cynotechnique doit être intégrée à la sectorisation, aux consignes de sécurité et à la coordination du COS."
    ],
    "tag": "GNR Cynotechnie",
    "source": "DGSCGC — GNR Cynotechnie, version 1.1 (2020) ; doctrine et consignes départementales."
  },
  {
    "id": "lib-cynotechnie-equipe-cyno-urgence",
    "category": "CYNOTECHNIE",
    "kind": "Urgence",
    "title": "Rôle de l’équipe cynotechnique",
    "summary": "Comprendre les missions et les limites de l’équipe maître-chien.",
    "body": [
      "Ne pas perturber le travail du chien ni entrer dans le secteur de recherche sans autorisation.",
      "Transmettre au maître-chien les informations disponibles sur la personne, le lieu, l’heure et les conditions de disparition.",
      "Signaler les dangers du terrain et respecter les consignes d’accès et de sécurité.",
      "Ne pas interpréter soi-même un comportement du chien : laisser le maître-chien rendre compte."
    ],
    "tag": "GNR Cynotechnie",
    "source": "DGSCGC — GNR Cynotechnie, version 1.1 (2020) ; doctrine et consignes départementales."
  },
  {
    "id": "lib-cynotechnie-bien-etre-cyno-révision",
    "category": "CYNOTECHNIE",
    "kind": "Révision",
    "title": "Santé, sécurité et bien-être du chien",
    "summary": "Préserver la capacité opérationnelle de l’équipe.",
    "body": [
      "Le chien est un intervenant vivant : fatigue, chaleur, froid et blessures doivent être surveillés.",
      "L’hydratation, les temps de repos et les contrôles vétérinaires sont essentiels.",
      "Un chien en difficulté doit être retiré et évalué.",
      "Le maître-chien reste responsable de l’observation et du compte rendu."
    ],
    "tag": "GNR Cynotechnie",
    "source": "DGSCGC — GNR Cynotechnie, version 1.1 (2020) ; doctrine et consignes départementales."
  },
  {
    "id": "lib-cynotechnie-bien-etre-cyno-formation",
    "category": "CYNOTECHNIE",
    "kind": "Formation",
    "title": "Santé, sécurité et bien-être du chien",
    "summary": "Préserver la capacité opérationnelle de l’équipe.",
    "body": [
      "La performance opérationnelle dépend de la condition physique, de la santé, de l’entraînement et de la motivation du chien.",
      "Les conditions météorologiques, la nature du sol, les débris, les produits chimiques et les risques biologiques peuvent affecter l’animal.",
      "L’hydratation, la récupération, l’inspection des coussinets et du corps et la prévention des blessures font partie de la préparation et du suivi.",
      "Les signes de fatigue, de stress thermique, de douleur ou de comportement inhabituel nécessitent une évaluation par le maître-chien et, si nécessaire, un avis vétérinaire.",
      "La logistique de l’équipe cynotechnique doit intégrer l’eau, le repos, le transport et la protection du chien."
    ],
    "tag": "GNR Cynotechnie",
    "source": "DGSCGC — GNR Cynotechnie, version 1.1 (2020) ; doctrine et consignes départementales."
  },
  {
    "id": "lib-cynotechnie-bien-etre-cyno-urgence",
    "category": "CYNOTECHNIE",
    "kind": "Urgence",
    "title": "Santé, sécurité et bien-être du chien",
    "summary": "Préserver la capacité opérationnelle de l’équipe.",
    "body": [
      "Prévenir le maître-chien de tout danger environnemental ou produit suspect sur le secteur.",
      "Ne pas nourrir, manipuler, appeler ou distraire le chien sans accord du maître-chien.",
      "Signaler toute blessure, fatigue ou comportement inhabituel observé.",
      "Laisser le maître-chien décider de la poursuite, de la pause ou du retrait du chien."
    ],
    "tag": "GNR Cynotechnie",
    "source": "DGSCGC — GNR Cynotechnie, version 1.1 (2020) ; doctrine et consignes départementales."
  },
  {
    "id": "lib-secours-aquatique-risques-aquatiques-révision",
    "category": "SECOURS AQUATIQUE",
    "kind": "Révision",
    "title": "Analyser un milieu aquatique",
    "summary": "Courant, obstacles, température et accès.",
    "body": [
      "Un milieu aquatique présente des dangers variables : courant, profondeur, obstacles, température et visibilité.",
      "La berge et les accès peuvent être instables ou glissants.",
      "Une victime dans l’eau ne doit pas conduire à une entrée improvisée.",
      "Le sauvetage aquatique exige des personnels et équipements qualifiés."
    ],
    "tag": "GNR SAV / REAC",
    "source": "DGSCGC — GNR Secours aquatique (version 1.1, 2020) et référentiel de compétences interventions, secours et sécurité en milieu aquatique et hyperbare."
  },
  {
    "id": "lib-secours-aquatique-risques-aquatiques-formation",
    "category": "SECOURS AQUATIQUE",
    "kind": "Formation",
    "title": "Analyser un milieu aquatique",
    "summary": "Courant, obstacles, température et accès.",
    "body": [
      "La reconnaissance du milieu prend en compte la vitesse et la direction du courant, la profondeur, les variations de niveau, les obstacles, les remous et les possibilités d’accès.",
      "La température de l’eau, la météo, la visibilité et la durée d’exposition influencent le risque pour la victime et les intervenants.",
      "Les berges, ouvrages, buses, ponts et retenues peuvent créer des pièges hydrauliques ou des accès dangereux.",
      "Les capacités d’un intervenant non spécialisé ne permettent pas d’évaluer à elles seules la sécurité d’un sauvetage en eau vive.",
      "La réponse doit être adaptée au niveau de qualification, aux moyens aquatiques disponibles et aux consignes du COS."
    ],
    "tag": "GNR SAV / REAC",
    "source": "DGSCGC — GNR Secours aquatique (version 1.1, 2020) et référentiel de compétences interventions, secours et sécurité en milieu aquatique et hyperbare."
  },
  {
    "id": "lib-secours-aquatique-risques-aquatiques-urgence",
    "category": "SECOURS AQUATIQUE",
    "kind": "Urgence",
    "title": "Analyser un milieu aquatique",
    "summary": "Courant, obstacles, température et accès.",
    "body": [
      "Ne pas entrer dans l’eau ni tenter un sauvetage à la nage sans qualification, équipement et mission adaptés.",
      "Sécuriser l’accès à la berge et éloigner les personnes des zones dangereuses.",
      "Transmettre la localisation, le nombre de victimes, le courant, les obstacles et les accès depuis un point sûr.",
      "Demander les équipes SAV et appliquer leurs consignes."
    ],
    "tag": "GNR SAV / REAC",
    "source": "DGSCGC — GNR Secours aquatique (version 1.1, 2020) et référentiel de compétences interventions, secours et sécurité en milieu aquatique et hyperbare."
  },
  {
    "id": "lib-secours-aquatique-victime-eau-révision",
    "category": "SECOURS AQUATIQUE",
    "kind": "Révision",
    "title": "Victime sortie de l’eau",
    "summary": "Principes de prise en charge après extraction.",
    "body": [
      "Après extraction, évaluer rapidement conscience et respiration selon le référentiel PSE.",
      "L’hypothermie et les traumatismes associés doivent être envisagés.",
      "La prise en charge ne s’arrête pas à la sortie de l’eau.",
      "Appliquer les RTN PSE et les protocoles locaux en vigueur."
    ],
    "tag": "GNR SAV / REAC",
    "source": "DGSCGC — GNR Secours aquatique (version 1.1, 2020) et référentiel de compétences interventions, secours et sécurité en milieu aquatique et hyperbare."
  },
  {
    "id": "lib-secours-aquatique-victime-eau-formation",
    "category": "SECOURS AQUATIQUE",
    "kind": "Formation",
    "title": "Victime sortie de l’eau",
    "summary": "Principes de prise en charge après extraction.",
    "body": [
      "La noyade est un processus d’altération respiratoire lié à une immersion ou submersion ; l’évaluation de la respiration et de la conscience guide la prise en charge.",
      "Après extraction, la priorité est l’évaluation et la prise en charge des fonctions vitales selon les références techniques nationales PSE.",
      "Une hypothermie, un traumatisme ou une inhalation d’eau peuvent compliquer le tableau clinique.",
      "La surveillance et la transmission des circonstances, de la durée estimée d’immersion si connue, des gestes réalisés et de l’évolution sont importantes.",
      "Les gestes précis, les indications de ventilation et de réanimation doivent suivre les RTN PSE en vigueur et la formation pratique."
    ],
    "tag": "GNR SAV / REAC",
    "source": "DGSCGC — GNR Secours aquatique (version 1.1, 2020) et référentiel de compétences interventions, secours et sécurité en milieu aquatique et hyperbare."
  },
  {
    "id": "lib-secours-aquatique-victime-eau-urgence",
    "category": "SECOURS AQUATIQUE",
    "kind": "Urgence",
    "title": "Victime sortie de l’eau",
    "summary": "Principes de prise en charge après extraction.",
    "body": [
      "Mettre la victime en sécurité après extraction sans exposer les sauveteurs à un nouveau danger.",
      "Évaluer conscience et respiration et appliquer immédiatement le logigramme PSE adapté ; faire alerter et demander un avis médical.",
      "Protéger du froid et surveiller en continu, sans retarder les gestes vitaux.",
      "Transmettre les circonstances et les actions réalisées ; suivre les consignes médicales et les procédures du SDIS."
    ],
    "tag": "GNR SAV / REAC",
    "source": "DGSCGC — GNR Secours aquatique (version 1.1, 2020) et référentiel de compétences interventions, secours et sécurité en milieu aquatique et hyperbare."
  },
  {
    "id": "lib-commandement-analyse-situation-révision",
    "category": "COMMANDEMENT",
    "kind": "Révision",
    "title": "Analyse et réévaluation de la situation",
    "summary": "Construire une compréhension partagée de l’intervention.",
    "body": [
      "Comprendre la mission, les enjeux, les risques et les moyens disponibles.",
      "La situation évolue : l’analyse doit être réactualisée.",
      "Un compte rendu utile décrit faits, actions, besoins et évolution.",
      "La sécurité des intervenants et des personnes reste prioritaire."
    ],
    "tag": "GDO Commandement",
    "source": "DGSCGC — GDO Exercice du commandement et conduite des opérations (2026) et GDO Préparation et soutien de l’intervenant en opération."
  },
  {
    "id": "lib-commandement-analyse-situation-formation",
    "category": "COMMANDEMENT",
    "kind": "Formation",
    "title": "Analyse et réévaluation de la situation",
    "summary": "Construire une compréhension partagée de l’intervention.",
    "body": [
      "L’analyse opérationnelle confronte les informations de l’alerte, les constatations terrain, les enjeux humains, les risques et les ressources disponibles.",
      "Une représentation partagée de la situation permet de fixer des objectifs, répartir les missions et coordonner les moyens.",
      "Les comptes rendus distinguent les faits observés, les hypothèses, les actions engagées, les résultats et les besoins.",
      "L’évolution du sinistre, des conditions météo, des victimes ou des ressources impose une réévaluation régulière.",
      "Les décisions et adaptations se font dans la chaîne de commandement, conformément aux responsabilités et au règlement opérationnel."
    ],
    "tag": "GDO Commandement",
    "source": "DGSCGC — GDO Exercice du commandement et conduite des opérations (2026) et GDO Préparation et soutien de l’intervenant en opération."
  },
  {
    "id": "lib-commandement-analyse-situation-urgence",
    "category": "COMMANDEMENT",
    "kind": "Urgence",
    "title": "Analyse et réévaluation de la situation",
    "summary": "Construire une compréhension partagée de l’intervention.",
    "body": [
      "Identifier son chef, sa mission, son secteur, ses limites et les modalités de compte rendu.",
      "Signaler immédiatement tout danger, changement de situation, besoin de renfort ou difficulté à réaliser la mission.",
      "Ne pas modifier une mission ou engager un moyen sans l’autorité et la coordination prévues.",
      "En cas de doute sur un ordre ou un risque, demander clarification et rendre compte avant de poursuivre si la sécurité est en jeu."
    ],
    "tag": "GDO Commandement",
    "source": "DGSCGC — GDO Exercice du commandement et conduite des opérations (2026) et GDO Préparation et soutien de l’intervenant en opération."
  },
  {
    "id": "lib-commandement-transmissions-révision",
    "category": "COMMANDEMENT",
    "kind": "Révision",
    "title": "Transmissions opérationnelles",
    "summary": "Faire circuler une information claire et exploitable.",
    "body": [
      "Une transmission utile est courte, précise, hiérarchisée et adressée au bon interlocuteur.",
      "Indiquer qui parle, où, ce qui est constaté et ce qui est demandé.",
      "Distinguer observation, interprétation et demande.",
      "Faire confirmer les informations critiques."
    ],
    "tag": "GDO Commandement",
    "source": "DGSCGC — GDO Exercice du commandement et conduite des opérations (2026) et GDO Préparation et soutien de l’intervenant en opération."
  },
  {
    "id": "lib-commandement-transmissions-formation",
    "category": "COMMANDEMENT",
    "kind": "Formation",
    "title": "Transmissions opérationnelles",
    "summary": "Faire circuler une information claire et exploitable.",
    "body": [
      "Une transmission opérationnelle contribue à la compréhension commune et à la coordination des moyens.",
      "Les informations prioritaires sont la localisation, l’identité de l’émetteur, les faits constatés, les risques, les actions engagées et les besoins.",
      "Le vocabulaire doit être clair, les messages structurés et les informations non confirmées présentées comme telles.",
      "Les communications respectent les règles radio, les indicatifs, les canaux et les procédures du réseau départemental.",
      "La confirmation d’un message critique limite les erreurs de compréhension et les actions contradictoires."
    ],
    "tag": "GDO Commandement",
    "source": "DGSCGC — GDO Exercice du commandement et conduite des opérations (2026) et GDO Préparation et soutien de l’intervenant en opération."
  },
  {
    "id": "lib-commandement-transmissions-urgence",
    "category": "COMMANDEMENT",
    "kind": "Urgence",
    "title": "Transmissions opérationnelles",
    "summary": "Faire circuler une information claire et exploitable.",
    "body": [
      "Utiliser les indicatifs et canaux prévus par le service.",
      "Transmettre d’abord la localisation et le danger immédiat, puis les faits et les besoins.",
      "Rester concis, écouter les réponses et demander une répétition si le message est incompris.",
      "Ne pas diffuser de données personnelles inutiles ni d’informations non vérifiées."
    ],
    "tag": "GDO Commandement",
    "source": "DGSCGC — GDO Exercice du commandement et conduite des opérations (2026) et GDO Préparation et soutien de l’intervenant en opération."
  },
  {
    "id": "lib-milieu-agricole-risques-agricoles-révision",
    "category": "MILIEU AGRICOLE",
    "kind": "Révision",
    "title": "Risques en milieu agricole",
    "summary": "Machines, animaux, silos, produits et structures.",
    "body": [
      "Les exploitations agricoles combinent des risques mécaniques, électriques, chimiques, biologiques et structurels.",
      "Les machines peuvent redémarrer ou conserver de l’énergie.",
      "Les silos et espaces confinés exposent à l’ensevelissement et à l’atmosphère dangereuse.",
      "Identifier l’exploitant et les risques avant toute action."
    ],
    "tag": "GDO Milieu agricole",
    "source": "DGSCGC — GDO Interventions en milieu agricole (2026)."
  },
  {
    "id": "lib-milieu-agricole-risques-agricoles-formation",
    "category": "MILIEU AGRICOLE",
    "kind": "Formation",
    "title": "Risques en milieu agricole",
    "summary": "Machines, animaux, silos, produits et structures.",
    "body": [
      "Une intervention agricole peut associer engins en mouvement, prises de force, équipements sous pression, électricité, carburants, produits phytosanitaires, animaux et bâtiments particuliers.",
      "Les silos, fosses, cuves et espaces confinés présentent des risques d’ensevelissement, d’asphyxie, de gaz toxiques et d’atmosphère explosive.",
      "Les machines peuvent conserver des énergies mécaniques, hydrauliques, pneumatiques ou électriques après leur arrêt apparent.",
      "Les informations de l’exploitant, les fiches de données de sécurité et les spécialistes sont des ressources importantes.",
      "Les opérations de dégagement et de neutralisation doivent être conduites par des personnels compétents avec les équipements et procédures adaptés."
    ],
    "tag": "GDO Milieu agricole",
    "source": "DGSCGC — GDO Interventions en milieu agricole (2026)."
  },
  {
    "id": "lib-milieu-agricole-risques-agricoles-urgence",
    "category": "MILIEU AGRICOLE",
    "kind": "Urgence",
    "title": "Risques en milieu agricole",
    "summary": "Machines, animaux, silos, produits et structures.",
    "body": [
      "Ne pas entrer dans un silo, une fosse ou un espace confiné pour porter secours sans équipe et procédure spécialisées.",
      "Ne pas manipuler une machine ou un organe mécanique avant sécurisation et consignation par une personne compétente.",
      "Identifier les produits, animaux, installations et dangers secondaires depuis une zone sûre.",
      "Rendre compte et demander les moyens spécialisés nécessaires."
    ],
    "tag": "GDO Milieu agricole",
    "source": "DGSCGC — GDO Interventions en milieu agricole (2026)."
  },
  {
    "id": "lib-gaz-et-silos-gaz-révision",
    "category": "GAZ ET SILOS",
    "kind": "Révision",
    "title": "Intervention en présence de gaz",
    "summary": "Reconnaître les indices et éviter les sources d’inflammation.",
    "body": [
      "Une fuite de gaz peut créer un risque toxique, asphyxiant, incendie ou explosion.",
      "L’odeur n’est pas un moyen de mesure fiable.",
      "Les espaces confinés et points bas peuvent accumuler certains gaz.",
      "Les actions sur les réseaux et organes de coupure relèvent des personnels compétents."
    ],
    "tag": "GDO Gaz / Silos",
    "source": "DGSCGC — GDO Interventions en présence de gaz et GDO Interventions dans les silos (2026)."
  },
  {
    "id": "lib-gaz-et-silos-gaz-formation",
    "category": "GAZ ET SILOS",
    "kind": "Formation",
    "title": "Intervention en présence de gaz",
    "summary": "Reconnaître les indices et éviter les sources d’inflammation.",
    "body": [
      "Les gaz présentent des dangers différents selon leur nature : inflammabilité, toxicité, asphyxie, corrosivité ou réactivité.",
      "La dispersion dépend des propriétés du gaz, de la ventilation, de la température, de la topographie et des volumes concernés.",
      "Une atmosphère peut être dangereuse sans signe sensoriel ; les mesures nécessitent des détecteurs adaptés et des personnels formés.",
      "Les sources d’inflammation, équipements électriques, véhicules et opérations susceptibles de produire des étincelles doivent être pris en compte selon les consignes du COS.",
      "Les actions sur les installations et réseaux sont coordonnées avec l’exploitant et les spécialistes."
    ],
    "tag": "GDO Gaz / Silos",
    "source": "DGSCGC — GDO Interventions en présence de gaz et GDO Interventions dans les silos (2026)."
  },
  {
    "id": "lib-gaz-et-silos-gaz-urgence",
    "category": "GAZ ET SILOS",
    "kind": "Urgence",
    "title": "Intervention en présence de gaz",
    "summary": "Reconnaître les indices et éviter les sources d’inflammation.",
    "body": [
      "Ne pas actionner d’interrupteur ni provoquer de source d’inflammation dans une zone suspecte.",
      "S’éloigner et empêcher l’accès selon les consignes du commandement ; ne pas rechercher la fuite en s’exposant.",
      "Signaler la localisation, les indices, les personnes exposées et les installations concernées.",
      "Ne pas manipuler de vanne ou d’installation sans compétence, autorisation et consigne adaptée."
    ],
    "tag": "GDO Gaz / Silos",
    "source": "DGSCGC — GDO Interventions en présence de gaz et GDO Interventions dans les silos (2026)."
  },
  {
    "id": "lib-gaz-et-silos-silos-révision",
    "category": "GAZ ET SILOS",
    "kind": "Révision",
    "title": "Risques liés aux silos",
    "summary": "Ensevelissement, poussières et atmosphères dangereuses.",
    "body": [
      "Un silo peut présenter des risques d’ensevelissement, d’asphyxie et d’explosion de poussières.",
      "La surface d’un produit peut masquer un vide ou une zone instable.",
      "L’entrée dans un silo est une opération spécialisée.",
      "La présence d’un témoin ou d’un exploitant aide à recueillir les informations sans entrer."
    ],
    "tag": "GDO Gaz / Silos",
    "source": "DGSCGC — GDO Interventions en présence de gaz et GDO Interventions dans les silos (2026)."
  },
  {
    "id": "lib-gaz-et-silos-silos-formation",
    "category": "GAZ ET SILOS",
    "kind": "Formation",
    "title": "Risques liés aux silos",
    "summary": "Ensevelissement, poussières et atmosphères dangereuses.",
    "body": [
      "Les silos et stockages de matières pulvérulentes ou granulaires exposent à l’ensevelissement, l’écoulement brutal, la chute, l’asphyxie et les atmosphères explosives.",
      "Les poussières combustibles peuvent former des atmosphères explosives dans certaines conditions.",
      "La matière peut former des voûtes, des cavités ou des surfaces trompeusement stables.",
      "Les espaces confinés exigent une évaluation atmosphérique, une organisation du secours, des moyens de récupération et une surveillance spécifiques.",
      "Les opérations de sauvetage et de sécurisation sont conduites par des personnels formés selon les GDO et procédures locales."
    ],
    "tag": "GDO Gaz / Silos",
    "source": "DGSCGC — GDO Interventions en présence de gaz et GDO Interventions dans les silos (2026)."
  },
  {
    "id": "lib-gaz-et-silos-silos-urgence",
    "category": "GAZ ET SILOS",
    "kind": "Urgence",
    "title": "Risques liés aux silos",
    "summary": "Ensevelissement, poussières et atmosphères dangereuses.",
    "body": [
      "Ne pas pénétrer dans un silo ni marcher sur une matière stockée, même si la surface paraît stable.",
      "Ne pas tenter de dégager une victime en tirant sur elle depuis une zone non sécurisée.",
      "Alerter immédiatement sur le risque d’ensevelissement et d’atmosphère dangereuse ; recueillir les informations de l’exploitant à distance sûre.",
      "Attendre les équipes spécialisées et respecter le dispositif de sécurité."
    ],
    "tag": "GDO Gaz / Silos",
    "source": "DGSCGC — GDO Interventions en présence de gaz et GDO Interventions dans les silos (2026)."
  }
];
