# Soirée

Jeux d'ambiance pour téléphones, en une page : https://glime32.github.io/soiree/ [English version](README.en.md)

<p align="center"><img src="docs/jeux.png" width="30%" alt="Code de la soirée, QR code et liste des jeux"> <img src="docs/tribunal.png" width="30%" alt="Le Tribunal : qui de nous serait élu président par erreur ?"> <img src="docs/missions.png" width="30%" alt="Missions secrètes : fais dire « château fort » à Nour"></p>

On crée une soirée, les amis scannent le QR code ou tapent le code de 4 lettres, et tout le monde reste dans la même salle d'un jeu à l'autre.

- **Le Tribunal** : « Qui de nous… ? », vote anonyme, le plus désigné plaide sa cause, puis le jury le déclare coupable (gage) ou acquitté.
- **Missions secrètes** : chacun doit faire dire un mot précis à quelqu'un pendant la soirée, sans le dire lui-même (parfois, lui faire faire un geste) ; on peut griller les autres en devinant leur mission.
- **Undercover** : un mot pour presque tout le monde, un mot voisin pour un ou deux intrus ; chacun parle à son tour, on débat, on vote. Trois niveaux de mots.
- **Trou de mémoire** : 16 cartes à retenir en 20 secondes, puis cachées ; chacun choisit les deux qui font la meilleure main de poker avec trois cartes communes.

Chacun sur son téléphone (4G ou Wi-Fi), ou un seul téléphone qu'on se passe pour ceux qui n'en ont pas.

## Avoir sa propre copie

Rien à compiler. Copie le dépôt (Fork) et active GitHub Pages, ou sers le dossier :

```sh
git clone https://github.com/glime32/soiree
cd soiree
python3 -m http.server 8000
```

Un jeu est un fichier dans `jeux/` ; `commun.js` s'occupe de la salle, des joueurs et du réseau. Les valets, dames et rois de `cartes/` viennent des [cartes d'Adrian Kennard](https://www.me.uk/cards/), dans le domaine public (CC0).

## Réseau

Les téléphones se parlent par deux relais MQTT publics, EMQX et HiveMQ, les deux en même temps. Rien n'est stocké ailleurs, mais le contenu d'une partie y passe en clair : pas d'informations sensibles dans les prénoms.
