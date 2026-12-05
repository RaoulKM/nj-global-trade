# NJ Global Trade — site web & dashboard

Site vitrine bilingue (FR/EN) de NJ Global Trade — sourcing, achats et logistique Chine → Afrique —
avec un dashboard de gestion sur un sous-domaine séparé.

**Stack** : Next.js 15 (App Router) · TypeScript · Tailwind CSS v4 · Prisma + PostgreSQL (Neon) ·
next-intl · Framer Motion · Leaflet (carte) · déploiement Vercel.

## Démarrer en local

```bash
cp .env.example .env        # Windows : copy .env.example .env  — puis remplir les valeurs
npm install
npm run db:migrate          # crée / met à jour les tables
npm run db:seed:demo        # contenu par défaut + réalisations d'exemple (local uniquement)
npm run dev                 # http://localhost:3000  — dashboard : http://admin.localhost:3000
```

## Scripts utiles

| Commande | Rôle |
|---|---|
| `npm run dev` | serveur de développement (Turbopack) |
| `npm run build` / `npm start` | version de production en local (vitesse réelle) |
| `npm run db:migrate` | nouvelle migration après une modification de `prisma/schema.prisma` |
| `npm run db:seed` | contenu par défaut (sans exemples) |
| `npm run db:studio` | explorer la base dans le navigateur |

## Dashboard

`http://admin.localhost:3000` en local (adresse définie par `ADMIN_URL`). Connexion avec `ADMIN_EMAIL` / `ADMIN_PASSWORD` du seed.

- **Tableau de bord** : chiffres clés des 30 jours, demandes à traiter, suivi des devis, tendance.
- **Devis** : filtres, recherche, statut, responsable, notes internes, historique, réponse au client par
  email ou WhatsApp avec modèles FR/EN, export CSV.
- **Messages** et **Newsletter** : réponse par email, archivage, export CSV.
- **Contenus** : réalisations (images, galerie, catégories), services, processus, FAQ, bureaux, zones du globe.
- **Paramètres** et **Utilisateurs** (administrateurs) : coordonnées, réseaux, invitations, rôles.
- **Notifications** : email à l'équipe à chaque devis / message, accusé de réception au client.

Chaque modification de contenu met à jour le site public immédiatement.

## Organisation

```
src/app/[locale]/     pages publiques (FR sans préfixe, EN sous /en)
src/app/admin/        dashboard (servi sur ADMIN_URL via le middleware)
src/actions/admin/    actions serveur du dashboard (auth, devis, contenus, utilisateurs)
src/components/admin/ interface du dashboard
src/components/       composants (home, layout, forms, map, social, consent, seo…)
src/content/          contenus par défaut, textes légaux, données du globe
src/lib/              accès aux données, SEO, consentement, utilitaires
messages/             traductions fr.json / en.json
prisma/               schéma, migrations, seed
```

## Mise en ligne

Voir **[DEPLOIEMENT.md](./DEPLOIEMENT.md)**.
