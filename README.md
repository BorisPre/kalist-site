# Site KALIST

Site public de l’application KALIST, en français, anglais, espagnol et allemand (hreflang fr/en/es/de) : présentation de l’app, quatorze guides de progression (les sept parcours de l’app, puis première pompe, handstand push-up, pompe à un bras, muscle-up aux anneaux, toes to bar, grand écart, pont), bibliothèque des 130 exercices animés, blog, pages légales.

Publié par GitHub Pages depuis le dossier `docs/` de la branche `main` : https://borispre.github.io/kalist-site/

## Commandes (Node.js 24)

| Commande | Rôle |
|---|---|
| `npm run build` | Génère tout le site dans `docs/` |
| `npm run check` | Vérifie les pages : h1, titres, descriptions, hreflang, liens, ancres, images, et qu’aucun fichier n’est vide |
| `npm run serve` | Aperçu local sur http://localhost:4300/kalist-site/ |
| `npm run og` | Refait les images de partage (Chrome), puis relancer `build` |
| `npm run icons` | Refait la petite icône du site : onglets et résultats des moteurs de recherche (`favicon.ico`, `favicon-96.png`, `icon.svg`) |
| `npm run sync` | Recopie depuis l’app (`../KALIST`) : données des mouvements, logo, police, pages légales |
| `npm run sync:collection` | Recopie depuis l’app les 620 mouvements de la collection (haltères, machines, sangles, cardio…) |
| `npm run preview:build` puis `npm run preview:check` | Essai complet dans `preview/` (jamais publié), avec toutes les pages de la collection |
| `npm run preview` | Aperçu de cet essai sur http://localhost:4301 |
| `npm run 3d:sync` | Recopie depuis l’app le moteur 3D et les 750 modèles dans `assets/athlete3d/`, aux couleurs du site |
| `npm run 3d:films` | Refait le film, les images et l’image de partage des 130 mouvements au poids du corps (Chrome, `FFMPEG=<chemin de ffmpeg>`, environ 20 minutes ; `STILLS=1` : les images seules, 2 minutes) |
| `npm run 3d:steps` | Refait les images des 620 mouvements de la collection (Chrome, environ 20 minutes) |
| `NIGHT=1 npm run 3d:films`, `NIGHT=1 npm run 3d:steps` | Les mêmes dans le studio noir (`assets/media/nuit/`), avec les images de partage |

Aucune dépendance npm. `scripts/images.py` (Pillow) a préparé une fois les captures et les icônes ; l’image d’accueil (`hero-athlete-*.webp`) a été fournie toute faite ; `hero-jour-*.webp` est le même athlète, détouré pour le fond blanc.

## Organisation

- `content/fr|en/guides|blog/*.md` : les textes. Voir **[AURA.md](AURA.md)** pour écrire un article et le plan de mots-clés.
- `src/strings.mjs` : textes de l’interface et de l’accueil. `src/site.css`, `src/site.js` : design et comportements.
- `site.config.mjs` : adresse du site, liens des stores (les boutons passent de « bientôt » à « télécharger » dès qu’ils sont remplis), vérification Search Console.
- `content/legal/` : pages légales copiées de l’app ; les modifier dans l’app puis `npm run sync`.
- `data/collection.json`, `src/collection-*.mjs` : les pages de la collection. `collectionPages` dans `site.config.mjs` dit combien de mouvements ont leur page en ligne (0 = aucune, un nombre = les plus recherchés d’abord, `'all'` = tous). Une adresse publiée ne doit plus changer.
- `scripts/athlete3d-look.mjs` : l’apparence de l’athlète 3D du site (studio blanc et studio noir, corps de marbre gris, short vert citron, muscles qui travaillent en rouge). `scripts/athlete3d-outfit.mjs` : ses chaussures et son bracelet, attachés aux os. Le moteur reste celui de l’app : si l’app change une ligne utilisée ici, la commande s’arrête et le dit. Après un changement d’apparence, relancer les trois commandes `3d:`.
- Le bouton « Tourner en 3D » (`src/site.js`) charge le moteur seulement quand on appuie, environ 3 Mo. Les angles nommés et la loupe sur les muscles restent réservés à l’app.
- Deux designs, blanc (par défaut) et noir, que le visiteur change avec le bouton du haut ; son choix est gardé dans son navigateur (`kalist-design`). Les couleurs : deux listes en haut de `src/site.css`. Les images et les films : `assets/media/` en blanc, `assets/media/nuit/` en noir, mêmes noms. Les pages sont écrites en blanc ; le petit script de `scripts/build.mjs` (`DESIGN`) remplace les images avant l’affichage.
- Un guide sans `skill:` (qui n’est pas un parcours de l’app) prend ses étapes dans ses blocs `::: step` et son image dans `image:`.
- `docs/` : le site généré, à committer.

## Référencement intégré

Titres et descriptions par page, URL canoniques, `hreflang` FR/EN, Open Graph et image de partage par page, données structurées (Organization, WebSite, MobileApplication, Article, BlogPosting, BreadcrumbList, FAQPage), sitemap avec traductions, flux RSS, `llms.txt` et `content.json` pour les agents IA, pages légères (aucun framework, images WebP, animations chargées seulement quand elles sont visibles).

Police Barlow (SIL Open Font License), illustrations et animations : application KALIST.
