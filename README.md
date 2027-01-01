# BINÔME

Application web progressive (PWA) dédiée aux sapeurs-pompiers.

**Slogan :** Votre allié à chaque intervention.

## Technologies
- React 18
- TypeScript
- Vite 6
- Lucide React
- Service worker pour le fonctionnement hors connexion

## Lancer en local
```bash
npm install
npm run dev
```

## Construire la version de production
```bash
npm run build
npm run preview
```

Le dossier de production est généré dans `dist/`.

## Déploiement GitHub Pages
Le dépôt est configuré pour publier automatiquement l'application à l'adresse :

https://byquentin.github.io/Binome/

Chaque push sur la branche `main` lance le workflow GitHub Actions situé dans `.github/workflows/deploy.yml`.

Dans GitHub : **Settings → Pages → Build and deployment → Source : GitHub Actions**.

## Structure
Les fichiers source React restent à la racine du dépôt. Les ressources statiques destinées à être copiées telles quelles dans la production se trouvent dans `public/`.

## Important — contenu opérationnel
Les fiches et questions présentes sont des exemples pédagogiques généraux. Elles ne remplacent jamais les référentiels, protocoles, consignes ou formations du SDIS. Tout contenu opérationnel doit être vérifié et validé par des personnes compétentes avant utilisation.

## Espace membre (Supabase)

L'authentification, les favoris et les réponses quotidiennes utilisent Supabase (offre gratuite possible au démarrage).

1. Créer un projet Supabase.
2. Dans **SQL Editor**, exécuter le contenu de `supabase/schema.sql`.
3. Récupérer l'URL du projet et la clé publique (anon/publishable) dans **Project Settings → API**.
4. Dans Supabase, ouvrir **Authentication → URL Configuration** et définir le Site URL et l'URL de redirection sur `https://byquentin.github.io/Binome/`.
5. Dans GitHub, ouvrir **Settings → Secrets and variables → Actions → Variables** et créer :
   - `VITE_SUPABASE_URL` : URL du projet Supabase.
   - `VITE_SUPABASE_ANON_KEY` : clé publique anon/publishable.
6. Relancer le workflow GitHub Pages.

Pour un lancement local, copier `.env.example` vers `.env.local` et renseigner les deux valeurs avant `npm run dev`.

La clé publique Supabase est prévue pour être exposée dans l'application web : la sécurité des données repose sur les politiques RLS du schéma SQL. Ne jamais intégrer une clé `service_role` dans le navigateur.

<!-- BINÔME 0.3.1 deployment refresh -->
