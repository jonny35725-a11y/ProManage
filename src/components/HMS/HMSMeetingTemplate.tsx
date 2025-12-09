import React, { useState, useEffect } from 'react';
import { ArrowLeft, Plus, Users, Save, Eye, Trash2, Calendar, Download } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { downloadAsPDF, generateHMSMeetingHTML } from '../../utils/downloadUtils';

interface HMSMeetingData {
  id: string;
  title: string;
  date: string;
  time: string;
  location: string;
  chairperson: string;
  participants: string[];
  agenda: string[];
  discussions: Array<{
    id: string;
    topic: string;
    discussion: string;
    actions: string;
    responsible: string;
    dueDate: string;
  }>;
  nextMeeting: string;
  createdAt: string;
}

interface HMSMeetingTemplateProps {
  onBack: () => void;
}

export function HMSMeetingTemplate({ onBack }: HMSMeetingTemplateProps) {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [meetingList, setMeetingList] = useState<HMSMeetingData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadMeetingDocuments();
  }, []);

  const loadMeetingDocuments = async () => {
    try {
      const { data, error } = await supabase
        .from('documents')
        .select('*')
        .is('project_id', null)
        .eq('folder_name', 'hms-moter')
        .order('created_at', { ascending: false });

      if (error) throw error;

      const meetingData: HMSMeetingData[] = [];
      for (const doc of data || []) {
        try {
          const { data: fileData, error: downloadError } = await supabase.storage
            .from('project-documents')
            .download(doc.storage_path);

          if (downloadError) throw downloadError;

          const text = await fileData.text();
          const meetingDoc = JSON.parse(text);
          meetingData.push({ ...meetingDoc, id: doc.id });
        } catch (err) {
          console.error('Error loading Meeting document:', err);
        }
      }

      setMeetingList(meetingData);
    } catch (error) {
      console.error('Error loading Meeting documents:', error);
    } finally {
      setLoading(false);
    }
  };

  const [formData, setFormData] = useState({
    title: '',
    date: new Date().toISOString().split('T')[0],
    time: '09:00',
    location: '',
    chairperson: '',
    participants: [''],
    agenda: [''],
    discussions: [{
      id: '1',
      topic: '',
      discussion: '',
      actions: '',
      responsible: '',
      dueDate: ''
    }],
    nextMeeting: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const newMeeting: HMSMeetingData = {
        id: Date.now().toString(),
        ...formData,
        participants: formData.participants.filter(p => p.trim() !== ''),
        agenda: formData.agenda.filter(a => a.trim() !== ''),
        discussions: formData.discussions.filter(d => d.topic.trim() !== ''),
        createdAt: new Date().toISOString()
      };

      const jsonBlob = new Blob([JSON.stringify(newMeeting, null, 2)], { type: 'application/json' });
      const fileName = `Meeting_${newMeeting.title.replace(/[^a-zA-Z0-9]/g, '_')}_${Date.now()}.json`;
      const filePath = `hms/hms-moter/${fileName}`;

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
          folder_name: 'hms-moter'
        });

      if (dbError) {
        await supabase.storage.from('project-documents').remove([filePath]);
        throw dbError;
      }

      await loadMeetingDocuments();
      setShowCreateForm(false);
      setFormData({
        title: '',
        date: new Date().toISOString().split('T')[0],
        time: '09:00',
        location: '',
        chairperson: '',
        participants: [''],
        agenda: [''],
        discussions: [{
          id: '1',
          topic: '',
          discussion: '',
          actions: '',
          responsible: '',
          dueDate: ''
        }],
        nextMeeting: ''
      });
    } catch (error) {
      console.error('Error saving Meeting:', error);
      alert('Feil ved lagring av møte. Prøv igjen.');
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

  const addAgendaItem = () => {
    setFormData(prev => ({
      ...prev,
      agenda: [...prev.agenda, '']
    }));
  };

  const updateAgendaItem = (index: number, value: string) => {
    setFormData(prev => ({
      ...prev,
      agenda: prev.agenda.map((a, i) => i === index ? value : a)
    }));
  };

  const addDiscussion = () => {
    setFormData(prev => ({
      ...prev,
      discussions: [...prev.discussions, {
        id: Date.now().toString(),
        topic: '',
        discussion: '',
        actions: '',
        responsible: '',
        dueDate: ''
      }]
    }));
  };

  const updateDiscussion = (index: number, field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      discussions: prev.discussions.map((d, i) => 
        i === index ? { ...d, [field]: value } : d
      )
    }));
  };

  const deleteMeeting = async (id: string) => {
    if (!confirm('Er du sikker på at du vil slette dette møtereferatet?')) {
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

      await loadMeetingDocuments();
    } catch (error) {
      console.error('Error deleting Meeting:', error);
      alert('Feil ved sletting av møte. Prøv igjen.');
    }
  };

  if (showCreateForm) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Nytt HMS-møte</h2>
            <p className="text-gray-600">Opprett referat fra HMS-møte</p>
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
                Møtetittel *
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="f.eks. HMS-møte Januar 2024"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Møtested *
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
                Tidspunkt *
              </label>
              <input
                type="time"
                value={formData.time}
                onChange={(e) => setFormData(prev => ({ ...prev, time: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Møteleder *
              </label>
              <input
                type="text"
                value={formData.chairperson}
                onChange={(e) => setFormData(prev => ({ ...prev, chairperson: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Navn på møteleder"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Neste møte
              </label>
              <input
                type="date"
                value={formData.nextMeeting}
                onChange={(e) => setFormData(prev => ({ ...prev, nextMeeting: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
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
                Agenda
              </label>
              <button
                type="button"
                onClick={addAgendaItem}
                className="text-blue-600 hover:text-blue-700 text-sm font-medium"
              >
                + Legg til punkt
              </button>
            </div>
            <div className="space-y-2">
              {formData.agenda.map((item, index) => (
                <input
                  key={index}
                  type="text"
                  value={item}
                  onChange={(e) => updateAgendaItem(index, e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Agendapunkt"
                />
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="block text-sm font-medium text-gray-700">
                Diskusjoner og tiltak
              </label>
              <button
                type="button"
                onClick={addDiscussion}
                className="text-blue-600 hover:text-blue-700 text-sm font-medium"
              >
                + Legg til diskusjon
              </button>
            </div>
            <div className="space-y-4">
              {formData.discussions.map((discussion, index) => (
                <div key={discussion.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="grid grid-cols-1 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">
                        Tema
                      </label>
                      <input
                        type="text"
                        value={discussion.topic}
                        onChange={(e) => updateDiscussion(index, 'topic', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                        placeholder="f.eks. Avvik - Fall fra stige"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">
                        Diskusjon
                      </label>
                      <textarea
                        value={discussion.discussion}
                        onChange={(e) => updateDiscussion(index, 'discussion', e.target.value)}
                        rows={2}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                        placeholder="Sammendrag av diskusjonen..."
                      />
                    </div>
                    
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">
                        Tiltak/Oppfølging
                      </label>
                      <textarea
                        value={discussion.actions}
                        onChange={(e) => updateDiscussion(index, 'actions', e.target.value)}
                        rows={2}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                        placeholder="Hvilke tiltak skal iverksettes..."
                      />
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">
                          Ansvarlig
                        </label>
                        <input
                          type="text"
                          value={discussion.responsible}
                          onChange={(e) => updateDiscussion(index, 'responsible', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                          placeholder="Navn på ansvarlig"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">
                          Frist
                        </label>
                        <input
                          type="date"
                          value={discussion.dueDate}
                          onChange={(e) => updateDiscussion(index, 'dueDate', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                        />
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
              <span>Lagre møte</span>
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
          <h2 className="text-3xl font-bold text-gray-900 mb-2">HMS-møter</h2>
          <p className="text-gray-600">Oversikt over alle HMS-møter og referater</p>
          <p className="text-sm text-gray-500 mt-1">
            {meetingList.length} {meetingList.length === 1 ? 'møte' : 'møter'}
          </p>
        </div>
        
        <div className="flex items-center space-x-4">
          <button
            onClick={() => setShowCreateForm(true)}
            className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Nytt møte</span>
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
          <p className="text-gray-500">Laster møter...</p>
        </div>
      ) : meetingList.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-xl border-2 border-dashed border-gray-300">
          <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500 text-lg mb-2">Ingen HMS-møter registrert ennå</p>
          <p className="text-gray-400 text-sm mb-4">Opprett det første møtereferatet</p>
          <button
            onClick={() => setShowCreateForm(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition-colors"
          >
            Opprett møte
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {meetingList.map((meeting) => (
            <div
              key={meeting.id}
              className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    <Users className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 text-lg">{meeting.title}</h3>
                    <div className="flex items-center space-x-4 text-sm text-gray-500 mt-1">
                      <div className="flex items-center space-x-1">
                        <Calendar className="w-4 h-4" />
                        <span>{new Date(meeting.date).toLocaleDateString('no-NO')} {meeting.time}</span>
                      </div>
                      <span>•</span>
                      <span>{meeting.location}</span>
                      <span>•</span>
                      <span>Leder: {meeting.chairperson}</span>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => downloadAsPDF(generateHMSMeetingHTML(meeting), `HMS_Mote_${meeting.title.replace(/[^a-zA-Z0-9]/g, '_')}`)}
                    className="p-2 text-gray-400 hover:text-blue-600 transition-colors"
                    title="Last ned som PDF"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                  <button className="flex items-center space-x-2 text-blue-600 hover:text-blue-700 transition-colors">
                    <Eye className="w-4 h-4" />
                    <span>Vis referat</span>
                  </button>
                  <button
                    onClick={() => deleteMeeting(meeting.id)}
                    className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Deltakere ({meeting.participants.length})</h4>
                  <div className="flex flex-wrap gap-2">
                    {meeting.participants.slice(0, 4).map((participant, index) => (
                      <span
                        key={index}
                        className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs"
                      >
                        {participant}
                      </span>
                    ))}
                    {meeting.participants.length > 4 && (
                      <span className="bg-gray-100 text-gray-500 px-2 py-1 rounded text-xs">
                        +{meeting.participants.length - 4} flere
                      </span>
                    )}
                  </div>
                </div>
                
                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Diskusjoner ({meeting.discussions.length})</h4>
                  <div className="space-y-1">
                    {meeting.discussions.slice(0, 3).map((discussion) => (
                      <div key={discussion.id} className="text-sm text-gray-600">
                        • {discussion.topic}
                      </div>
                    ))}
                    {meeting.discussions.length > 3 && (
                      <p className="text-xs text-gray-500">+ {meeting.discussions.length - 3} flere diskusjoner</p>
                    )}
                  </div>
                </div>
              </div>

              {meeting.nextMeeting && (
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <p className="text-sm text-gray-600">
                    <strong>Neste møte:</strong> {new Date(meeting.nextMeeting).toLocaleDateString('no-NO')}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}