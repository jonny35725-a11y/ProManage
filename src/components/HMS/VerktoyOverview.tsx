import React, { useState } from 'react';
import { ArrowLeft, Plus, Wrench, Edit, Trash2, AlertCircle, CheckCircle } from 'lucide-react';

interface Tool {
  id: string;
  name: string;
  type: string;
  purchaseDate: string;
  lastMaintenance: string;
  nextMaintenance: string;
  condition: 'good' | 'acceptable' | 'needs_service';
  location?: string;
  serialNumber?: string;
  notes?: string;
}

interface VerktoyOverviewProps {
  onBack?: () => void;
}

export function VerktoyOverview({ onBack }: VerktoyOverviewProps) {
  const [tools, setTools] = useState<Tool[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [form, setForm] = useState({
    name: '',
    type: 'elektrisk',
    purchaseDate: new Date().toISOString().split('T')[0],
    lastMaintenance: new Date().toISOString().split('T')[0],
    nextMaintenance: '',
    condition: 'good' as 'good' | 'acceptable' | 'needs_service',
    location: '',
    serialNumber: '',
    notes: ''
  });

  React.useEffect(() => {
    const saved = localStorage.getItem('verktoy_maskiner');
    if (saved) {
      setTools(JSON.parse(saved));
    }
  }, []);

  React.useEffect(() => {
    localStorage.setItem('verktoy_maskiner', JSON.stringify(tools));
  }, [tools]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (editingId) {
      setTools(prev => prev.map(item =>
        item.id === editingId ? { ...form, id: editingId } : item
      ));
      setEditingId(null);
    } else {
      const newTool: Tool = {
        ...form,
        id: Date.now().toString()
      };
      setTools(prev => [...prev, newTool]);
    }

    setShowForm(false);
    setForm({
      name: '',
      type: 'elektrisk',
      purchaseDate: new Date().toISOString().split('T')[0],
      lastMaintenance: new Date().toISOString().split('T')[0],
      nextMaintenance: '',
      condition: 'good',
      location: '',
      serialNumber: '',
      notes: ''
    });
  };

  const handleEdit = (item: Tool) => {
    setForm(item);
    setEditingId(item.id);
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Er du sikker på at du vil slette dette verktøyet?')) {
      setTools(prev => prev.filter(item => item.id !== id));
    }
  };

  const getConditionColor = (condition: string) => {
    switch (condition) {
      case 'good': return 'text-green-600 bg-green-50 border-green-200';
      case 'acceptable': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'needs_service': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getConditionLabel = (condition: string) => {
    switch (condition) {
      case 'good': return 'God stand';
      case 'acceptable': return 'Akseptabel';
      case 'needs_service': return 'Trenger service';
      default: return condition;
    }
  };

  const isMaintenanceDue = (nextMaintenance: string) => {
    const today = new Date();
    const maintenanceDate = new Date(nextMaintenance);
    const daysUntil = Math.ceil((maintenanceDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    return daysUntil <= 30;
  };

  const toolTypes = [
    { value: 'elektrisk', label: 'Elektrisk verktøy' },
    { value: 'håndverktøy', label: 'Håndverktøy' },
    { value: 'maskin', label: 'Maskin' },
    { value: 'sag', label: 'Sag' },
    { value: 'drill', label: 'Drill/Bor' },
    { value: 'skrujern', label: 'Skrutrekker' },
    { value: 'slipemaskin', label: 'Slipemaskin' },
    { value: 'kompressor', label: 'Kompressor' },
    { value: 'generator', label: 'Generator' },
    { value: 'annet', label: 'Annet' }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Verktøy og Maskiner</h2>
          <p className="text-gray-600">Oversikt og vedlikehold av verktøy og maskiner</p>
        </div>

        <div className="flex items-center space-x-4">
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Nytt verktøy</span>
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
                {tools.filter(t => t.condition === 'good').length}
              </p>
            </div>
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>
        </div>

        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-yellow-600">Trenger vedlikehold</p>
              <p className="text-2xl font-bold text-yellow-700">
                {tools.filter(t => isMaintenanceDue(t.nextMaintenance)).length}
              </p>
            </div>
            <AlertCircle className="w-8 h-8 text-yellow-600" />
          </div>
        </div>

        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-red-600">Trenger service</p>
              <p className="text-2xl font-bold text-red-700">
                {tools.filter(t => t.condition === 'needs_service').length}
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
              {editingId ? 'Rediger verktøy' : 'Nytt verktøy'}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Navn/Beskrivelse *</label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Type *</label>
                  <select
                    value={form.type}
                    onChange={(e) => setForm(prev => ({ ...prev, type: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    {toolTypes.map(type => (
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
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Plassering</label>
                  <input
                    type="text"
                    value={form.location}
                    onChange={(e) => setForm(prev => ({ ...prev, location: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="Lager, bil, etc."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Kjøpsdato *</label>
                  <input
                    type="date"
                    value={form.purchaseDate}
                    onChange={(e) => setForm(prev => ({ ...prev, purchaseDate: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Siste vedlikehold *</label>
                  <input
                    type="date"
                    value={form.lastMaintenance}
                    onChange={(e) => setForm(prev => ({ ...prev, lastMaintenance: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Neste vedlikehold *</label>
                  <input
                    type="date"
                    value={form.nextMaintenance}
                    onChange={(e) => setForm(prev => ({ ...prev, nextMaintenance: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Tilstand *</label>
                  <select
                    value={form.condition}
                    onChange={(e) => setForm(prev => ({ ...prev, condition: e.target.value as any }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="good">God stand</option>
                    <option value="acceptable">Akseptabel</option>
                    <option value="needs_service">Trenger service</option>
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Merknader</label>
                  <textarea
                    value={form.notes}
                    onChange={(e) => setForm(prev => ({ ...prev, notes: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    rows={3}
                    placeholder="Vedlikeholdshistorikk og merknader"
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
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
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
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Registrert verktøy og maskiner</h3>

          {tools.length === 0 ? (
            <div className="text-center py-12 bg-gray-50 rounded-xl border-2 border-dashed border-gray-300">
              <Wrench className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 text-lg mb-2">Ingen verktøy registrert</p>
              <p className="text-gray-400 text-sm">Klikk på "Nytt verktøy" for å legge til</p>
            </div>
          ) : (
            <div className="space-y-3">
              {tools.map((item) => {
                const isDue = isMaintenanceDue(item.nextMaintenance);
                return (
                  <div
                    key={item.id}
                    className={`border rounded-lg p-4 ${isDue ? 'border-yellow-300 bg-yellow-50' : 'border-gray-200'}`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <Wrench className="w-6 h-6 text-blue-600" />
                          <div>
                            <h4 className="font-semibold text-gray-900">{item.name}</h4>
                            <p className="text-sm text-gray-600">
                              {toolTypes.find(t => t.value === item.type)?.label}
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
                            <p className="text-gray-500">Siste vedlikehold</p>
                            <p className="font-medium text-gray-900">
                              {new Date(item.lastMaintenance).toLocaleDateString('no-NO')}
                            </p>
                          </div>
                          <div>
                            <p className="text-gray-500">Neste vedlikehold</p>
                            <p className={`font-medium ${isDue ? 'text-yellow-700' : 'text-gray-900'}`}>
                              {new Date(item.nextMaintenance).toLocaleDateString('no-NO')}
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

                        {item.location && (
                          <p className="text-sm text-gray-600 mt-2">
                            <span className="font-medium">Plassering:</span> {item.location}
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
