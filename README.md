# J2T ELEC SERVICE — site vitrine

Page d'accueil de J2T ELEC SERVICE, électricien dans l'Hérault (Saint-André-de-Sangonis). Site statique : HTML, CSS et JavaScript, sans dépendance ni étape de build.

## Structure

```
index.html              Page d'accueil
mentions-legales.html   Mentions légales et données personnelles
assets/css/styles.css   Styles (thèmes clair et sombre)
assets/js/main.js       Interactions (menu, thème, tableau interactif, formulaire)
assets/fonts/           Polices auto-hébergées
assets/img/             Favicon et image de partage (og.png)
```

## Aperçu en local

```bash
python3 -m http.server 8000
```

Puis ouvrir http://localhost:8000.

## À vérifier / compléter

Les informations légales (raison sociale, SARL, capital, SIRET, RCS, TVA, adresse du siège, gérant) proviennent des registres publics d'entreprises. Le reste est à confirmer par l'entreprise.

- [ ] **Téléphone** : `06 64 83 92 07` (`+33664839207`), relevé sur un annuaire en ligne et non confirmé. À vérifier en priorité (rechercher/remplacer dans les deux pages, y compris `data-sms` du formulaire).
- [ ] **E-mail** : aucun n'est affiché. Dès qu'une adresse existe, la renseigner dans `data-mailto` du formulaire et dans `mentions-legales.html`.
- [ ] **Zone d'intervention** : « Saint-André-de-Sangonis, Montpellier et tout l'Hérault », section « Devis gratuit ».
- [ ] **Avis clients** : la section a été retirée faute de vrais avis. Elle peut être rétablie (styles `.reviews` conservés) dès que des avis authentiques sont disponibles.
- [ ] **Mentions légales** : champs surlignés « À compléter » (e-mail, assureur et couverture de la décennale).
- [ ] **Promesses à vérifier** : garantie décennale, déplacement offert pour le devis, réponse sous 24 h, installation de bornes de recharge (qualification IRVE requise au-delà de 3,7 kW).

## Formulaire de devis

Le formulaire (`#form-devis` dans `index.html`) fonctionne de deux façons :

- **Envoi direct** : renseigner `data-endpoint` avec l'URL d'un service de formulaire (Formspree, Basin…). Les données sont envoyées en `POST`.
- **Sans service** : si `data-mailto` contient une adresse, le formulaire ouvre un e-mail prérempli ; sinon (réglage actuel) il ouvre un SMS prérempli vers le numéro de `data-sms`.

## Déploiement

Le site est publié par GitHub Pages depuis la branche `claude/nifty-lamport-6r06vo` (dossier racine) et servi sur le domaine **j2t-elec.fr** (fichier `CNAME`). Chaque push redéploie le site.

DNS à configurer chez le registrar (OVH) :

| Sous-domaine | Type | Cible |
| --- | --- | --- |
| *(vide)* | A | `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153` |
| *(vide)* | AAAA | `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153` |
| `www` | CNAME | `kream0.github.io.` |

Ne pas toucher aux enregistrements MX (e-mail). Une fois le DNS propagé, cocher « Enforce HTTPS » dans les réglages Pages du dépôt.

## Polices

Bricolage Grotesque, Instrument Sans et Geist Mono, sous licence SIL Open Font License, auto-hébergées dans `assets/fonts/` (aucun appel à un service tiers).
