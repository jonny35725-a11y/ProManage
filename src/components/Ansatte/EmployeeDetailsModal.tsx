import React from 'react';
import { X, User, Mail, Phone, MapPin, AlertCircle } from 'lucide-react';

interface Employee {
  id: string;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  emergencyPhone?: string;
  positions?: string[];
  startDate?: string;
  birthDate?: string;
  employeeNumber?: string;
}

interface EmployeeDetailsModalProps {
  employee: Employee;
  onClose: () => void;
  onEdit?: (employee: Employee) => void;
}

export function EmployeeDetailsModal({ employee, onClose, onEdit }: EmployeeDetailsModalProps) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
              <User className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h3 className="text-xl font-semibold text-gray-900">{employee.name}</h3>
              <p className="text-sm text-gray-500">
                {employee.positions && employee.positions.length > 0 
                  ? employee.positions.join(', ') 
                  : 'Ansatt'
                }
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-6">
          {/* Kontaktinformasjon */}
          <div>
            <h4 className="text-lg font-medium text-gray-900 mb-4">Kontaktinformasjon</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                <Mail className="w-5 h-5 text-gray-400" />
                <div>
                  <p className="text-sm font-medium text-gray-700">E-post</p>
                  <p className="text-sm text-gray-900">{employee.email}</p>
                </div>
              </div>
              
              {employee.phone && (
                <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                  <Phone className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm font-medium text-gray-700">Telefon</p>
                    <p className="text-sm text-gray-900">{employee.phone}</p>
                  </div>
                </div>
              )}
              
              {employee.address && (
                <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg md:col-span-2">
                  <MapPin className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm font-medium text-gray-700">Adresse</p>
                    <p className="text-sm text-gray-900">{employee.address}</p>
                  </div>
                </div>
              )}
              
              {employee.emergencyPhone && (
                <div className="flex items-center space-x-3 p-3 bg-red-50 rounded-lg border border-red-200 md:col-span-2">
                  <AlertCircle className="w-5 h-5 text-red-500" />
                  <div>
                    <p className="text-sm font-medium text-red-700">Nødkontakt</p>
                    <p className="text-sm text-red-900">{employee.emergencyPhone}</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Ansettelsesinfo */}
          <div>
            <h4 className="text-lg font-medium text-gray-900 mb-4">Ansettelsesinfo</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {employee.employeeNumber && (
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-sm font-medium text-gray-700">Ansattnummer</p>
                  <p className="text-sm text-gray-900">{employee.employeeNumber}</p>
                </div>
              )}
              
              {employee.startDate && (
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-sm font-medium text-gray-700">Startdato</p>
                  <p className="text-sm text-gray-900">
                    {new Date(employee.startDate).toLocaleDateString('no-NO')}
                  </p>
                </div>
              )}
              
              {employee.birthDate && (
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-sm font-medium text-gray-700">Fødselsdato</p>
                  <p className="text-sm text-gray-900">
                    {new Date(employee.birthDate).toLocaleDateString('no-NO')}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Dokumenter og mapper */}
          <div>
            <h4 className="text-lg font-medium text-gray-900 mb-4">Tilgjengelige dokumenter</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-sm font-medium text-blue-900">Arbeidskontrakt</p>
                <p className="text-xs text-blue-600">Kontrakt og avtaler</p>
              </div>
              
              <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                <p className="text-sm font-medium text-green-900">Bil kontrakt</p>
                <p className="text-xs text-green-600">Firmabil avtaler</p>
              </div>
              
              <div className="p-3 bg-purple-50 border border-purple-200 rounded-lg">
                <p className="text-sm font-medium text-purple-900">Timelister</p>
                <p className="text-xs text-purple-600">Timeregistrering</p>
              </div>
              
              <div className="p-3 bg-orange-50 border border-orange-200 rounded-lg">
                <p className="text-sm font-medium text-orange-900">Medarbeidersamtaler</p>
                <p className="text-xs text-orange-600">Samtaler og oppfølging</p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex space-x-3 pt-6 mt-6 border-t border-gray-200">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Lukk
          </button>
          {onEdit && (
            <button
              onClick={() => onEdit(employee)}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Rediger opplysninger
            </button>
          )}
        </div>
      </div>
    </div>
  );
}