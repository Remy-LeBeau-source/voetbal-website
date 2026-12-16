# language: nl
Functionaliteit: Versienummer met datum en tijd
  Als bezoeker
  wil ik naast het logo zien welke versie online staat en wanneer die is gemaakt
  zodat ik zie dat elke wijziging, ook een wens via Weaver, echt online is gekomen

  # Testtechniek: syntactische test
  Scenario: Naast het logo staan het versienummer en de datum en tijd
    Gegeven ik ben op de voetbalwebsite
    Dan staat naast het logo een versienummer met de datum en tijd erbij

  # Testtechniek: gegevenscyclus (elke wijziging op main telt mee)
  Scenario: De online kopie krijgt het nummer en de tijd van de laatste wijziging
    Gegeven er staan wijzigingen op main na STARTER-1 (v1.0.2)
    Als de site voor online wordt klaargezet
    Dan is het versienummer 2 plus het aantal wijzigingen na STARTER-1
    En staat de datum en tijd van de laatste wijziging in Nederlandse tijd erbij
