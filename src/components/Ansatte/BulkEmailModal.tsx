import React, { useState } from 'react';
import { X, Mail, Send } from 'lucide-react';

interface Employee {
  id: string;
  name: string;
  email: string;
}

interface BulkEmailModalProps {
  employees: Employee[];
  onClose: () => void;
  onSend: (subject: string, message: string, recipients: string[]) => void;
}

export function BulkEmailModal({ employees, onClose, onSend }: BulkEmailModalProps) {
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  const validEmployees = employees.filter(emp => emp.email && emp.email.trim() !== '');
  const recipientEmails = validEmployees.map(emp => emp.email);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim() || recipientEmails.length === 0) return;

    setSending(true);
    try {
      await onSend(subject.trim(), message.trim(), recipientEmails);
      onClose();
    } catch (error) {
      console.error('Error sending emails:', error);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Mail className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h3 className="text-xl font-semibold text-gray-900">Send fellesmail til ansatte</h3>
              <p className="text-sm text-gray-500">
                {recipientEmails.length} mottakere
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

        {recipientEmails.length === 0 ? (
          <div className="text-center py-8">
            <Mail className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500 text-lg mb-2">Ingen ansatte med e-postadresser</p>
            <p className="text-gray-400 text-sm">
              Legg til e-postadresser for ansatte for å kunne sende fellesmail
            </p>
          </div>
        ) : (
          <>
            {/* Recipients preview */}
            <div className="mb-6 p-4 bg-gray-50 rounded-lg">
              <h4 className="font-medium text-gray-900 mb-3">Mottakere ({recipientEmails.length})</h4>
              <div className="space-y-2 max-h-32 overflow-y-auto">
                {validEmployees.map((employee) => (
                  <div key={employee.id} className="flex items-center space-x-2 text-sm">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span className="font-medium text-gray-700">{employee.name}</span>
                    <span className="text-gray-500">({employee.email})</span>
                  </div>
                ))}
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Emne *
                </label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Skriv inn e-postens emne"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Melding *
                </label>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={8}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Skriv inn meldingen som skal sendes til alle ansatte..."
                  required
                />
                <p className="text-xs text-gray-500 mt-1">
                  Denne meldingen vil bli sendt til alle {recipientEmails.length} ansatte
                </p>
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
                  disabled={sending || !subject.trim() || !message.trim()}
                  className="flex-1 flex items-center justify-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-blue-400 transition-colors"
                >
                  <Send className="w-4 h-4" />
                  <span>{sending ? 'Sender...' : 'Send til alle'}</span>
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}