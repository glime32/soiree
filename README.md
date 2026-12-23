# Soirée

Party games for phones, in one page: https://glime32.github.io/soiree/ (the games are in French). [Version française](README.fr.md)

<p align="center"><img src="docs/jeux.png" width="30%" alt="Room code, QR code and list of games"> <img src="docs/tribunal.png" width="30%" alt="Le Tribunal: who among us would be elected president by mistake?"> <img src="docs/missions.png" width="30%" alt="Secret missions: make Nour say 'château fort'"></p>

One person creates a room. Friends scan the QR code or type the 4-letter code, and everybody stays in the same room from one game to the next.

- **Le Tribunal**: "Who among us…?". The vote is anonymous, the most voted player pleads their case, then the jury finds them guilty (forfeit) or not.
- **Missions secrètes**: each player has to make somebody say a given word during the evening, or sometimes do a gesture, without saying it themselves. You can expose the others by guessing their mission.
- **Undercover**: almost everybody gets the same word, one or two intruders get a close one. Each player describes their word, you debate, you vote. Three levels of words.
- **Trou de mémoire**: 16 cards to memorise in 20 seconds, then they are turned over. Each player picks the two that make the best poker hand with three shared cards.

Each player on their own phone, or one phone passed around for those who don't have theirs.

## Run your own copy

There is nothing to build. Fork the repository and turn on GitHub Pages, or serve the folder:

```sh
git clone https://github.com/glime32/soiree
cd soiree
python3 -m http.server 8000
```

A game is one file in `jeux/`; `commun.js` handles the room, the players and the network. The jacks, queens and kings in `cartes/` come from Adrian Kennard's [playing cards](https://www.me.uk/cards/), in the public domain (CC0).

## Network

Phones talk through two public MQTT relays, EMQX and HiveMQ, both at the same time. Nothing is stored elsewhere, but the content of a game goes through them unencrypted: don't put anything private in a player name.
