import React, { useState, useEffect } from 'react';
import { ArrowLeft, Plus, BookOpen, Save, Eye, Trash2, Award, Calendar, Download } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { downloadAsPDF, generateHMSTrainingHTML } from '../../utils/downloadUtils';

interface HMSTrainingData {
  id: string;
  title: string;
  type: 'grunnkurs' | 'oppfriskning' | 'spesialkurs' | 'sertifisering';
  provider: string;
  date: string;
  duration: string;
  location: string;
  instructor: string;
  participants: Array<{
    name: string;
    passed: boolean;
    score?: number;
    certificate?: string;
  }>;
  description: string;
  topics: string[];
  materials: string[];
  nextTraining?: string;
  createdAt: string;
}

interface HMSTrainingTemplateProps {
  onBack: () => void;
}

export function HMSTrainingTemplate({ onBack }: HMSTrainingTemplateProps) {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [trainingList, setTrainingList] = useState<HMSTrainingData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTrainingDocuments();
  }, []);

  const loadTrainingDocuments = async () => {
    try {
      const { data, error } = await supabase
        .from('documents')
        .select('*')
        .is('project_id', null)
        .eq('folder_name', 'hms-opplaering')
        .order('created_at', { ascending: false });

      if (error) throw error;

      const trainingData: HMSTrainingData[] = [];
      for (const doc of data || []) {
        try {
          const { data: fileData, error: downloadError } = await supabase.storage
            .from('project-documents')
            .download(doc.storage_path);

          if (downloadError) throw downloadError;

          const text = await fileData.text();
          const trainingDoc = JSON.parse(text);
          trainingData.push({ ...trainingDoc, id: doc.id });
        } catch (err) {
          console.error('Error loading Training document:', err);
        }
      }

      setTrainingList(trainingData);
    } catch (error) {
      console.error('Error loading Training documents:', error);
    } finally {
      setLoading(false);
    }
  };

  const [formData, setFormData] = useState({
    title: '',
    type: 'grunnkurs' as const,
    provider: '',
    date: new Date().toISOString().split('T')[0],
    duration: '',
    location: '',
    instructor: '',
    participants: [{ name: '', passed: false, score: 0, certificate: '' }],
    description: '',
    topics: [''],
    materials: [''],
    nextTraining: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const newTraining: HMSTrainingData = {
        id: Date.now().toString(),
        ...formData,
        participants: formData.participants.filter(p => p.name.trim() !== ''),
        topics: formData.topics.filter(t => t.trim() !== ''),
        materials: formData.materials.filter(m => m.trim() !== ''),
        createdAt: new Date().toISOString()
      };

      const jsonBlob = new Blob([JSON.stringify(newTraining, null, 2)], { type: 'application/json' });
      const fileName = `Training_${newTraining.title.replace(/[^a-zA-Z0-9]/g, '_')}_${Date.now()}.json`;
      const filePath = `hms/hms-opplaering/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('project-documents')
        .upload(filePath, jsonBlob);

      if (uploadError) throw uploadError;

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
          folder_name: 'hms-opplaering'
        });

      if (dbError) {
        await supabase.storage.from('project-documents').remove([filePath]);
        throw dbError;
      }

      await loadTrainingDocuments();
      setShowCreateForm(false);
      setFormData({
        title: '',
        type: 'grunnkurs',
        provider: '',
        date: new Date().toISOString().split('T')[0],
        duration: '',
        location: '',
        instructor: '',
        participants: [{ name: '', passed: false, score: 0, certificate: '' }],
        description: '',
        topics: [''],
        materials: [''],
        nextTraining: ''
      });
    } catch (error) {
      console.error('Error saving Training:', error);
      alert('Feil ved lagring av opplæring. Prøv igjen.');
    }
  };

  const addParticipant = () => {
    setFormData(prev => ({
      ...prev,
      participants: [...prev.participants, { name: '', passed: false, score: 0, certificate: '' }]
    }));
  };

  const updateParticipant = (index: number, field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      participants: prev.participants.map((p, i) => 
        i === index ? { ...p, [field]: value } : p
      )
    }));
  };

  const addTopic = () => {
    setFormData(prev => ({
      ...prev,
      topics: [...prev.topics, '']
    }));
  };

  const updateTopic = (index: number, value: string) => {
    setFormData(prev => ({
      ...prev,
      topics: prev.topics.map((t, i) => i === index ? value : t)
    }));
  };

  const addMaterial = () => {
    setFormData(prev => ({
      ...prev,
      materials: [...prev.materials, '']
    }));
  };

  const updateMaterial = (index: number, value: string) => {
    setFormData(prev => ({
      ...prev,
      materials: prev.materials.map((m, i) => i === index ? value : m)
    }));
  };

  const deleteTraining = async (id: string) => {
    if (!confirm('Er du sikker på at du vil slette denne opplæringsregistreringen?')) {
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

      await loadTrainingDocuments();
    } catch (error) {
      console.error('Error deleting Training:', error);
      alert('Feil ved sletting av opplæring. Prøv igjen.');
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'grunnkurs': return 'bg-blue-100 text-blue-800';
      case 'oppfriskning': return 'bg-green-100 text-green-800';
      case 'spesialkurs': return 'bg-purple-100 text-purple-800';
      case 'sertifisering': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'grunnkurs': return 'Grunnkurs';
      case 'oppfriskning': return 'Oppfriskning';
      case 'spesialkurs': return 'Spesialkurs';
      case 'sertifisering': return 'Sertifisering';
      default: return type;
    }
  };

  if (showCreateForm) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Ny HMS-opplæring</h2>
            <p className="text-gray-600">Registrer gjennomført HMS-opplæring</p>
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
                Kurstittel *
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="f.eks. HMS Grunnkurs for nye ansatte"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Type kurs *
              </label>
              <select
                value={formData.type}
                onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value as any }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              >
                <option value="grunnkurs">Grunnkurs</option>
                <option value="oppfriskning">Oppfriskning</option>
                <option value="spesialkurs">Spesialkurs</option>
                <option value="sertifisering">Sertifisering</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Kursleverandør *
              </label>
              <input
                type="text"
                value={formData.provider}
                onChange={(e) => setFormData(prev => ({ ...prev, provider: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="f.eks. Sikkerhet AS"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Dato *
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
                Varighet *
              </label>
              <input
                type="text"
                value={formData.duration}
                onChange={(e) => setFormData(prev => ({ ...prev, duration: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="f.eks. 8 timer"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Sted *
              </label>
              <input
                type="text"
                value={formData.location}
                onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="f.eks. Kontoret, møterom 1"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Instruktør *
              </label>
              <input
                type="text"
                value={formData.instructor}
                onChange={(e) => setFormData(prev => ({ ...prev, instructor: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Navn på instruktør"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Neste opplæring
              </label>
              <input
                type="date"
                value={formData.nextTraining}
                onChange={(e) => setFormData(prev => ({ ...prev, nextTraining: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Kursbeskrivelse *
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Detaljert beskrivelse av kurset..."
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
            <div className="space-y-4">
              {formData.participants.map((participant, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-4">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">
                        Navn
                      </label>
                      <input
                        type="text"
                        value={participant.name}
                        onChange={(e) => updateParticipant(index, 'name', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                        placeholder="Navn på deltaker"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">
                        Bestått
                      </label>
                      <select
                        value={participant.passed ? 'true' : 'false'}
                        onChange={(e) => updateParticipant(index, 'passed', e.target.value === 'true')}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                      >
                        <option value="true">Ja</option>
                        <option value="false">Nei</option>
                      </select>
                    </div>
                    
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">
                        Poengsum
                      </label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={participant.score || ''}
                        onChange={(e) => updateParticipant(index, 'score', parseInt(e.target.value) || 0)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                        placeholder="0-100"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">
                        Sertifikat nr.
                      </label>
                      <input
                        type="text"
                        value={participant.certificate || ''}
                        onChange={(e) => updateParticipant(index, 'certificate', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                        placeholder="f.eks. HMS-2024-001"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="block text-sm font-medium text-gray-700">
                Kursinnhold
              </label>
              <button
                type="button"
                onClick={addTopic}
                className="text-blue-600 hover:text-blue-700 text-sm font-medium"
              >
                + Legg til tema
              </button>
            </div>
            <div className="space-y-2">
              {formData.topics.map((topic, index) => (
                <input
                  key={index}
                  type="text"
                  value={topic}
                  onChange={(e) => updateTopic(index, e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="f.eks. Sikkerhet på byggeplass"
                />
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="block text-sm font-medium text-gray-700">
                Kursmateriell
              </label>
              <button
                type="button"
                onClick={addMaterial}
                className="text-blue-600 hover:text-blue-700 text-sm font-medium"
              >
                + Legg til materiell
              </button>
            </div>
            <div className="space-y-2">
              {formData.materials.map((material, index) => (
                <input
                  key={index}
                  type="text"
                  value={material}
                  onChange={(e) => updateMaterial(index, e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="f.eks. HMS-håndbok"
                />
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
              <span>Lagre opplæring</span>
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
          <h2 className="text-3xl font-bold text-gray-900 mb-2">HMS-opplæring</h2>
          <p className="text-gray-600">Oversikt over all HMS-opplæring og sertifiseringer</p>
          <p className="text-sm text-gray-500 mt-1">
            {trainingList.length} {trainingList.length === 1 ? 'opplæring' : 'opplæringer'}
          </p>
        </div>
        
        <div className="flex items-center space-x-4">
          <button
            onClick={() => setShowCreateForm(true)}
            className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Ny opplæring</span>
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
          <p className="text-gray-500">Laster opplæringer...</p>
        </div>
      ) : trainingList.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-xl border-2 border-dashed border-gray-300">
          <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500 text-lg mb-2">Ingen HMS-opplæring registrert ennå</p>
          <p className="text-gray-400 text-sm mb-4">Registrer den første opplæringen</p>
          <button
            onClick={() => setShowCreateForm(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition-colors"
          >
            Registrer opplæring
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {trainingList.map((training) => (
            <div
              key={training.id}
              className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                    <BookOpen className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 text-lg">{training.title}</h3>
                    <div className="flex items-center space-x-4 text-sm text-gray-500 mt-1">
                      <div className="flex items-center space-x-1">
                        <Calendar className="w-4 h-4" />
                        <span>{new Date(training.date).toLocaleDateString('no-NO')}</span>
                      </div>
                      <span>•</span>
                      <span>{training.duration}</span>
                      <span>•</span>
                      <span>{training.provider}</span>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getTypeColor(training.type)}`}>
                    {getTypeLabel(training.type)}
                  </span>
                  <button
                    onClick={() => downloadAsPDF(generateHMSTrainingHTML(training), `HMS_Opplaring_${training.title.replace(/[^a-zA-Z0-9]/g, '_')}`)}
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
                    onClick={() => deleteTraining(training.id)}
                    className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="mb-4">
                <p className="text-gray-600 text-sm">{training.description}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Deltakere ({training.participants.length})</h4>
                  <div className="space-y-2">
                    {training.participants.slice(0, 3).map((participant, index) => (
                      <div key={index} className="flex items-center justify-between text-sm">
                        <span className="text-gray-700">{participant.name}</span>
                        <div className="flex items-center space-x-2">
                          {participant.passed ? (
                            <Award className="w-4 h-4 text-green-600" />
                          ) : (
                            <span className="text-red-600 text-xs">Ikke bestått</span>
                          )}
                          {participant.score && (
                            <span className="text-xs text-gray-500">{participant.score}%</span>
                          )}
                        </div>
                      </div>
                    ))}
                    {training.participants.length > 3 && (
                      <p className="text-xs text-gray-500">+ {training.participants.length - 3} flere deltakere</p>
                    )}
                  </div>
                </div>
                
                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Kursinnhold ({training.topics.length})</h4>
                  <div className="space-y-1">
                    {training.topics.slice(0, 3).map((topic, index) => (
                      <div key={index} className="text-sm text-gray-600">
                        • {topic}
                      </div>
                    ))}
                    {training.topics.length > 3 && (
                      <p className="text-xs text-gray-500">+ {training.topics.length - 3} flere emner</p>
                    )}
                  </div>
                </div>
                
                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Detaljer</h4>
                  <div className="space-y-2 text-sm text-gray-600">
                    <div><strong>Sted:</strong> {training.location}</div>
                    <div><strong>Instruktør:</strong> {training.instructor}</div>
                    {training.nextTraining && (
                      <div><strong>Neste opplæring:</strong> {new Date(training.nextTraining).toLocaleDateString('no-NO')}</div>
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