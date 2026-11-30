# J2T ELEC — site vitrine

Page d'accueil de J2T ELEC, artisan électricien. Site statique : HTML, CSS et JavaScript, sans dépendance ni étape de build.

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

## À personnaliser avant la mise en ligne

Les éléments ci-dessous sont des valeurs d'exemple à remplacer.

- [ ] **Téléphone** : `01 23 45 67 89` et `+33123456789` (rechercher/remplacer dans les deux pages).
- [ ] **E-mail** : `contact@j2telec.fr` (y compris l'attribut `data-mailto` du formulaire).
- [ ] **Horaires** : section « Devis gratuit » de `index.html`.
- [ ] **Zone d'intervention** : « Votre ville et 30 km alentour », même section.
- [ ] **Avis clients** : les trois témoignages de la section `#avis` sont des exemples. Ils doivent être remplacés par de vrais avis avant publication.
- [ ] **Données structurées** : bloc JSON-LD `Electrician` dans le `<head>` de `index.html` (adresse, téléphone, zone desservie).
- [ ] **Mentions légales** : champs surlignés « À compléter » dans `mentions-legales.html` (forme juridique, adresse, SIRET, assureur…).
- [ ] **Promesses à vérifier** : garantie décennale, déplacement offert pour le devis, réponse sous 24 h, installation de bornes de recharge (qualification IRVE requise au-delà de 3,7 kW).
- [ ] **Image de partage** : `og:image` gagne à pointer vers une URL absolue une fois le domaine connu.

## Formulaire de devis

Le formulaire (`#form-devis` dans `index.html`) fonctionne de deux façons :

- **Envoi direct** : renseigner `data-endpoint` avec l'URL d'un service de formulaire (Formspree, Basin…). Les données sont envoyées en `POST`.
- **Sans service** (par défaut) : `data-endpoint` est vide, le formulaire ouvre la messagerie du visiteur avec un e-mail prérempli à l'adresse indiquée dans `data-mailto`.

## Déploiement

Le site se publie tel quel avec GitHub Pages : dans les réglages du dépôt, rubrique « Pages », choisir la branche à publier et le dossier racine. Tous les chemins sont relatifs, le site fonctionne donc aussi bien sur `utilisateur.github.io/j2telec/` que sur un nom de domaine personnalisé.

## Polices

Bricolage Grotesque, Instrument Sans et Geist Mono, sous licence SIL Open Font License, auto-hébergées dans `assets/fonts/` (aucun appel à un service tiers).
