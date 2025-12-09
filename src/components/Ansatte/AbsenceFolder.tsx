import React, { useState, useRef, useEffect } from 'react';
import { Upload, File, Download, Trash2, Plus, ArrowLeft, Calendar, Clock, User, Printer } from 'lucide-react';

interface AbsenceRecord {
  id: string;
  type: 'egenmelding' | 'sykemelding' | 'ferie' | 'permisjon' | 'annet';
  startDate: string;
  endDate: string;
  reason: string;
  description?: string;
  documentName?: string;
  documentSize?: number;
  createdAt: string;
}

interface AbsenceFolderProps {
  employeeName: string;
  onBack?: () => void;
}

export function AbsenceFolder({ employeeName, onBack }: AbsenceFolderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [absenceRecords, setAbsenceRecords] = useState<AbsenceRecord[]>([
    {
      id: '1',
      type: 'egenmelding',
      startDate: '2024-01-15',
      endDate: '2024-01-16',
      reason: 'Forkjølelse',
      description: 'Lett forkjølelse, frisk igjen etter 2 dager',
      createdAt: '2024-01-15T08:00:00Z'
    },
    {
      id: '2',
      type: 'sykemelding',
      startDate: '2024-02-10',
      endDate: '2024-02-20',
      reason: 'Influensa',
      description: 'Sykemelding fra lege',
      documentName: 'Sykemelding_feb2024.pdf',
      documentSize: 245760,
      createdAt: '2024-02-10T09:30:00Z'
    }
  ]);

  const [formData, setFormData] = useState({
    type: 'egenmelding' as const,
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
    reason: '',
    description: ''
  });

  // Save vacation days to localStorage whenever they change
  useEffect(() => {
    const employeeAbsenceKey = `absenceRecords_${employeeName}`;
    localStorage.setItem(employeeAbsenceKey, JSON.stringify(absenceRecords));
    // Dispatch custom event to notify other components
    window.dispatchEvent(new Event('absenceRecordsUpdated'));
  }, [absenceRecords, employeeName]);

  const handleFileSelect = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      // TODO: Implement file upload
      console.log('Uploading file:', file.name);
      // Reset input
      e.target.value = '';
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const newRecord: AbsenceRecord = {
      id: Date.now().toString(),
      ...formData,
      createdAt: new Date().toISOString()
    };

    setAbsenceRecords([newRecord, ...absenceRecords]);
    setShowCreateForm(false);
    setFormData({
      type: 'egenmelding',
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date().toISOString().split('T')[0],
      reason: '',
      description: ''
    });
  };

  const handleDelete = (recordId: string) => {
    if (confirm('Er du sikker på at du vil slette denne fraværsregistreringen?')) {
      setAbsenceRecords(prev => prev.filter(record => record.id !== recordId));
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'egenmelding': return 'bg-blue-100 text-blue-800';
      case 'sykemelding': return 'bg-red-100 text-red-800';
      case 'ferie': return 'bg-green-100 text-green-800';
      case 'permisjon': return 'bg-yellow-100 text-yellow-800';
      case 'annet': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'egenmelding': return 'Egenmelding';
      case 'sykemelding': return 'Sykemelding';
      case 'ferie': return 'Ferie';
      case 'permisjon': return 'Permisjon';
      case 'annet': return 'Annet';
      default: return type;
    }
  };

  const calculateDays = (startDate: string, endDate: string) => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    return diffDays;
  };

  const handlePrintAbsence = (record: AbsenceRecord) => {
    const printContent = `
      <div style="font-family: Arial, sans-serif; padding: 20px;">
        <h1>Fraværsregistrering</h1>
        <hr style="margin: 20px 0;">
        <p><strong>Ansatt:</strong> ${employeeName}</p>
        <p><strong>Type fravær:</strong> ${getTypeLabel(record.type)}</p>
        <p><strong>Årsak:</strong> ${record.reason}</p>
        <p><strong>Periode:</strong> ${new Date(record.startDate).toLocaleDateString('no-NO')} - ${new Date(record.endDate).toLocaleDateString('no-NO')}</p>
        <p><strong>Antall dager:</strong> ${calculateDays(record.startDate, record.endDate)}</p>
        ${record.description ? `<p><strong>Beskrivelse:</strong> ${record.description}</p>` : ''}
        ${record.documentName ? `<p><strong>Vedlagt dokument:</strong> ${record.documentName}</p>` : ''}
        <p><strong>Registrert:</strong> ${new Date(record.createdAt).toLocaleDateString('no-NO')}</p>
        <hr style="margin: 20px 0;">
        <p style="color: #666; font-size: 12px;">Utskrevet: ${new Date().toLocaleDateString('no-NO')} ${new Date().toLocaleTimeString('no-NO')}</p>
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
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Registrer fravær</h2>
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
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Type fravær *
            </label>
            <select
              value={formData.type}
              onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value as any }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            >
              <option value="egenmelding">Egenmelding</option>
              <option value="sykemelding">Sykemelding</option>
              <option value="ferie">Ferie</option>
              <option value="permisjon">Permisjon</option>
              <option value="annet">Annet</option>
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Fra dato *
              </label>
              <input
                type="date"
                value={formData.startDate}
                onChange={(e) => setFormData(prev => ({ ...prev, startDate: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Til dato *
              </label>
              <input
                type="date"
                value={formData.endDate}
                onChange={(e) => setFormData(prev => ({ ...prev, endDate: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Årsak *
            </label>
            <input
              type="text"
              value={formData.reason}
              onChange={(e) => setFormData(prev => ({ ...prev, reason: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="f.eks. Forkjølelse, Influensa, Ferie"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Beskrivelse
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Ytterligere detaljer om fraværet..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Last opp dokument (valgfritt)
            </label>
            <button
              type="button"
              onClick={handleFileSelect}
              className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Upload className="w-4 h-4" />
              <span>Velg fil</span>
            </button>
            <p className="text-xs text-gray-500 mt-1">
              Last opp sykemelding, legeerklæring eller annen dokumentasjon
            </p>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            onChange={handleFileChange}
            className="hidden"
            accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
          />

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
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Registrer fravær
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
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Fravær</h2>
          <p className="text-gray-600">{employeeName}</p>
          <p className="text-sm text-gray-500 mt-1">
            {absenceRecords.length} {absenceRecords.length === 1 ? 'registrering' : 'registreringer'}
          </p>
        </div>
        
        <div className="flex items-center space-x-4">
          <button
            onClick={() => setShowCreateForm(true)}
            className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Registrer fravær</span>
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

      {/* Fravær statistikk */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-blue-600">Egenmeldinger</p>
              <p className="text-2xl font-bold text-blue-700">
                {absenceRecords.filter(r => r.type === 'egenmelding').length}
              </p>
            </div>
            <User className="w-8 h-8 text-blue-600" />
          </div>
        </div>
        
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-red-600">Sykemeldinger</p>
              <p className="text-2xl font-bold text-red-700">
                {absenceRecords.filter(r => r.type === 'sykemelding').length}
              </p>
            </div>
            <File className="w-8 h-8 text-red-600" />
          </div>
        </div>
        
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-green-600">Feriedager</p>
              <p className="text-2xl font-bold text-green-700">
                {absenceRecords.filter(r => r.type === 'ferie').length}
              </p>
            </div>
            <Calendar className="w-8 h-8 text-green-600" />
          </div>
        </div>
        
        <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-purple-600">Totalt fravær</p>
              <p className="text-2xl font-bold text-purple-700">
                {absenceRecords.reduce((total, record) => 
                  total + calculateDays(record.startDate, record.endDate), 0
                )} dager
              </p>
            </div>
            <Clock className="w-8 h-8 text-purple-600" />
          </div>
        </div>
      </div>

      {absenceRecords.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-xl border-2 border-dashed border-gray-300">
          <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500 text-lg mb-2">Ingen fravær registrert ennå</p>
          <p className="text-gray-400 text-sm mb-4">Registrer det første fraværet for denne ansatte</p>
          <button
            onClick={() => setShowCreateForm(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition-colors"
          >
            Registrer fravær
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {absenceRecords.map((record) => (
            <div
              key={record.id}
              className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    <Calendar className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <div className="flex items-center space-x-2 mb-1">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getTypeColor(record.type)}`}>
                        {getTypeLabel(record.type)}
                      </span>
                      <span className="text-sm text-gray-500">
                        {calculateDays(record.startDate, record.endDate)} {calculateDays(record.startDate, record.endDate) === 1 ? 'dag' : 'dager'}
                      </span>
                    </div>
                    <h3 className="font-semibold text-gray-900">{record.reason}</h3>
                    <p className="text-sm text-gray-500">
                      {new Date(record.startDate).toLocaleDateString('no-NO')} - {new Date(record.endDate).toLocaleDateString('no-NO')}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => handlePrintAbsence(record)}
                    className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    <Printer className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(record.id)}
                    className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {record.description && (
                <div className="mb-4">
                  <p className="text-gray-600 text-sm">{record.description}</p>
                </div>
              )}

              {record.documentName && (
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <File className="w-5 h-5 text-blue-600" />
                    <div>
                      <p className="font-medium text-gray-900 text-sm">{record.documentName}</p>
                      {record.documentSize && (
                        <p className="text-xs text-gray-500">{formatFileSize(record.documentSize)}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button className="p-2 text-gray-400 hover:text-blue-600 transition-colors">
                      <Download className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => handlePrintAbsence(record)}
                      className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      <Printer className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}