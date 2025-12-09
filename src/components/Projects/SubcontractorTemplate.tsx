import React, { useState } from 'react';
import { ArrowLeft, Plus, Building, Save, Eye, Trash2, Mail, Phone, MapPin, Calculator, Printer, Download } from 'lucide-react';
import { Project } from '../../types';
import { downloadAsPDF, generateSubcontractorHTML, generateQuoteHTML } from '../../utils/downloadUtils';
import { useSubcontractors, useQuotes } from '../../hooks/useSubcontractors';

interface SubcontractorTemplateProps {
  project: Project;
  onBack: () => void;
}

export function SubcontractorTemplate({ project, onBack }: SubcontractorTemplateProps) {
  const [activeTab, setActiveTab] = useState<'subcontractors' | 'quotes'>('subcontractors');
  const [showCreateSubcontractor, setShowCreateSubcontractor] = useState(false);
  const [showCreateQuote, setShowCreateQuote] = useState(false);

  const { subcontractors, loading: loadingSubs, createSubcontractor, deleteSubcontractor } = useSubcontractors();
  const { quotes, loading: loadingQuotes, createQuote, updateQuote, deleteQuote } = useQuotes(project.id);

  const [subcontractorForm, setSubcontractorForm] = useState({
    name: '',
    contactPerson: '',
    email: '',
    phone: '',
    address: '',
    specialty: '',
    description: '',
    website: '',
    orgNumber: ''
  });

  const [quoteForm, setQuoteForm] = useState({
    subcontractorId: '',
    title: '',
    description: '',
    amount: 0,
    validUntil: '',
    workScope: '',
    deliveryTime: '',
    terms: '',
    notes: ''
  });

  const handleCreateSubcontractor = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      await createSubcontractor({
        name: subcontractorForm.name,
        contact_person: subcontractorForm.contactPerson,
        email: subcontractorForm.email,
        phone: subcontractorForm.phone,
        address: subcontractorForm.address,
        specialty: subcontractorForm.specialty,
        description: subcontractorForm.description,
        website: subcontractorForm.website,
        org_number: subcontractorForm.orgNumber
      });

      setShowCreateSubcontractor(false);
      setSubcontractorForm({
        name: '',
        contactPerson: '',
        email: '',
        phone: '',
        address: '',
        specialty: '',
        description: '',
        website: '',
        orgNumber: ''
      });
    } catch (error) {
      alert('Kunne ikke lagre underentreprenør. Prøv igjen.');
    }
  };

  const handleCreateQuote = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      await createQuote({
        project_id: project.id,
        subcontractor_id: quoteForm.subcontractorId,
        title: quoteForm.title,
        description: quoteForm.description,
        amount: quoteForm.amount,
        valid_until: quoteForm.validUntil,
        work_scope: quoteForm.workScope,
        delivery_time: quoteForm.deliveryTime,
        terms: quoteForm.terms,
        status: 'pending',
        received_at: new Date().toISOString(),
        notes: quoteForm.notes
      });

      setShowCreateQuote(false);
      setQuoteForm({
        subcontractorId: '',
        title: '',
        description: '',
        amount: 0,
        validUntil: '',
        workScope: '',
        deliveryTime: '',
        terms: '',
        notes: ''
      });
    } catch (error) {
      alert('Kunne ikke lagre pristilbud. Prøv igjen.');
    }
  };

  const handleDeleteSubcontractor = async (id: string) => {
    if (confirm('Er du sikker på at du vil slette denne underlevrandøren?')) {
      try {
        await deleteSubcontractor(id);
      } catch (error) {
        alert('Kunne ikke slette underentreprenør. Prøv igjen.');
      }
    }
  };

  const handleDeleteQuote = async (id: string) => {
    if (confirm('Er du sikker på at du vil slette dette pristilbudet?')) {
      try {
        await deleteQuote(id);
      } catch (error) {
        alert('Kunne ikke slette pristilbud. Prøv igjen.');
      }
    }
  };

  const updateQuoteStatus = async (quoteId: string, newStatus: 'pending' | 'accepted' | 'rejected' | 'expired') => {
    try {
      await updateQuote(quoteId, { status: newStatus });
    } catch (error) {
      alert('Kunne ikke oppdatere status. Prøv igjen.');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'accepted': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      case 'expired': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'pending': return 'Venter';
      case 'accepted': return 'Godkjent';
      case 'rejected': return 'Avvist';
      case 'expired': return 'Utløpt';
      default: return status;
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

  const handlePrintSubcontractor = (subcontractor: SubcontractorData) => {
    const subcontractorQuotes = quotes.filter(q => q.subcontractorId === subcontractor.id);
    
    const printContent = `
      <div style="font-family: Arial, sans-serif; padding: 20px; max-width: 800px;">
        <h1 style="color: #1f2937; border-bottom: 2px solid #e5e7eb; padding-bottom: 10px;">Underlevrandør: ${subcontractor.name}</h1>
        
        <div style="margin: 20px 0; padding: 15px; background-color: #f9fafb; border-radius: 8px;">
          <p><strong>Prosjekt:</strong> ${project.name}</p>
          <p><strong>Kunde:</strong> ${project.customer_name || 'Ikke spesifisert'}</p>
          <p><strong>Registrert:</strong> ${new Date(subcontractor.createdAt).toLocaleDateString('no-NO')}</p>
        </div>
        
        <h2 style="color: #374151; margin-top: 30px;">Kontaktinformasjon</h2>
        <p><strong>Kontaktperson:</strong> ${subcontractor.contactPerson}</p>
        <p><strong>E-post:</strong> ${subcontractor.email}</p>
        <p><strong>Telefon:</strong> ${subcontractor.phone}</p>
        <p><strong>Adresse:</strong> ${subcontractor.address}</p>
        ${subcontractor.website ? `<p><strong>Nettside:</strong> ${subcontractor.website}</p>` : ''}
        ${subcontractor.orgNumber ? `<p><strong>Org.nr:</strong> ${subcontractor.orgNumber}</p>` : ''}
        
        <h2 style="color: #374151; margin-top: 30px;">Spesialitet</h2>
        <p style="line-height: 1.6;">${subcontractor.specialty}</p>
        
        <h2 style="color: #374151; margin-top: 30px;">Beskrivelse</h2>
        <p style="line-height: 1.6;">${subcontractor.description}</p>
        
        ${subcontractorQuotes.length > 0 ? `
          <h2 style="color: #374151; margin-top: 30px;">Pristilbud (${subcontractorQuotes.length})</h2>
          <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
            <thead>
              <tr style="background-color: #f3f4f6;">
                <th style="border: 1px solid #d1d5db; padding: 8px; text-align: left;">Tittel</th>
                <th style="border: 1px solid #d1d5db; padding: 8px; text-align: right;">Beløp</th>
                <th style="border: 1px solid #d1d5db; padding: 8px; text-align: center;">Status</th>
                <th style="border: 1px solid #d1d5db; padding: 8px; text-align: center;">Gyldig til</th>
              </tr>
            </thead>
            <tbody>
              ${subcontractorQuotes.map(quote => `
                <tr>
                  <td style="border: 1px solid #d1d5db; padding: 8px;">${quote.title}</td>
                  <td style="border: 1px solid #d1d5db; padding: 8px; text-align: right;">${formatCurrency(quote.amount)}</td>
                  <td style="border: 1px solid #d1d5db; padding: 8px; text-align: center;">${getStatusLabel(quote.status)}</td>
                  <td style="border: 1px solid #d1d5db; padding: 8px; text-align: center;">${new Date(quote.validUntil).toLocaleDateString('no-NO')}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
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

  const handlePrintQuote = (quote: QuoteData) => {
    const printContent = `
      <div style="font-family: Arial, sans-serif; padding: 20px; max-width: 800px;">
        <h1 style="color: #1f2937; border-bottom: 2px solid #e5e7eb; padding-bottom: 10px;">Pristilbud: ${quote.title}</h1>
        
        <div style="margin: 20px 0; padding: 15px; background-color: #f9fafb; border-radius: 8px;">
          <p><strong>Prosjekt:</strong> ${project.name}</p>
          <p><strong>Underlevrandør:</strong> ${quote.subcontractorName}</p>
          <p><strong>Mottatt:</strong> ${new Date(quote.receivedAt).toLocaleDateString('no-NO')}</p>
          <p><strong>Gyldig til:</strong> ${new Date(quote.validUntil).toLocaleDateString('no-NO')}</p>
        </div>
        
        <h2 style="color: #374151; margin-top: 30px;">Beskrivelse</h2>
        <p style="line-height: 1.6;">${quote.description}</p>
        
        <h2 style="color: #374151; margin-top: 30px;">Arbeidsomfang</h2>
        <p style="line-height: 1.6;">${quote.workScope}</p>
        
        <h2 style="color: #374151; margin-top: 30px;">Leveringstid</h2>
        <p style="line-height: 1.6;">${quote.deliveryTime}</p>
        
        <h2 style="color: #374151; margin-top: 30px;">Betingelser</h2>
        <p style="line-height: 1.6;">${quote.terms}</p>
        
        ${quote.notes ? `
          <h2 style="color: #374151; margin-top: 30px;">Merknader</h2>
          <p style="line-height: 1.6;">${quote.notes}</p>
        ` : ''}
        
        <div style="margin: 30px 0; padding: 20px; background-color: #fef3c7; border-radius: 8px; text-align: center;">
          <h2 style="color: #92400e; margin: 0 0 10px 0;">Total pris</h2>
          <p style="font-size: 24px; font-weight: bold; color: #92400e; margin: 0;">${formatCurrency(quote.amount)}</p>
        </div>
        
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

  if (showCreateSubcontractor) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Ny underlevrandør</h2>
            <p className="text-gray-600">{project.name}</p>
          </div>
          
          <button
            onClick={() => setShowCreateSubcontractor(false)}
            className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Tilbake</span>
          </button>
        </div>

        <form onSubmit={handleCreateSubcontractor} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Firmanavn *
              </label>
              <input
                type="text"
                value={subcontractorForm.name}
                onChange={(e) => setSubcontractorForm(prev => ({ ...prev, name: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="f.eks. Elektro Nord AS"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Kontaktperson *
              </label>
              <input
                type="text"
                value={subcontractorForm.contactPerson}
                onChange={(e) => setSubcontractorForm(prev => ({ ...prev, contactPerson: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Navn på kontaktperson"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                E-post *
              </label>
              <input
                type="text"
                value={subcontractorForm.email}
                onChange={(e) => setSubcontractorForm(prev => ({ ...prev, email: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="kontakt@firma.no"
                pattern="[a-zA-Z0-9._%+\-æøåÆØÅ]+@[a-zA-Z0-9.\-æøåÆØÅ]+\.[a-zA-Z]{2,}"
                title="Vennligst oppgi en gyldig e-postadresse (norske tegn er tillatt)"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Telefon *
              </label>
              <input
                type="tel"
                value={subcontractorForm.phone}
                onChange={(e) => setSubcontractorForm(prev => ({ ...prev, phone: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="+47 123 45 678"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Spesialitet *
              </label>
              <input
                type="text"
                value={subcontractorForm.specialty}
                onChange={(e) => setSubcontractorForm(prev => ({ ...prev, specialty: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="f.eks. Elektriske installasjoner"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Organisasjonsnummer
              </label>
              <input
                type="text"
                value={subcontractorForm.orgNumber}
                onChange={(e) => setSubcontractorForm(prev => ({ ...prev, orgNumber: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="123456789"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nettside
              </label>
              <input
                type="url"
                value={subcontractorForm.website}
                onChange={(e) => setSubcontractorForm(prev => ({ ...prev, website: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="www.firma.no"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Adresse *
            </label>
            <input
              type="text"
              value={subcontractorForm.address}
              onChange={(e) => setSubcontractorForm(prev => ({ ...prev, address: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Gateadresse, postnummer og sted"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Beskrivelse *
            </label>
            <textarea
              value={subcontractorForm.description}
              onChange={(e) => setSubcontractorForm(prev => ({ ...prev, description: e.target.value }))}
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Beskrivelse av tjenester og erfaring..."
              required
            />
          </div>

          <div className="flex space-x-3 pt-4">
            <button
              type="button"
              onClick={() => setShowCreateSubcontractor(false)}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Avbryt
            </button>
            <button
              type="submit"
              className="flex-1 flex items-center justify-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Save className="w-4 h-4" />
              <span>Lagre underlevrandør</span>
            </button>
          </div>
        </form>
      </div>
    );
  }

  if (showCreateQuote) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Nytt pristilbud</h2>
            <p className="text-gray-600">{project.name}</p>
          </div>
          
          <button
            onClick={() => setShowCreateQuote(false)}
            className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Tilbake</span>
          </button>
        </div>

        <form onSubmit={handleCreateQuote} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Underlevrandør *
            </label>
            <select
              value={quoteForm.subcontractorId}
              onChange={(e) => setQuoteForm(prev => ({ ...prev, subcontractorId: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            >
              <option value="">Velg underlevrandør</option>
              {subcontractors.map(sub => (
                <option key={sub.id} value={sub.id}>{sub.name}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tilbudstittel *
              </label>
              <input
                type="text"
                value={quoteForm.title}
                onChange={(e) => setQuoteForm(prev => ({ ...prev, title: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="f.eks. Elektriske installasjoner - Enebolig"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Beløp (NOK) *
              </label>
              <input
                type="number"
                value={quoteForm.amount}
                onChange={(e) => setQuoteForm(prev => ({ ...prev, amount: Number(e.target.value) }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="0"
                min="0"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Gyldig til *
              </label>
              <input
                type="date"
                value={quoteForm.validUntil}
                onChange={(e) => setQuoteForm(prev => ({ ...prev, validUntil: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Leveringstid *
              </label>
              <input
                type="text"
                value={quoteForm.deliveryTime}
                onChange={(e) => setQuoteForm(prev => ({ ...prev, deliveryTime: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="f.eks. 2 uker etter oppstart"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Beskrivelse *
            </label>
            <textarea
              value={quoteForm.description}
              onChange={(e) => setQuoteForm(prev => ({ ...prev, description: e.target.value }))}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Generell beskrivelse av tilbudet..."
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Arbeidsomfang *
            </label>
            <textarea
              value={quoteForm.workScope}
              onChange={(e) => setQuoteForm(prev => ({ ...prev, workScope: e.target.value }))}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Detaljert beskrivelse av hva som inngår..."
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Betingelser *
            </label>
            <textarea
              value={quoteForm.terms}
              onChange={(e) => setQuoteForm(prev => ({ ...prev, terms: e.target.value }))}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Betalingsbetingelser, garanti, etc..."
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Merknader
            </label>
            <textarea
              value={quoteForm.notes}
              onChange={(e) => setQuoteForm(prev => ({ ...prev, notes: e.target.value }))}
              rows={2}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Ytterligere merknader..."
            />
          </div>

          <div className="flex space-x-3 pt-4">
            <button
              type="button"
              onClick={() => setShowCreateQuote(false)}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Avbryt
            </button>
            <button
              type="submit"
              className="flex-1 flex items-center justify-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Save className="w-4 h-4" />
              <span>Lagre pristilbud</span>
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
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Underlevrandører</h2>
          <p className="text-gray-600">{project.name}</p>
          <p className="text-sm text-gray-500 mt-1">
            Kunde: {project.customer_name}
          </p>
        </div>
        
        <button
          onClick={onBack}
          className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Tilbake</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex space-x-1 mb-6 bg-gray-100 rounded-lg p-1">
        <button
          onClick={() => setActiveTab('subcontractors')}
          className={`flex-1 flex items-center justify-center space-x-2 py-2 px-3 rounded-md text-sm font-medium transition-colors ${
            activeTab === 'subcontractors'
              ? 'bg-white text-blue-600 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          <Building className="w-4 h-4" />
          <span>Underlevrandører ({subcontractors.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('quotes')}
          className={`flex-1 flex items-center justify-center space-x-2 py-2 px-3 rounded-md text-sm font-medium transition-colors ${
            activeTab === 'quotes'
              ? 'bg-white text-green-600 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          <Calculator className="w-4 h-4" />
          <span>Pristilbud ({quotes.length})</span>
        </button>
      </div>

      {/* Subcontractors Tab */}
      {activeTab === 'subcontractors' && (
        <div>
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-semibold text-gray-900">Registrerte underlevrandører</h3>
            <button
              onClick={() => setShowCreateSubcontractor(true)}
              className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Ny underlevrandør</span>
            </button>
          </div>

          {subcontractors.length === 0 ? (
            <div className="text-center py-12 bg-gray-50 rounded-xl border-2 border-dashed border-gray-300">
              <Building className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 text-lg mb-2">Ingen underlevrandører registrert ennå</p>
              <p className="text-gray-400 text-sm mb-4">Registrer den første underlevrandøren</p>
              <button
                onClick={() => setShowCreateSubcontractor(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition-colors"
              >
                Registrer underlevrandør
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {subcontractors.map((subcontractor) => (
                <div
                  key={subcontractor.id}
                  className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                        <Building className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-gray-900 text-lg">{subcontractor.name}</h4>
                        <p className="text-sm text-gray-600">{subcontractor.specialty}</p>
                        <p className="text-sm text-gray-500">Kontakt: {subcontractor.contactPerson}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => {
                          const html = generateSubcontractorHTML(subcontractor);
                          downloadAsPDF(html, `underentreprenor-${subcontractor.name}`);
                        }}
                        className="p-2 text-gray-400 hover:text-blue-600 transition-colors"
                        title="Last ned som PDF"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handlePrintSubcontractor(subcontractor)}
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
                        onClick={() => handleDeleteSubcontractor(subcontractor.id)}
                        className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                        title="Slett"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="mb-4">
                    <p className="text-gray-600 text-sm">{subcontractor.description}</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <Mail className="w-4 h-4" />
                      <span>{subcontractor.email}</span>
                    </div>
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <Phone className="w-4 h-4" />
                      <span>{subcontractor.phone}</span>
                    </div>
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <MapPin className="w-4 h-4" />
                      <span>{subcontractor.address}</span>
                    </div>
                  </div>

                  {subcontractor.website && (
                    <div className="mt-3">
                      <a
                        href={subcontractor.website.startsWith('http') ? subcontractor.website : `https://${subcontractor.website}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:text-blue-700 text-sm"
                      >
                        {subcontractor.website}
                      </a>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Quotes Tab */}
      {activeTab === 'quotes' && (
        <div>
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-semibold text-gray-900">Pristilbud</h3>
            <button
              onClick={() => setShowCreateQuote(true)}
              className="flex items-center space-x-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors"
              disabled={subcontractors.length === 0}
            >
              <Plus className="w-4 h-4" />
              <span>Nytt pristilbud</span>
            </button>
          </div>

          {subcontractors.length === 0 ? (
            <div className="text-center py-12 bg-gray-50 rounded-xl border-2 border-dashed border-gray-300">
              <Building className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 text-lg mb-2">Ingen underlevrandører registrert</p>
              <p className="text-gray-400 text-sm mb-4">Registrer underlevrandører først for å kunne legge til pristilbud</p>
              <button
                onClick={() => {
                  setActiveTab('subcontractors');
                  setShowCreateSubcontractor(true);
                }}
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition-colors"
              >
                Registrer underlevrandør
              </button>
            </div>
          ) : quotes.length === 0 ? (
            <div className="text-center py-12 bg-gray-50 rounded-xl border-2 border-dashed border-gray-300">
              <Calculator className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 text-lg mb-2">Ingen pristilbud registrert ennå</p>
              <p className="text-gray-400 text-sm mb-4">Registrer det første pristilbudet</p>
              <button
                onClick={() => setShowCreateQuote(true)}
                className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg transition-colors"
              >
                Registrer pristilbud
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {quotes.map((quote) => (
                <div
                  key={quote.id}
                  className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                        <Calculator className="w-5 h-5 text-green-600" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-gray-900 text-lg">{quote.title}</h4>
                        <p className="text-sm text-gray-600">{quote.subcontractorName}</p>
                        <div className="flex items-center space-x-4 text-sm text-gray-500 mt-1">
                          <span>Mottatt: {new Date(quote.receivedAt).toLocaleDateString('no-NO')}</span>
                          <span>•</span>
                          <span>Gyldig til: {new Date(quote.validUntil).toLocaleDateString('no-NO')}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(quote.status)}`}>
                        {getStatusLabel(quote.status)}
                      </span>
                      <button
                        onClick={() => {
                          const html = generateQuoteHTML(quote);
                          downloadAsPDF(html, `pristilbud-${quote.subcontractorName}-${quote.title}`);
                        }}
                        className="p-2 text-gray-400 hover:text-blue-600 transition-colors"
                        title="Last ned som PDF"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handlePrintQuote(quote)}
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
                        onClick={() => handleDeleteQuote(quote.id)}
                        className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                        title="Slett"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="mb-4">
                    <p className="text-gray-600 text-sm">{quote.description}</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
                    <div>
                      <h5 className="font-medium text-gray-900 mb-2">Arbeidsomfang</h5>
                      <p className="text-gray-600 text-sm">{quote.workScope}</p>
                    </div>
                    
                    <div>
                      <h5 className="font-medium text-gray-900 mb-2">Leveringstid</h5>
                      <p className="text-gray-600 text-sm">{quote.deliveryTime}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                    <div className="text-2xl font-bold text-green-600">
                      {formatCurrency(quote.amount)}
                    </div>
                    
                    {quote.status === 'pending' && (
                      <div className="flex space-x-2">
                        <button
                          onClick={() => updateQuoteStatus(quote.id, 'accepted')}
                          className="px-3 py-1 bg-green-100 text-green-800 rounded text-sm hover:bg-green-200 transition-colors"
                        >
                          Godkjenn
                        </button>
                        <button
                          onClick={() => updateQuoteStatus(quote.id, 'rejected')}
                          className="px-3 py-1 bg-red-100 text-red-800 rounded text-sm hover:bg-red-200 transition-colors"
                        >
                          Avvis
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Summary Statistics */}
      <div className="mt-12 bg-blue-50 border border-blue-200 rounded-xl p-6">
        <h3 className="text-lg font-semibold text-blue-900 mb-4">Sammendrag</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-lg p-4">
            <p className="text-sm text-gray-600">Underlevrandører</p>
            <p className="text-2xl font-bold text-blue-600">{subcontractors.length}</p>
          </div>
          <div className="bg-white rounded-lg p-4">
            <p className="text-sm text-gray-600">Pristilbud</p>
            <p className="text-2xl font-bold text-green-600">{quotes.length}</p>
          </div>
          <div className="bg-white rounded-lg p-4">
            <p className="text-sm text-gray-600">Godkjente tilbud</p>
            <p className="text-2xl font-bold text-green-600">
              {quotes.filter(q => q.status === 'accepted').length}
            </p>
          </div>
          <div className="bg-white rounded-lg p-4">
            <p className="text-sm text-gray-600">Total verdi godkjente</p>
            <p className="text-lg font-bold text-green-600">
              {formatCurrency(
                quotes
                  .filter(q => q.status === 'accepted')
                  .reduce((sum, q) => sum + q.amount, 0)
              )}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}