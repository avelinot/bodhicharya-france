export const menu = [
  { nom: 'Agenda et retraites', liens: [['Prochaines dates', '/agenda/'], ['Les cycles d’enseignement', '/cycles/'], ['Pratiquer en ville', '/pratiquer-en-ville/']] },
  { nom: 'Le centre', liens: [['Le centre monastique', '/le-centre/'], ['L’association', '/association/'], ['Ringou Rinpoché', '/ringou-rinpoche/'], ['Lama Tsultrim', '/lama-tsultrim/']] },
  { nom: 'Venir au centre', liens: [['Première visite', '/premiere-visite/'], ['Conditions de séjour', '/venir/'], ['Tarifs', '/tarifs/'], ['Plan d’accès', '/acces/']] },
  { nom: 'Ressources', liens: [['Actualités', '/actualites/'], ['Archives audio et vidéo', '/archives/'], ['Adhérer', '/adhesion/']] },
  { nom: 'Contact', lien: '/contact/' },
] as { nom: string; lien?: string; liens?: [string, string][] }[];
