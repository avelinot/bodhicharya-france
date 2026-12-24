import { defineCollection, type SchemaContext } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Tous les textes modifiables sont dans src/content. Le build échoue avec un
// message clair si un champ obligatoire manque (par exemple le texte alternatif
// d'une photo).
const photo = ({ image }: SchemaContext) => z.object({ src: image(), alt: z.string().min(1) }).optional();

const pages = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/pages' }),
  schema: (c) => z.object({
    titre: z.string(),
    chapeau: z.string(),
    description: z.string(),
    photo: photo(c),
    // Une vidéo YouTube : son identifiant (dans l'adresse, après « v= ») ou une liste de lecture.
    videos: z.object({
      titre: z.string(),
      liste: z.array(z.object({ titre: z.string(), note: z.string().optional(), video: z.string().optional(), playlist: z.string().optional() })
        .refine((v) => Boolean(v.video) !== Boolean(v.playlist), 'Indiquez soit video, soit playlist')),
    }).optional(),
  }),
});

const evenements = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/evenements' }),
  schema: (c) => z.object({
    titre: z.string(),
    type: z.string(),
    debut: z.coerce.date(),
    fin: z.coerce.date(),
    enseignant: z.string().optional(),
    resume: z.string(),
    photo: photo(c),
    niveau: z.string().optional(),
    inscription: z.url().optional(),
    exemple: z.boolean().default(false),
  }),
});

const actualites = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/actualites' }),
  schema: (c) => z.object({ titre: z.string(), date: z.coerce.date(), resume: z.string(), photo: photo(c) }),
});

const tarifs = defineCollection({
  loader: file('./src/content/donnees/tarifs.json'),
  schema: z.object({
    ordre: z.number(),
    titre: z.string(),
    precision: z.string().optional(),
    lignes: z.array(z.object({ nom: z.string(), plein: z.number(), reduit: z.number().optional() })),
  }),
});

const horaires = defineCollection({
  loader: file('./src/content/donnees/horaires.json'),
  schema: z.object({
    ordre: z.number(),
    titre: z.string(),
    note: z.string().optional(),
    lignes: z.array(z.object({ heure: z.string(), quoi: z.string() })),
  }),
});

const cotisations = defineCollection({
  loader: file('./src/content/donnees/cotisations.json'),
  schema: z.object({ ordre: z.number(), revenu: z.string(), annuel: z.number(), mensuel: z.number() }),
});

const groupes = defineCollection({
  loader: file('./src/content/donnees/groupes.json'),
  schema: z.object({
    ordre: z.number(),
    ville: z.string(),
    lieu: z.string(),
    adresse: z.string(),
    heure: z.string(),
    prochaine: z.coerce.date().optional(),
    note: z.string().optional(),
  }),
});

export const collections = { groupes, pages, evenements, actualites, tarifs, horaires, cotisations };
