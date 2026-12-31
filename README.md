# Secours OS CH

Application de premiers secours pour la Suisse, présentée comme un petit système d'exploitation de téléphone.
En français, allemand, italien, anglais et romanche.

**👉 Ouvrir l'appli : https://paranoy-hack-dev.github.io/swiss-secours-os/**

> **En cas d'urgence, appelez d'abord : 144 (ambulance), 117 (police), 118 (pompiers), 112 (urgence européenne), 145 (Tox Info), 1414 (Rega).**
> L'appli aide à agir vite, mais **elle ne remplace pas les professionnels** : au téléphone, les consignes du 144 (ou du 112, 117, 118, 145) passent toujours avant celles de l'appli. Elle ne remplace pas non plus un cours de premiers secours.
> Application indépendante : elle n'est pas éditée par la Confédération ni par les services d'urgence.
>
> **⚠️ Version de test, non officielle.** Les fiches n'ont pas encore été validées par des professionnels de la santé. L'appli le rappelle sur l'accueil et en haut de chaque fiche, tant que cette validation n'est pas faite.

## Ce que fait l'appli

- **Bilan rapide** pour les situations graves : 3 questions (réagit ? respire normalement ? saigne beaucoup ?), puis directement ce qu'il faut faire : massage cardiaque, position latérale de sécurité, compression, garrot…
- **Recherche par symptômes**, à taper ou à dicter : on décrit avec ses mots ce qui se passe, même en phrases en vrac (« mal à la poitrine », « vite il est tombé et il respire plus », « mein Kind hat etwas verschluckt », « chest pain »…) et l'appli propose les bonnes fiches, dans les 5 langues, même avec des fautes de frappe. Elle ne comprend pas tout : sans résultat clair, appelez le 144.
- **Ma position** : un bouton sous le Bilan rapide affiche la latitude, la longitude et les coordonnées suisses que donne le GPS du téléphone, sans Internet, pour les lire aux secours. La position n'est demandée qu'au toucher, et elle n'est ni envoyée ni enregistrée.
- **27 fiches illustrées** étape par étape : arrêt cardiaque, douleur à la poitrine, AVC, étouffement, noyade, malaise diabétique, hémorragie, brûlure, allergie, dangers en montagne, incendie, fuite de gaz…
- **Heures pour les secours** : des boutons notent l'heure de chaque geste (secours appelés, massage commencé, garrot posé…), avec des minuteurs (crise de convulsions, refroidissement d'une brûlure) et le rythme du massage cardiaque.
- **Numéros d'urgence suisses** avec confirmation avant l'appel.
- **Lampe avec le flash du téléphone** (et signal SOS en morse), sirène, rythme RCP, liste de provisions.
- **Fiches par âge** : Arrêt cardiaque, Étouffement, Inconscient, Noyade et Convulsions (convulsion avec fièvre chez l'enfant) ont des onglets Adulte, Enfant (1 an à la puberté) et Bébé (moins d'un an), car les gestes ne sont pas les mêmes. Ils suivent les recommandations européennes de réanimation (ERC) de 2025 pour les témoins. La recherche ouvre le bon onglet (« mon bébé s'étouffe », « Kind atmet nicht »). Le Bilan rapide propose aussi Adulte, Enfant ou Bébé en haut, sans question en plus : les consignes changent selon l'âge.
- **Applis utiles** : liens vers des applis et sites officiels qui complètent celle-ci (Alertswiss, MétéoSuisse, Rega, Defikarte.ch, cours des Samaritains) et explication pour devenir premier répondant. Les liens s'ouvrent seulement quand on les touche ; l'appli n'envoie rien.
- **Sirènes d'alarme suisses** : un bouton fait entendre une imitation de l'alarme générale et de l'alarme-eau, pour savoir les reconnaître (son créé par l'appli, pas un enregistrement officiel).
- **Brûlures par degré** : que faire selon la gravité (1er, 2e, 3e degré) et quand appeler le 144.
- **Fiche médicale chiffrée** : protégée par un code choisi par la personne. *Cachée pour l'instant* : elle n'apparaît plus dans l'appli, mais ce qui a déjà été enregistré reste sur le téléphone.

## Installer l'appli sur son téléphone

Ouvrez l'adresse de l'appli, puis :

- **iPhone (Safari)** :
  1. touchez le bouton Partager (le carré avec une flèche vers le haut) ; s'il n'est pas visible, touchez d'abord « ••• » ;
  2. touchez « Sur l'écran d'accueil », puis « Ajouter » ;
  3. ouvrez ensuite toujours l'appli avec sa nouvelle icône.
- **Android (Chrome)** : bouton « Installer » dans l'appli, ou menu ⋮, puis « Installer l'application » / « Ajouter à l'écran d'accueil ».

Une fois ouverte une première fois, l'appli fonctionne **sans Internet**.

**Sur iPhone, installez l'appli avant de remplir la fiche médicale.** Dans Safari, la fiche peut être effacée si l'appli n'est pas ouverte pendant 7 jours ; installée sur l'écran d'accueil, elle est gardée. Safari et l'icône de l'écran d'accueil ne gardent pas forcément les mêmes données : une fiche faite dans Safari peut ne pas apparaître dans l'appli installée. L'appli le rappelle dans la fiche tant qu'elle n'est pas installée.

## Vie privée

Ces points se lisent aussi dans l'appli, même hors ligne : **Outils → Confidentialité**.

- Tout reste sur le téléphone : rien n'est envoyé sur Internet, pas de compte, pas de statistiques, pas de publicité.
- Seule exception, si on l'utilise : la **dictée** passe par le service de reconnaissance vocale du téléphone (Google ou Apple), qui peut envoyer la voix sur Internet. Le micro du clavier fait de même. La fiche médicale n'est jamais dictée ni envoyée.
- La **lampe** demande l'accès à l'appareil photo seulement pour allumer le flash : aucune image n'est prise ni enregistrée.
- La fiche médicale et les photos de documents sont chiffrées sur le téléphone (AES-GCM 256 bits, clé tirée du code par PBKDF2-SHA256, 600 000 tours). Le code n'est enregistré nulle part : **s'il est oublié, la fiche ne peut pas être récupérée.**
- Option : la personne peut choisir, **case par case**, les infos vitales que les secours pourront lire sans code (groupe sanguin, allergies, traitements, antécédents, implants, personnes à prévenir). Rien n'est coché au départ, et l'appli montre la liste exacte de ce qui sera visible avant de valider. Ces infos-là ne sont pas chiffrées : n'importe qui tenant le téléphone peut les lire.
- Les photos de documents ne sont déchiffrées que pour être affichées, et effacées de la mémoire de la page dès qu'on ferme la visionneuse, qu'on change d'onglet ou qu'on verrouille la fiche.
- L'appli demande au navigateur de **garder la fiche** même quand le téléphone manque de place (le navigateur peut refuser). Sur iPhone, installez-la sur l'écran d'accueil (voir plus haut).
- Aucun système n'est impossible à pirater : un code long (une petite phrase) est bien plus sûr que 6 chiffres, et le téléphone lui-même doit être verrouillé.

### Politique de sécurité du contenu

`index.html` contient une règle de sécurité (balise `Content-Security-Policy`). Elle interdit à la page de se connecter au réseau en arrière-plan (`connect-src 'none'`), de charger des scripts, images ou polices venus d'un autre site, et d'envoyer des formulaires. C'est une protection en plus : le code échappe déjà tout ce que la personne tape.

Limites connues :

- les scripts ne sont acceptés que s'ils viennent de fichiers de l'appli (`script-src 'self'`) : un script glissé dans la page ne serait pas exécuté ;
- la règle doit encore autoriser `'unsafe-inline'` pour les **styles**, parce que l'appli colore ses icônes avec des attributs `style`. C'est beaucoup moins risqué que pour les scripts ;
- une balise de ce type ne peut pas interdire d'afficher l'appli dans un cadre d'un autre site (`frame-ancestors`), et GitHub Pages ne permet pas d'envoyer cette règle autrement ;
- une règle de ce type n'empêche pas une page de changer d'adresse : elle réduit les risques, elle ne les supprime pas.

## Pour les développeurs

Site statique, sans dépendance ni étape de construction :

- `index.html` : la page et ses styles (CSS). Aucun script n'y est écrit directement.
- `js/icons.js` : les pictogrammes ; `js/data.js` : la liste des applis et les numéros suisses ; `js/app.js` : le code de l'appli.
- `lang/*.js` : les textes de chaque langue.
- `sw.js` : met l'appli en mémoire pour le mode hors ligne. **À chaque nouvelle version, changer `VERSION` dans `sw.js`**, sinon les téléphones gardent l'ancienne.
- `manifest.webmanifest`, `icons/` : installation sur l'écran d'accueil.
- `fonts/` : polices Barlow (licence SIL Open Font License, voir `fonts/OFL.txt`).

Pour tester sur son ordinateur : `python3 -m http.server` dans ce dossier, puis ouvrir http://localhost:8000.

Les textes en romanche n'ont pas encore été relus par une personne de langue maternelle. Les fiches de premiers secours doivent être relues par un ou une professionnelle avant une large diffusion.

## Pourquoi cette appli

> Nous avons tous une chose en commun : un jour ou l'autre, nous aurons besoin d'être sauvés. Parce que nous sommes tous mortels, chacun de nous fera un jour appel à cette aide. Mais il ne tient qu'à nous de passer du côté de ceux qui sauvent.
