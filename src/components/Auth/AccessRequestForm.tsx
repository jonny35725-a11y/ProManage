import React, { useState } from 'react';
import { Shield, Send, CheckSquare, LogOut } from 'lucide-react';
import { useAccessControl } from '../../hooks/useAccessControl';
import { useAuth } from '../../hooks/useAuth';

export function AccessRequestForm() {
  const [selectedFolders, setSelectedFolders] = useState<string[]>([]);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const { requestAccess } = useAccessControl();
  const { signOut } = useAuth();

  const availableFolders = [
    'prosjekter',
    'fremdrift', 
    'ferie',
    'hms',
    'ansatte',
    'budsjett'
  ];

  const folderLabels: { [key: string]: string } = {
    'prosjekter': 'Prosjekter',
    'fremdrift': 'Fremdriftsplan',
    'ferie': 'Ferieplan',
    'hms': 'Bedrift HMS',
    'ansatte': 'Ansatte',
    'budsjett': 'Budsjett'
  };

  const folderDescriptions: { [key: string]: string } = {
    'prosjekter': 'Administrer prosjekter, dokumenter og kunde-informasjon',
    'fremdrift': 'Se fremdriftsplaner og ansatte-tildelinger',
    'ferie': 'Administrer ferieplan for ansatte',
    'hms': 'Tilgang til HMS-dokumenter og sikkerhetsprosedyrer',
    'ansatte': 'Se ansatte-informasjon og dokumenter',
    'budsjett': 'Tilgang til budsjett og økonomisk oversikt'
  };

  const toggleFolder = (folder: string) => {
    setSelectedFolders(prev =>
      prev.includes(folder)
        ? prev.filter(f => f !== folder)
        : [...prev, folder]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedFolders.length === 0) {
      alert('Velg minst én mappe du ønsker tilgang til');
      return;
    }

    setLoading(true);
    try {
      await requestAccess(selectedFolders, message.trim() || undefined);
      setSubmitted(true);
    } catch (error: any) {
      alert(error.message || 'En feil oppstod ved sending av forespørsel');
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md text-center">
          <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
            <CheckSquare className="w-8 h-8 text-green-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Forespørsel sendt!</h1>
          <p className="text-gray-600 mb-6">
            Din forespørsel om tilgang er sendt til master bruker. Du vil få tilgang når forespørselen er godkjent.
          </p>
          <button
            onClick={() => signOut()}
            className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors inline-flex items-center space-x-2"
          >
            <LogOut className="w-4 h-4" />
            <span>Logg ut</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-2xl">
        <div className="text-center mb-8">
          <div className="mx-auto w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mb-4">
            <Shield className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Be om tilgang</h1>
          <p className="text-gray-600">Velg hvilke deler av systemet du ønsker tilgang til</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Tilgjengelige mapper:</h3>
            <div className="space-y-3">
              {availableFolders.map(folder => (
                <label
                  key={folder}
                  className="flex items-start space-x-3 p-4 rounded-lg border border-gray-200 hover:bg-gray-50 cursor-pointer transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={selectedFolders.includes(folder)}
                    onChange={() => toggleFolder(folder)}
                    className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500 mt-0.5"
                  />
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{folderLabels[folder]}</p>
                    <p className="text-sm text-gray-600">{folderDescriptions[folder]}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Melding til master bruker (valgfritt)
            </label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Beskriv hvorfor du trenger tilgang til disse mappene..."
            />
          </div>

          <div className="flex space-x-3">
            <button
              type="button"
              onClick={() => signOut()}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors inline-flex items-center space-x-2"
            >
              <LogOut className="w-4 h-4" />
              <span>Logg ut</span>
            </button>
            <button
              type="submit"
              disabled={loading || selectedFolders.length === 0}
              className="flex-1 flex items-center justify-center space-x-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold py-3 px-4 rounded-lg transition-colors"
            >
              <Send className="w-5 h-5" />
              <span>
                {loading ? 'Sender forespørsel...' : `Send forespørsel (${selectedFolders.length} mapper)`}
              </span>
            </button>
          </div>
        </form>

        {selectedFolders.length > 0 && (
          <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <h4 className="font-medium text-blue-900 mb-2">Valgte mapper:</h4>
            <div className="flex flex-wrap gap-2">
              {selectedFolders.map(folder => (
                <span
                  key={folder}
                  className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs font-medium"
                >
                  {folderLabels[folder]}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}