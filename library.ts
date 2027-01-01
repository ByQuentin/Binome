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
  }
];
