import React, { useState } from 'react';
import { ArrowLeft, Plus, HardHat, Edit, Trash2, AlertCircle, CheckCircle } from 'lucide-react';

interface Equipment {
  id: string;
  name: string;
  type: string;
  purchaseDate: string;
  lastInspection: string;
  nextInspection: string;
  condition: 'good' | 'acceptable' | 'needs_attention';
  assignedTo?: string;
  serialNumber?: string;
  notes?: string;
}

interface VerneutstyrOverviewProps {
  onBack?: () => void;
}

export function VerneutstyrOverview({ onBack }: VerneutstyrOverviewProps) {
  const [equipment, setEquipment] = useState<Equipment[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [form, setForm] = useState({
    name: '',
    type: 'hjelm',
    purchaseDate: new Date().toISOString().split('T')[0],
    lastInspection: new Date().toISOString().split('T')[0],
    nextInspection: '',
    condition: 'good' as 'good' | 'acceptable' | 'needs_attention',
    assignedTo: '',
    serialNumber: '',
    notes: ''
  });

  React.useEffect(() => {
    const saved = localStorage.getItem('verneutstyr');
    if (saved) {
      setEquipment(JSON.parse(saved));
    }
  }, []);

  React.useEffect(() => {
    localStorage.setItem('verneutstyr', JSON.stringify(equipment));
  }, [equipment]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (editingId) {
      setEquipment(prev => prev.map(item =>
        item.id === editingId ? { ...form, id: editingId } : item
      ));
      setEditingId(null);
    } else {
      const newEquipment: Equipment = {
        ...form,
        id: Date.now().toString()
      };
      setEquipment(prev => [...prev, newEquipment]);
    }

    setShowForm(false);
    setForm({
      name: '',
      type: 'hjelm',
      purchaseDate: new Date().toISOString().split('T')[0],
      lastInspection: new Date().toISOString().split('T')[0],
      nextInspection: '',
      condition: 'good',
      assignedTo: '',
      serialNumber: '',
      notes: ''
    });
  };

  const handleEdit = (item: Equipment) => {
    setForm(item);
    setEditingId(item.id);
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Er du sikker på at du vil slette dette utstyret?')) {
      setEquipment(prev => prev.filter(item => item.id !== id));
    }
  };

  const getConditionColor = (condition: string) => {
    switch (condition) {
      case 'good': return 'text-green-600 bg-green-50 border-green-200';
      case 'acceptable': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'needs_attention': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getConditionLabel = (condition: string) => {
    switch (condition) {
      case 'good': return 'God stand';
      case 'acceptable': return 'Akseptabel';
      case 'needs_attention': return 'Trenger oppmerksomhet';
      default: return condition;
    }
  };

  const isInspectionDue = (nextInspection: string) => {
    const today = new Date();
    const inspectionDate = new Date(nextInspection);
    const daysUntil = Math.ceil((inspectionDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    return daysUntil <= 30;
  };

  const equipmentTypes = [
    { value: 'hjelm', label: 'Hjelm' },
    { value: 'vernebriller', label: 'Vernebriller' },
    { value: 'hørselvern', label: 'Hørselvern' },
    { value: 'hansker', label: 'Hansker' },
    { value: 'vernefotter', label: 'Vernefotter' },
    { value: 'sele', label: 'Fallsikringssele' },
    { value: 'verneklær', label: 'Verneklær' },
    { value: 'åndedrettsvern', label: 'Åndedrettsvern' },
    { value: 'annet', label: 'Annet' }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Verneutstyr</h2>
          <p className="text-gray-600">Oversikt og kontroll av personlig verneutstyr</p>
        </div>

        <div className="flex items-center space-x-4">
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center space-x-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Nytt utstyr</span>
          </button>
          {onBack && (
            <button
              onClick={onBack}
              className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Tilbake</span>
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-green-600">I god stand</p>
              <p className="text-2xl font-bold text-green-700">
                {equipment.filter(e => e.condition === 'good').length}
              </p>
            </div>
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>
        </div>

        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-yellow-600">Trenger kontroll</p>
              <p className="text-2xl font-bold text-yellow-700">
                {equipment.filter(e => isInspectionDue(e.nextInspection)).length}
              </p>
            </div>
            <AlertCircle className="w-8 h-8 text-yellow-600" />
          </div>
        </div>

        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-red-600">Trenger oppmerksomhet</p>
              <p className="text-2xl font-bold text-red-700">
                {equipment.filter(e => e.condition === 'needs_attention').length}
              </p>
            </div>
            <AlertCircle className="w-8 h-8 text-red-600" />
          </div>
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-semibold text-gray-900 mb-6">
              {editingId ? 'Rediger verneutstyr' : 'Nytt verneutstyr'}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Navn/Beskrivelse *</label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Type *</label>
                  <select
                    value={form.type}
                    onChange={(e) => setForm(prev => ({ ...prev, type: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500"
                    required
                  >
                    {equipmentTypes.map(type => (
                      <option key={type.value} value={type.value}>{type.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Serienummer</label>
                  <input
                    type="text"
                    value={form.serialNumber}
                    onChange={(e) => setForm(prev => ({ ...prev, serialNumber: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Tildelt til</label>
                  <input
                    type="text"
                    value={form.assignedTo}
                    onChange={(e) => setForm(prev => ({ ...prev, assignedTo: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500"
                    placeholder="Navn på ansatt"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Kjøpsdato *</label>
                  <input
                    type="date"
                    value={form.purchaseDate}
                    onChange={(e) => setForm(prev => ({ ...prev, purchaseDate: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Siste kontroll *</label>
                  <input
                    type="date"
                    value={form.lastInspection}
                    onChange={(e) => setForm(prev => ({ ...prev, lastInspection: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Neste kontroll *</label>
                  <input
                    type="date"
                    value={form.nextInspection}
                    onChange={(e) => setForm(prev => ({ ...prev, nextInspection: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Tilstand *</label>
                  <select
                    value={form.condition}
                    onChange={(e) => setForm(prev => ({ ...prev, condition: e.target.value as any }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500"
                    required
                  >
                    <option value="good">God stand</option>
                    <option value="acceptable">Akseptabel</option>
                    <option value="needs_attention">Trenger oppmerksomhet</option>
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Merknader</label>
                  <textarea
                    value={form.notes}
                    onChange={(e) => setForm(prev => ({ ...prev, notes: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500"
                    rows={3}
                    placeholder="Tilleggsinformasjon"
                  />
                </div>
              </div>

              <div className="flex space-x-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setEditingId(null);
                  }}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Avbryt
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                  {editingId ? 'Oppdater' : 'Lagre'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Registrert utstyr</h3>

          {equipment.length === 0 ? (
            <div className="text-center py-12 bg-gray-50 rounded-xl border-2 border-dashed border-gray-300">
              <HardHat className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 text-lg mb-2">Ingen verneutstyr registrert</p>
              <p className="text-gray-400 text-sm">Klikk på "Nytt utstyr" for å legge til</p>
            </div>
          ) : (
            <div className="space-y-3">
              {equipment.map((item) => {
                const isDue = isInspectionDue(item.nextInspection);
                return (
                  <div
                    key={item.id}
                    className={`border rounded-lg p-4 ${isDue ? 'border-yellow-300 bg-yellow-50' : 'border-gray-200'}`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <HardHat className="w-6 h-6 text-red-600" />
                          <div>
                            <h4 className="font-semibold text-gray-900">{item.name}</h4>
                            <p className="text-sm text-gray-600">
                              {equipmentTypes.find(t => t.value === item.type)?.label}
                            </p>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                          <div>
                            <p className="text-gray-500">Kjøpt</p>
                            <p className="font-medium text-gray-900">
                              {new Date(item.purchaseDate).toLocaleDateString('no-NO')}
                            </p>
                          </div>
                          <div>
                            <p className="text-gray-500">Siste kontroll</p>
                            <p className="font-medium text-gray-900">
                              {new Date(item.lastInspection).toLocaleDateString('no-NO')}
                            </p>
                          </div>
                          <div>
                            <p className="text-gray-500">Neste kontroll</p>
                            <p className={`font-medium ${isDue ? 'text-yellow-700' : 'text-gray-900'}`}>
                              {new Date(item.nextInspection).toLocaleDateString('no-NO')}
                              {isDue && ' ⚠️'}
                            </p>
                          </div>
                          <div>
                            <p className="text-gray-500">Tilstand</p>
                            <span className={`inline-block px-2 py-1 rounded text-xs font-medium border ${getConditionColor(item.condition)}`}>
                              {getConditionLabel(item.condition)}
                            </span>
                          </div>
                        </div>

                        {item.assignedTo && (
                          <p className="text-sm text-gray-600 mt-2">
                            <span className="font-medium">Tildelt:</span> {item.assignedTo}
                          </p>
                        )}

                        {item.serialNumber && (
                          <p className="text-sm text-gray-600 mt-1">
                            <span className="font-medium">Serienr:</span> {item.serialNumber}
                          </p>
                        )}

                        {item.notes && (
                          <p className="text-sm text-gray-600 mt-2 italic">{item.notes}</p>
                        )}
                      </div>

                      <div className="flex items-center space-x-2 ml-4">
                        <button
                          onClick={() => handleEdit(item)}
                          className="p-2 text-gray-400 hover:text-blue-600 transition-colors"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(item.id)}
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
      </div>
    </div>
  );
}
