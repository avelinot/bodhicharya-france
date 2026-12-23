import { getCollection } from 'astro:content';

const jour = (d: Date, o: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('fr-FR', { timeZone: 'UTC', ...o }).format(d).replace(/^1 /, '1er ');

export const dateLongue = (d: Date) => jour(d, { day: 'numeric', month: 'long', year: 'numeric' });
export const iso = (d: Date) => d.toISOString().slice(0, 10);

/** « Du 12 au 16 mai 2027 », « Du 30 avril au 2 mai 2027 » ou « Le 3 mai 2027 ». */
export function periode(debut: Date, fin: Date) {
  if (iso(debut) === iso(fin)) return `Le ${dateLongue(debut)}`;
  const memeAnnee = debut.getUTCFullYear() === fin.getUTCFullYear();
  const memeMois = memeAnnee && debut.getUTCMonth() === fin.getUTCMonth();
  const d = jour(debut, { day: 'numeric', ...(memeMois ? {} : { month: 'long' }), ...(memeAnnee ? {} : { year: 'numeric' }) });
  return `Du ${memeMois && d === '1' ? '1er' : d} au ${dateLongue(fin)}`;
}

export const duree = (debut: Date, fin: Date) => {
  const n = Math.round((+fin - +debut) / 864e5) + 1;
  return n === 1 ? '1 jour' : `${n} jours`;
};

/** Événements à venir, du plus proche au plus lointain. */
export async function aVenir() {
  const auj = iso(new Date());
  return (await getCollection('evenements', (e) => iso(e.data.fin) >= auj)).sort((a, b) => +a.data.debut - +b.data.debut);
}
