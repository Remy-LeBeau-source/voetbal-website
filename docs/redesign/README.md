# Redesign voetbalsite – geparkeerd (20-12-2026)

Remy vroeg op 20-12-2026 een hele nieuwe look, nieuwe geluidjes en beter gebruiksgemak, en zette het om 03:00 op "later".
Wat er al ligt, om later mee verder te gaan:

- `kaarten-huidige-site.json`: drie lezers brachten de huidige site in kaart (stijl, opbouw en tests met harde grenzen, geluid en gebruiksgemak).
- Drie ontwerpen: `ontwerp-plakboek.json` (voetbalplaatjes-album), `ontwerp-avondwedstrijd.json` (stadion bij avond), `ontwerp-aftrap.json` (rustige speelhal). Elk met tokens, typografie, componenten, beweging, geluid (D-pentatonisch) en gebruiksverbeteringen.
- `jury.json`: de jury-oordelen die klaar waren (2 van 3, allebei winnaar Plakboek: 8,5 en 8; Aftrap 7,5 en 6; Avondwedstrijd 7 en 7). Ideeën om over te nemen: "Kies een spel" als hoofdknop, strook "Verder spelen", spellen in twee kolommen op telefoon.
- `voorproef.html` en `voorproef.png`: de drie looks naast elkaar.

Nog te doen bij het oppakken: jury afmaken, bouwspec schrijven, bouwen in 5 delen op deze tak (`redesign`), tests groen houden zonder afzwakken, schermafdrukken desktop en telefoon (`node scripts/schermafdruk.mjs <map>`), daarna pas naar main.
Let op: na de redesign wijkt de Weaver-bron nog verder af van main.
