import React, { useState, useEffect } from 'react';
import { ArrowLeft, Plus, AlertTriangle, Save, Eye, Trash2, Download } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { downloadAsPDF, generateROSHTML } from '../../utils/downloadUtils';

interface ROSData {
  id: string;
  title: string;
  location: string;
  date: string;
  responsible: string;
  participants: string[];
  workDescription: string;
  hazards: Array<{
    id: string;
    hazard: string;
    probability: 'low' | 'medium' | 'high';
    consequence: 'low' | 'medium' | 'high';
    risk: 'low' | 'medium' | 'high';
    measures: string;
    residualRisk: 'low' | 'medium' | 'high';
  }>;
  createdAt: string;
}

interface ROSTemplateProps {
  onBack: () => void;
  projectId?: string;
}

export function ROSTemplate({ onBack, projectId }: ROSTemplateProps) {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [rosList, setRosList] = useState<ROSData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadROSDocuments();
  }, []);

  const loadROSDocuments = async () => {
    try {
      let query = supabase
        .from('documents')
        .select('*')
        .eq('folder_name', 'hms-risikovurderinger');

      if (projectId) {
        query = query.eq('project_id', projectId);
      }

      const { data, error } = await query.order('created_at', { ascending: false });

      if (error) throw error;

      const rosData: ROSData[] = [];
      for (const doc of data || []) {
        try {
          const { data: fileData, error: downloadError } = await supabase.storage
            .from('project-documents')
            .download(doc.storage_path);

          if (downloadError) throw downloadError;

          const text = await fileData.text();
          const rosDoc = JSON.parse(text);
          rosData.push({ ...rosDoc, id: doc.id });
        } catch (err) {
          console.error('Error loading ROS document:', err);
        }
      }

      setRosList(rosData);
    } catch (error) {
      console.error('Error loading ROS documents:', error);
    } finally {
      setLoading(false);
    }
  };

  const [formData, setFormData] = useState({
    title: '',
    location: '',
    date: new Date().toISOString().split('T')[0],
    responsible: '',
    participants: [''],
    workDescription: '',
    hazards: [{ 
      id: '1', 
      hazard: '', 
      probability: 'medium' as const, 
      consequence: 'medium' as const,
      risk: 'medium' as const,
      measures: '',
      residualRisk: 'low' as const
    }]
  });

  const calculateRisk = (probability: string, consequence: string): 'low' | 'medium' | 'high' => {
    const riskMatrix: { [key: string]: { [key: string]: 'low' | 'medium' | 'high' } } = {
      low: { low: 'low', medium: 'low', high: 'medium' },
      medium: { low: 'low', medium: 'medium', high: 'high' },
      high: { low: 'medium', medium: 'high', high: 'high' }
    };
    return riskMatrix[probability]?.[consequence] || 'medium';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const newROS: ROSData = {
        id: Date.now().toString(),
        ...formData,
        participants: formData.participants.filter(p => p.trim() !== ''),
        hazards: formData.hazards.map(h => ({
          ...h,
          risk: calculateRisk(h.probability, h.consequence)
        })),
        createdAt: new Date().toISOString()
      };

      const jsonBlob = new Blob([JSON.stringify(newROS, null, 2)], { type: 'application/json' });
      const fileName = `ROS_${newROS.title.replace(/[^a-zA-Z0-9]/g, '_')}_${Date.now()}.json`;
      const filePath = `hms/hms-risikovurderinger/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('project-documents')
        .upload(filePath, jsonBlob);

      if (uploadError) throw uploadError;

      // If projectId exists, save BOTH to project and company HMS
      if (projectId) {
        // Save to project HMS
        const { error: projectDbError } = await supabase
          .from('documents')
          .insert({
            project_id: projectId,
            user_id: user.id,
            file_name: fileName,
            file_path: filePath,
            storage_path: filePath,
            file_type: 'json',
            file_size: jsonBlob.size,
            folder_name: 'hms-risikovurderinger'
          });

        if (projectDbError) {
          await supabase.storage.from('project-documents').remove([filePath]);
          throw projectDbError;
        }

        // Also save to company HMS (duplicate with project_id = null)
        const companyFileName = `ROS_Company_${newROS.title.replace(/[^a-zA-Z0-9]/g, '_')}_${Date.now()}.json`;
        const companyFilePath = `hms/hms-risikovurderinger/${companyFileName}`;

        const { error: companyUploadError } = await supabase.storage
          .from('project-documents')
          .upload(companyFilePath, jsonBlob);

        if (!companyUploadError) {
          await supabase
            .from('documents')
            .insert({
              project_id: null,
              user_id: user.id,
              file_name: companyFileName,
              file_path: companyFilePath,
              storage_path: companyFilePath,
              file_type: 'json',
              file_size: jsonBlob.size,
              folder_name: 'hms-risikovurderinger'
            });
        }
      } else {
        // Save only to company HMS
        const { error: dbError } = await supabase
          .from('documents')
          .insert({
            project_id: null,
            user_id: user.id,
            file_name: fileName,
            file_path: filePath,
            storage_path: filePath,
            file_type: 'json',
            file_size: jsonBlob.size,
            folder_name: 'hms-risikovurderinger'
          });

        if (dbError) {
          await supabase.storage.from('project-documents').remove([filePath]);
          throw dbError;
        }
      }

      await loadROSDocuments();
      setShowCreateForm(false);
      setFormData({
        title: '',
        location: '',
        date: new Date().toISOString().split('T')[0],
        responsible: '',
        participants: [''],
        workDescription: '',
        hazards: [{
          id: '1',
          hazard: '',
          probability: 'medium',
          consequence: 'medium',
          risk: 'medium',
          measures: '',
          residualRisk: 'low'
        }]
      });
    } catch (error) {
      console.error('Error saving ROS:', error);
      alert('Feil ved lagring av risikovurdering. Prøv igjen.');
    }
  };

  const addParticipant = () => {
    setFormData(prev => ({
      ...prev,
      participants: [...prev.participants, '']
    }));
  };

  const updateParticipant = (index: number, value: string) => {
    setFormData(prev => ({
      ...prev,
      participants: prev.participants.map((p, i) => i === index ? value : p)
    }));
  };

  const addHazard = () => {
    setFormData(prev => ({
      ...prev,
      hazards: [...prev.hazards, { 
        id: Date.now().toString(), 
        hazard: '', 
        probability: 'medium', 
        consequence: 'medium',
        risk: 'medium',
        measures: '',
        residualRisk: 'low'
      }]
    }));
  };

  const updateHazard = (index: number, field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      hazards: prev.hazards.map((h, i) => {
        if (i === index) {
          const updated = { ...h, [field]: value };
          if (field === 'probability' || field === 'consequence') {
            updated.risk = calculateRisk(updated.probability, updated.consequence);
          }
          return updated;
        }
        return h;
      })
    }));
  };

  const deleteROS = async (id: string) => {
    if (!confirm('Er du sikker på at du vil slette denne risikovurderingen?')) {
      return;
    }

    try {
      const { data: doc, error: fetchError } = await supabase
        .from('documents')
        .select('storage_path')
        .eq('id', id)
        .single();

      if (fetchError) throw fetchError;

      await supabase.storage
        .from('project-documents')
        .remove([doc.storage_path]);

      const { error: deleteError } = await supabase
        .from('documents')
        .delete()
        .eq('id', id);

      if (deleteError) throw deleteError;

      await loadROSDocuments();
    } catch (error) {
      console.error('Error deleting ROS:', error);
      alert('Feil ved sletting av risikovurdering. Prøv igjen.');
    }
  };

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getRiskLabel = (risk: string) => {
    switch (risk) {
      case 'high': return 'Høy';
      case 'medium': return 'Middels';
      case 'low': return 'Lav';
      default: return risk;
    }
  };

  if (showCreateForm) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Ny Risikovurdering (ROS)</h2>
            <p className="text-gray-600">Opprett en ny risikovurdering</p>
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
                ROS Tittel *
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="f.eks. ROS - Takarbeid på enebolig"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Arbeidssted *
              </label>
              <input
                type="text"
                value={formData.location}
                onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Adresse eller beskrivelse av arbeidssted"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Dato for vurdering *
              </label>
              <input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Ansvarlig *
              </label>
              <input
                type="text"
                value={formData.responsible}
                onChange={(e) => setFormData(prev => ({ ...prev, responsible: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Navn på ansvarlig person"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Beskrivelse av arbeid *
            </label>
            <textarea
              value={formData.workDescription}
              onChange={(e) => setFormData(prev => ({ ...prev, workDescription: e.target.value }))}
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Detaljert beskrivelse av arbeidsoppgaven..."
              required
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="block text-sm font-medium text-gray-700">
                Deltakere
              </label>
              <button
                type="button"
                onClick={addParticipant}
                className="text-blue-600 hover:text-blue-700 text-sm font-medium"
              >
                + Legg til deltaker
              </button>
            </div>
            <div className="space-y-2">
              {formData.participants.map((participant, index) => (
                <input
                  key={index}
                  type="text"
                  value={participant}
                  onChange={(e) => updateParticipant(index, e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Navn på deltaker"
                />
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="block text-sm font-medium text-gray-700">
                Risikovurdering *
              </label>
              <button
                type="button"
                onClick={addHazard}
                className="text-blue-600 hover:text-blue-700 text-sm font-medium"
              >
                + Legg til risiko
              </button>
            </div>
            <div className="space-y-4">
              {formData.hazards.map((hazard, index) => (
                <div key={hazard.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="grid grid-cols-1 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">
                        Identifisert fare
                      </label>
                      <input
                        type="text"
                        value={hazard.hazard}
                        onChange={(e) => updateHazard(index, 'hazard', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                        placeholder="f.eks. Fall fra høyde"
                        required
                      />
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">
                          Sannsynlighet
                        </label>
                        <select
                          value={hazard.probability}
                          onChange={(e) => updateHazard(index, 'probability', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                        >
                          <option value="low">Lav</option>
                          <option value="medium">Middels</option>
                          <option value="high">Høy</option>
                        </select>
                      </div>
                      
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">
                          Konsekvens
                        </label>
                        <select
                          value={hazard.consequence}
                          onChange={(e) => updateHazard(index, 'consequence', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                        >
                          <option value="low">Lav</option>
                          <option value="medium">Middels</option>
                          <option value="high">Høy</option>
                        </select>
                      </div>
                      
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">
                          Risiko (beregnet)
                        </label>
                        <div className={`px-3 py-2 rounded-lg text-sm font-medium ${getRiskColor(hazard.risk)}`}>
                          {getRiskLabel(hazard.risk)}
                        </div>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">
                          Forebyggende tiltak
                        </label>
                        <textarea
                          value={hazard.measures}
                          onChange={(e) => updateHazard(index, 'measures', e.target.value)}
                          rows={2}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                          placeholder="Beskrivelse av tiltak"
                          required
                        />
                      </div>
                      
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">
                          Restrisiko
                        </label>
                        <select
                          value={hazard.residualRisk}
                          onChange={(e) => updateHazard(index, 'residualRisk', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                        >
                          <option value="low">Lav</option>
                          <option value="medium">Middels</option>
                          <option value="high">Høy</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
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
              <span>Lagre ROS</span>
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Risikovurderinger (ROS)</h2>
          <p className="text-gray-600">Oversikt over alle risikovurderinger</p>
          <p className="text-sm text-gray-500 mt-1">
            {rosList.length} {rosList.length === 1 ? 'vurdering' : 'vurderinger'}
          </p>
        </div>
        
        <div className="flex items-center space-x-4">
          <button
            onClick={() => setShowCreateForm(true)}
            className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Ny ROS</span>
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

      {loading ? (
        <div className="text-center py-12">
          <p className="text-gray-500">Laster risikovurderinger...</p>
        </div>
      ) : rosList.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-xl border-2 border-dashed border-gray-300">
          <AlertTriangle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500 text-lg mb-2">Ingen risikovurderinger opprettet ennå</p>
          <p className="text-gray-400 text-sm mb-4">Opprett den første risikovurderingen</p>
          <button
            onClick={() => setShowCreateForm(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition-colors"
          >
            Opprett ROS
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {rosList.map((ros) => (
            <div
              key={ros.id}
              className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                    <AlertTriangle className="w-5 h-5 text-red-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 text-lg">{ros.title}</h3>
                    <div className="flex items-center space-x-4 text-sm text-gray-500 mt-1">
                      <span>{ros.location}</span>
                      <span>•</span>
                      <span>{new Date(ros.date).toLocaleDateString('no-NO')}</span>
                      <span>•</span>
                      <span>Ansvarlig: {ros.responsible}</span>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => downloadAsPDF(generateROSHTML(ros), `ROS_${ros.title.replace(/[^a-zA-Z0-9]/g, '_')}`)}
                    className="p-2 text-gray-400 hover:text-blue-600 transition-colors"
                    title="Last ned som PDF"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                  <button className="flex items-center space-x-2 text-blue-600 hover:text-blue-700 transition-colors">
                    <Eye className="w-4 h-4" />
                    <span>Vis detaljer</span>
                  </button>
                  <button
                    onClick={() => deleteROS(ros.id)}
                    className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="mb-4">
                <p className="text-gray-600 text-sm">{ros.workDescription}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Identifiserte risikoer ({ros.hazards.length})</h4>
                  <div className="space-y-2">
                    {ros.hazards.slice(0, 3).map((hazard) => (
                      <div key={hazard.id} className="flex items-center justify-between text-sm">
                        <span className="text-gray-700">{hazard.hazard}</span>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRiskColor(hazard.risk)}`}>
                          {getRiskLabel(hazard.risk)}
                        </span>
                      </div>
                    ))}
                    {ros.hazards.length > 3 && (
                      <p className="text-xs text-gray-500">+ {ros.hazards.length - 3} flere risikoer</p>
                    )}
                  </div>
                </div>
                
                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Deltakere ({ros.participants.length})</h4>
                  <div className="flex flex-wrap gap-2">
                    {ros.participants.slice(0, 3).map((participant, index) => (
                      <span
                        key={index}
                        className="bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs"
                      >
                        {participant}
                      </span>
                    ))}
                    {ros.participants.length > 3 && (
                      <span className="bg-gray-100 text-gray-500 px-2 py-1 rounded text-xs">
                        +{ros.participants.length - 3} flere
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}