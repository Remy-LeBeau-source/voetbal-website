# language: nl
Functionaliteit: Inloggen en uitloggen
  Als bezoeker van de voetbalwebsite
  wil ik kunnen inloggen en uitloggen
  zodat de website weet wie ik ben

  Achtergrond:
    Gegeven ik ben op de voetbalwebsite

  Scenario: Inloggen met de testgebruiker
    Als ik inlog met gebruikersnaam "testuser" en wachtwoord "Voetbal123!"
    Dan ben ik ingelogd als "testuser"
    En zie ik de knop "Uitloggen"

  # Draait alleen met een zichtbare browser: npm run test:zelf
  @zelf
  Scenario: De testgebruiker wordt aangeklikt en ik druk zelf op Inloggen
    Als ik het inlogmenu open
    En ik de gebruiker "testuser" aanklik
    En ik zelf op de knop Inloggen druk
    Dan ben ik ingelogd als "testuser"

  Scenario: De testgebruiker aanklikken vult het wachtwoord in
    Als ik het inlogmenu open
    En ik de gebruiker "testuser" aanklik
    Dan is de gebruikersnaam "testuser" ingevuld
    En is het wachtwoord "Voetbal123!" ingevuld
    Als ik op de knop Inloggen druk
    Dan ben ik ingelogd als "testuser"

  Scenario: Het wachtwoord bekijken met het oogje
    Als ik gebruikersnaam "testuser" en wachtwoord "Voetbal123!" invul
    En ik op het oogje druk
    Dan zie ik het wachtwoord "Voetbal123!"
    Als ik op het oogje druk
    Dan is het wachtwoord verborgen

  Scenario: Uitloggen
    Gegeven ik ben ingelogd met gebruikersnaam "testuser" en wachtwoord "Voetbal123!"
    Als ik uitlog
    Dan ben ik uitgelogd
    En zie ik de knop "Inloggen"

  Scenario: Inloggen met een verkeerd wachtwoord
    Als ik inlog met gebruikersnaam "testuser" en wachtwoord "fout-wachtwoord"
    Dan zie ik de foutmelding "Gebruikersnaam of wachtwoord klopt niet."
    En ben ik uitgelogd

  Scenario: Ingelogd blijven na het verversen van de pagina
    Gegeven ik ben ingelogd met gebruikersnaam "testuser" en wachtwoord "Voetbal123!"
    Als ik de pagina ververs
    Dan ben ik ingelogd als "testuser"
