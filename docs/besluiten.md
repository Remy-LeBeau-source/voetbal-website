# Besluiten – voetbal-website

Eén plek voor de besluiten over hoe deze site gebouwd wordt (bouwen.md §1.9). Nieuwste bovenaan.

## 26-12-2026 – Datum en tijd bij elk bericht
- **Elk bericht aan Remy-LeBeau begint met de datum en de tijd**, bijvoorbeeld `26 december 2026, 14:45`, ook een tussenbericht. Geldt voor elke assistent die aan deze repo werkt.
- Nederlandse tijd, gelezen van de klok en niet gegokt: `date` op de laptop, `TZ=Europe/Amsterdam date` in een cloudsessie (die loopt op UTC).
- Geldt niet voor uitvoer die een script leest, zoals een testcase of JSON.

## 19-12-2026 – Toets aan bouwen.md
- **De site heeft geen server en geen database.** Daarom zijn deze regels niet van toepassing: rechten per route op de server, logboek bij geld/akkoord/rechten, één keer uitvoeren met een UNIQUE-sleutel, migraties, droog meedraaien van automatisering naar buiten. Komt er ooit een server, dan gelden ze meteen.
- **Statussen:** de spellen hebben alleen korte spelstanden (bezig, klaar); er is geen status met een vaste volgorde die bewaard wordt. Geen overgangstabel nodig.
- **Invoer aan de poort:** de enige invoer is het inlogformulier en wat de browser bewaart (localStorage). `bewaar.lees` laat alleen een waarde door met de soort van de standaard; een getal moet eindig en niet negatief zijn. Een bewaarde inlognaam telt alleen als hij in `GEBRUIKERS` staat. Test: `tests/features/bouwregels.feature`.
- **De oefen-login beveiligt niets echt:** het wachtwoord staat in de pagina. Dat is bewust; er is niets achter de login dat bescherming nodig heeft.
- **Eigenschapstest:** de enige rekenregel buiten de spellen is het versielabel (`scripts/versie-stempel.mjs`); die wordt met 500 gemaakte versies en tijden getoetst.
- **Afhankelijkheden:** `npm audit` draait in de workflow Testen; alleen ontwikkelpakketten, de site zelf heeft er geen.
- **Mutatieproef (§2.4):** `npm run mutatieproef` saboteert 7 eigen regels (opslag-poort, inlogcontrole, versiescript) en eist dat de suite rood wordt; één keer per release. Eerste ronde 19-12: 1 blinde vlek (label 0 of 2 keer), test erbij, nu 7 van 7 gevangen.
- **Bewijs:** elke testronde maakt een schermafdruk van de startpagina op desktop (1280×800) en telefoon (390×844) en toetst dat niets zijwaarts schuift.
