# PWA Installasjonsveiledning

## Hva er PWA?

Progressive Web App (PWA) er en teknologi som lar nettapplikasjonen fungere som et vanlig program på din datamaskin. Den kan installeres direkte i Windows og fungere offline.

## Funksjoner

- **Offline støtte**: Arbeid uten internett, data synkroniseres automatisk når du er tilbake online
- **Installerbar**: Installer som et vanlig Windows-program
- **Rask**: Applikasjonen caches lokalt for raskere lasting
- **Automatisk synkronisering**: Endringer offline sendes til serveren når internett er tilgjengelig

## Installasjonsinstrukser for Windows

### Chrome/Edge

1. Åpne applikasjonen i Chrome eller Edge
2. Klikk på ikonet med nedovervendt pil eller tre prikker i adressefeltet
3. Velg "Installer ProManage" eller "Install app"
4. Applikasjonen vises nå som et vanlig program i Start-menyen

### Firefox

Firefox støtter ikke direkte PWA-installasjon. Bruk Chrome eller Edge for best opplevelse.

## Slik bruker du offline-funksjoner

### Når du er online

- Applikasjonen laster automatisk ned data lokalt
- Alle endringer lagres både lokalt og på serveren
- Online-status vises med grønt ikon øverst

### Når du er offline

- Offline-status vises med oransje ikon øverst
- Du kan fortsatt:
  - Se eksisterende prosjekter
  - Opprette nye prosjekter
  - Redigere prosjekter
  - Jobbe med dokumenter
- Alle endringer lagres lokalt

### Når du kommer tilbake online

- Applikasjonen oppdager automatisk internettforbindelse
- Alle offline-endringer synkroniseres automatisk til serveren
- Du får en bekreftelse når synkroniseringen er fullført

## Tekniske detaljer

### Lagring

- **IndexedDB**: Brukes for lokal datalagring
- **Service Worker**: Håndterer offline-funksjonalitet og caching
- **Automatisk synkronisering**: Background Sync API

### Datasikkerhet

- Alle data krypteres under transport
- Lokal lagring er sikret av nettleseren
- Ingen sensitive data lagres ukryptert

## Avinstallasjon

### Chrome/Edge

1. Høyreklikk på app-ikonet i Start-menyen eller oppgavelinjen
2. Velg "Avinstaller" eller "Uninstall"
3. Bekreft avinstallasjonen

Alternativt:
1. Åpne applikasjonen
2. Klikk på tre prikker i øvre høyre hjørne
3. Velg "Avinstaller ProManage"

## Feilsøking

### Offline-modus fungerer ikke

1. Sjekk at Service Worker er registrert:
   - Åpne DevTools (F12)
   - Gå til "Application" > "Service Workers"
   - Sjekk at sw.js er aktiv

2. Tøm cache og last på nytt:
   - Høyreklikk og velg "Inspiser"
   - Gå til "Application" > "Storage"
   - Klikk "Clear site data"

### Data synkroniseres ikke

1. Sjekk online-status i header
2. Åpne konsollen (F12) for feilmeldinger
3. Lukk og åpne applikasjonen på nytt

### Applikasjonen er treg

1. Tøm nettleser-cache
2. Sjekk tilgjengelig diskplass
3. Lukk andre tunge applikasjoner

## Ofte stilte spørsmål

**Q: Hvor mye lagringsplass bruker applikasjonen?**
A: Varierer basert på datamengde, typisk 10-50 MB.

**Q: Kan flere enheter bruke samme konto?**
A: Ja, data synkroniseres mellom alle enheter når online.

**Q: Hva skjer ved konflikt mellom offline og online data?**
A: Nyeste endring vinner. Tidsstempler brukes for konfliktløsning.

**Q: Kan jeg bruke applikasjonen helt uten internett?**
A: Du må først laste den online, deretter kan du bruke den offline. Første gang krever internett.
