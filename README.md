# Shop & Pass — caisse en libre-service (Next.js 16.4)
Design repris de la vidéo de démonstration. Fonctionne **hors ligne** : produits, ventes et stock sont enregistrés dans le navigateur (localStorage).

## Lancer
```bash
cp .env.example .env.local   # renseigner SESSION_SECRET
npm install && npm run dev   # http://localhost:3000
```
## Connexion (compte unique)
E-mail : `admin-kenza@gmail.com` — le mot de passe n'est **pas** dans le code, seulement son hash scrypt (`lib/auth.ts`).
Changer de mot de passe : générer un nouveau hash (voir `.env.example`) et le mettre dans `ADMIN_PASSWORD_HASH` sur Vercel.
## Fonctions
Caisse (clic, scanner code-barres + Entrée, F10 pour valider), remise %, tickets imprimables, produits (images), stock, ventes, rapports + export CSV, sauvegarde/restauration JSON, FR/عربي/EN (RTL).
