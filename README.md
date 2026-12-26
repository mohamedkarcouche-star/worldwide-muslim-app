# Worldwide Muslim App

Application iOS et Android (Expo / React Native) :

- **Prière** : position GPS exacte et adresse, boussole de la qibla, horaires de prière, mosquées à proximité.
- **Coran** : texte arabe complet et 10 traductions, consultables hors ligne, reprise de la lecture.
- **Hadiths** : Sahih al-Bukhari et Sahih Muslim en arabe, français et anglais, avec recherche, consultables hors ligne.

Interface en français, anglais, arabe, espagnol, turc et indonésien. L’identifiant `com.worldwidemuslim.app` (dans `app.json`) devient définitif à la première publication.

## Lancer

Avec une version de développement :

```bash
npm install
npm run android                   # Android Studio requis
npm run ios                       # Mac et Xcode requis
npx eas-cli@latest build --profile development   # ou compilation dans le cloud, sans Mac
```

`npm run web` donne un aperçu rapide dans le navigateur (sans boussole ni adresse).

## Version web (iPhone sans App Store)

```bash
WEB_BASE=/worldwide-muslim-app npm run build:web   # résultat dans dist/
```

`WEB_BASE` est le nom du dépôt pour GitHub Pages, ou vide à la racine d'un domaine. Le site doit être en `https` (exigé pour le GPS et la boussole). Sur iPhone : Safari, Partager, Sur l'écran d'accueil. Après une première ouverture en ligne, l'app marche hors ligne ; le Coran en français et en anglais et les hadiths sont téléchargés d'avance, les autres traductions à la première lecture.

## Récitation et tasbeeh

La récitation (Al-Sudais, Al-Muaiqly) est lue verset par verset depuis everyayah.com ; elle demande une connexion. Les voix se règlent dans `src/lib/reciters.ts`. Le tasbeeh est enregistré sur le téléphone.

## Alertes de prière

Sur iOS et Android, l'application programme les 60 prochaines alertes (12 jours) et sonne même fermée. Sur le web, elle sonne seulement quand elle est ouverte. iOS limite les sons de notification à 30 s : l'adhan y est coupé sur une pause.

Enregistrements (CC BY 3.0, volume et format modifiés, extraits pour iOS) : La Mecque, *Adhan, Great Mosque of Mecca*, Seyfula Islam ; Médine, *Call to prayer from the Prophet's Mosque*, ejaz215 ; tous deux sur Wikimedia Commons, repris du projet `othmanben01/mawaqit-salat`.

## Vérifier

```bash
npm test && npm run typecheck
```

## À savoir

- Le Coran et le calcul des horaires fonctionnent hors ligne. L'adresse affichée est fournie par le service de géocodage du téléphone (Apple ou Google), à indiquer dans la politique de confidentialité.
- Les horaires sont calculés avec [adhan](https://github.com/batoulapps/adhan-js). La méthode dépend du pays et se change dans les réglages.

## Sources du Coran

Paquet [quran-json](https://github.com/risan/quran-json) (CC BY 4.0) : texte uthmani de The Noble Qur'an Encyclopedia, traductions de tanzil.net et quranenc.com (français : Muhammad Hamidullah). Vérifiez les conditions de chaque traduction avant un usage commercial. `npm run build:quran` régénère les fichiers et convertit les signes de tanwin vers leurs caractères Unicode dédiés, sans changer aucune lettre. Police : Amiri Quran (OFL).

## Sources des hadiths

[hadith-api](https://github.com/fawazahmed0/hadith-api) (version figée dans `scripts/build-hadith.mjs`, `npm run build:hadith` pour régénérer). Anglais : Muhsin Khan (Bukhari) et Abdul Hamid Siddiqui (Muslim). **Le traducteur de la version française n'est pas indiqué par la source, et certains passages y sont abrégés : à faire relire par une personne compétente avant publication.** Le dépôt se déclare dans le domaine public, mais cela ne garantit pas les droits sur les traductions elles-mêmes.

- Seuls les numéros ayant un texte arabe dans la source sont inclus. Les 212 autres sont des numéros regroupés avec un hadith voisin, des renvois, ou l'introduction de Muslim.
- La source laisse des hadiths sans livre : ils sont rattachés selon leur place dans le recueil. Ceux situés entre deux livres sont listés dans le script.
- Numérotation : Bukhari selon Fath al-Bari ; Muslim selon 'Abd al-Baqi (ex. 8a), avec le numéro continu à côté.
