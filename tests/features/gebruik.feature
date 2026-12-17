# language: nl
Functionaliteit: Gebruik van de website en de app
  Als bezoeker
  wil ik dat de website ook zonder internet en met het toetsenbord goed werkt
  zodat ik altijd kan spelen

  Achtergrond:
    Gegeven ik ben op de voetbalwebsite

  # Testtechniek: foutvoorspelling
  Scenario: Zonder internet blijft de startpagina werken na een verkeerd adres
    Gegeven de app staat klaar voor gebruik zonder internet
    Als ik een adres bezoek dat niet bestaat
    En ik zonder internet de startpagina open
    Dan zie ik de startpagina

  # Testtechniek: toestandsovergang
  Scenario: Het geluidspaneel sluit met Escape en met een klik ernaast
    Gegeven ik heb het geluidspaneel geopend
    Als ik op Escape druk
    Dan is het geluidspaneel dicht
    Als ik het geluidspaneel open en ernaast klik
    Dan is het geluidspaneel dicht

  # Testtechniek: foutvoorspelling
  Scenario: Het inlogvenster houdt het toetsenbord vast
    Gegeven ik heb het inlogvenster geopend
    Als ik twaalf keer op Tab druk
    Dan staat de aanwijzer van het toetsenbord nog in het inlogvenster

  # Testtechniek: toestandsovergang
  Scenario: Het menu op de telefoon sluit met Escape
    Gegeven ik heb op een telefoon het menu geopend
    Als ik op Escape druk
    Dan is het menu dicht

  # Testtechniek: grenswaarde
  Scenario: De knoppen voor de kleur van de bal zijn groot genoeg voor een vinger
    Dan is elke kleurknop minstens 44 bij 44 punten

  # Testtechniek: grenswaarde
  Scenario: De groepsnamen in het menu op de telefoon zijn leesbaar
    Gegeven ik heb op een telefoon het menu geopend
    Dan is elke groepsnaam minstens 13 punten groot

  # Testtechniek: equivalentieklasse
  Scenario: Een gedeelde link toont titel en foto
    Dan heeft de pagina een titel en een foto voor delen

  # Testtechniek: semantisch
  Scenario: De knop Leer ons kennen staat op de startpagina
    Gegeven ik ben op de startpagina van de voetbalsite
    Als ik naar het begin van de startpagina kijk
    Dan staat op de startpagina de knop "Leer ons kennen"

  # Testtechniek: semantisch
  Scenario: De hoofdkop op de startpagina is Sill-vyan & Naoufal ⚽⚽
    Gegeven ik ben op de startpagina van de voetbalsite
    Als ik naar het begin van de startpagina kijk
    Dan is de hoofdkop van de startpagina "Sill-vyan & Naoufal ⚽⚽"
