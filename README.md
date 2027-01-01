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
