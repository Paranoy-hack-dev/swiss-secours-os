# Swiss Secours OS

Application de premiers secours pour la Suisse, présentée comme un petit système d'exploitation de téléphone.
En français, allemand, italien, anglais et romanche.

**👉 Ouvrir l'appli : https://paranoy-hack-dev.github.io/swiss-secours-os/**

> **En cas d'urgence, appelez d'abord : 144 (ambulance), 117 (police), 118 (pompiers), 112 (urgence européenne), 145 (Tox Info), 1414 (Rega).**
> L'appli aide à agir vite, mais **elle ne remplace pas les professionnels** : au téléphone, les consignes du 144 (ou du 112, 117, 118, 145) passent toujours avant celles de l'appli. Elle ne remplace pas non plus un cours de premiers secours.
> Application indépendante : elle n'est pas éditée par la Confédération ni par les services d'urgence.

## Ce que fait l'appli

- **Bilan rapide** pour les situations graves : 3 questions (réagit ? respire normalement ? saigne beaucoup ?), puis directement ce qu'il faut faire : massage cardiaque, position latérale de sécurité, compression, garrot…
- **Recherche par symptômes**, à taper ou à dicter : on décrit avec ses mots ce qui se passe (« mal à la poitrine », « il ne respire plus », « chest pain »…) et l'appli propose les bonnes fiches, dans les 5 langues, même avec des fautes de frappe.
- **30 fiches illustrées** étape par étape : arrêt cardiaque, douleur à la poitrine, AVC, étouffement, hémorragie, brûlure, incendie, fuite de gaz…
- **Heures pour les secours** : des boutons notent l'heure de chaque geste (secours appelés, massage commencé, garrot posé…), avec des minuteurs (crise de convulsions, refroidissement d'une brûlure) et le rythme du massage cardiaque.
- **Numéros d'urgence suisses** avec confirmation avant l'appel.
- **Lampe avec le flash du téléphone** (et signal SOS en morse), sirène, rythme RCP, liste de provisions.
- **Brûlures par degré** : que faire selon la gravité (1er, 2e, 3e degré) et quand appeler le 144.
- **Fiche médicale chiffrée** : protégée par un code choisi par la personne.

## Installer l'appli sur son téléphone

Ouvrez l'adresse de l'appli, puis :

- **iPhone (Safari)** : bouton Partager, puis « Sur l'écran d'accueil ».
- **Android (Chrome)** : bouton « Installer » dans l'appli, ou menu ⋮, puis « Installer l'application » / « Ajouter à l'écran d'accueil ».

Une fois ouverte une première fois, l'appli fonctionne **sans Internet**.

## Vie privée

- Tout reste sur le téléphone : rien n'est envoyé sur Internet, pas de compte, pas de statistiques, pas de publicité.
- Seule exception, si on l'utilise : la **dictée** passe par le service de reconnaissance vocale du téléphone (Google ou Apple), qui peut envoyer la voix sur Internet. Le micro du clavier fait de même. La fiche médicale n'est jamais dictée ni envoyée.
- La **lampe** demande l'accès à l'appareil photo seulement pour allumer le flash : aucune image n'est prise ni enregistrée.
- La fiche médicale et les photos de documents sont chiffrées sur le téléphone (AES-GCM 256 bits, clé tirée du code par PBKDF2-SHA256, 600 000 tours). Le code n'est enregistré nulle part : **s'il est oublié, la fiche ne peut pas être récupérée.**
- Option : la personne peut choisir de laisser visibles sans code quelques infos vitales pour les secours (groupe sanguin, allergies…). Ces infos-là ne sont alors pas chiffrées.
- Aucun système n'est impossible à pirater : un code long (une petite phrase) est bien plus sûr que 6 chiffres, et le téléphone lui-même doit être verrouillé.

## Pour les développeurs

Site statique, sans dépendance ni étape de construction :

- `index.html` : toute l'appli (HTML, CSS, JavaScript).
- `lang/*.js` : les textes de chaque langue.
- `sw.js` : met l'appli en mémoire pour le mode hors ligne. **À chaque nouvelle version, changer `VERSION` dans `sw.js`**, sinon les téléphones gardent l'ancienne.
- `manifest.webmanifest`, `icons/` : installation sur l'écran d'accueil.
- `fonts/` : polices Barlow (licence SIL Open Font License, voir `fonts/OFL.txt`).

Pour tester sur son ordinateur : `python3 -m http.server` dans ce dossier, puis ouvrir http://localhost:8000.

Les textes en romanche n'ont pas encore été relus par une personne de langue maternelle. Les fiches de premiers secours doivent être relues par un ou une professionnelle avant une large diffusion.

## Pourquoi cette appli

> Nous avons tous une chose en commun : un jour ou l'autre, nous aurons besoin d'être sauvés. Parce que nous sommes tous mortels, chacun de nous fera un jour appel à cette aide. Mais il ne tient qu'à nous de passer du côté de ceux qui sauvent.
