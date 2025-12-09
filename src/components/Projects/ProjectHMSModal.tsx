import React, { useState, useEffect } from 'react';
import { X, Shield, AlertTriangle, ClipboardCheck, FileText, Users, Plus, Edit, Trash2, Phone } from 'lucide-react';
import { Project } from '../../types';
import { supabase } from '../../lib/supabase';
import { ROSTemplate } from '../HMS/ROSTemplate';
import { SJATemplate } from '../HMS/SJATemplate';
import { AvvikTemplate } from '../HMS/AvvikTemplate';

interface CrewMember {
  id: string;
  name: string;
  phone: string;
  role: 'firma' | 'bas' | 'ansatt' | 'tiltakshaver' | 'verneombud' | 'underentreprenor' | 'annet';
  company?: string;
  datePresent: string[];
  notes?: string;
}

interface ProjectHMSModalProps {
  project: Project;
  onClose: () => void;
}

export function ProjectHMSModal({ project, onClose }: ProjectHMSModalProps) {
  const [activeTab, setActiveTab] = useState<'ros' | 'sja' | 'avvik' | 'crew'>('ros');
  const [showCreateForm, setShowCreateForm] = useState<'ros' | 'sja' | 'avvik' | null>(null);
  const [crewMembers, setCrewMembers] = useState<CrewMember[]>([]);
  const [showCrewForm, setShowCrewForm] = useState(false);
  const [editingCrewId, setEditingCrewId] = useState<string | null>(null);
  const [projectHMS, setProjectHMS] = useState<{
    ros: any[];
    sja: any[];
    avvik: any[];
  }>({ ros: [], sja: [], avvik: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProjectHMSDocuments();
  }, [project.id]);

  const loadProjectHMSDocuments = async () => {
    try {
      const { data, error } = await supabase
        .from('documents')
        .select('*')
        .eq('project_id', project.id)
        .in('folder_name', ['hms-risikovurderinger', 'hms-sja', 'hms-avvik'])
        .order('created_at', { ascending: false });

      if (error) throw error;

      const ros: any[] = [];
      const sja: any[] = [];
      const avvik: any[] = [];

      for (const doc of data || []) {
        try {
          const { data: fileData, error: downloadError } = await supabase.storage
            .from('project-documents')
            .download(doc.storage_path);

          if (downloadError) throw downloadError;

          const text = await fileData.text();
          const jsonDoc = JSON.parse(text);
          const docWithId = { ...jsonDoc, id: doc.id, date: jsonDoc.createdAt || jsonDoc.date };

          if (doc.folder_name === 'hms-risikovurderinger') {
            ros.push(docWithId);
          } else if (doc.folder_name === 'hms-sja') {
            sja.push(docWithId);
          } else if (doc.folder_name === 'hms-avvik') {
            avvik.push(docWithId);
          }
        } catch (err) {
          console.error('Error loading document:', err);
        }
      }

      setProjectHMS({ ros, sja, avvik });
    } catch (error) {
      console.error('Error loading project HMS documents:', error);
    } finally {
      setLoading(false);
    }
  };

  const [crewForm, setCrewForm] = useState({
    name: '',
    phone: '',
    role: 'ansatt' as CrewMember['role'],
    company: '',
    datePresent: [new Date().toISOString().split('T')[0]],
    notes: ''
  });

  React.useEffect(() => {
    const saved = localStorage.getItem(`crew_${project.id}`);
    if (saved) {
      setCrewMembers(JSON.parse(saved));
    }
  }, [project.id]);

  React.useEffect(() => {
    localStorage.setItem(`crew_${project.id}`, JSON.stringify(crewMembers));
  }, [crewMembers, project.id]);

  const handleSubmitCrew = (e: React.FormEvent) => {
    e.preventDefault();

    if (editingCrewId) {
      setCrewMembers(prev => prev.map(member =>
        member.id === editingCrewId ? { ...crewForm, id: editingCrewId } : member
      ));
      setEditingCrewId(null);
    } else {
      const newMember: CrewMember = {
        ...crewForm,
        id: Date.now().toString()
      };
      setCrewMembers(prev => [...prev, newMember]);
    }

    setShowCrewForm(false);
    setCrewForm({
      name: '',
      phone: '',
      role: 'ansatt',
      company: '',
      datePresent: [new Date().toISOString().split('T')[0]],
      notes: ''
    });
  };

  const handleEditCrew = (member: CrewMember) => {
    setCrewForm(member);
    setEditingCrewId(member.id);
    setShowCrewForm(true);
  };

  const handleDeleteCrew = (id: string) => {
    if (confirm('Er du sikker på at du vil slette dette mannskapet?')) {
      setCrewMembers(prev => prev.filter(member => member.id !== id));
    }
  };

  const addDatePresent = () => {
    const newDate = new Date().toISOString().split('T')[0];
    if (!crewForm.datePresent.includes(newDate)) {
      setCrewForm(prev => ({
        ...prev,
        datePresent: [...prev.datePresent, newDate]
      }));
    }
  };

  const removeDatePresent = (index: number) => {
    setCrewForm(prev => ({
      ...prev,
      datePresent: prev.datePresent.filter((_, i) => i !== index)
    }));
  };


  const getRiskColor = (level: string) => {
    switch (level) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'completed': return 'bg-blue-100 text-blue-800';
      case 'closed': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // If showing create form, render the appropriate template
  if (showCreateForm) {
    const handleBack = () => {
      setShowCreateForm(null);
      loadProjectHMSDocuments();
    };
    
    switch (showCreateForm) {
      case 'ros':
        return (
          <div className="fixed inset-0 bg-white z-50 overflow-y-auto">
            <ROSTemplate onBack={handleBack} projectId={project.id} />
          </div>
        );
      case 'sja':
        return (
          <div className="fixed inset-0 bg-white z-50 overflow-y-auto">
            <SJATemplate onBack={handleBack} projectId={project.id} />
          </div>
        );
      case 'avvik':
        return (
          <div className="fixed inset-0 bg-white z-50 overflow-y-auto">
            <AvvikTemplate onBack={handleBack} projectId={project.id} />
          </div>
        );
      default:
        return null;
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
              <Shield className="w-5 h-5 text-red-600" />
            </div>
            <div>
              <h3 className="text-xl font-semibold text-gray-900">HMS for prosjekt</h3>
              <p className="text-sm text-gray-600">{project.name}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex space-x-1 mb-6 bg-gray-100 rounded-lg p-1">
          <button
            onClick={() => setActiveTab('ros')}
            className={`flex-1 flex items-center justify-center space-x-2 py-2 px-3 rounded-md text-sm font-medium transition-colors ${
              activeTab === 'ros'
                ? 'bg-white text-red-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <AlertTriangle className="w-4 h-4" />
            <span>ROS ({projectHMS.ros.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('sja')}
            className={`flex-1 flex items-center justify-center space-x-2 py-2 px-3 rounded-md text-sm font-medium transition-colors ${
              activeTab === 'sja'
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <ClipboardCheck className="w-4 h-4" />
            <span>SJA ({projectHMS.sja.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('avvik')}
            className={`flex-1 flex items-center justify-center space-x-2 py-2 px-3 rounded-md text-sm font-medium transition-colors ${
              activeTab === 'avvik'
                ? 'bg-white text-orange-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Avvik ({projectHMS.avvik.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('crew')}
            className={`flex-1 flex items-center justify-center space-x-2 py-2 px-3 rounded-md text-sm font-medium transition-colors ${
              activeTab === 'crew'
                ? 'bg-white text-green-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Mannskapsliste ({crewMembers.length})</span>
          </button>
        </div>

        {/* Content */}
        <div className="space-y-4">
          {activeTab === 'ros' && (
            <div>
              <div className="flex justify-between items-center mb-4">
                <h4 className="font-medium text-gray-900">Risikovurderinger (ROS)</h4>
                <button 
                  onClick={() => setShowCreateForm('ros')}
                  className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm transition-colors"
                >
                  Ny ROS
                </button>
              </div>
              
              {projectHMS.ros.length === 0 ? (
                <div className="text-center py-8 bg-gray-50 rounded-lg">
                  <AlertTriangle className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                  <p className="text-gray-500">Ingen risikovurderinger for dette prosjektet</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {projectHMS.ros.map((ros) => (
                    <div key={ros.id} className="bg-gray-50 rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h5 className="font-medium text-gray-900">{ros.title}</h5>
                          <p className="text-sm text-gray-600">
                            Opprettet: {new Date(ros.date).toLocaleDateString('no-NO')}
                          </p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRiskColor(ros.riskLevel)}`}>
                            {ros.riskLevel === 'high' ? 'Høy risiko' : ros.riskLevel === 'medium' ? 'Middels risiko' : 'Lav risiko'}
                          </span>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(ros.status)}`}>
                            {ros.status === 'active' ? 'Aktiv' : 'Inaktiv'}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'sja' && (
            <div>
              <div className="flex justify-between items-center mb-4">
                <h4 className="font-medium text-gray-900">Sikre Jobb Analyser (SJA)</h4>
                <button 
                  onClick={() => setShowCreateForm('sja')}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm transition-colors"
                >
                  Ny SJA
                </button>
              </div>
              
              {projectHMS.sja.length === 0 ? (
                <div className="text-center py-8 bg-gray-50 rounded-lg">
                  <ClipboardCheck className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                  <p className="text-gray-500">Ingen SJA-er for dette prosjektet</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {projectHMS.sja.map((sja) => (
                    <div key={sja.id} className="bg-gray-50 rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h5 className="font-medium text-gray-900">{sja.title}</h5>
                          <p className="text-sm text-gray-600">
                            Opprettet: {new Date(sja.date).toLocaleDateString('no-NO')}
                          </p>
                        </div>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(sja.status)}`}>
                          {sja.status === 'completed' ? 'Fullført' : 'Pågående'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'avvik' && (
            <div>
              <div className="flex justify-between items-center mb-4">
                <h4 className="font-medium text-gray-900">Avviksskjemaer</h4>
                <button 
                  onClick={() => setShowCreateForm('avvik')}
                  className="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-lg text-sm transition-colors"
                >
                  Rapporter avvik
                </button>
              </div>
              
              {projectHMS.avvik.length === 0 ? (
                <div className="text-center py-8 bg-gray-50 rounded-lg">
                  <FileText className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                  <p className="text-gray-500">Ingen avvik rapportert for dette prosjektet</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {projectHMS.avvik.map((avvik) => (
                    <div key={avvik.id} className="bg-gray-50 rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h5 className="font-medium text-gray-900">{avvik.title}</h5>
                          <p className="text-sm text-gray-600">
                            Rapportert: {new Date(avvik.date).toLocaleDateString('no-NO')}
                          </p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRiskColor(avvik.severity)}`}>
                            {avvik.severity === 'high' ? 'Høy' : avvik.severity === 'medium' ? 'Middels' : 'Lav'}
                          </span>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(avvik.status)}`}>
                            {avvik.status === 'closed' ? 'Lukket' : 'Åpen'}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'crew' && (
            <div>
              <div className="flex justify-between items-center mb-4">
                <h4 className="font-medium text-gray-900">Mannskapsliste</h4>
                <button
                  onClick={() => setShowCrewForm(true)}
                  className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm transition-colors flex items-center space-x-2"
                >
                  <Plus className="w-4 h-4" />
                  <span>Legg til mannskap</span>
                </button>
              </div>

              {showCrewForm && (
                <div className="bg-gray-50 rounded-lg p-4 mb-4 border border-gray-200">
                  <form onSubmit={handleSubmitCrew} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Navn *</label>
                        <input
                          type="text"
                          value={crewForm.name}
                          onChange={(e) => setCrewForm(prev => ({ ...prev, name: e.target.value }))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Telefon *</label>
                        <input
                          type="tel"
                          value={crewForm.phone}
                          onChange={(e) => setCrewForm(prev => ({ ...prev, phone: e.target.value }))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Rolle *</label>
                        <select
                          value={crewForm.role}
                          onChange={(e) => setCrewForm(prev => ({ ...prev, role: e.target.value as CrewMember['role'] }))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                          required
                        >
                          <option value="ansatt">Ansatt</option>
                          <option value="firma">Firma</option>
                          <option value="bas">BAS</option>
                          <option value="tiltakshaver">Tiltakshaver</option>
                          <option value="verneombud">Verneombud</option>
                          <option value="underentreprenor">Underentreprenør</option>
                          <option value="annet">Annet</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Firma/Selskap</label>
                        <input
                          type="text"
                          value={crewForm.company}
                          onChange={(e) => setCrewForm(prev => ({ ...prev, company: e.target.value }))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                          placeholder="Navn på firma"
                        />
                      </div>

                      <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Datoer til stede</label>
                        <div className="space-y-2">
                          {crewForm.datePresent.map((date, index) => (
                            <div key={index} className="flex items-center space-x-2">
                              <input
                                type="date"
                                value={date}
                                onChange={(e) => {
                                  const newDates = [...crewForm.datePresent];
                                  newDates[index] = e.target.value;
                                  setCrewForm(prev => ({ ...prev, datePresent: newDates }));
                                }}
                                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                              />
                              {crewForm.datePresent.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => removeDatePresent(index)}
                                  className="p-2 text-red-600 hover:text-red-800"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          ))}
                          <button
                            type="button"
                            onClick={addDatePresent}
                            className="text-sm text-green-600 hover:text-green-700 flex items-center space-x-1"
                          >
                            <Plus className="w-4 h-4" />
                            <span>Legg til dato</span>
                          </button>
                        </div>
                      </div>

                      <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Merknader</label>
                        <textarea
                          value={crewForm.notes}
                          onChange={(e) => setCrewForm(prev => ({ ...prev, notes: e.target.value }))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                          rows={2}
                          placeholder="Tilleggsinformasjon"
                        />
                      </div>
                    </div>

                    <div className="flex space-x-2">
                      <button
                        type="submit"
                        className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                      >
                        {editingCrewId ? 'Oppdater' : 'Lagre'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowCrewForm(false);
                          setEditingCrewId(null);
                          setCrewForm({
                            name: '',
                            phone: '',
                            role: 'ansatt',
                            company: '',
                            datePresent: [new Date().toISOString().split('T')[0]],
                            notes: ''
                          });
                        }}
                        className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                      >
                        Avbryt
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {crewMembers.length === 0 ? (
                <div className="text-center py-8 bg-gray-50 rounded-lg">
                  <Users className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                  <p className="text-gray-500">Ingen mannskap registrert for dette prosjektet</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {crewMembers.map((member) => {
                    const roleLabels: Record<CrewMember['role'], string> = {
                      firma: 'Firma',
                      bas: 'BAS',
                      ansatt: 'Ansatt',
                      tiltakshaver: 'Tiltakshaver',
                      verneombud: 'Verneombud',
                      underentreprenor: 'Underentreprenør',
                      annet: 'Annet'
                    };

                    return (
                      <div key={member.id} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center space-x-3 mb-2">
                              <Users className="w-5 h-5 text-green-600" />
                              <div>
                                <h5 className="font-semibold text-gray-900">{member.name}</h5>
                                <p className="text-sm text-gray-600">{roleLabels[member.role]}</p>
                              </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm mt-3">
                              <div className="flex items-center space-x-2 text-gray-600">
                                <Phone className="w-4 h-4" />
                                <span>{member.phone}</span>
                              </div>
                              {member.company && (
                                <div className="text-gray-600">
                                  <span className="font-medium">Firma:</span> {member.company}
                                </div>
                              )}
                            </div>

                            <div className="mt-3">
                              <p className="text-xs font-medium text-gray-600 mb-1">Til stede:</p>
                              <div className="flex flex-wrap gap-1">
                                {member.datePresent.sort().map((date, index) => (
                                  <span key={index} className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs">
                                    {new Date(date).toLocaleDateString('no-NO')}
                                  </span>
                                ))}
                              </div>
                            </div>

                            {member.notes && (
                              <p className="text-sm text-gray-600 mt-2 italic">{member.notes}</p>
                            )}
                          </div>

                          <div className="flex items-center space-x-2 ml-4">
                            <button
                              onClick={() => handleEditCrew(member)}
                              className="p-2 text-gray-400 hover:text-blue-600 transition-colors"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteCrew(member.id)}
                              className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Summary */}
        <div className="mt-8 pt-6 border-t border-gray-200">
          <h4 className="font-medium text-gray-900 mb-4">HMS-sammendrag for prosjekt</h4>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-red-600">Risikovurderinger</p>
                  <p className="text-2xl font-bold text-red-700">{projectHMS.ros.length}</p>
                </div>
                <AlertTriangle className="w-8 h-8 text-red-600" />
              </div>
            </div>
            
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-blue-600">SJA-er</p>
                  <p className="text-2xl font-bold text-blue-700">{projectHMS.sja.length}</p>
                </div>
                <ClipboardCheck className="w-8 h-8 text-blue-600" />
              </div>
            </div>
            
            <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-orange-600">Avvik</p>
                  <p className="text-2xl font-bold text-orange-700">{projectHMS.avvik.length}</p>
                </div>
                <FileText className="w-8 h-8 text-orange-600" />
              </div>
            </div>

            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-green-600">Mannskap</p>
                  <p className="text-2xl font-bold text-green-700">{crewMembers.length}</p>
                </div>
                <Users className="w-8 h-8 text-green-600" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}