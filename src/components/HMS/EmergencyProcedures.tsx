import React from 'react';
import { ArrowLeft, AlertTriangle, Phone, FileText, Download } from 'lucide-react';

interface EmergencyProceduresProps {
  onBack?: () => void;
}

export function EmergencyProcedures({ onBack }: EmergencyProceduresProps) {
  const handleDownload = () => {
    const element = document.getElementById('emergency-procedures-content');
    if (element) {
      window.print();
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Nødprosedyrer</h2>
          <p className="text-gray-600">Beredskapsplan for tømrer/håndtverker bedrifter</p>
        </div>

        <div className="flex items-center space-x-4">
          <button
            onClick={handleDownload}
            className="flex items-center space-x-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Skriv ut</span>
          </button>
          {onBack && (
            <button
              onClick={onBack}
              className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Tilbake</span>
            </button>
          )}
        </div>
      </div>

      <div id="emergency-procedures-content" className="space-y-6">
        <div className="bg-red-50 border-2 border-red-500 rounded-xl p-6">
          <div className="flex items-center space-x-3 mb-4">
            <AlertTriangle className="w-8 h-8 text-red-600" />
            <h3 className="text-2xl font-bold text-red-900">NØDNUMRE</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white rounded-lg p-4 border-2 border-red-300">
              <div className="flex items-center space-x-3">
                <Phone className="w-6 h-6 text-red-600" />
                <div>
                  <p className="text-sm text-gray-600">Nødnummer</p>
                  <p className="text-3xl font-bold text-red-700">112</p>
                  <p className="text-xs text-gray-500">Brann, ulykke, medisinsk nødhjelp</p>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-lg p-4 border-2 border-red-300">
              <div className="flex items-center space-x-3">
                <Phone className="w-6 h-6 text-red-600" />
                <div>
                  <p className="text-sm text-gray-600">Politi</p>
                  <p className="text-3xl font-bold text-red-700">112</p>
                  <p className="text-xs text-gray-500">Ved kriminalitet eller fare</p>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-lg p-4 border-2 border-red-300">
              <div className="flex items-center space-x-3">
                <Phone className="w-6 h-6 text-red-600" />
                <div>
                  <p className="text-sm text-gray-600">Giftinformasjonen</p>
                  <p className="text-3xl font-bold text-red-700">22 59 13 00</p>
                  <p className="text-xs text-gray-500">Ved forgiftning</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center space-x-2">
            <FileText className="w-6 h-6 text-red-600" />
            <span>1. ALVORLIG ULYKKE / SKADE</span>
          </h3>
          <div className="space-y-4">
            <div className="border-l-4 border-red-500 pl-4">
              <h4 className="font-semibold text-gray-900 mb-2">Umiddelbare tiltak:</h4>
              <ol className="list-decimal list-inside space-y-2 text-gray-700">
                <li>Stopp alt arbeid umiddelbart</li>
                <li>Sikre skadestedet - unngå ytterligere fare</li>
                <li>Ring 112 og følg instruksjoner fra operatør</li>
                <li>Gi førstehjelp hvis du er kvalifisert</li>
                <li>IKKE flytt skadde person med mindre det er umiddelbar livsfare</li>
                <li>Informer leder/verneombud</li>
                <li>Bevar skadestedet for undersøkelse</li>
              </ol>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h4 className="font-semibold text-blue-900 mb-2">Viktig informasjon til nødsentral:</h4>
              <ul className="list-disc list-inside space-y-1 text-blue-800 text-sm">
                <li>Nøyaktig adresse og veibeskrivelse</li>
                <li>Type skade/ulykke</li>
                <li>Antall skadde</li>
                <li>Hva er gjort av tiltak</li>
                <li>Ditt navn og telefonnummer</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center space-x-2">
            <FileText className="w-6 h-6 text-red-600" />
            <span>2. BRANN PÅ BYGGEPLASS</span>
          </h3>
          <div className="space-y-4">
            <div className="border-l-4 border-orange-500 pl-4">
              <h4 className="font-semibold text-gray-900 mb-2">Prosedyre:</h4>
              <ol className="list-decimal list-inside space-y-2 text-gray-700">
                <li>Varsle alle på byggeplassen - RØP "BRANN!"</li>
                <li>Ring 110 (brannvesenet)</li>
                <li>Evakuer alle fra farlig område</li>
                <li>Lukk vinduer og dører hvis mulig (begrens oksygentilførsel)</li>
                <li>Slokk kun hvis det er trygt - bruk pulverapparat</li>
                <li>IKKE sett deg selv i fare</li>
                <li>Møt opp på samlingsplass</li>
                <li>Tell opp alle - rapporter eventuelle savnede til brannvesen</li>
              </ol>
            </div>

            <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
              <h4 className="font-semibold text-orange-900 mb-2">Forebygging:</h4>
              <ul className="list-disc list-inside space-y-1 text-orange-800 text-sm">
                <li>Bruk varmearbeidsvarsel ved sveising/cutting</li>
                <li>Ha slokkeutstyr lett tilgjengelig</li>
                <li>Ryddig arbeidsplass reduserer brannfare</li>
                <li>Korrekt oppbevaring av brennbare væsker</li>
                <li>Kontroller varmt arbeid etter endt jobb</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center space-x-2">
            <FileText className="w-6 h-6 text-red-600" />
            <span>3. FALL FRA HØYDE</span>
          </h3>
          <div className="space-y-4">
            <div className="border-l-4 border-yellow-500 pl-4">
              <h4 className="font-semibold text-gray-900 mb-2">Ved fallulykke:</h4>
              <ol className="list-decimal list-inside space-y-2 text-gray-700">
                <li>Ring 112 umiddelbart</li>
                <li>IKKE flytt den skadde</li>
                <li>Hold personen varm med tøy/tepper</li>
                <li>Berolig og snakk med personen</li>
                <li>Hvis personen er bevisstløs - sjekk pust</li>
                <li>Gi førstehjelp kun hvis kvalifisert</li>
                <li>Vent på ambulanse</li>
              </ol>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <h4 className="font-semibold text-yellow-900 mb-2">Fallsikring - obligatorisk over 2 meter:</h4>
              <ul className="list-disc list-inside space-y-1 text-yellow-800 text-sm">
                <li>Bruk godkjent fallsikringsutstyr</li>
                <li>Kontroller utstyret før bruk</li>
                <li>Korrekt festepunkt - minimum 15 kN</li>
                <li>Sele skal sitte tett og behagelig</li>
                <li>Alltid to mann ved arbeid i høyden</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center space-x-2">
            <FileText className="w-6 h-6 text-red-600" />
            <span>4. ELEKTRISK STØT</span>
          </h3>
          <div className="space-y-4">
            <div className="border-l-4 border-blue-500 pl-4">
              <h4 className="font-semibold text-gray-900 mb-2">Umiddelbar handling:</h4>
              <ol className="list-decimal list-inside space-y-2 text-gray-700">
                <li>IKKE rør personen før strømmen er brutt</li>
                <li>Bryt strømmen - slå av sikring/hovedbryter</li>
                <li>Ring 112</li>
                <li>Start førstehjelp hvis nødvendig og kvalifisert</li>
                <li>HLR kan være nødvendig ved hjertestans</li>
                <li>Hold personen varm</li>
              </ol>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h4 className="font-semibold text-blue-900 mb-2">Forebygging:</h4>
              <ul className="list-disc list-inside space-y-1 text-blue-800 text-sm">
                <li>Kun autorisert elektrikere utfører elektrisk arbeid</li>
                <li>Sjekk verktøy og ledninger før bruk</li>
                <li>Bruk jordfeilbryter (FI-bryter)</li>
                <li>Hold elektrisk utstyr vekk fra vann</li>
                <li>Meld defekt utstyr umiddelbart</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center space-x-2">
            <FileText className="w-6 h-6 text-red-600" />
            <span>5. KJEMIKALIEUTSLIPP / FORGIFTNING</span>
          </h3>
          <div className="space-y-4">
            <div className="border-l-4 border-purple-500 pl-4">
              <h4 className="font-semibold text-gray-900 mb-2">Ved eksponering:</h4>
              <ol className="list-decimal list-inside space-y-2 text-gray-700">
                <li>Fjern personen fra eksponering</li>
                <li>Ring Giftinformasjonen: 22 59 13 00</li>
                <li>Ring 112 ved alvorlig forgiftning</li>
                <li>Ha produktets sikkerhetsdatablad tilgjengelig</li>
                <li>Ved hudkontakt - skyll grundig med vann i 15 min</li>
                <li>Ved øyekontakt - skyll med vann i 15 min, hold øyelokk åpent</li>
                <li>Ved innånding - frisk luft, hvile</li>
                <li>IKKE framkall brekning uten instruks</li>
              </ol>
            </div>

            <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
              <h4 className="font-semibold text-purple-900 mb-2">Krav til kjemikaliehåndtering:</h4>
              <ul className="list-disc list-inside space-y-1 text-purple-800 text-sm">
                <li>Les sikkerhetsdatablad før bruk</li>
                <li>Bruk riktig verneutstyr</li>
                <li>God ventilasjon ved bruk</li>
                <li>Korrekt merking og oppbevaring</li>
                <li>Øyeskyllestasjon tilgjengelig</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center space-x-2">
            <FileText className="w-6 h-6 text-red-600" />
            <span>6. VERKTØY / MASKINSKADE</span>
          </h3>
          <div className="space-y-4">
            <div className="border-l-4 border-green-500 pl-4">
              <h4 className="font-semibold text-gray-900 mb-2">Ved skade fra verktøy:</h4>
              <ol className="list-decimal list-inside space-y-2 text-gray-700">
                <li>Stopp maskinen umiddelbart</li>
                <li>Ring 112 ved alvorlig skade</li>
                <li>Ved kraftig blødning - trykk hardt på såret med ren klut</li>
                <li>Løft skadet kroppsdel over hjertehøyde hvis mulig</li>
                <li>IKKE fjern store gjenstander fra sår</li>
                <li>Hold personen varm - forebygg sjokk</li>
                <li>Ved amputasjon - ta vare på avskåret del (pakk i ren klut, plast, is)</li>
              </ol>
            </div>

            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <h4 className="font-semibold text-green-900 mb-2">Sikker bruk av verktøy:</h4>
              <ul className="list-disc list-inside space-y-1 text-green-800 text-sm">
                <li>Opplæring før bruk av nytt verktøy</li>
                <li>Bruk riktig verktøy til jobben</li>
                <li>Kontroller verktøy før bruk</li>
                <li>Bruk verneutstyr (briller, hansker, hørselvern)</li>
                <li>Aldri omgå sikkerhetsfunksjoner</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4">FØRSTEHJELP</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="border border-gray-300 rounded-lg p-4">
              <h4 className="font-semibold text-gray-900 mb-2">Lokasjon førstehjelps-utstyr:</h4>
              <ul className="list-disc list-inside space-y-1 text-gray-700 text-sm">
                <li>Hovedførstehjelpsveske: [FYLL INN LOKASJON]</li>
                <li>Ekstra førstehjelpsveske: [FYLL INN LOKASJON]</li>
                <li>Øyeskylleflaske: [FYLL INN LOKASJON]</li>
                <li>Brannslukker: [FYLL INN LOKASJON]</li>
              </ul>
            </div>

            <div className="border border-gray-300 rounded-lg p-4">
              <h4 className="font-semibold text-gray-900 mb-2">Førstehjelps-sertifiserte:</h4>
              <ul className="list-disc list-inside space-y-1 text-gray-700 text-sm">
                <li>[NAVN] - Tlf: [NUMMER]</li>
                <li>[NAVN] - Tlf: [NUMMER]</li>
                <li>[NAVN] - Tlf: [NUMMER]</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4">VIKTIGE KONTAKTER</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <div className="border-b border-gray-200 pb-2">
                <p className="text-sm text-gray-600">Daglig leder</p>
                <p className="font-medium text-gray-900">[NAVN]</p>
                <p className="text-sm text-gray-600">Tlf: [NUMMER]</p>
              </div>
              <div className="border-b border-gray-200 pb-2">
                <p className="text-sm text-gray-600">Verneombud</p>
                <p className="font-medium text-gray-900">[NAVN]</p>
                <p className="text-sm text-gray-600">Tlf: [NUMMER]</p>
              </div>
              <div className="border-b border-gray-200 pb-2">
                <p className="text-sm text-gray-600">Bedriftshelsetjeneste</p>
                <p className="font-medium text-gray-900">[NAVN PÅ BHT]</p>
                <p className="text-sm text-gray-600">Tlf: [NUMMER]</p>
              </div>
            </div>
            <div className="space-y-3">
              <div className="border-b border-gray-200 pb-2">
                <p className="text-sm text-gray-600">Legevakt</p>
                <p className="font-medium text-gray-900">116 117</p>
              </div>
              <div className="border-b border-gray-200 pb-2">
                <p className="text-sm text-gray-600">Arbeidstilsynet</p>
                <p className="font-medium text-gray-900">815 48 222</p>
              </div>
              <div className="border-b border-gray-200 pb-2">
                <p className="text-sm text-gray-600">NAV Yrkesskade</p>
                <p className="font-medium text-gray-900">55 55 33 33</p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-gray-100 border-2 border-gray-400 rounded-xl p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4">ETTER EN ULYKKE</h3>
          <div className="space-y-3">
            <div className="bg-white rounded-lg p-4">
              <h4 className="font-semibold text-gray-900 mb-2">Rapportering:</h4>
              <ol className="list-decimal list-inside space-y-1 text-gray-700 text-sm">
                <li>Fyll ut avviksskjema innen 24 timer</li>
                <li>Alvorlig ulykke skal meldes til Arbeidstilsynet</li>
                <li>Informer forsikringsselskap</li>
                <li>Meld yrkesskade til NAV</li>
              </ol>
            </div>

            <div className="bg-white rounded-lg p-4">
              <h4 className="font-semibold text-gray-900 mb-2">Undersøkelse:</h4>
              <ul className="list-disc list-inside space-y-1 text-gray-700 text-sm">
                <li>Gjennomfør gransking av hendelse</li>
                <li>Identifiser årsaker</li>
                <li>Gjennomfør korrigerende tiltak</li>
                <li>Informer alle ansatte om læringspunkter</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8 bg-blue-50 border border-blue-200 rounded-xl p-6">
        <p className="text-sm text-blue-900">
          <strong>Viktig:</strong> Dette dokumentet skal være lett tilgjengelig på alle byggeplasser og arbeidsområder.
          Det skal gjennomgås med alle ansatte og oppdateres regelmessig. Kontaktinformasjon må fylles ut og holdes
          oppdatert.
        </p>
        <p className="text-sm text-blue-800 mt-2">
          Sist oppdatert: {new Date().toLocaleDateString('no-NO')}
        </p>
      </div>
    </div>
  );
}
