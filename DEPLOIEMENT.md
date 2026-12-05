# Mise en ligne — NJ Global Trade (Vercel + Neon)

Guide pas à pas pour mettre le site public en production.
Le dashboard (sous-domaine `admin.`) est déjà routé ; il sera développé à l'étape suivante.

---

## 0. Avant de commencer

- [ ] Le site tourne en local (`npm run dev`) et `npm run build` passe sans erreur.
- [ ] Les migrations existent : dossier `prisma/migrations/` (créé par `npm run db:migrate`).
      **Il doit être envoyé sur GitHub** : Vercel l'applique automatiquement à chaque déploiement.
- [ ] Le fichier `.env` n'est **jamais** envoyé sur GitHub (déjà exclu par `.gitignore`).

---

## 1. Base de données Neon (production)

1. Neon → votre projet → **Branches** : gardez `main` (ou `production`) pour la prod.
   Conseil : créez une branche `dev` pour travailler en local sans toucher aux vraies données.
2. **Connect** → copiez deux URL de la branche de production :
   - avec *Connection pooling* activé → `DATABASE_URL` (hôte contenant `-pooler`)
   - sans pooling → `DIRECT_URL` (même URL, sans `-pooler`)
3. Ajoutez `&connect_timeout=15` à la fin des deux URL.

> Région : la base Neon actuelle est en `us-east-2` (Ohio). Le fichier `vercel.json` place les
> fonctions du site dans la région Vercel la plus proche (`cle1`, Cleveland) → requêtes plus rapides.
> Si vous recréez la base en Europe (`eu-central-1`, plus proche de l'Afrique), mettez `"fra1"` dans `vercel.json`.

---

## 2. Projet Vercel

1. Poussez le code sur GitHub (dépôt privé).
2. vercel.com → **Add New… → Project** → importez le dépôt. Framework : Next.js (détecté).
3. **Ne changez pas** la commande de build : Vercel utilise le script `vercel-build`
   (`prisma generate` → `prisma migrate deploy` → `next build`).
4. **Settings → Environment Variables** (environnement *Production*, et *Preview* si besoin) :

| Variable | Exemple / valeur | Obligatoire |
|---|---|---|
| `DATABASE_URL` | URL Neon **poolée** (`-pooler`) + `&connect_timeout=15` | ✅ |
| `DIRECT_URL` | URL Neon **directe** (sans `-pooler`) + `&connect_timeout=15` | ✅ |
| `NEXT_PUBLIC_SITE_URL` | `https://njglobaltrade.com` (sans `/` final) | ✅ |
| `ADMIN_URL` | `https://admin.njglobaltrade.com` | ✅ (le build échoue sans) |
| `AUTH_SECRET` | généré avec `npx auth secret` (une valeur **différente** du local) | ✅ (dashboard) |
| `RESEND_API_KEY`, `MAIL_FROM`, `NOTIFY_EMAIL` | voir `.env.example` | emails (étape 3) |
| `NEXT_PUBLIC_MAP_TILES`, `NEXT_PUBLIC_ROUTING_URL` | facultatif (carte / itinéraire) | ❌ |

`ADMIN_EMAIL` / `ADMIN_PASSWORD` ne servent qu'au *seed* : inutile de les mettre sur Vercel.

5. **Deploy**. Le premier déploiement applique les migrations sur la base de production.

---

## 3. Remplir la base de production (une seule fois)

Depuis votre PC, avec les URL **de production** :

```powershell
# PowerShell — variables valables uniquement pour cette fenêtre
$env:DATABASE_URL = "URL_POOLEE_PROD"
$env:DIRECT_URL   = "URL_DIRECTE_PROD"
$env:ADMIN_EMAIL  = "votre-email-admin"
$env:ADMIN_PASSWORD = "un-mot-de-passe-solide"
npm run db:seed:prod
```

> ⚠ N'utilisez **pas** `db:seed:demo` en production : il ajoute des réalisations d'exemple
> (fictives). Si elles sont déjà en base, supprimez-les avant l'ouverture.

---

## 4. Noms de domaine

Vercel → projet → **Settings → Domains**, ajoutez :

| Domaine | Rôle |
|---|---|
| `njglobaltrade.com` | site public (principal) |
| `www.njglobaltrade.com` | redirection vers `njglobaltrade.com` |
| `admin.njglobaltrade.com` | dashboard |

Chez votre registrar (là où le domaine est acheté), créez les enregistrements DNS **affichés par Vercel**
pour chaque domaine (en général : `A @ → 76.76.21.21` et `CNAME www / admin → cname.vercel-dns.com`).
Le certificat HTTPS est automatique (quelques minutes à quelques heures selon le DNS).

---

## 5. Vérifications après la mise en ligne

- [ ] `https://njglobaltrade.com` et `https://njglobaltrade.com/en` s'affichent.
- [ ] `https://njglobaltrade.com/admin` → page 404 (normal : le dashboard est sur `admin.`).
- [ ] Formulaire de devis et de contact : une demande test arrive bien en base.
- [ ] `https://njglobaltrade.com/sitemap.xml` et `/robots.txt` répondent.
- [ ] Partage d'un lien sur WhatsApp / Facebook : l'aperçu (image + titre) s'affiche.
- [ ] Google Search Console : ajoutez le domaine et soumettez `sitemap.xml`.
- [ ] Testez sur mobile en 3G (Chrome DevTools → Network → Slow 3G).

---

## 6. Contenu à finaliser avant l'ouverture

- [ ] Mentions légales et politique de confidentialité : remplacer les `[À COMPLÉTER]`
      (forme juridique, RCCM, directeur de publication, durées de conservation).
- [ ] Identifiant WeChat réel (actuellement le numéro chinois, à vérifier).
- [ ] Positions GPS exactes des bureaux (carte intégrée).
- [ ] Réalisations : supprimer les 3 exemples de démonstration, ajouter les vrais projets.
- [ ] Liens des réseaux sociaux (Facebook, Instagram, LinkedIn, TikTok, YouTube) si existants.

---

## Mises à jour ensuite

Chaque `git push` sur la branche principale redéploie automatiquement le site
(et applique les nouvelles migrations). Les branches secondaires créent des aperçus (*Preview*).
