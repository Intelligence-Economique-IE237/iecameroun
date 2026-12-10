// Types de publications (champ « Étiquette » d'un livrable dans le panneau admin).
//
// Sur l'accueil, une carte est créée pour chaque type qui a au moins une publication en ligne.
// Un type absent de cette liste (créé librement dans l'admin) a quand même sa carte,
// avec un texte générique : il suffit de l'ajouter ici pour lui donner son propre texte.

export const TYPES_PUBLICATIONS = {
  "Note de veille": {
    pluriel: "Notes de veille",
    description: "Synthèses courtes sur les signaux et l'actualité économique et stratégique qui comptent pour le Cameroun.",
  },
  "Fiche d'analyse": {
    pluriel: "Fiches d'analyse",
    description: "Un sujet décrypté en quelques pages : enjeux, acteurs en présence et pistes d'action.",
  },
  Étude: {
    pluriel: "Études",
    description: "Des travaux approfondis, appuyés sur des données, des comparaisons et des enquêtes de terrain.",
  },
  "Policy Brief": {
    pluriel: "Policy Briefs",
    description: "Des recommandations concrètes et argumentées, à l'intention des décideurs publics et privés.",
  },
  Rapport: {
    pluriel: "Rapports",
    description: "Bilans d'activité, comptes rendus d'événements et rapports du Think-Do Tank.",
  },
};

// Ordre d'affichage : les types connus d'abord (ordre ci-dessus), puis les autres par ordre alphabétique
const ORDRE = Object.keys(TYPES_PUBLICATIONS);

export const infosType = (etiquette) =>
  TYPES_PUBLICATIONS[etiquette] || {
    pluriel: etiquette,
    description: `Les publications « ${etiquette} » produites par les experts d'IE237, en accès libre.`,
  };

// Adresse de la page Publications filtrée sur un type
export const lienType = (etiquette) => `/publications?type=${encodeURIComponent(etiquette)}`;

// Regroupe les publications par type : [{ etiquette, nombre, derniere, ...infosType }]
export const regrouperParType = (publications = []) => {
  const groupes = new Map();
  for (const p of publications) {
    const g = groupes.get(p.etiquette) || { etiquette: p.etiquette, nombre: 0, derniere: null };
    g.nombre += 1;
    if (p.publie_le && (!g.derniere || p.publie_le > g.derniere)) g.derniere = p.publie_le;
    groupes.set(p.etiquette, g);
  }
  const rang = (e) => (ORDRE.includes(e) ? ORDRE.indexOf(e) : ORDRE.length);
  return [...groupes.values()]
    .sort((a, b) => rang(a.etiquette) - rang(b.etiquette) || a.etiquette.localeCompare(b.etiquette, "fr"))
    .map((g) => ({ ...g, ...infosType(g.etiquette) }));
};
