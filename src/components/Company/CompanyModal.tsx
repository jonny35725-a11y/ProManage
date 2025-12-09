import React, { useState } from 'react';
import { X, Building, Plus, Users, Info, Copy, Check } from 'lucide-react';
import { useCompany } from '../../hooks/useCompany';
import { useMasterUser } from '../../hooks/useMasterUser';

interface CompanyModalProps {
  onClose: () => void;
}

export function CompanyModal({ onClose }: CompanyModalProps) {
  const [activeTab, setActiveTab] = useState<'info' | 'create' | 'join' | 'master'>('info');
  const [companyName, setCompanyName] = useState('');
  const [companyId, setCompanyId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const { createCompany, joinCompany, company, userProfile } = useCompany();
  const { isMasterUser, becomeMasterUser } = useMasterUser();

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCreateCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName.trim()) return;

    setLoading(true);
    setError('');

    try {
      await createCompany(companyName.trim());
      onClose();
    } catch (err: any) {
      setError(err.message || 'En feil oppstod ved opprettelse av bedrift');
    } finally {
      setLoading(false);
    }
  };

  const handleJoinCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyId.trim()) return;

    setLoading(true);
    setError('');

    try {
      await joinCompany(companyId.trim());
      onClose();
    } catch (err: any) {
      setError(err.message || 'En feil oppstod ved tilkobling til bedrift');
    } finally {
      setLoading(false);
    }
  };

  const handleBecomeMasterUser = async () => {
    setLoading(true);
    setError('');

    try {
      await becomeMasterUser();
      onClose();
    } catch (err: any) {
      setError(err.message || 'En feil oppstod ved opprettelse av master bruker');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl p-6 w-full max-w-md">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-semibold text-gray-900">Bedriftsinformasjon</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex space-x-1 mb-6 bg-gray-100 rounded-lg p-1 text-xs">
          <button
            onClick={() => setActiveTab('info')}
            className={`flex-1 flex items-center justify-center space-x-1 py-2 px-2 rounded-md text-xs font-medium transition-colors ${
              activeTab === 'info'
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Info className="w-4 h-4" />
            <span>Info</span>
          </button>
          <button
            onClick={() => setActiveTab('create')}
            className={`flex-1 flex items-center justify-center space-x-1 py-2 px-2 rounded-md text-xs font-medium transition-colors ${
              activeTab === 'create'
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Plus className="w-4 h-4" />
            <span>Opprett</span>
          </button>
          <button
            onClick={() => setActiveTab('join')}
            className={`flex-1 flex items-center justify-center space-x-1 py-2 px-2 rounded-md text-xs font-medium transition-colors ${
              activeTab === 'join'
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Bli med</span>
          </button>
          <button
            onClick={() => setActiveTab('master')}
            className={`flex-1 flex items-center justify-center space-x-1 py-2 px-2 rounded-md text-xs font-medium transition-colors ${
              activeTab === 'master'
                ? 'bg-white text-green-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Building className="w-4 h-4" />
            <span>Master</span>
          </button>
        </div>

        {/* Info Tab */}
        {activeTab === 'info' && (
          <div className="space-y-4">
            {company ? (
              <div>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                  <div className="flex items-start space-x-3">
                    <div className="bg-blue-100 rounded-lg p-2">
                      <Building className="w-6 h-6 text-blue-600" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-900 mb-1">{company.name}</h4>
                      <p className="text-sm text-gray-600">
                        Din rolle: <span className="font-medium text-gray-900">{userProfile?.role || 'member'}</span>
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Bedriftskode
                    </label>
                    <div className="flex items-center space-x-2">
                      <input
                        type="text"
                        value={company.company_code || 'Genererer...'}
                        readOnly
                        className="flex-1 px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-xl font-mono font-semibold text-gray-900 tracking-wider text-center"
                      />
                      {company.company_code && (
                        <button
                          type="button"
                          onClick={() => copyToClipboard(company.company_code!)}
                          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors flex items-center space-x-2"
                        >
                          {copied ? (
                            <>
                              <Check className="w-4 h-4" />
                              <span>Kopiert</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-4 h-4" />
                              <span>Kopier</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      Del denne 8-sifrede koden med andre som skal bli med i bedriften
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <div className="mx-auto w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                  <Building className="w-8 h-8 text-gray-400" />
                </div>
                <h4 className="text-lg font-semibold text-gray-900 mb-2">Ingen bedrift</h4>
                <p className="text-gray-600 mb-4">
                  Du er ikke tilknyttet en bedrift ennå.
                </p>
                <div className="flex flex-col space-y-2">
                  <button
                    onClick={() => setActiveTab('create')}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
                  >
                    Opprett ny bedrift
                  </button>
                  <button
                    onClick={() => setActiveTab('join')}
                    className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-2 px-4 rounded-lg transition-colors"
                  >
                    Bli med i bedrift
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Create Company Tab */}
        {activeTab === 'create' && (
          <form onSubmit={handleCreateCompany} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Bedriftsnavn
              </label>
              <div className="relative">
                <Building className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Skriv inn bedriftsnavn"
                  required
                />
              </div>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-red-700 text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold py-3 px-4 rounded-lg transition-colors"
            >
              {loading ? 'Oppretter...' : 'Opprett bedrift'}
            </button>
          </form>
        )}

        {/* Master User Tab */}
        {activeTab === 'master' && (
          <div className="space-y-4">
            <div className="text-center">
              <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                <Building className="w-8 h-8 text-green-600" />
              </div>
              <h4 className="text-lg font-semibold text-gray-900 mb-2">Master bruker</h4>

              {isMasterUser ? (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <p className="text-green-800 font-medium mb-2">✓ Du er allerede master bruker</p>
                  <p className="text-green-600 text-sm">
                    Du har full tilgang til å administrere brukere og tilganger i systemet.
                  </p>
                </div>
              ) : (
                <div>
                  <p className="text-gray-600 mb-4">
                    Som master bruker kan du administrere andre brukere og kontrollere tilganger til systemet.
                  </p>

                  {error && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-red-700 text-sm mb-4">
                      {error}
                    </div>
                  )}

                  <button
                    onClick={handleBecomeMasterUser}
                    disabled={loading}
                    className="w-full bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white font-semibold py-3 px-4 rounded-lg transition-colors"
                  >
                    {loading ? 'Oppretter...' : 'Bli master bruker'}
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
        {/* Join Company Tab */}
        {activeTab === 'join' && (
          <form onSubmit={handleJoinCompany} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Bedriftskode
              </label>
              <div className="relative">
                <Building className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  value={companyId}
                  onChange={(e) => setCompanyId(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-center font-mono text-lg tracking-wider"
                  placeholder="12345678"
                  maxLength={8}
                  pattern="\d{8}"
                  required
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Be bedriftseieren om den 8-sifrede bedriftskoden
              </p>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-red-700 text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold py-3 px-4 rounded-lg transition-colors"
            >
              {loading ? 'Kobler til...' : 'Bli med i bedrift'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}