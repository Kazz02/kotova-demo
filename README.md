# Kotova Työnjohto – minidemo

Selaimessa toimiva demo siivousyrityksen päivittäiseen työnjohtoon ja äkillisten sairastapausten hallintaan. Ei backendiä eikä kirjautumista, ja data on täysin kuvitteellista.

## Käynnistys
```bash
npm install
npm run dev      # kehityspalvelin
npm test         # Vitest-yksikkötestit
npm run build    # tyyppitarkistus + tuotantoversio (base './', sopii Vercel/Netlify/GitHub Pages)
```

## Ratkaistu ongelma
Työnjohdon kriittisin hetki on aamu: kun siivooja sairastuu, hänen 3–4 käyntiään pitää jakaa uudelleen rikkomatta aikatauluja, siirtymäaikoja, työaikarajoja tai asiakasrajoitteita (lemmikit, avaimet, osaaminen). Demo tekee tämän yhdellä klikkauksella ja perustelee jokaisen suosituksen.

## Tekniset ja tuotevalinnat
- **Logiikka erillään käyttöliittymästä:** `src/domain/schedulingEngine.ts` sisältää puhtaat, deterministiset funktiot, joten sääntöjä voi testata ilman Reactia.
- **Kovat esteet ja pisteytys:** päällekkäisyys (siirtymäaika mukaan lukien), lemmikkiallergia ja yli tunnin vuoron ylitys estävät valinnan. Muut tekijät muuttavat pisteitä (lähtötaso 70, rajaus 0–100): siirtymä, avain hallussa, osaaminen, ylityö ja vapaa työaika. Käyttöliittymä näyttää syyt, varoitukset ja vahvuudet.
- **Tila:** `useReducer` + `localStorage`; "Palauta demo-data" tyhjentää tallennuksen. Esitäytetty tiistai-data mahdollistaa heti testauksen.
- **Siivoojan mobiilinäkymä:** keikan kuittaus päivittyy heti työnjohtajan näkymään ja lokiin.

## Testaus
Vitest kattaa suoran päällekkäisyyden, siirtymäaikakonfliktin, lemmikkiallergian, pisteytysjärjestyksen, ylityövaroituksen, puuttuvan osaamisen ja SMS-luonnoksen. Manuaalipolut: (1) jaa avoin keikka Helmi Rantaselle, (2) ilmoita Aino Virtanen sairaaksi ja jaa hänen keikkansa, (3) kuittaa keikka mobiilinäkymässä.

## Rajaukset ja jatkokehitys
Yksi päivä ja kiinteät siirtymäajat (ei karttarajapintaa tai reittioptimointia). TES-säännöt, oikea tekstiviestirajapinta ja taustajärjestelmäintegraatio puuttuvat. Aikajanalla ei ole vedä-ja-pudota-muokkausta.
