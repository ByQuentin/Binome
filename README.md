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

## Espace membre et profils (Supabase)

Le projet Supabase **BINÔME** est indépendant de tout autre projet. L'application utilise une clé publique publishable ; aucune clé `service_role` ne doit être intégrée au navigateur.

Le schéma complet est disponible dans `supabase/schema.sql`. Il comprend :
- les profils liés aux comptes Auth ;
- les rôles `admin`, `editeur`, `vip`, `pompier`, `association` et `civil` ;
- les favoris et les réponses quotidiennes ;
- des politiques RLS limitant les accès aux données du membre ;
- des fonctions de déclenchement dans le schéma privé `private`.

À l'inscription, seuls les profils **Pompier**, **Association** et **Civil** sont proposés. Les rôles Admin, Éditeur et VIP sont réservés. Les membres peuvent modifier leur nom, leur association, et leur statut parmi les trois profils publics. Les rôles privilégiés ne peuvent pas être modifiés depuis leur propre compte.

### Connexion Google

Le bouton Google est présent dans l'espace membre. Pour l'activer, il reste à créer un identifiant OAuth Google et à configurer le fournisseur dans Supabase :

1. Dans [Google Auth Platform](https://console.cloud.google.com/auth/clients), créer un identifiant OAuth de type **Application Web**.
2. Ajouter `https://byquentin.github.io` dans les origines JavaScript autorisées.
3. Dans les URI de redirection autorisées, ajouter l'URL de rappel affichée dans Supabase : `https://jmljypcvhxhidmcuecik.supabase.co/auth/v1/callback`.
4. Dans Supabase → Authentication → Sign In / Providers → Google, activer Google et saisir le Client ID et le Client Secret.
5. Dans Supabase → Authentication → URL Configuration :
   - Site URL : `https://byquentin.github.io/Binome/`
   - Redirect URLs : `https://byquentin.github.io/Binome/**`

Les nouveaux comptes créés avec Google reçoivent le profil Civil par défaut et peuvent ensuite choisir Pompier, Association ou Civil dans leurs paramètres.

### Mot de passe

Une fois connecté, l'utilisateur peut changer son mot de passe depuis **Espace membre → Mot de passe**. Supabase vérifie la session et applique les règles de sécurité du projet.

### Déploiement GitHub Pages

Le workflow `.github/workflows/deploy.yml` construit l'application et la publie sur GitHub Pages. Les variables de dépôt `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY` peuvent remplacer les valeurs publiques par défaut si nécessaire. Ne jamais utiliser une clé secrète ou `service_role` côté client.


## Interface et mises à jour

- Thème clair ou sombre, mémorisé sur l'appareil.
- Interface responsive, avec navigation adaptée au mobile.
- Vérification automatique des nouvelles versions et activation du service worker.
- Les polices sont locales/système afin de limiter les dépendances réseau et de préserver l'accès hors connexion.
