import React, { useState } from 'react';
import { ArrowLeft, Plus, FileText, Save, Eye, Trash2, Calendar, Building, Printer, Download } from 'lucide-react';
import { Project } from '../../types';
import { downloadAsPDF, generateProjectDescriptionHTML } from '../../utils/downloadUtils';
import { useProjectDescriptions } from '../../hooks/useProjectDescriptions';

interface ProjectDescriptionTemplateProps {
  project: Project;
  onBack: () => void;
}

export function ProjectDescriptionTemplate({ project, onBack }: ProjectDescriptionTemplateProps) {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const { descriptions, loading, createDescription, deleteDescription } = useProjectDescriptions(project.id);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    scope: '',
    deliverables: [''],
    timeline: '',
    requirements: [''],
    materials: [''],
    workProcess: '',
    qualityStandards: '',
    safetyRequirements: '',
    notes: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      await createDescription({
        project_id: project.id,
        title: formData.title,
        description: formData.description,
        scope: formData.scope,
        deliverables: formData.deliverables.filter(d => d.trim() !== ''),
        timeline: formData.timeline,
        requirements: formData.requirements.filter(r => r.trim() !== ''),
        materials: formData.materials.filter(m => m.trim() !== ''),
        work_process: formData.workProcess,
        quality_standards: formData.qualityStandards,
        safety_requirements: formData.safetyRequirements,
        notes: formData.notes
      });

      setShowCreateForm(false);
      setFormData({
        title: '',
        description: '',
        scope: '',
        deliverables: [''],
        timeline: '',
        requirements: [''],
        materials: [''],
        workProcess: '',
        qualityStandards: '',
        safetyRequirements: '',
        notes: ''
      });
    } catch (error) {
      alert('Kunne ikke lagre beskrivelsen. Prøv igjen.');
    }
  };

  const addDeliverable = () => {
    setFormData(prev => ({
      ...prev,
      deliverables: [...prev.deliverables, '']
    }));
  };

  const updateDeliverable = (index: number, value: string) => {
    setFormData(prev => ({
      ...prev,
      deliverables: prev.deliverables.map((d, i) => i === index ? value : d)
    }));
  };

  const addRequirement = () => {
    setFormData(prev => ({
      ...prev,
      requirements: [...prev.requirements, '']
    }));
  };

  const updateRequirement = (index: number, value: string) => {
    setFormData(prev => ({
      ...prev,
      requirements: prev.requirements.map((r, i) => i === index ? value : r)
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

  const handleDeleteDescription = async (id: string) => {
    if (confirm('Er du sikker på at du vil slette denne beskrivelsen?')) {
      try {
        await deleteDescription(id);
      } catch (error) {
        alert('Kunne ikke slette beskrivelsen. Prøv igjen.');
      }
    }
  };

  const handlePrintDescription = (description: ProjectDescriptionData) => {
    const printContent = `
      <div style="font-family: Arial, sans-serif; padding: 20px; max-width: 800px;">
        <h1 style="color: #1f2937; border-bottom: 2px solid #e5e7eb; padding-bottom: 10px;">${description.title}</h1>
        
        <div style="margin: 20px 0; padding: 15px; background-color: #f9fafb; border-radius: 8px;">
          <p><strong>Prosjekt:</strong> ${description.projectName}</p>
          <p><strong>Kunde:</strong> ${description.customerName}</p>
          <p><strong>Opprettet:</strong> ${new Date(description.createdAt).toLocaleDateString('no-NO')}</p>
        </div>
        
        <h2 style="color: #374151; margin-top: 30px;">Generell beskrivelse</h2>
        <p style="line-height: 1.6;">${description.description}</p>
        
        <h2 style="color: #374151; margin-top: 30px;">Arbeidsomfang</h2>
        <p style="line-height: 1.6;">${description.scope}</p>
        
        ${description.deliverables.length > 0 ? `
          <h2 style="color: #374151; margin-top: 30px;">Leveranser</h2>
          <ul style="line-height: 1.6;">
            ${description.deliverables.map(d => `<li>${d}</li>`).join('')}
          </ul>
        ` : ''}
        
        ${description.timeline ? `
          <h2 style="color: #374151; margin-top: 30px;">Tidsramme</h2>
          <p style="line-height: 1.6;">${description.timeline}</p>
        ` : ''}
        
        ${description.requirements.length > 0 ? `
          <h2 style="color: #374151; margin-top: 30px;">Krav og forutsetninger</h2>
          <ul style="line-height: 1.6;">
            ${description.requirements.map(r => `<li>${r}</li>`).join('')}
          </ul>
        ` : ''}
        
        ${description.materials.length > 0 ? `
          <h2 style="color: #374151; margin-top: 30px;">Materialer</h2>
          <ul style="line-height: 1.6;">
            ${description.materials.map(m => `<li>${m}</li>`).join('')}
          </ul>
        ` : ''}
        
        ${description.workProcess ? `
          <h2 style="color: #374151; margin-top: 30px;">Arbeidsprosess</h2>
          <p style="line-height: 1.6;">${description.workProcess}</p>
        ` : ''}
        
        ${description.qualityStandards ? `
          <h2 style="color: #374151; margin-top: 30px;">Kvalitetsstandarder</h2>
          <p style="line-height: 1.6;">${description.qualityStandards}</p>
        ` : ''}
        
        ${description.safetyRequirements ? `
          <h2 style="color: #374151; margin-top: 30px;">Sikkerhetskrav</h2>
          <p style="line-height: 1.6;">${description.safetyRequirements}</p>
        ` : ''}
        
        ${description.notes ? `
          <h2 style="color: #374151; margin-top: 30px;">Merknader</h2>
          <p style="line-height: 1.6;">${description.notes}</p>
        ` : ''}
        
        <hr style="margin: 40px 0; border: none; border-top: 1px solid #e5e7eb;">
        <p style="color: #6b7280; font-size: 12px; text-align: center;">
          Utskrevet: ${new Date().toLocaleDateString('no-NO')} ${new Date().toLocaleTimeString('no-NO')}
        </p>
      </div>
    `;
    
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(printContent);
      printWindow.document.close();
      printWindow.print();
    }
  };

  if (showCreateForm) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Ny prosjektbeskrivelse</h2>
            <p className="text-gray-600">{project.name}</p>
            <p className="text-sm text-gray-500">Kunde: {project.customer_name}</p>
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
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tittel *
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="f.eks. Hovedbeskrivelse - Takarbeid"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Generell beskrivelse *
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Kort beskrivelse av oppdraget..."
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Arbeidsomfang *
            </label>
            <textarea
              value={formData.scope}
              onChange={(e) => setFormData(prev => ({ ...prev, scope: e.target.value }))}
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Detaljert beskrivelse av hva arbeidet omfatter..."
              required
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="block text-sm font-medium text-gray-700">
                Leveranser
              </label>
              <button
                type="button"
                onClick={addDeliverable}
                className="text-blue-600 hover:text-blue-700 text-sm font-medium"
              >
                + Legg til leveranse
              </button>
            </div>
            <div className="space-y-2">
              {formData.deliverables.map((deliverable, index) => (
                <input
                  key={index}
                  type="text"
                  value={deliverable}
                  onChange={(e) => updateDeliverable(index, e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="f.eks. Komplett nytt tak med nye takstein"
                />
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tidsramme
            </label>
            <input
              type="text"
              value={formData.timeline}
              onChange={(e) => setFormData(prev => ({ ...prev, timeline: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="f.eks. 3-4 uker avhengig av værforhold"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="block text-sm font-medium text-gray-700">
                Krav og forutsetninger
              </label>
              <button
                type="button"
                onClick={addRequirement}
                className="text-blue-600 hover:text-blue-700 text-sm font-medium"
              >
                + Legg til krav
              </button>
            </div>
            <div className="space-y-2">
              {formData.requirements.map((requirement, index) => (
                <input
                  key={index}
                  type="text"
                  value={requirement}
                  onChange={(e) => updateRequirement(index, e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="f.eks. Tilgang til tak via stige eller lift"
                />
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="block text-sm font-medium text-gray-700">
                Materialer
              </label>
              <button
                type="button"
                onClick={addMaterial}
                className="text-blue-600 hover:text-blue-700 text-sm font-medium"
              >
                + Legg til materiale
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
                  placeholder="f.eks. Takstein - type Monier Rubin 13v"
                />
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Arbeidsprosess
            </label>
            <textarea
              value={formData.workProcess}
              onChange={(e) => setFormData(prev => ({ ...prev, workProcess: e.target.value }))}
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Beskrivelse av hvordan arbeidet skal utføres..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Kvalitetsstandarder
            </label>
            <textarea
              value={formData.qualityStandards}
              onChange={(e) => setFormData(prev => ({ ...prev, qualityStandards: e.target.value }))}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Standarder og krav til kvalitet..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Sikkerhetskrav
            </label>
            <textarea
              value={formData.safetyRequirements}
              onChange={(e) => setFormData(prev => ({ ...prev, safetyRequirements: e.target.value }))}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="HMS-krav og sikkerhetstiltak..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Merknader
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Ytterligere merknader eller spesielle forhold..."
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
              <span>Lagre beskrivelse</span>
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
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Prosjektbeskrivelser</h2>
          <p className="text-gray-600">{project.name}</p>
          <p className="text-sm text-gray-500 mt-1">
            Kunde: {project.customer_name}
          </p>
          <p className="text-sm text-gray-500">
            {descriptions.length} {descriptions.length === 1 ? 'beskrivelse' : 'beskrivelser'}
          </p>
        </div>
        
        <div className="flex items-center space-x-4">
          <button
            onClick={() => setShowCreateForm(true)}
            className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Ny beskrivelse</span>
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

      {descriptions.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-xl border-2 border-dashed border-gray-300">
          <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500 text-lg mb-2">Ingen prosjektbeskrivelser opprettet ennå</p>
          <p className="text-gray-400 text-sm mb-4">Opprett den første beskrivelsen for dette prosjektet</p>
          <button
            onClick={() => setShowCreateForm(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition-colors"
          >
            Opprett beskrivelse
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {descriptions.map((description) => (
            <div
              key={description.id}
              className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    <FileText className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 text-lg">{description.title}</h3>
                    <div className="flex items-center space-x-4 text-sm text-gray-500 mt-1">
                      <div className="flex items-center space-x-1">
                        <Calendar className="w-4 h-4" />
                        <span>Opprettet: {new Date(description.createdAt).toLocaleDateString('no-NO')}</span>
                      </div>
                      <span>•</span>
                      <div className="flex items-center space-x-1">
                        <Building className="w-4 h-4" />
                        <span>Kunde: {description.customerName}</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => downloadAsPDF(generateProjectDescriptionHTML(description), `Prosjektbeskrivelse_${description.title.replace(/[^a-zA-Z0-9]/g, '_')}`)}
                    className="p-2 text-gray-400 hover:text-blue-600 transition-colors"
                    title="Last ned som PDF"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handlePrintDescription(description)}
                    className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                    title="Skriv ut"
                  >
                    <Printer className="w-4 h-4" />
                  </button>
                  <button className="flex items-center space-x-2 text-blue-600 hover:text-blue-700 transition-colors">
                    <Eye className="w-4 h-4" />
                    <span>Vis detaljer</span>
                  </button>
                  <button
                    onClick={() => handleDeleteDescription(description.id)}
                    className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="mb-4">
                <p className="text-gray-600 text-sm">{description.description}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Arbeidsomfang</h4>
                  <p className="text-gray-600 text-sm">{description.scope}</p>
                </div>
                
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Leveranser ({description.deliverables.length})</h4>
                  <div className="space-y-1">
                    {description.deliverables.slice(0, 3).map((deliverable, index) => (
                      <div key={index} className="text-sm text-gray-600">
                        • {deliverable}
                      </div>
                    ))}
                    {description.deliverables.length > 3 && (
                      <p className="text-xs text-gray-500">+ {description.deliverables.length - 3} flere leveranser</p>
                    )}
                  </div>
                </div>
                
                {description.timeline && (
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Tidsramme</h4>
                    <p className="text-gray-600 text-sm">{description.timeline}</p>
                  </div>
                )}
                
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Materialer ({description.materials.length})</h4>
                  <div className="space-y-1">
                    {description.materials.slice(0, 3).map((material, index) => (
                      <div key={index} className="text-sm text-gray-600">
                        • {material}
                      </div>
                    ))}
                    {description.materials.length > 3 && (
                      <p className="text-xs text-gray-500">+ {description.materials.length - 3} flere materialer</p>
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