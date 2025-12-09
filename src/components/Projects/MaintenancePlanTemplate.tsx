import React, { useState } from 'react';
import { ArrowLeft, Plus, Calendar, Save, Eye, Trash2, Wrench, Printer, Download } from 'lucide-react';
import { Project } from '../../types';
import { downloadAsJSON, downloadAsPDF, generateMaintenancePlanHTML } from '../../utils/downloadUtils';
import { useMaintenancePlans, MaintenanceItem } from '../../hooks/useMaintenancePlans';

interface MaintenancePlanTemplateProps {
  project: Project;
  onBack: () => void;
}

export function MaintenancePlanTemplate({ project, onBack }: MaintenancePlanTemplateProps) {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const { plans, loading, createPlan, deletePlan } = useMaintenancePlans(project.id);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    validFrom: new Date().toISOString().split('T')[0],
    validTo: '',
    items: [
      {
        id: '1',
        element: '',
        task: '',
        frequency: '',
        interval: 1,
        intervalType: 'år' as const,
        description: '',
        responsible: '',
        estimatedCost: 0,
        priority: 'middels' as const
      }
    ],
    generalNotes: '',
    contactInfo: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      await createPlan({
        project_id: project.id,
        title: formData.title,
        description: formData.description,
        valid_from: formData.validFrom,
        valid_to: formData.validTo || undefined,
        items: formData.items.filter(item => item.element.trim() !== '' && item.task.trim() !== ''),
        general_notes: formData.generalNotes,
        contact_info: formData.contactInfo
      });

      setShowCreateForm(false);
      setFormData({
        title: '',
        description: '',
        validFrom: new Date().toISOString().split('T')[0],
        validTo: '',
        items: [
          {
            id: '1',
            element: '',
            task: '',
            frequency: '',
            interval: 1,
            intervalType: 'år',
            description: '',
            responsible: '',
            estimatedCost: 0,
            priority: 'middels'
          }
        ],
        generalNotes: '',
        contactInfo: ''
      });
    } catch (error) {
      alert('Kunne ikke lagre vedlikeholdsplan. Prøv igjen.');
    }
  };

  const addMaintenanceItem = () => {
    setFormData(prev => ({
      ...prev,
      items: [...prev.items, {
        id: Date.now().toString(),
        element: '',
        task: '',
        frequency: '',
        interval: 1,
        intervalType: 'år',
        description: '',
        responsible: '',
        estimatedCost: 0,
        priority: 'middels'
      }]
    }));
  };

  const updateMaintenanceItem = (index: number, field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      items: prev.items.map((item, i) => {
        if (i === index) {
          const updated = { ...item, [field]: value };
          // Auto-generate frequency when interval or intervalType changes
          if (field === 'interval' || field === 'intervalType') {
            if (updated.interval && updated.intervalType) {
              if (updated.intervalType === 'måneder') {
                if (updated.interval === 1) {
                  updated.frequency = 'Månedlig';
                } else if (updated.interval === 6) {
                  updated.frequency = '2 ganger per år';
                } else {
                  updated.frequency = `Hvert ${updated.interval}. måned`;
                }
              } else {
                if (updated.interval === 1) {
                  updated.frequency = 'Årlig';
                } else {
                  updated.frequency = `Hvert ${updated.interval}. år`;
                }
              }
            }
          }
          return updated;
        }
        return item;
      })
    }));
  };

  const removeMaintenanceItem = (index: number) => {
    setFormData(prev => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index)
    }));
  };

  const handleDeletePlan = async (id: string) => {
    if (confirm('Er du sikker på at du vil slette denne vedlikeholdsplanen?')) {
      try {
        await deletePlan(id);
      } catch (error) {
        alert('Kunne ikke slette vedlikeholdsplan. Prøv igjen.');
      }
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'høy': return 'bg-red-100 text-red-800';
      case 'middels': return 'bg-yellow-100 text-yellow-800';
      case 'lav': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('no-NO', {
      style: 'currency',
      currency: 'NOK',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const handlePrintPlan = (plan: any) => {
    const planData = {
      ...plan,
      projectName: project.name,
      customerName: project.customer_name || 'Kunde',
      validFrom: plan.valid_from,
      validTo: plan.valid_to,
      generalNotes: plan.general_notes,
      contactInfo: plan.contact_info,
      createdAt: plan.created_at
    };
    const html = generateMaintenancePlanHTML(planData);
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="UTF-8">
            <title>${plan.title}</title>
            <style>
              body {
                font-family: Arial, sans-serif;
                padding: 20px;
                max-width: 800px;
                margin: 0 auto;
              }
              table {
                width: 100%;
                border-collapse: collapse;
                margin: 15px 0;
              }
              th, td {
                border: 1px solid #d1d5db;
                padding: 8px;
                text-align: left;
              }
              th {
                background-color: #f3f4f6;
              }
            </style>
          </head>
          <body>
            ${html}
          </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.print();
    }
  };

  if (showCreateForm) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Ny vedlikeholdsplan</h2>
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
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Plan tittel *
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="f.eks. Vedlikeholdsplan - Enebolig"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Gyldig fra *
              </label>
              <input
                type="date"
                value={formData.validFrom}
                onChange={(e) => setFormData(prev => ({ ...prev, validFrom: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Gyldig til
              </label>
              <input
                type="date"
                value={formData.validTo}
                onChange={(e) => setFormData(prev => ({ ...prev, validTo: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Beskrivelse *
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Generell beskrivelse av vedlikeholdsplanen..."
              required
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-4">
              <label className="block text-sm font-medium text-gray-700">
                Vedlikeholdsoppgaver *
              </label>
              <button
                type="button"
                onClick={addMaintenanceItem}
                className="flex items-center space-x-2 text-blue-600 hover:text-blue-700 text-sm font-medium"
              >
                <Plus className="w-4 h-4" />
                <span>Legg til oppgave</span>
              </button>
            </div>
            
            <div className="space-y-4">
              {formData.items.map((item, index) => (
                <div key={item.id} className="border border-gray-200 rounded-lg p-4 bg-gray-50">
                  <div className="flex justify-between items-center mb-4">
                    <h4 className="font-medium text-gray-900">Vedlikeholdsoppgave {index + 1}</h4>
                    {formData.items.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeMaintenanceItem(index)}
                        className="text-red-600 hover:text-red-700 text-sm"
                      >
                        Fjern
                      </button>
                    )}
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">
                        Element/Komponent *
                      </label>
                      <input
                        type="text"
                        value={item.element}
                        onChange={(e) => updateMaintenanceItem(index, 'element', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                        placeholder="f.eks. Kledning, Dører, Takrenner"
                        required
                      />
                    </div>
                    
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">
                        Vedlikeholdsoppgave *
                      </label>
                      <input
                        type="text"
                        value={item.task}
                        onChange={(e) => updateMaintenanceItem(index, 'task', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                        placeholder="f.eks. Maling, Smøring, Rengjøring"
                        required
                      />
                    </div>
                    
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">
                        Intervall *
                      </label>
                      <div className="flex space-x-2">
                        <input
                          type="number"
                          min="1"
                          value={item.interval}
                          onChange={(e) => updateMaintenanceItem(index, 'interval', parseInt(e.target.value) || 1)}
                          className="w-20 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                          required
                        />
                        <select
                          value={item.intervalType}
                          onChange={(e) => updateMaintenanceItem(index, 'intervalType', e.target.value)}
                          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                        >
                          <option value="måneder">Måneder</option>
                          <option value="år">År</option>
                        </select>
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">
                        Frekvens (genereres automatisk)
                      </label>
                      <input
                        type="text"
                        value={item.frequency}
                        onChange={(e) => updateMaintenanceItem(index, 'frequency', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm bg-gray-100"
                        placeholder="Genereres automatisk"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">
                        Prioritet
                      </label>
                      <select
                        value={item.priority}
                        onChange={(e) => updateMaintenanceItem(index, 'priority', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                      >
                        <option value="lav">Lav</option>
                        <option value="middels">Middels</option>
                        <option value="høy">Høy</option>
                      </select>
                    </div>
                    
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">
                        Ansvarlig
                      </label>
                      <input
                        type="text"
                        value={item.responsible || ''}
                        onChange={(e) => updateMaintenanceItem(index, 'responsible', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                        placeholder="f.eks. Huseier, Fagperson"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">
                        Estimert kostnad (NOK)
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={item.estimatedCost || ''}
                        onChange={(e) => updateMaintenanceItem(index, 'estimatedCost', parseInt(e.target.value) || 0)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                        placeholder="0"
                      />
                    </div>
                    
                    <div className="md:col-span-2">
                      <label className="block text-xs font-medium text-gray-600 mb-1">
                        Beskrivelse
                      </label>
                      <textarea
                        value={item.description || ''}
                        onChange={(e) => updateMaintenanceItem(index, 'description', e.target.value)}
                        rows={2}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                        placeholder="Detaljert beskrivelse av vedlikeholdsoppgaven..."
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Generelle merknader
            </label>
            <textarea
              value={formData.generalNotes}
              onChange={(e) => setFormData(prev => ({ ...prev, generalNotes: e.target.value }))}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Generelle merknader om vedlikeholdsplanen..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Kontaktinformasjon
            </label>
            <textarea
              value={formData.contactInfo}
              onChange={(e) => setFormData(prev => ({ ...prev, contactInfo: e.target.value }))}
              rows={2}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Kontaktinformasjon for spørsmål om vedlikeholdsplanen..."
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
              <span>Lagre vedlikeholdsplan</span>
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
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Vedlikeholdsplaner</h2>
          <p className="text-gray-600">{project.name}</p>
          <p className="text-sm text-gray-500 mt-1">
            Kunde: {project.customer_name}
          </p>
          <p className="text-sm text-gray-500">
            {plans.length} {plans.length === 1 ? 'plan' : 'planer'}
          </p>
        </div>
        
        <div className="flex items-center space-x-4">
          <button
            onClick={() => setShowCreateForm(true)}
            className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Ny vedlikeholdsplan</span>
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
          <p className="text-gray-500">Laster vedlikeholdsplaner...</p>
        </div>
      ) : plans.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-xl border-2 border-dashed border-gray-300">
          <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500 text-lg mb-2">Ingen vedlikeholdsplaner opprettet ennå</p>
          <p className="text-gray-400 text-sm mb-4">Opprett den første vedlikeholdsplanen for dette prosjektet</p>
          <button
            onClick={() => setShowCreateForm(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition-colors"
          >
            Opprett vedlikeholdsplan
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {plans.map((plan) => {
            const totalCost = plan.items.reduce((sum, item) => sum + (item.estimatedCost || 0), 0);
            
            return (
              <div
                key={plan.id}
                className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                      <Wrench className="w-5 h-5 text-green-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 text-lg">{plan.title}</h3>
                      <div className="flex items-center space-x-4 text-sm text-gray-500 mt-1">
                        <div className="flex items-center space-x-1">
                          <Calendar className="w-4 h-4" />
                          <span>Gyldig fra: {new Date(plan.valid_from).toLocaleDateString('no-NO')}</span>
                        </div>
                        {plan.valid_to && (
                          <>
                            <span>•</span>
                            <span>Til: {new Date(plan.valid_to).toLocaleDateString('no-NO')}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => {
                        const planData = {
                          ...plan,
                          projectName: project.name,
                          customerName: project.customer_name || 'Kunde',
                          validFrom: plan.valid_from,
                          validTo: plan.valid_to,
                          generalNotes: plan.general_notes,
                          contactInfo: plan.contact_info,
                          createdAt: plan.created_at
                        };
                        const html = generateMaintenancePlanHTML(planData);
                        downloadAsPDF(html, `vedlikeholdsplan-${project.name}-${plan.title}`);
                      }}
                      className="p-2 text-gray-400 hover:text-blue-600 transition-colors"
                      title="Last ned som PDF"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handlePrintPlan(plan)}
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
                      onClick={() => handleDeletePlan(plan.id)}
                      className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                      title="Slett"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="mb-4">
                  <p className="text-gray-600 text-sm">{plan.description}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
                  <div>
                    <h4 className="font-medium text-gray-900 mb-3">Vedlikeholdsoppgaver ({plan.items.length})</h4>
                    <div className="space-y-2">
                      {plan.items.slice(0, 4).map((item) => (
                        <div key={item.id} className="flex items-center justify-between text-sm">
                          <div>
                            <span className="text-gray-700 font-medium">{item.element}</span>
                            <span className="text-gray-500"> - {item.task}</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <span className="text-xs text-gray-500">{item.frequency}</span>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(item.priority)}`}>
                              {item.priority}
                            </span>
                          </div>
                        </div>
                      ))}
                      {plan.items.length > 4 && (
                        <p className="text-xs text-gray-500">+ {plan.items.length - 4} flere oppgaver</p>
                      )}
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-medium text-gray-900 mb-3">Kostnadssammendrag</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Antall oppgaver:</span>
                        <span className="font-medium text-gray-900">{plan.items.length}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Høy prioritet:</span>
                        <span className="font-medium text-red-700">
                          {plan.items.filter(item => item.priority === 'høy').length}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm pt-2 border-t border-gray-200">
                        <span className="text-gray-600">Total estimert kostnad:</span>
                        <span className="font-semibold text-gray-900">{formatCurrency(totalCost)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}