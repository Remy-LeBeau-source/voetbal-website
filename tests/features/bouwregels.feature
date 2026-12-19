# language: nl
Functionaliteit: Bouwregels uit bouwen.md (19-12-2026)
  De site heeft geen server en geen database: de enige invoer zijn het inlogformulier
  en de waarden die de browser bewaart (localStorage). Die invoer wordt aan de poort gecontroleerd.

  # Testtechniek: error guessing / misbruik (iemand zet zelf iets in localStorage)
  Scenario: Een geknoeid record in de browser wordt niet als HTML getoond
    Gegeven in de browser staat als penaltyrecord de tekst "<img id=geknoeid src=x>"
    Als ik naar de startpagina van de voetbalsite ga
    Dan staat er geen geknoeid plaatje op de pagina
    En toont het penaltyspel "Record: 0 van 5"

  # Testtechniek: grenswaarden (negatief, geen getal, oneindig)
  Abstract Scenario: Een ongeldig bewaard record valt terug op 0
    Gegeven in de browser staat als penaltyrecord de waarde <waarde>
    Als ik naar de startpagina van de voetbalsite ga
    Dan toont het penaltyspel "Record: <getoond> van 5"

    Voorbeelden:
      | waarde | getoond |
      | -3     | 0       |
      | 1e999  | 0       |
      | true   | 0       |
      | 4      | 4       |
      | 0      | 0       |

  # Testtechniek: eigenschapstest (honderden gemaakte waarden, vaste startwaarde)
  Scenario: Het versielabel wordt bij honderden versies en tijden goed gezet
    Als ik het versielabel 500 keer stempel met gemaakte versies en tijden
    Dan staat er elke keer precies één label met die versie en tijd
    En is de rest van de pagina elke keer onveranderd

  # Bewijs: schermafdruk op desktop en telefoon
  Scenario: De startpagina past op desktop en op telefoon
    Als ik naar de startpagina van de voetbalsite ga
    Dan past de pagina zonder zijwaarts schuiven op desktop en telefoon, met een schermafdruk van elk

  # Testtechniek: error guessing / misbruik (een zelf bewaarde naam die geen gebruiker is)
  Scenario: Een zelf bewaarde inlognaam die geen gebruiker is, logt niet in
    Gegeven in de browser staat als ingelogde naam "indringer"
    Als ik naar de startpagina van de voetbalsite ga
    Dan ben ik niet ingelogd

  # Testtechniek: grenswaarden (0, 1 en 2 labels); gevonden door de mutatieproef van 19-12-2026
  Abstract Scenario: Het versiescript weigert een pagina zonder of met meer labels
    Als ik een pagina met <aantal> versielabels stempel
    Dan geeft het versiescript de fout "versielabel <aantal> keer gevonden in index.html, verwacht 1"

    Voorbeelden:
      | aantal |
      | 0      |
      | 2      |
