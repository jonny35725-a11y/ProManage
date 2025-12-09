import React, { useState, useEffect } from 'react';
import { Plus, ArrowLeft, Calendar, User, FileText, Save, Trash2, Download } from 'lucide-react';
import { useMedarbeidersamtaler } from '../../hooks/useMedarbeidersamtaler';
import { supabase } from '../../lib/supabase';
import { downloadAsPDF, generateMedarbeidersamtaleHTML } from '../../utils/downloadUtils';

interface MedarbeidersamtaleTemplateProps {
  employeeName: string;
  onBack: () => void;
}

export function MedarbeidersamtaleTemplate({ employeeName, onBack }: MedarbeidersamtaleTemplateProps) {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [employeeId, setEmployeeId] = useState<string | undefined>(undefined);
  const { meetings, loading, error, createMeeting, deleteMeeting } = useMedarbeidersamtaler(employeeId);

  useEffect(() => {
    const fetchEmployeeId = async () => {
      try {
        const { data, error } = await supabase
          .from('employees')
          .select('id')
          .eq('name', employeeName)
          .maybeSingle();

        if (error) throw error;
        if (data) {
          setEmployeeId(data.id);
        }
      } catch (err) {
        console.error('Error fetching employee:', err);
      }
    };

    fetchEmployeeId();
  }, [employeeName]);

  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    period: '',
    goals: '',
    achievements: '',
    challenges: '',
    development: '',
    feedback: '',
    nextSteps: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!employeeId) {
      alert('Kunne ikke finne ansatt-ID');
      return;
    }

    const result = await createMeeting({
      employee_id: employeeId,
      ...formData
    });

    if (result.success) {
      setShowCreateForm(false);
      setFormData({
        date: new Date().toISOString().split('T')[0],
        period: '',
        goals: '',
        achievements: '',
        challenges: '',
        development: '',
        feedback: '',
        nextSteps: ''
      });
    } else {
      alert(`Kunne ikke lagre samtale: ${result.error}`);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleDelete = async (meetingId: string) => {
    if (window.confirm('Er du sikker på at du vil slette denne samtalen?')) {
      const result = await deleteMeeting(meetingId);
      if (!result.success) {
        alert(`Kunne ikke slette samtale: ${result.error}`);
      }
    }
  };

  if (showCreateForm) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Ny medarbeidersamtale</h2>
            <p className="text-gray-600">{employeeName}</p>
          </div>
          
          <button
            onClick={() => setShowCreateForm(false)}
            className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Tilbake</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Dato for samtale
              </label>
              <input
                type="date"
                value={formData.date}
                onChange={(e) => handleInputChange('date', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Periode
              </label>
              <input
                type="text"
                value={formData.period}
                onChange={(e) => handleInputChange('period', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="f.eks. Q1 2024"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Mål for perioden
            </label>
            <textarea
              value={formData.goals}
              onChange={(e) => handleInputChange('goals', e.target.value)}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Beskriv målene som ble satt for denne perioden..."
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Oppnådde resultater
            </label>
            <textarea
              value={formData.achievements}
              onChange={(e) => handleInputChange('achievements', e.target.value)}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Beskriv hva som ble oppnådd i perioden..."
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Utfordringer
            </label>
            <textarea
              value={formData.challenges}
              onChange={(e) => handleInputChange('challenges', e.target.value)}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Beskriv utfordringer som ble møtt..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Utviklingsområder
            </label>
            <textarea
              value={formData.development}
              onChange={(e) => handleInputChange('development', e.target.value)}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Beskriv områder for utvikling og læring..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tilbakemelding fra leder
            </label>
            <textarea
              value={formData.feedback}
              onChange={(e) => handleInputChange('feedback', e.target.value)}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Lederens tilbakemelding og vurdering..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Neste steg
            </label>
            <textarea
              value={formData.nextSteps}
              onChange={(e) => handleInputChange('nextSteps', e.target.value)}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Planlagte tiltak og oppfølging..."
            />
          </div>

          <div className="flex space-x-3 pt-4">
            <button
              type="button"
              onClick={() => setShowCreateForm(false)}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Avbryt
            </button>
            <button
              type="submit"
              className="flex-1 flex items-center justify-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Save className="w-4 h-4" />
              <span>Lagre samtale</span>
            </button>
          </div>
        </form>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center py-12">
          <p className="text-gray-500">Laster medarbeidersamtaler...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center py-12 text-red-600">
          <p>Feil ved lasting av medarbeidersamtaler: {error}</p>
          <button
            onClick={onBack}
            className="mt-4 text-gray-600 hover:text-gray-900"
          >
            Tilbake
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Medarbeidersamtaler</h2>
          <p className="text-gray-600">{employeeName}</p>
          <p className="text-sm text-gray-500 mt-1">
            {meetings.length} {meetings.length === 1 ? 'samtale' : 'samtaler'}
          </p>
        </div>

        <div className="flex items-center space-x-4">
          <button
            onClick={() => setShowCreateForm(true)}
            className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
            disabled={!employeeId}
          >
            <Plus className="w-4 h-4" />
            <span>Ny samtale</span>
          </button>

          <button
            onClick={onBack}
            className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Tilbake</span>
          </button>
        </div>
      </div>

      {meetings.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-xl border-2 border-dashed border-gray-300">
          <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500 text-lg mb-2">Ingen medarbeidersamtaler ennå</p>
          <p className="text-gray-400 text-sm mb-4">Opprett den første medarbeidersamtalen</p>
          <button
            onClick={() => setShowCreateForm(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition-colors"
          >
            Opprett samtale
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {meetings.map((meeting) => (
            <div
              key={meeting.id}
              className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    <User className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">
                      Medarbeidersamtale - {meeting.period}
                    </h3>
                    <div className="flex items-center space-x-4 text-sm text-gray-500 mt-1">
                      <div className="flex items-center space-x-1">
                        <Calendar className="w-4 h-4" />
                        <span>{new Date(meeting.date).toLocaleDateString('no-NO')}</span>
                      </div>
                      <span>Opprettet: {new Date(meeting.createdAt).toLocaleDateString('no-NO')}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => downloadAsPDF(generateMedarbeidersamtaleHTML(meeting, employeeName), `Medarbeidersamtale_${employeeName.replace(/[^a-zA-Z0-9]/g, '_')}_${meeting.period.replace(/[^a-zA-Z0-9]/g, '_')}`)}
                    className="p-2 text-gray-400 hover:text-blue-600 rounded-lg transition-colors"
                    title="Last ned som PDF"
                  >
                    <Download className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => handleDelete(meeting.id)}
                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    title="Slett samtale"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Mål for perioden</h4>
                  <p className="text-gray-600 text-sm">{meeting.goals}</p>
                </div>
                
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Oppnådde resultater</h4>
                  <p className="text-gray-600 text-sm">{meeting.achievements}</p>
                </div>
                
                {meeting.challenges && (
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Utfordringer</h4>
                    <p className="text-gray-600 text-sm">{meeting.challenges}</p>
                  </div>
                )}
                
                {meeting.development && (
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Utviklingsområder</h4>
                    <p className="text-gray-600 text-sm">{meeting.development}</p>
                  </div>
                )}
                
                {meeting.feedback && (
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Tilbakemelding fra leder</h4>
                    <p className="text-gray-600 text-sm">{meeting.feedback}</p>
                  </div>
                )}
                
                {meeting.nextSteps && (
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Neste steg</h4>
                    <p className="text-gray-600 text-sm">{meeting.nextSteps}</p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}