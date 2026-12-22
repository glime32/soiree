# Soirée

Jeux d'ambiance pour téléphones, en une page : https://glime32.github.io/soiree/

On crée une soirée, les amis scannent le QR code ou tapent le code de 4 lettres, et tout le monde reste dans la même salle d'un jeu à l'autre.

- **Le Tribunal** : « Qui de nous… ? », vote anonyme, le plus désigné plaide sa cause, puis le jury le déclare coupable (gage) ou acquitté.
- **Missions secrètes** : chacun doit faire dire un mot précis à quelqu'un pendant la soirée, sans le dire lui-même (parfois, lui faire faire un geste) ; on peut griller les autres en devinant leur mission.
- **Undercover** : un mot pour presque tout le monde, un mot voisin pour un ou deux intrus ; chacun parle à son tour, on débat, on vote. Trois niveaux de mots.
- **Trou de mémoire** : 16 cartes à retenir en 20 secondes, puis cachées ; chacun choisit les deux qui font la meilleure main de poker avec trois cartes communes.

Chacun sur son téléphone (4G ou Wi-Fi), ou un seul téléphone qu'on se passe pour ceux qui n'en ont pas.

Les téléphones se parlent par des relais MQTT publics (EMQX et HiveMQ, les deux en même temps). Rien n'est stocké ailleurs ; le contenu d'une partie passe en clair par ces relais, donc pas d'informations sensibles dans les prénoms.
