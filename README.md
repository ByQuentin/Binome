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

Le projet Supabase **BINÔME** est indépendant de tout autre projet. L'application utilise sa clé publique (publishable), jamais une clé `service_role` dans le navigateur.

Le schéma complet est disponible dans `supabase/schema.sql`. Il comprend :
- les profils liés aux comptes Auth ;
- les rôles `admin`, `editeur`, `vip`, `pompier`, `association` et `civil` ;
- les favoris et les réponses quotidiennes ;
- des politiques RLS limitant les accès aux données du membre.

À l'inscription, seuls les profils **Pompier**, **Association** et **Civil** sont proposés. Les rôles Admin, Éditeur et VIP sont réservés à une attribution de confiance. Le déclencheur côté base refuse toute tentative de s'inscrire directement avec un rôle privilégié.

### Configuration Auth

Dans Supabase, ouvrir **Authentication → URL Configuration** et définir :
- **Site URL** : `https://byquentin.github.io/Binome/`
- **Redirect URLs** : ajouter `https://byquentin.github.io/Binome/**`

Pour un lancement local, copier `.env.example` vers `.env.local`. Les variables `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY` permettent de remplacer la configuration publique BINÔME par défaut. Utiliser uniquement une clé publique `sb_publishable_...` ou une ancienne clé `anon`, jamais une clé `service_role`.

### Déploiement GitHub Pages

Le workflow `.github/workflows/deploy.yml` construit l'application et la publie sur GitHub Pages. Les variables de dépôt `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY` peuvent être définies dans **Settings → Secrets and variables → Actions → Variables** si l'on souhaite remplacer les valeurs publiques par défaut.
