import React, { useState, useRef } from 'react';
import { ArrowLeft, Plus, Trash2, Upload, File, Download, Gauge, Calendar, Edit, Save, X } from 'lucide-react';

interface Receipt {
  id: string;
  type: 'fuel' | 'wash' | 'other';
  amount: number;
  date: string;
  description: string;
  fileName?: string;
  fileSize?: number;
  uploadedAt: string;
}

interface KMRecord {
  id: string;
  month: string;
  year: number;
  kmStand: number;
  kmDriven: number;
  notes: string;
  createdAt: string;
}

interface OversiktBilFolderProps {
  employeeName: string;
  onBack?: () => void;
}

export function OversiktBilFolder({ employeeName, onBack }: OversiktBilFolderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activeTab, setActiveTab] = useState<'receipts' | 'km'>('receipts');
  const [licensePlate, setLicensePlate] = useState('');
  const [showLicensePlateEdit, setShowLicensePlateEdit] = useState(false);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [showDeleteYearConfirm, setShowDeleteYearConfirm] = useState(false);

  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const [kmRecords, setKMRecords] = useState<KMRecord[]>([]);

  const [showReceiptForm, setShowReceiptForm] = useState(false);
  const [showKMForm, setShowKMForm] = useState(false);
  const [editingKM, setEditingKM] = useState<string | null>(null);

  React.useEffect(() => {
    const savedPlate = localStorage.getItem(`licensePlate_${employeeName}`);
    if (savedPlate) {
      setLicensePlate(savedPlate);
    }

    const savedKMRecords = localStorage.getItem(`kmRecords_${employeeName}`);
    if (savedKMRecords) {
      setKMRecords(JSON.parse(savedKMRecords));
    }

    const savedReceipts = localStorage.getItem(`receipts_${employeeName}`);
    if (savedReceipts) {
      setReceipts(JSON.parse(savedReceipts));
    }
  }, [employeeName]);

  React.useEffect(() => {
    localStorage.setItem(`kmRecords_${employeeName}`, JSON.stringify(kmRecords));
  }, [kmRecords, employeeName]);

  React.useEffect(() => {
    localStorage.setItem(`receipts_${employeeName}`, JSON.stringify(receipts));
  }, [receipts, employeeName]);

  const [receiptForm, setReceiptForm] = useState({
    type: 'fuel' as 'fuel' | 'wash' | 'other',
    amount: 0,
    date: new Date().toISOString().split('T')[0],
    description: ''
  });

  const [kmForm, setKMForm] = useState({
    month: new Date().toLocaleString('no-NO', { month: 'long' }),
    year: new Date().getFullYear(),
    kmStand: 0,
    kmDriven: 0,
    notes: ''
  });

  const calculateKMDriven = (currentKMStand: number): number => {
    const sortedRecords = [...kmRecords].sort((a, b) => {
      const dateA = new Date(a.year, months.indexOf(a.month.toLowerCase()));
      const dateB = new Date(b.year, months.indexOf(b.month.toLowerCase()));
      return dateB.getTime() - dateA.getTime();
    });

    if (sortedRecords.length > 0) {
      const lastRecord = sortedRecords[0];
      return Math.max(0, currentKMStand - lastRecord.kmStand);
    }
    return 0;
  };

  const handleLicensePlateUpdate = () => {
    localStorage.setItem(`licensePlate_${employeeName}`, licensePlate);
    setShowLicensePlateEdit(false);
  };

  const handleDeleteYear = () => {
    const filteredReceipts = receipts.filter(r => {
      const receiptYear = new Date(r.date).getFullYear();
      return receiptYear !== selectedYear;
    });
    const filteredKMRecords = kmRecords.filter(r => r.year !== selectedYear);

    setReceipts(filteredReceipts);
    setKMRecords(filteredKMRecords);
    setShowDeleteYearConfirm(false);
  };

  const getAvailableYears = () => {
    const receiptYears = receipts.map(r => new Date(r.date).getFullYear());
    const kmYears = kmRecords.map(r => r.year);
    const allYears = [...new Set([...receiptYears, ...kmYears, new Date().getFullYear()])];
    return allYears.sort((a, b) => b - a);
  };

  const availableYears = getAvailableYears();

  const handleFileSelect = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];

      const newReceipt: Receipt = {
        id: Date.now().toString(),
        type: receiptForm.type,
        amount: receiptForm.amount,
        date: receiptForm.date,
        description: receiptForm.description,
        fileName: file.name,
        fileSize: file.size,
        uploadedAt: new Date().toISOString()
      };

      setReceipts(prev => [...prev, newReceipt]);
      setShowReceiptForm(false);
      setReceiptForm({
        type: 'fuel',
        amount: 0,
        date: new Date().toISOString().split('T')[0],
        description: ''
      });

      e.target.value = '';
    }
  };

  const handleSubmitKM = (e: React.FormEvent) => {
    e.preventDefault();

    const calculatedKMDriven = editingKM ? kmForm.kmDriven : calculateKMDriven(kmForm.kmStand);

    if (editingKM) {
      setKMRecords(prev => prev.map(record =>
        record.id === editingKM
          ? { ...record, ...kmForm, kmDriven: calculatedKMDriven }
          : record
      ));
      setEditingKM(null);
    } else {
      const newRecord: KMRecord = {
        id: Date.now().toString(),
        month: kmForm.month,
        year: kmForm.year,
        kmStand: kmForm.kmStand,
        kmDriven: calculatedKMDriven,
        notes: kmForm.notes,
        createdAt: new Date().toISOString()
      };

      setKMRecords(prev => [...prev, newRecord]);
    }

    setShowKMForm(false);
    setKMForm({
      month: new Date().toLocaleString('no-NO', { month: 'long' }),
      year: new Date().getFullYear(),
      kmStand: 0,
      kmDriven: 0,
      notes: ''
    });
  };

  const handleEditKM = (record: KMRecord) => {
    setKMForm({
      month: record.month,
      year: record.year,
      kmStand: record.kmStand,
      kmDriven: record.kmDriven,
      notes: record.notes
    });
    setEditingKM(record.id);
    setShowKMForm(true);
  };

  React.useEffect(() => {
    if (!editingKM && kmForm.kmStand > 0) {
      const calculatedDriven = calculateKMDriven(kmForm.kmStand);
      setKMForm(prev => ({ ...prev, kmDriven: calculatedDriven }));
    }
  }, [kmForm.kmStand, editingKM]);

  const handleDeleteReceipt = (receiptId: string) => {
    if (confirm('Er du sikker på at du vil slette denne kvitteringen?')) {
      setReceipts(prev => prev.filter(r => r.id !== receiptId));
    }
  };

  const handleDeleteKM = (kmId: string) => {
    if (confirm('Er du sikker på at du vil slette denne KM-registreringen?')) {
      setKMRecords(prev => prev.filter(r => r.id !== kmId));
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('no-NO', {
      style: 'currency',
      currency: 'NOK',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return 'N/A';
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const receiptTypeLabels = {
    fuel: 'Drivstoff',
    wash: 'Vask',
    other: 'Annet'
  };

  const months = [
    'januar', 'februar', 'mars', 'april', 'mai', 'juni',
    'juli', 'august', 'september', 'oktober', 'november', 'desember'
  ];

  const filteredReceipts = receipts.filter(r => new Date(r.date).getFullYear() === selectedYear);
  const filteredKMRecords = kmRecords.filter(r => r.year === selectedYear);

  const totalReceipts = filteredReceipts.reduce((sum, r) => sum + r.amount, 0);
  const totalKM = filteredKMRecords.reduce((sum, r) => sum + r.kmDriven, 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Oversikt Bil</h2>
          <p className="text-gray-600">{employeeName}</p>
          {licensePlate ? (
            <div className="flex items-center space-x-2 mt-2">
              <div className="bg-gray-800 text-white px-3 py-1 rounded font-mono text-sm border-2 border-gray-600">
                {licensePlate}
              </div>
              <button
                onClick={() => setShowLicensePlateEdit(true)}
                className="text-blue-600 hover:text-blue-800 text-sm"
              >
                <Edit className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => setShowLicensePlateEdit(true)}
              className="mt-2 text-sm text-blue-600 hover:text-blue-800 flex items-center space-x-1"
            >
              <Plus className="w-4 h-4" />
              <span>Legg til skiltnummer</span>
            </button>
          )}
        </div>

        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <label className="text-sm font-medium text-gray-700">År:</label>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {availableYears.map(year => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </div>

          <button
            onClick={() => setShowDeleteYearConfirm(true)}
            className="flex items-center space-x-2 text-red-600 hover:text-red-800 transition-colors px-3 py-1.5 border border-red-300 rounded-lg hover:bg-red-50"
            title="Slett alle data for valgt år"
          >
            <Trash2 className="w-4 h-4" />
            <span className="text-sm">Slett {selectedYear}</span>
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

      {showDeleteYearConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-semibold text-gray-900">Bekreft sletting</h3>
              <button
                onClick={() => setShowDeleteYearConfirm(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <p className="text-red-900 font-medium mb-2">
                  Er du sikker på at du vil slette alle data for {selectedYear}?
                </p>
                <p className="text-red-700 text-sm">
                  Dette vil permanent slette:
                </p>
                <ul className="text-red-700 text-sm mt-2 ml-4 list-disc">
                  <li>{filteredReceipts.length} kvitteringer</li>
                  <li>{filteredKMRecords.length} KM-registreringer</li>
                </ul>
                <p className="text-red-900 font-semibold text-sm mt-3">
                  Denne handlingen kan ikke angres!
                </p>
              </div>

              <div className="flex space-x-3">
                <button
                  onClick={() => setShowDeleteYearConfirm(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Avbryt
                </button>
                <button
                  onClick={handleDeleteYear}
                  className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium"
                >
                  Slett {selectedYear}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showLicensePlateEdit && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-semibold text-gray-900">Skiltnummer</h3>
              <button
                onClick={() => setShowLicensePlateEdit(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Registreringsnummer
                </label>
                <input
                  type="text"
                  value={licensePlate}
                  onChange={(e) => setLicensePlate(e.target.value.toUpperCase())}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono"
                  placeholder="AB12345"
                  maxLength={7}
                />
                <p className="text-xs text-gray-500 mt-1">
                  Skriv inn bilens registreringsnummer
                </p>
              </div>

              <div className="flex space-x-3">
                <button
                  onClick={() => setShowLicensePlateEdit(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Avbryt
                </button>
                <button
                  onClick={handleLicensePlateUpdate}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Lagre
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
          <div className="flex items-center space-x-3 mb-2">
            <File className="w-6 h-6 text-blue-600" />
            <h3 className="text-lg font-semibold text-blue-900">Totale utgifter</h3>
          </div>
          <p className="text-3xl font-bold text-blue-700">{formatCurrency(totalReceipts)}</p>
          <p className="text-sm text-blue-600 mt-1">{filteredReceipts.length} kvitteringer i {selectedYear}</p>
        </div>

        <div className="bg-green-50 border border-green-200 rounded-xl p-6">
          <div className="flex items-center space-x-3 mb-2">
            <Gauge className="w-6 h-6 text-green-600" />
            <h3 className="text-lg font-semibold text-green-900">Total KM kjørt</h3>
          </div>
          <p className="text-3xl font-bold text-green-700">{totalKM.toLocaleString('no-NO')} km</p>
          <p className="text-sm text-green-600 mt-1">{filteredKMRecords.length} registreringer i {selectedYear}</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="border-b border-gray-200">
          <div className="flex space-x-4 p-4">
            <button
              onClick={() => setActiveTab('receipts')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                activeTab === 'receipts'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <div className="flex items-center space-x-2">
                <File className="w-4 h-4" />
                <span>Kvitteringer ({receipts.length})</span>
              </div>
            </button>
            <button
              onClick={() => setActiveTab('km')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                activeTab === 'km'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <div className="flex items-center space-x-2">
                <Gauge className="w-4 h-4" />
                <span>KM Stand ({kmRecords.length})</span>
              </div>
            </button>
          </div>
        </div>

        <div className="p-6">
          {activeTab === 'receipts' ? (
            <div>
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Kvitteringer</h3>
                <button
                  onClick={() => setShowReceiptForm(!showReceiptForm)}
                  className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>Ny kvittering</span>
                </button>
              </div>

              {showReceiptForm && (
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-4">
                  <h4 className="font-medium text-gray-900 mb-3">Legg til kvittering</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Type *</label>
                      <select
                        value={receiptForm.type}
                        onChange={(e) => setReceiptForm(prev => ({ ...prev, type: e.target.value as any }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="fuel">Drivstoff</option>
                        <option value="wash">Vask</option>
                        <option value="other">Annet</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Beløp (NOK) *</label>
                      <input
                        type="number"
                        value={receiptForm.amount}
                        onChange={(e) => setReceiptForm(prev => ({ ...prev, amount: Number(e.target.value) }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        min="0"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Dato *</label>
                      <input
                        type="date"
                        value={receiptForm.date}
                        onChange={(e) => setReceiptForm(prev => ({ ...prev, date: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Beskrivelse</label>
                      <input
                        type="text"
                        value={receiptForm.description}
                        onChange={(e) => setReceiptForm(prev => ({ ...prev, description: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        placeholder="Valgfri beskrivelse"
                      />
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={handleFileSelect}
                      className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
                    >
                      <Upload className="w-4 h-4" />
                      <span>Last opp kvittering</span>
                    </button>
                    <button
                      onClick={() => setShowReceiptForm(false)}
                      className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      Avbryt
                    </button>
                  </div>
                </div>
              )}

              <input
                ref={fileInputRef}
                type="file"
                onChange={handleFileChange}
                className="hidden"
                accept=".pdf,.jpg,.jpeg,.png"
              />

              {filteredReceipts.length === 0 ? (
                <div className="text-center py-12 bg-gray-50 rounded-xl border-2 border-dashed border-gray-300">
                  <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500 text-lg mb-2">Ingen kvitteringer for {selectedYear}</p>
                  <p className="text-gray-400 text-sm">Klikk på "Ny kvittering" for å legge til</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredReceipts.map((receipt) => (
                    <div key={receipt.id} className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3 flex-1">
                          <File className="w-8 h-8 text-blue-600" />
                          <div className="flex-1">
                            <div className="flex items-center space-x-2">
                              <span className="font-medium text-gray-900">{receiptTypeLabels[receipt.type]}</span>
                              <span className="text-sm font-semibold text-blue-600">{formatCurrency(receipt.amount)}</span>
                            </div>
                            <p className="text-sm text-gray-600">
                              {new Date(receipt.date).toLocaleDateString('no-NO')}
                              {receipt.description && ` • ${receipt.description}`}
                            </p>
                            {receipt.fileName && (
                              <p className="text-xs text-gray-500 mt-1">
                                {receipt.fileName} • {formatFileSize(receipt.fileSize)}
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <button className="p-2 text-gray-400 hover:text-blue-600 transition-colors">
                            <Download className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteReceipt(receipt.id)}
                            className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div>
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-900">KM Registreringer</h3>
                <button
                  onClick={() => {
                    setShowKMForm(!showKMForm);
                    setEditingKM(null);
                  }}
                  className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>Ny KM registrering</span>
                </button>
              </div>

              {showKMForm && (
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-4">
                  <h4 className="font-medium text-gray-900 mb-3">
                    {editingKM ? 'Rediger KM registrering' : 'Legg til KM registrering'}
                  </h4>
                  <form onSubmit={handleSubmitKM}>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Måned *</label>
                        <select
                          value={kmForm.month}
                          onChange={(e) => setKMForm(prev => ({ ...prev, month: e.target.value }))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                          required
                        >
                          {months.map(month => (
                            <option key={month} value={month}>{month.charAt(0).toUpperCase() + month.slice(1)}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">År *</label>
                        <input
                          type="number"
                          value={kmForm.year}
                          onChange={(e) => setKMForm(prev => ({ ...prev, year: Number(e.target.value) }))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                          min="2000"
                          max="2100"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">KM stand *</label>
                        <input
                          type="number"
                          value={kmForm.kmStand}
                          onChange={(e) => setKMForm(prev => ({ ...prev, kmStand: Number(e.target.value) }))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                          min="0"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">KM kjørt *</label>
                        <input
                          type="number"
                          value={kmForm.kmDriven}
                          onChange={(e) => setKMForm(prev => ({ ...prev, kmDriven: Number(e.target.value) }))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-gray-50"
                          min="0"
                          required
                          readOnly={!editingKM}
                        />
                        {!editingKM && kmForm.kmStand > 0 && (
                          <p className="text-xs text-green-600 mt-1">
                            ✓ Beregnet automatisk fra forrige måned
                          </p>
                        )}
                        {!editingKM && kmForm.kmStand > 0 && kmRecords.length === 0 && (
                          <p className="text-xs text-gray-500 mt-1">
                            Ingen tidligere registreringer funnet
                          </p>
                        )}
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Merknader</label>
                        <textarea
                          value={kmForm.notes}
                          onChange={(e) => setKMForm(prev => ({ ...prev, notes: e.target.value }))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                          rows={2}
                          placeholder="Valgfrie merknader"
                        />
                      </div>
                    </div>

                    {!editingKM && kmForm.kmStand > 0 && kmRecords.length > 0 && (
                      <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                        <div className="flex items-center space-x-2 text-sm">
                          <Gauge className="w-4 h-4 text-green-600" />
                          <span className="text-green-800">
                            <strong>Automatisk beregning:</strong> KM kjørt er beregnet fra forrige måned (
                            {(() => {
                              const lastRecord = [...kmRecords].sort((a, b) => {
                                const dateA = new Date(a.year, months.indexOf(a.month.toLowerCase()));
                                const dateB = new Date(b.year, months.indexOf(b.month.toLowerCase()));
                                return dateB.getTime() - dateA.getTime();
                              })[0];
                              return `${lastRecord.kmStand.toLocaleString('no-NO')} km`;
                            })()})
                          </span>
                        </div>
                      </div>
                    )}

                    <div className="flex space-x-2">
                      <button
                        type="submit"
                        className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
                      >
                        <Save className="w-4 h-4" />
                        <span>{editingKM ? 'Oppdater' : 'Lagre'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowKMForm(false);
                          setEditingKM(null);
                        }}
                        className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                      >
                        Avbryt
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {filteredKMRecords.length === 0 ? (
                <div className="text-center py-12 bg-gray-50 rounded-xl border-2 border-dashed border-gray-300">
                  <Gauge className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500 text-lg mb-2">Ingen KM registreringer for {selectedYear}</p>
                  <p className="text-gray-400 text-sm">Klikk på "Ny KM registrering" for å legge til</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredKMRecords.map((record) => (
                    <div key={record.id} className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3 flex-1">
                          <Calendar className="w-8 h-8 text-green-600" />
                          <div className="flex-1">
                            <div className="flex items-center space-x-2">
                              <span className="font-medium text-gray-900">
                                {record.month.charAt(0).toUpperCase() + record.month.slice(1)} {record.year}
                              </span>
                            </div>
                            <div className="flex items-center space-x-4 text-sm text-gray-600 mt-1">
                              <span>KM stand: <strong>{record.kmStand.toLocaleString('no-NO')}</strong></span>
                              <span>Kjørt: <strong className="text-green-600">{record.kmDriven.toLocaleString('no-NO')} km</strong></span>
                            </div>
                            {record.notes && (
                              <p className="text-sm text-gray-500 mt-1">{record.notes}</p>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => handleEditKM(record)}
                            className="p-2 text-gray-400 hover:text-blue-600 transition-colors"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteKM(record.id)}
                            className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
