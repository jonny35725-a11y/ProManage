import React, { useState } from 'react';
import { X } from 'lucide-react';

interface CreateEmployeeModalProps {
  onClose: () => void;
  onSubmit: (employeeData: {
    name: string;
    address: string;
    email: string;
    phone: string;
    emergencyPhone: string;
    positions: string[];
  }) => void;
}

export function CreateEmployeeModal({ onClose, onSubmit }: CreateEmployeeModalProps) {
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [emergencyPhone, setEmergencyPhone] = useState('');
  const [selectedPositions, setSelectedPositions] = useState<string[]>([]);
  const [customPosition, setCustomPosition] = useState('');

  const predefinedPositions = [
    'Daglig leder',
    'Prosjekt leder',
    'Kontormedarbeider',
    'Lærling',
    'Hjelpearbeider',
    'Bas',
    'Byggeleder',
    'Verneombud',
    'Tillitsvalgt',
    'Tømrer'
  ];

  const handleTogglePosition = (position: string) => {
    setSelectedPositions(prev => 
      prev.includes(position)
        ? prev.filter(p => p !== position)
        : [...prev, position]
    );
  };

  const handleAddCustomPosition = () => {
    if (customPosition.trim() && !selectedPositions.includes(customPosition.trim())) {
      setSelectedPositions(prev => [...prev, customPosition.trim()]);
      setCustomPosition('');
    }
  };

  const handleRemovePosition = (position: string) => {
    setSelectedPositions(prev => prev.filter(p => p !== position));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim() && email.trim()) {
      onSubmit({
        name: name.trim(),
        address: address.trim(),
        email: email.trim(),
        phone: phone.trim(),
        emergencyPhone: emergencyPhone.trim(),
        positions: selectedPositions
      });
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-semibold text-gray-900">Ny Ansatt</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Navn *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Skriv inn navn"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Adresse
            </label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Skriv inn adresse"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              E-post *
            </label>
            <input
              type="text"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="ansatt@email.no"
              pattern="[a-zA-Z0-9._%+\-æøåÆØÅ]+@[a-zA-Z0-9.\-æøåÆØÅ]+\.[a-zA-Z]{2,}"
              title="Vennligst oppgi en gyldig e-postadresse (norske tegn er tillatt)"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Telefon
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="+47 123 45 678"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Vedrørende Telefon
            </label>
            <input
              type="tel"
              value={emergencyPhone}
              onChange={(e) => setEmergencyPhone(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="+47 987 65 432"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Stillinger
            </label>
            
            {/* Predefined positions */}
            <div className="grid grid-cols-2 gap-2 mb-4">
              {predefinedPositions.map(position => (
                <label
                  key={position}
                  className="flex items-center space-x-2 p-2 rounded-lg border border-gray-200 hover:bg-gray-50 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={selectedPositions.includes(position)}
                    onChange={() => handleTogglePosition(position)}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700">{position}</span>
                </label>
              ))}
            </div>
            
            {/* Custom position input */}
            <div className="flex space-x-2">
              <input
                type="text"
                value={customPosition}
                onChange={(e) => setCustomPosition(e.target.value)}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                placeholder="Legg til egen stilling..."
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddCustomPosition();
                  }
                }}
              />
              <button
                type="button"
                onClick={handleAddCustomPosition}
                className="px-3 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg text-sm transition-colors"
              >
                Legg til
              </button>
            </div>
            
            {/* Selected positions */}
            {selectedPositions.length > 0 && (
              <div className="mt-3">
                <p className="text-xs text-gray-500 mb-2">Valgte stillinger:</p>
                <div className="flex flex-wrap gap-2">
                  {selectedPositions.map(position => (
                    <span
                      key={position}
                      className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs font-medium flex items-center space-x-1"
                    >
                      <span>{position}</span>
                      <button
                        type="button"
                        onClick={() => handleRemovePosition(position)}
                        className="text-blue-600 hover:text-blue-800"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
          <div className="flex space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Avbryt
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Opprett
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}