export interface CurriculumActivity {
  id: string;
  name: string;
  subDomain: string;
  domain: string;
  cycles: ('Étape 1 (CI-CP)' | 'Étape 2 (CE1-CE2)' | 'Étape 3 (CM1-CM2)')[];
  competenceSummary: string;
  sampleTopics: {
    gradeLevel: string;
    topic: string;
    oa: string;
  }[];
}

export const CEB_DOMAINS: {
  id: string;
  name: string;
  description: string;
  activities: CurriculumActivity[];
}[] = [
  {
    id: 'lc',
    name: 'Langue et Communication',
    description:
      'Maîtrise de l’expression orale, de la lecture courante et compréhensive, ainsi que de la production d’écrits structurés.',
    activities: [
      {
        id: 'com-orale',
        name: 'Communication Orale',
        subDomain: 'Communication Orale',
        domain: 'Langue et Communication',
        cycles: ['Étape 1 (CI-CP)', 'Étape 2 (CE1-CE2)', 'Étape 3 (CM1-CM2)'],
        competenceSummary:
          'Intégrer le vocabulaire adéquat, les comportements non verbaux, le schéma intonatif et des règles syntaxiques dans des situations de communication orale.',
        sampleTopics: [
          {
            gradeLevel: 'CI',
            topic: 'Se présenter et présenter un camarade',
            oa: 'Saluer et se présenter dans une situation de rencontre',
          },
          {
            gradeLevel: 'CE2',
            topic: 'Raconter un événement vécu',
            oa: 'Relater un fait ou un événement en respectant l’ordre chronologique',
          },
          {
            gradeLevel: 'CM2',
            topic: 'Argumenter dans un débat scolaire',
            oa: 'Exprimer et justifier son point de vue sur un thème citoyen',
          },
        ],
      },
      {
        id: 'lecture',
        name: 'Lecture',
        subDomain: 'Communication Écrite',
        domain: 'Langue et Communication',
        cycles: ['Étape 1 (CI-CP)', 'Étape 2 (CE1-CE2)', 'Étape 3 (CM1-CM2)'],
        competenceSummary:
          'Intégrer les mécanismes d’identification des mots et des stratégies de compréhension dans des situations de lecture de textes variés.',
        sampleTopics: [
          {
            gradeLevel: 'CP',
            topic: 'Étude du son [ch] et des syllabes associées',
            oa: 'Identifier et lire des syllabes et mots contenant le graphème ch',
          },
          {
            gradeLevel: 'CE1',
            topic: 'Lecture compréhension : Le texte narratif',
            oa: 'Dégager les personnages, les lieux et la chronologie d’un récit',
          },
          {
            gradeLevel: 'CM1',
            topic: 'Lecture d’un texte informatif sur la protection de l’environnement',
            oa: 'Prélever des informations explicites et implicites dans un texte documentaire',
          },
        ],
      },
      {
        id: 'grammaire',
        name: 'Grammaire',
        subDomain: 'Outils de la langue',
        domain: 'Langue et Communication',
        cycles: ['Étape 2 (CE1-CE2)', 'Étape 3 (CM1-CM2)'],
        competenceSummary:
          'Maîtriser les règles de fonctionnement de la phrase et des classes grammaticales pour produire des écrits corrects.',
        sampleTopics: [
          {
            gradeLevel: 'CE1',
            topic: 'Le nom propre et le nom commun',
            oa: 'Distinguer le nom propre du nom commun dans une phrase',
          },
          {
            gradeLevel: 'CM2',
            topic: 'Les compléments circonstanciels (lieu, temps, manière)',
            oa: 'Identifier et employer les compléments circonstanciels dans la phrase',
          },
        ],
      },
      {
        id: 'conjugaison',
        name: 'Conjugaison',
        subDomain: 'Outils de la langue',
        domain: 'Langue et Communication',
        cycles: ['Étape 2 (CE1-CE2)', 'Étape 3 (CM1-CM2)'],
        competenceSummary:
          'Employer correctement les temps verbaux de l’indicatif et du conditionnel selon la situation d’énonciation.',
        sampleTopics: [
          {
            gradeLevel: 'CE2',
            topic: 'Les verbes du 1er groupe au futur simple',
            oa: 'Conjuguer les verbes usuels du 1er groupe au futur simple de l’indicatif',
          },
          {
            gradeLevel: 'CM2',
            topic: 'Le passé simple et l’imparfait dans le récit',
            oa: 'Articuler l’imparfait et le passé simple dans un texte narratif',
          },
        ],
      },
      {
        id: 'orthographe',
        name: 'Orthographe',
        subDomain: 'Outils de la langue',
        domain: 'Langue et Communication',
        cycles: ['Étape 1 (CI-CP)', 'Étape 2 (CE1-CE2)', 'Étape 3 (CM1-CM2)'],
        competenceSummary:
          'Appliquer les règles d’orthographe lexicale et grammaticale (accords, homophones) dans les productions écrites.',
        sampleTopics: [
          {
            gradeLevel: 'CE2',
            topic: 'L’accord de l’adjectif qualificatif en genre et en nombre',
            oa: 'Accorder correctement l’adjectif qualificatif avec le nom',
          },
          {
            gradeLevel: 'CM1',
            topic: 'Les homophones grammaticaux : a/à et et/est',
            oa: 'Orthographier sans erreur les homophones courants en contexte',
          },
        ],
      },
      {
        id: 'production-ecrits',
        name: "Production d'écrits",
        subDomain: 'Communication Écrite',
        domain: 'Langue et Communication',
        cycles: ['Étape 1 (CI-CP)', 'Étape 2 (CE1-CE2)', 'Étape 3 (CM1-CM2)'],
        competenceSummary:
          'Intégrer le vocabulaire adéquat, les indices significatifs et des règles syntaxiques dans des situations de production de textes.',
        sampleTopics: [
          {
            gradeLevel: 'CM1',
            topic: 'Rédiger une lettre officielle ou familière',
            oa: 'Produire une lettre en respectant sa silhouette et ses formules d’usage',
          },
          {
            gradeLevel: 'CM2',
            topic: 'Produire un texte injonctif (recette ou règle de jeu)',
            oa: 'Rédiger un texte injonctif structuré à l’impératif ou à l’infinitif',
          },
        ],
      },
    ],
  },
  {
    id: 'maths',
    name: 'Mathématiques',
    description:
      'Développement du raisonnement logique, du calcul numérique, de la géométrie plane et spatiale, et de la résolution de problèmes.',
    activities: [
      {
        id: 'numeration',
        name: 'Activités Numériques',
        subDomain: 'Nombres et Opérations',
        domain: 'Mathématiques',
        cycles: ['Étape 1 (CI-CP)', 'Étape 2 (CE1-CE2)', 'Étape 3 (CM1-CM2)'],
        competenceSummary:
          'Résoudre des problèmes de vie courante en mobilisant les nombres entiers, décimaux, fractions et les quatre opérations.',
        sampleTopics: [
          {
            gradeLevel: 'CI',
            topic: 'Les nombres de 1 à 5 : décomposition et écriture',
            oa: 'Découvrir, lire, écrire et décomposer les nombres de 1 à 5',
          },
          {
            gradeLevel: 'CE2',
            topic: 'La multiplication avec retenue par un nombre à deux chiffres',
            oa: 'Maîtriser la technique opératoire de la multiplication',
          },
          {
            gradeLevel: 'CM2',
            topic: 'Les fractions décimales et les pourcentages',
            oa: 'Convertir une fraction décimale en nombre décimal et en pourcentage',
          },
        ],
      },
      {
        id: 'geometrie',
        name: 'Activités Géométriques',
        subDomain: 'Géométrie',
        domain: 'Mathématiques',
        cycles: ['Étape 1 (CI-CP)', 'Étape 2 (CE1-CE2)', 'Étape 3 (CM1-CM2)'],
        competenceSummary:
          'Utiliser les instruments de géométrie pour identifier, décrire, reproduire et construire des figures planes et des solides.',
        sampleTopics: [
          {
            gradeLevel: 'CE1',
            topic: 'Droites parallèles et droites perpendiculaires',
            oa: 'Tracer deux droites perpendiculaires à l’aide de l’équerre',
          },
          {
            gradeLevel: 'CM2',
            topic: 'Construction du triangle et du cercle',
            oa: 'Construire un triangle rectangle et un cercle à l’aide du compas et de la règle',
          },
        ],
      },
      {
        id: 'mesure',
        name: 'Activités de Mesure',
        subDomain: 'Grandeurs et Mesures',
        domain: 'Mathématiques',
        cycles: ['Étape 1 (CI-CP)', 'Étape 2 (CE1-CE2)', 'Étape 3 (CM1-CM2)'],
        competenceSummary:
          'Estimer, mesurer et convertir des grandeurs (longueurs, masses, capacités, durées, aires, volumes) dans des situations concrètes.',
        sampleTopics: [
          {
            gradeLevel: 'CM1',
            topic: 'Calcul du périmètre et de l’aire du rectangle',
            oa: 'Calculer le périmètre et l’aire d’une surface rectangulaire',
          },
          {
            gradeLevel: 'CM2',
            topic: 'Les unités de volume et de capacité (m³, dm³, litre)',
            oa: 'Établir les équivalences entre unités de volume et de capacité',
          },
        ],
      },
      {
        id: 'problemes',
        name: 'Résolution de Problèmes',
        subDomain: 'Logique et Raisonnement',
        domain: 'Mathématiques',
        cycles: ['Étape 1 (CI-CP)', 'Étape 2 (CE1-CE2)', 'Étape 3 (CM1-CM2)'],
        competenceSummary:
          'Analyser un énoncé, trier les données utiles et choisir la démarche appropriée pour résoudre un problème mathématique.',
        sampleTopics: [
          {
            gradeLevel: 'CM2',
            topic: 'La proportionnalité et la règle de trois',
            oa: 'Résoudre une situation de proportionnalité dans un contexte économique local',
          },
        ],
      },
    ],
  },
  {
    id: 'esvs',
    name: 'ESVS (Éducation à la Science et à la Vie Sociale)',
    description:
      'Compréhension du milieu historique, géographique, scientifique et technologique de l’élève.',
    activities: [
      {
        id: 'histoire',
        name: 'Histoire',
        subDomain: 'Découverte du Monde',
        domain: 'ESVS',
        cycles: ['Étape 1 (CI-CP)', 'Étape 2 (CE1-CE2)', 'Étape 3 (CM1-CM2)'],
        competenceSummary:
          'Se situer dans le temps et comprendre l’évolution des sociétés africaines et sénégalaises.',
        sampleTopics: [
          {
            gradeLevel: 'CM1',
            topic: 'Les grands empires de l’Afrique de l’Ouest : Le Mali',
            oa: 'Décrire l’organisation politique et économique de l’Empire du Mali',
          },
          {
            gradeLevel: 'CM2',
            topic: 'L’accession du Sénégal à l’indépendance',
            oa: 'Expliquer les grandes étapes et figures de l’indépendance du Sénégal',
          },
        ],
      },
      {
        id: 'geographie',
        name: 'Géographie',
        subDomain: 'Découverte du Monde',
        domain: 'ESVS',
        cycles: ['Étape 1 (CI-CP)', 'Étape 2 (CE1-CE2)', 'Étape 3 (CM1-CM2)'],
        competenceSummary:
          'Se repérer dans l’espace, lire des cartes et analyser les relations entre l’homme et son environnement.',
        sampleTopics: [
          {
            gradeLevel: 'CE2',
            topic: 'Le relief et les cours d’eau du Sénégal',
            oa: 'Localiser les principaux fleuves et zones de relief sur la carte du Sénégal',
          },
          {
            gradeLevel: 'CM2',
            topic: 'L’agriculture et la pêche dans l’économie sénégalaise',
            oa: 'Identifier les principales cultures vivrières et zones de pêche du Sénégal',
          },
        ],
      },
      {
        id: 'ist',
        name: 'Initiation Scientifique et Technologique (IST)',
        subDomain: 'Sciences et Technologie',
        domain: 'ESVS',
        cycles: ['Étape 1 (CI-CP)', 'Étape 2 (CE1-CE2)', 'Étape 3 (CM1-CM2)'],
        competenceSummary:
          'Mettre en œuvre une démarche d’investigation scientifique pour comprendre le monde vivant et les objets techniques.',
        sampleTopics: [
          {
            gradeLevel: 'CM1',
            topic: 'La respiration et l’appareil respiratoire chez l’homme',
            oa: 'Identifier les organes de la respiration et expliquer les échanges gazeux',
          },
          {
            gradeLevel: 'CM2',
            topic: 'Le circuit électrique simple : montage en série et en parallèle',
            oa: 'Réaliser un circuit électrique simple et distinguer conducteurs et isolants',
          },
        ],
      },
    ],
  },
  {
    id: 'edd',
    name: 'EDD (Éducation au Développement Durable)',
    description:
      'Formation citoyenne, hygiène, civisme, santé communautaire et préservation de l’environnement.',
    activities: [
      {
        id: 'vivre-ensemble',
        name: 'Vivre Ensemble',
        subDomain: 'Éducation Civique et Morale',
        domain: 'EDD',
        cycles: ['Étape 1 (CI-CP)', 'Étape 2 (CE1-CE2)', 'Étape 3 (CM1-CM2)'],
        competenceSummary:
          'Adopter des attitudes citoyennes, démocratiques et respectueuses des droits humains et des institutions.',
        sampleTopics: [
          {
            gradeLevel: 'CE2',
            topic: 'Les symboles de la République du Sénégal',
            oa: 'Identifier et respecter le drapeau, la devise et l’hymne national',
          },
          {
            gradeLevel: 'CM2',
            topic: 'Le fonctionnement d’une collectivité territoriale',
            oa: 'Expliquer le rôle du conseil municipal dans le développement local',
          },
        ],
      },
      {
        id: 'vivre-milieu',
        name: 'Vivre dans son Milieu',
        subDomain: 'Hygiène, Santé et Environnement',
        domain: 'EDD',
        cycles: ['Étape 1 (CI-CP)', 'Étape 2 (CE1-CE2)', 'Étape 3 (CM1-CM2)'],
        competenceSummary:
          'Proposer et appliquer des solutions durables face aux problèmes d’hygiène, de santé et de dégradation environnementale.',
        sampleTopics: [
          {
            gradeLevel: 'CM1',
            topic: 'La lutte contre le paludisme et l’assainissement du cadre de vie',
            oa: 'Proposer des mesures préventives efficaces contre le paludisme',
          },
        ],
      },
    ],
  },
  {
    id: 'franco-arabe',
    name: 'Enseignement Franco-Arabe & Anglais',
    description:
      'Disciplines des écoles franco-arabes publiques et privées du Sénégal ainsi que l’initiation à l’anglais élémentaire.',
    activities: [
      {
        id: 'fiqh',
        name: 'Fiqh (الفقه)',
        subDomain: 'Éducation Islamique',
        domain: 'Franco-Arabe',
        cycles: ['Étape 1 (CI-CP)', 'Étape 2 (CE1-CE2)', 'Étape 3 (CM1-CM2)'],
        competenceSummary:
          'Maîtriser les règles pratiques des ablutions, de la prière et des piliers de l’Islam selon les programmes franco-arabes.',
        sampleTopics: [
          {
            gradeLevel: 'CE2',
            topic: 'أركان الوضوء وفرائضه (Les piliers des ablutions)',
            oa: 'Citer et pratiquer correctement les obligations des ablutions',
          },
        ],
      },
      {
        id: 'nahw',
        name: 'Langue Arabe — Nahw & Sarf (النحو والصرف)',
        subDomain: 'Langue Arabe',
        domain: 'Franco-Arabe',
        cycles: ['Étape 2 (CE1-CE2)', 'Étape 3 (CM1-CM2)'],
        competenceSummary:
          'Analyser et construire des phrases nominales et verbales correctes en arabe littéraire.',
        sampleTopics: [
          {
            gradeLevel: 'CM1',
            topic: 'الجملة الاسمية: المبتدأ والخبر',
            oa: 'Identifier et vocaliser le sujet et l’attribut dans la phrase nominale',
          },
        ],
      },
      {
        id: 'anglais',
        name: 'Anglais Élémentaire',
        subDomain: 'Langues Vivantes',
        domain: 'Langue et Communication',
        cycles: ['Étape 2 (CE1-CE2)', 'Étape 3 (CM1-CM2)'],
        competenceSummary:
          'Communiquer simplement à l’oral et à l’écrit en anglais dans des situations scolaires quotidiennes.',
        sampleTopics: [
          {
            gradeLevel: 'CM2',
            topic: 'Telling the time and daily routines',
            oa: 'Demander et indiquer l’heure et décrire ses activités quotidiennes',
          },
        ],
      },
    ],
  },
];

export const ALL_ACTIVITIES_SUGGESTIONS = CEB_DOMAINS.flatMap(d =>
  d.activities.map(a => a.name)
);
