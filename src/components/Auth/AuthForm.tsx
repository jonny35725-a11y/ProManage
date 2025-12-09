import React, { useState } from 'react';
import { Building, Mail, Lock } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useMasterUser } from '../../hooks/useMasterUser';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';

export function AuthForm() {
  const [isLogin, setIsLogin] = useState(true);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showMasterUserSetup, setShowMasterUserSetup] = useState(false);

  const { signIn, signUp, resetPassword } = useAuth();
  const { becomeMasterUser } = useMasterUser();

  // Check if Supabase is configured
  if (!isSupabaseConfigured()) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md text-center">
          <div className="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
            <Building className="w-8 h-8 text-red-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Supabase ikke konfigurert</h1>
          <p className="text-gray-600 mb-4">
            For å bruke ProManage må du først koble til Supabase.
          </p>
          <p className="text-sm text-gray-500">
            Klikk på innstillinger-ikonet øverst i forhåndsvisningen og velg "Supabase" for å koble til databasen.
          </p>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      if (showForgotPassword) {
        const { error } = await resetPassword(email);
        if (error) {
          setError(error.message);
        } else {
          setSuccess('Tilbakestillingslenke sendt! Sjekk e-posten din.');
        }
      } else {
        const { error } = isLogin
          ? await signIn(email, password)
          : await signUp(email, password);

        if (error) {
          if (error.message.includes('Invalid login credentials')) {
            setError('Ugyldig e-post eller passord');
          } else if (error.message.includes('User already registered')) {
            setError('En bruker med denne e-postadressen eksisterer allerede');
          } else {
            setError(error.message);
          }
        } else if (!isLogin) {
          await checkAndSetupMasterUser();
        }
      }
    } catch (err) {
      setError('En uventet feil oppstod');
    } finally {
      setLoading(false);
    }
  };

  const checkAndSetupMasterUser = async () => {
    try {
      const { data: existingMasters } = await supabase
        .from('users')
        .select('id')
        .eq('is_master', true);

      if (!existingMasters || existingMasters.length === 0) {
        await becomeMasterUser();
      } else {
        setShowMasterUserSetup(true);
      }
    } catch (err) {
      console.error('Error checking master users:', err);
      setShowMasterUserSetup(true);
    }
  };

  const handleBecomeMasterUser = async () => {
    setLoading(true);
    try {
      await becomeMasterUser();
      setShowMasterUserSetup(false);
    } catch (err: any) {
      setError(err.message || 'En feil oppstod ved opprettelse av master bruker');
    } finally {
      setLoading(false);
    }
  };

  if (showMasterUserSetup) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md text-center">
          <div className="mx-auto w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mb-4">
            <Building className="w-8 h-8 text-purple-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Bli master bruker</h1>
          <p className="text-gray-600 mb-6">
            Som master bruker kan du opprette og administrere andre brukere i systemet.
          </p>
          
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-red-700 text-sm mb-4">
              {error}
            </div>
          )}
          
          <div className="flex space-x-3">
            <button
              onClick={() => setShowMasterUserSetup(false)}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Hopp over
            </button>
            <button
              onClick={handleBecomeMasterUser}
              disabled={loading}
              className="flex-1 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:bg-purple-400 transition-colors"
            >
              {loading ? 'Oppretter...' : 'Bli master bruker'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <div className="mx-auto w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mb-4">
            <Building className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">ProManage</h1>
          <p className="text-gray-600">
            {showForgotPassword ? 'Tilbakestill passord' : 'Professional Project Management'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              E-postadresse
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="din@email.no"
                pattern="[a-zA-Z0-9._%+\-æøåÆØÅ]+@[a-zA-Z0-9.\-æøåÆØÅ]+\.[a-zA-Z]{2,}"
                title="Vennligst oppgi en gyldig e-postadresse (norske tegn er tillatt)"
                required
              />
            </div>
          </div>

          {!showForgotPassword && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Passord
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-red-700 text-sm">
              {error}
            </div>
          )}

          {success && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-3 text-green-700 text-sm">
              {success}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold py-3 px-4 rounded-lg transition-colors"
          >
            {loading ? 'Laster...' : (showForgotPassword ? 'Send tilbakestillingslenke' : (isLogin ? 'Logg inn' : 'Opprett konto'))}
          </button>
        </form>

        <div className="mt-6 text-center space-y-2">
          {isLogin && !showForgotPassword && (
            <button
              type="button"
              onClick={() => setShowForgotPassword(true)}
              className="text-blue-600 hover:text-blue-700 text-sm"
            >
              Glemt passord?
            </button>
          )}

          <div>
            <button
              type="button"
              onClick={() => {
                setShowForgotPassword(false);
                setIsLogin(!isLogin);
                setError('');
                setSuccess('');
              }}
              className="text-blue-600 hover:text-blue-700 font-medium"
            >
              {showForgotPassword ? 'Tilbake til innlogging' : (isLogin ? 'Trenger du en konto? Opprett en her' : 'Har du allerede konto? Logg inn')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}