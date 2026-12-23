import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://bodhicharya-france.org',
  integrations: [sitemap()],
  // Adresses du site Hostinger d'origine, pour ne casser aucun lien existant.
  redirects: {
    '/accueil-zcwZlP': '/actualites/',
    '/le-centre-monastique': '/le-centre/',
    '/le-centre-integrale': '/le-centre/',
    '/lassociation': '/association/',
    '/gouvernance': '/association/',
    '/adhesion-and-cotisation': '/adhesion/',
    '/archives-audio-and-video': '/archives/',
    '/reserver-un-sejour': '/agenda/',
    '/calendrier': '/agenda/',
    '/conditions-de-sejour': '/venir/',
    '/les-tarifs': '/tarifs/',
    '/plan-dacces': '/acces/',
    '/contact1': '/contact/',
  },
});
