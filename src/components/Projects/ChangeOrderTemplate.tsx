import React, { useState } from 'react';
import { ArrowLeft, Plus, FileText, Save, Eye, Trash2, Mail, Send, Calendar, Download } from 'lucide-react';
import { Project } from '../../types';
import { downloadAsPDF, generateChangeOrderHTML } from '../../utils/downloadUtils';
import { useChangeOrders } from '../../hooks/useChangeOrders';

interface ChangeOrderTemplateProps {
  project: Project;
  onBack: () => void;
}

export function ChangeOrderTemplate({ project, onBack }: ChangeOrderTemplateProps) {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const { changeOrders, loading, createChangeOrder, updateChangeOrder, deleteChangeOrder } = useChangeOrders(project.id);

  const [formData, setFormData] = useState({
    orderNumber: '',
    date: new Date().toISOString().split('T')[0],
    description: '',
    reason: '',
    originalWork: '',
    newWork: '',
    originalPrice: 0,
    newPrice: 0,
    timeImpact: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const priceChange = formData.newPrice - formData.originalPrice;

    try {
      await createChangeOrder({
        project_id: project.id,
        order_number: formData.orderNumber,
        date: formData.date,
        description: formData.description,
        reason: formData.reason,
        original_work: formData.originalWork,
        new_work: formData.newWork,
        original_price: formData.originalPrice,
        new_price: formData.newPrice,
        price_change: priceChange,
        time_impact: formData.timeImpact,
        status: 'draft'
      });

      setShowCreateForm(false);
      setFormData({
        orderNumber: '',
        date: new Date().toISOString().split('T')[0],
        description: '',
        reason: '',
        originalWork: '',
        newWork: '',
        originalPrice: 0,
        newPrice: 0,
        timeImpact: ''
      });
    } catch (error) {
      alert('Kunne ikke lagre endringsskjema. Prøv igjen.');
    }
  };

  const handleSendToCustomer = async (changeOrderId: string) => {
    const changeOrder = changeOrders.find(co => co.id === changeOrderId);
    if (!changeOrder || !project.customer_email) {
      alert('Ingen e-postadresse funnet for kunden');
      return;
    }

    const confirmed = confirm(
      `Send endringsskjema "${changeOrder.description}" til ${project.customer_email}?`
    );

    if (confirmed) {
      try {
        await updateChangeOrder(changeOrderId, {
          status: 'sent',
          sent_at: new Date().toISOString()
        });
        alert(`Endringsskjema sendt til ${project.customer_email}!`);
      } catch (error) {
        alert('Kunne ikke sende endringsskjema. Prøv igjen.');
      }
    }
  };

  const handleDeleteChangeOrder = async (id: string) => {
    if (confirm('Er du sikker på at du vil slette dette endringsskjemaet?')) {
      try {
        await deleteChangeOrder(id);
      } catch (error) {
        alert('Kunne ikke slette endringsskjema. Prøv igjen.');
      }
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft': return 'bg-gray-100 text-gray-800';
      case 'sent': return 'bg-blue-100 text-blue-800';
      case 'approved': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'draft': return 'Utkast';
      case 'sent': return 'Sendt';
      case 'approved': return 'Godkjent';
      case 'rejected': return 'Avvist';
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

  if (showCreateForm) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Nytt endringsskjema</h2>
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
                Endringsskjema nr. *
              </label>
              <input
                type="text"
                value={formData.orderNumber}
                onChange={(e) => setFormData(prev => ({ ...prev, orderNumber: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="f.eks. EK-001"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Dato *
              </label>
              <input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Beskrivelse av endring *
            </label>
            <input
              type="text"
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="f.eks. Utvidelse av terrasse"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Årsak til endring *
            </label>
            <textarea
              value={formData.reason}
              onChange={(e) => setFormData(prev => ({ ...prev, reason: e.target.value }))}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Beskriv hvorfor endringen er nødvendig..."
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Opprinnelig arbeid *
              </label>
              <textarea
                value={formData.originalWork}
                onChange={(e) => setFormData(prev => ({ ...prev, originalWork: e.target.value }))}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Beskriv det opprinnelige arbeidet..."
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nytt/endret arbeid *
              </label>
              <textarea
                value={formData.newWork}
                onChange={(e) => setFormData(prev => ({ ...prev, newWork: e.target.value }))}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Beskriv det nye/endrede arbeidet..."
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Opprinnelig pris (NOK) *
              </label>
              <input
                type="number"
                value={formData.originalPrice}
                onChange={(e) => setFormData(prev => ({ ...prev, originalPrice: Number(e.target.value) }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="0"
                min="0"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Ny pris (NOK) *
              </label>
              <input
                type="number"
                value={formData.newPrice}
                onChange={(e) => setFormData(prev => ({ ...prev, newPrice: Number(e.target.value) }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="0"
                min="0"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Prisendring (beregnet)
              </label>
              <div className={`px-3 py-2 rounded-lg font-medium ${
                (formData.newPrice - formData.originalPrice) >= 0 
                  ? 'bg-red-50 text-red-700' 
                  : 'bg-green-50 text-green-700'
              }`}>
                {formatCurrency(formData.newPrice - formData.originalPrice)}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tidsmessig påvirkning
            </label>
            <input
              type="text"
              value={formData.timeImpact}
              onChange={(e) => setFormData(prev => ({ ...prev, timeImpact: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="f.eks. 3 ekstra arbeidsdager"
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
              <span>Lagre endringsskjema</span>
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
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Endringsskjemaer</h2>
          <p className="text-gray-600">{project.name}</p>
          <p className="text-sm text-gray-500 mt-1">
            Kunde: {project.customer_name} {project.customer_email && `(${project.customer_email})`}
          </p>
          <p className="text-sm text-gray-500">
            {changeOrders.length} {changeOrders.length === 1 ? 'endringsskjema' : 'endringsskjemaer'}
          </p>
        </div>
        
        <div className="flex items-center space-x-4">
          <button
            onClick={() => setShowCreateForm(true)}
            className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Nytt endringsskjema</span>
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
          <p className="text-gray-500">Laster endringsskjemaer...</p>
        </div>
      ) : changeOrders.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-xl border-2 border-dashed border-gray-300">
          <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500 text-lg mb-2">Ingen endringsskjemaer opprettet ennå</p>
          <p className="text-gray-400 text-sm mb-4">Opprett det første endringsskjemaet for dette prosjektet</p>
          <button
            onClick={() => setShowCreateForm(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition-colors"
          >
            Opprett endringsskjema
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {changeOrders.map((changeOrder) => (
            <div
              key={changeOrder.id}
              className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    <FileText className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 text-lg">
                      {changeOrder.order_number} - {changeOrder.description}
                    </h3>
                    <div className="flex items-center space-x-4 text-sm text-gray-500 mt-1">
                      <div className="flex items-center space-x-1">
                        <Calendar className="w-4 h-4" />
                        <span>{new Date(changeOrder.date).toLocaleDateString('no-NO')}</span>
                      </div>
                      <span>•</span>
                      <span>Kunde: {project.customer_name}</span>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(changeOrder.status)}`}>
                    {getStatusLabel(changeOrder.status)}
                  </span>
                  
                  {changeOrder.status === 'draft' && project.customer_email && (
                    <button
                      onClick={() => handleSendToCustomer(changeOrder.id)}
                      className="flex items-center space-x-1 bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded-lg text-sm transition-colors"
                    >
                      <Send className="w-3 h-3" />
                      <span>Send til kunde</span>
                    </button>
                  )}

                  <button
                    onClick={() => {
                      const orderData = {
                        ...changeOrder,
                        projectName: project.name,
                        customerName: project.customer_name || 'Kunde',
                        customerEmail: project.customer_email || '',
                        orderNumber: changeOrder.order_number,
                        originalWork: changeOrder.original_work,
                        newWork: changeOrder.new_work,
                        originalPrice: changeOrder.original_price,
                        newPrice: changeOrder.new_price,
                        priceChange: changeOrder.price_change,
                        timeImpact: changeOrder.time_impact,
                        sentAt: changeOrder.sent_at,
                        approvedAt: changeOrder.approved_at,
                        createdAt: changeOrder.created_at
                      };
                      const html = generateChangeOrderHTML(orderData);
                      downloadAsPDF(html, `endringsskjema-${project.name}-${changeOrder.order_number}`);
                    }}
                    className="p-2 text-gray-400 hover:text-blue-600 transition-colors"
                    title="Last ned som PDF"
                  >
                    <Download className="w-4 h-4" />
                  </button>

                  <button className="flex items-center space-x-2 text-blue-600 hover:text-blue-700 transition-colors">
                    <Eye className="w-4 h-4" />
                    <span>Vis detaljer</span>
                  </button>

                  <button
                    onClick={() => handleDeleteChangeOrder(changeOrder.id)}
                    className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                    title="Slett"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="mb-4">
                <p className="text-gray-600 text-sm mb-2"><strong>Årsak:</strong> {changeOrder.reason}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Opprinnelig arbeid</h4>
                  <p className="text-gray-600 text-sm">{changeOrder.original_work}</p>
                  <p className="text-sm font-medium text-gray-700 mt-1">
                    Pris: {formatCurrency(changeOrder.original_price)}
                  </p>
                </div>
                
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Nytt/endret arbeid</h4>
                  <p className="text-gray-600 text-sm">{changeOrder.new_work}</p>
                  <p className="text-sm font-medium text-gray-700 mt-1">
                    Pris: {formatCurrency(changeOrder.new_price)}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                <div className="flex items-center space-x-6">
                  <div>
                    <span className="text-sm text-gray-500">Prisendring:</span>
                    <span className={`ml-2 font-semibold ${
                      changeOrder.price_change >= 0 ? 'text-red-600' : 'text-green-600'
                    }`}>
                      {changeOrder.price_change >= 0 ? '+' : ''}{formatCurrency(changeOrder.price_change)}
                    </span>
                  </div>
                  
                  {changeOrder.time_impact && (
                    <div>
                      <span className="text-sm text-gray-500">Tidspåvirkning:</span>
                      <span className="ml-2 text-sm text-gray-700">{changeOrder.time_impact}</span>
                    </div>
                  )}
                </div>
                
                {changeOrder.sentAt && (
                  <div className="text-sm text-gray-500">
                    Sendt: {new Date(changeOrder.sentAt).toLocaleDateString('no-NO')}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}