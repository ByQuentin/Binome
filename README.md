# BINÔME — base de démarrage

Première base de l'application BINÔME, pensée comme une PWA (application web installable) pour pouvoir tester rapidement le produit sur ordinateur et mobile.

## Prérequis
- Node.js 20 ou plus récent
- npm

## Lancer le projet
```bash
npm install
npm run dev
```
Ouvrir l'adresse locale indiquée par Vite.

## Générer la version de production
```bash
npm run build
npm run preview
```
Le dossier `dist/` contient le site prêt à être déployé (par exemple sur Cloudflare Pages).

## Ce qui est déjà présent
- Navigation Accueil / Fiches / Outils / Quiz / Favoris
- Recherche et filtres de fiches
- Favoris enregistrés localement dans le navigateur
- Compteur de pouls par appuis successifs (estimation indicative)
- Convertisseur minutes / secondes
- Quiz à choix multiples avec correction
- Manifest et service worker pour l'installation et le cache hors ligne de base

## Points à faire avant une vraie mise en service
1. Faire relire et valider chaque fiche et chaque question par des référents compétents.
2. Remplacer les exemples génériques par des contenus conformes aux référentiels et protocoles applicables.
3. Ajouter une vraie base documentaire structurée, versionnée et sourcée.
4. Tester le mode hors ligne sur iOS et Android (le cache initial dépend du premier chargement).
5. Ajouter des tests automatisés, gestion des erreurs et accessibilité.
6. Prévoir une authentification et une synchronisation serveur uniquement si un besoin réel le justifie.

## Architecture actuelle
- `src/App.tsx` : écrans et interactions de la première version
- `src/style.css` : identité visuelle
- `public/manifest.webmanifest` : métadonnées PWA
- `public/sw.js` : cache applicatif minimal
- `public/binome-icon.svg` : icône provisoire vectorielle

## Important — sécurité opérationnelle
Cette base est un prototype. Les fiches sont des exemples pédagogiques génériques, pas des procédures opérationnelles. Elles ne remplacent jamais les référentiels, consignes, formations ou ordres du SDIS. Ne pas utiliser les contenus de démonstration comme consignes d'intervention.
