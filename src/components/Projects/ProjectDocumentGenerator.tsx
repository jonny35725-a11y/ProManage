import React, { useState } from 'react';
import { ArrowLeft, FileText, Download, Send, Mail, Calendar, Building, ExternalLink } from 'lucide-react';
import { Project } from '../../types';

interface ProjectDocument {
  id: string;
  projectId: string;
  title: string;
  customerName: string;
  customerEmail: string;
  projectDescription: string;
  completionDate: string;
  tableOfContents: Array<{
    section: string;
    documents: Array<{
      name: string;
      type: string;
      size: string;
    }>;
  }>;
  createdAt: string;
  status: 'draft' | 'sent' | 'delivered';
}

interface ProjectDocumentGeneratorProps {
  project: Project;
  onBack: () => void;
}

export function ProjectDocumentGenerator({ project, onBack }: ProjectDocumentGeneratorProps) {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [documents, setDocuments] = useState<ProjectDocument[]>([]);
  const [formData, setFormData] = useState({
    title: `Prosjektdokumentasjon - ${project.name}`,
    projectDescription: project.description || '',
    completionDate: new Date().toISOString().split('T')[0]
  });

  // TODO: Fetch actual documents from Supabase Storage
  const mockFolderDocuments: { [key: string]: any[] } = {};

  const generateTableOfContents = () => {
    const folderOrder = [
      'Tilbud',
      'Kontrakt', 
      'Tegninger',
      'Montering anvisninger',
      'FDV',
      'Byggforsk',
      'Vedlikeholdsplan',
      'Bilder',
      'Endringsskjema'
    ];

    return folderOrder
      .map(folder => ({
        section: folder,
        documents: mockFolderDocuments[folder] || []
      }))
      .filter(section => section.documents.length > 0);
  };

  const handleCreateDocument = () => {
    const tableOfContents = generateTableOfContents();
    
    const newDocument: ProjectDocument = {
      id: Date.now().toString(),
      projectId: project.id,
      title: formData.title,
      customerName: project.customer_name || 'Kunde',
      customerEmail: project.customer_email || '',
      projectDescription: formData.projectDescription,
      completionDate: formData.completionDate,
      tableOfContents,
      createdAt: new Date().toISOString(),
      status: 'draft'
    };

    setDocuments([newDocument, ...documents]);
    setShowCreateForm(false);
    setFormData({
      title: `Prosjektdokumentasjon - ${project.name}`,
      projectDescription: project.description || '',
      completionDate: new Date().toISOString().split('T')[0]
    });
  };

  const handleSendToCustomer = async (documentId: string) => {
    const document = documents.find(d => d.id === documentId);
    if (!document || !document.customerEmail) {
      alert('Ingen e-postadresse funnet for kunden');
      return;
    }

    const confirmed = confirm(
      `Send prosjektdokumentasjon "${document.title}" til ${document.customerEmail}?`
    );
    
    if (confirmed) {
      setDocuments(prev => prev.map(d => 
        d.id === documentId 
          ? { ...d, status: 'sent' }
          : d
      ));
      
      alert(`Prosjektdokumentasjon sendt til ${document.customerEmail}!`);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft': return 'bg-gray-100 text-gray-800';
      case 'sent': return 'bg-blue-100 text-blue-800';
      case 'delivered': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'draft': return 'Utkast';
      case 'sent': return 'Sendt';
      case 'delivered': return 'Levert';
      default: return status;
    }
  };

  const handleDownloadPDF = (document: ProjectDocument) => {
    const content = generatePDFContent(document);
    const blob = new Blob([content], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = window.document.createElement('a');
    a.href = url;
    a.download = `${document.title.replace(/\s+/g, '_')}.html`;
    window.document.body.appendChild(a);
    a.click();
    window.document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleViewPDF = (document: ProjectDocument) => {
    const content = generatePDFContent(document);
    const newWindow = window.open('', '_blank');
    if (newWindow) {
      newWindow.document.write(content);
      newWindow.document.close();
    }
  };

  const generatePDFContent = (document: ProjectDocument) => {
    const currentDate = new Date().toLocaleDateString('no-NO');
    const completionDate = new Date(document.completionDate).toLocaleDateString('no-NO');

    let pageNumber = 1;
    const tocItems: string[] = [];

    document.tableOfContents.forEach((section, index) => {
      tocItems.push(`
        <tr>
          <td style="padding: 8px 0; font-weight: 500;">${index + 1}. ${section.section}</td>
          <td style="text-align: right; padding: 8px 0;">${pageNumber}</td>
        </tr>
      `);
      section.documents.forEach((doc, docIndex) => {
        tocItems.push(`
          <tr>
            <td style="padding: 4px 0 4px 30px; color: #6b7280;">${index + 1}.${docIndex + 1} ${doc.name}</td>
            <td style="text-align: right; padding: 4px 0; color: #6b7280;">${pageNumber}</td>
          </tr>
        `);
        pageNumber++;
      });
    });

    return `
<!DOCTYPE html>
<html lang="no">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${document.title}</title>
  <style>
    @media print {
      .page-break { page-break-before: always; }
      .no-print { display: none; }
      body { margin: 0; }
    }

    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      line-height: 1.6;
      color: #1f2937;
      max-width: 210mm;
      margin: 0 auto;
      padding: 20mm;
      background: #fff;
    }

    .header {
      text-align: center;
      margin-bottom: 50px;
      padding-bottom: 30px;
      border-bottom: 3px solid #2563eb;
    }

    .header h1 {
      font-size: 32px;
      margin: 0 0 10px 0;
      color: #1e3a8a;
    }

    .header .subtitle {
      font-size: 20px;
      color: #4b5563;
      margin: 10px 0;
    }

    .header .date {
      font-size: 14px;
      color: #6b7280;
      margin-top: 20px;
    }

    .info-box {
      background: #f3f4f6;
      border-left: 4px solid #2563eb;
      padding: 20px;
      margin: 30px 0;
    }

    .info-box h2 {
      margin: 0 0 15px 0;
      font-size: 18px;
      color: #1e3a8a;
    }

    .info-row {
      display: flex;
      margin: 8px 0;
    }

    .info-label {
      font-weight: 600;
      width: 180px;
      color: #374151;
    }

    .info-value {
      color: #6b7280;
    }

    .toc {
      margin: 40px 0;
    }

    .toc h2 {
      font-size: 24px;
      color: #1e3a8a;
      margin-bottom: 20px;
      padding-bottom: 10px;
      border-bottom: 2px solid #e5e7eb;
    }

    .toc table {
      width: 100%;
      border-collapse: collapse;
    }

    .section {
      margin: 50px 0;
    }

    .section h2 {
      font-size: 24px;
      color: #1e3a8a;
      margin-bottom: 20px;
      padding-bottom: 10px;
      border-bottom: 2px solid #e5e7eb;
    }

    .section h3 {
      font-size: 18px;
      color: #374151;
      margin: 25px 0 15px 0;
    }

    .document-item {
      background: #f9fafb;
      border: 1px solid #e5e7eb;
      border-radius: 8px;
      padding: 15px;
      margin: 10px 0;
    }

    .document-item h4 {
      margin: 0 0 8px 0;
      font-size: 16px;
      color: #1f2937;
    }

    .document-meta {
      font-size: 14px;
      color: #6b7280;
    }

    .footer {
      margin-top: 50px;
      padding-top: 20px;
      border-top: 2px solid #e5e7eb;
      text-align: center;
      font-size: 12px;
      color: #9ca3af;
    }

    .download-btn {
      background: #2563eb;
      color: white;
      border: none;
      padding: 12px 24px;
      border-radius: 8px;
      font-size: 16px;
      cursor: pointer;
      margin: 20px 0;
    }

    .download-btn:hover {
      background: #1d4ed8;
    }
  </style>
</head>
<body>
  <!-- Cover Page -->
  <div class="header">
    <h1>${document.title}</h1>
    <div class="subtitle">${project.name}</div>
    <div class="date">Opprettet: ${currentDate}</div>
  </div>

  <div class="info-box">
    <h2>Prosjektinformasjon</h2>
    <div class="info-row">
      <div class="info-label">Kunde:</div>
      <div class="info-value">${document.customerName}</div>
    </div>
    ${document.customerEmail ? `
    <div class="info-row">
      <div class="info-label">E-post:</div>
      <div class="info-value">${document.customerEmail}</div>
    </div>
    ` : ''}
    <div class="info-row">
      <div class="info-label">Ferdigstilt:</div>
      <div class="info-value">${completionDate}</div>
    </div>
    <div class="info-row">
      <div class="info-label">Dokumentasjon opprettet:</div>
      <div class="info-value">${currentDate}</div>
    </div>
  </div>

  ${document.projectDescription ? `
  <div class="section">
    <h2>Prosjektbeskrivelse</h2>
    <p>${document.projectDescription}</p>
  </div>
  ` : ''}

  <!-- Table of Contents -->
  <div class="page-break"></div>
  <div class="toc">
    <h2>Innholdsfortegnelse</h2>
    <table>
      ${tocItems.join('')}
    </table>
  </div>

  <!-- Document Sections -->
  ${document.tableOfContents.map((section, sectionIndex) => `
    <div class="page-break"></div>
    <div class="section">
      <h2>${sectionIndex + 1}. ${section.section}</h2>
      <p style="color: #6b7280; margin-bottom: 20px;">
        Denne seksjonen inneholder ${section.documents.length} ${section.documents.length === 1 ? 'dokument' : 'dokumenter'}.
      </p>

      ${section.documents.map((doc, docIndex) => `
        <div class="document-item">
          <h4>${sectionIndex + 1}.${docIndex + 1} ${doc.name}</h4>
          <div class="document-meta">
            <strong>Type:</strong> ${doc.type} |
            <strong>Størrelse:</strong> ${doc.size}
          </div>
          <div class="document-meta" style="margin-top: 8px;">
            <em>Dette dokumentet er en del av prosjektleveransen og finnes i vedleggene.</em>
          </div>
        </div>
      `).join('')}
    </div>
  `).join('')}

  <!-- Summary -->
  <div class="page-break"></div>
  <div class="section">
    <h2>Oppsummering</h2>
    <div class="info-box">
      <h2>Dokumentstatistikk</h2>
      <div class="info-row">
        <div class="info-label">Totalt antall seksjoner:</div>
        <div class="info-value">${document.tableOfContents.length}</div>
      </div>
      <div class="info-row">
        <div class="info-label">Totalt antall dokumenter:</div>
        <div class="info-value">${document.tableOfContents.reduce((sum, s) => sum + s.documents.length, 0)}</div>
      </div>
      <div class="info-row">
        <div class="info-label">Total størrelse:</div>
        <div class="info-value">${calculateTotalSize(document.tableOfContents)}</div>
      </div>
    </div>

    <div style="margin-top: 30px; padding: 20px; background: #fef3c7; border: 1px solid #fbbf24; border-radius: 8px;">
      <h3 style="margin: 0 0 10px 0; color: #92400e;">Viktig informasjon</h3>
      <p style="margin: 0; color: #78350f;">
        Alle dokumenter nevnt i denne dokumentasjonen er en del av prosjektleveransen.
        Vennligst kontakt oss hvis du mangler noen dokumenter eller har spørsmål.
      </p>
    </div>
  </div>

  <div class="footer">
    <p><strong>${project.name}</strong></p>
    <p>Prosjektdokumentasjon generert ${currentDate}</p>
    <p style="margin-top: 10px;">Dette dokumentet er automatisk generert og inneholder oversikt over alle prosjektdokumenter.</p>
  </div>

  <div class="no-print" style="position: fixed; bottom: 20px; right: 20px; background: white; padding: 15px; border-radius: 10px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
    <button class="download-btn" onclick="window.print()">📄 Skriv ut / Lagre som PDF</button>
  </div>
</body>
</html>
    `;
  };

  const calculateTotalSize = (tableOfContents: ProjectDocument['tableOfContents']) => {
    let totalMB = 0;
    tableOfContents.forEach(section => {
      section.documents.forEach(doc => {
        const sizeStr = doc.size.replace(' MB', '').replace(' GB', '');
        const size = parseFloat(sizeStr);
        if (doc.size.includes('GB')) {
          totalMB += size * 1024;
        } else {
          totalMB += size;
        }
      });
    });

    if (totalMB > 1024) {
      return `${(totalMB / 1024).toFixed(2)} GB`;
    }
    return `${totalMB.toFixed(2)} MB`;
  };

  if (showCreateForm) {
    const tableOfContents = generateTableOfContents();
    
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Opprett prosjektdokumentasjon</h2>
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

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Dokumenttittel
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Tittel på prosjektdokumentasjonen"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Prosjektbeskrivelse
            </label>
            <textarea
              value={formData.projectDescription}
              onChange={(e) => setFormData(prev => ({ ...prev, projectDescription: e.target.value }))}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Beskrivelse av prosjektet..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Ferdigstillelsesdato
            </label>
            <input
              type="date"
              value={formData.completionDate}
              onChange={(e) => setFormData(prev => ({ ...prev, completionDate: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Preview of Table of Contents */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Forhåndsvisning - Innholdsfortegnelse</h3>
            <div className="bg-gray-50 rounded-lg p-4 border">
              <h4 className="font-medium text-gray-900 mb-3">INNHOLDSFORTEGNELSE</h4>
              
              {tableOfContents.length === 0 ? (
                <p className="text-gray-500 italic">Ingen dokumenter funnet i prosjektmappene</p>
              ) : (
                <div className="space-y-4">
                  {tableOfContents.map((section, index) => (
                    <div key={section.section}>
                      <h5 className="font-medium text-gray-800 mb-2">
                        {index + 1}. {section.section}
                      </h5>
                      <div className="ml-4 space-y-1">
                        {section.documents.map((doc, docIndex) => (
                          <div key={docIndex} className="flex justify-between items-center text-sm">
                            <span className="text-gray-700">
                              {index + 1}.{docIndex + 1} {doc.name}
                            </span>
                            <span className="text-gray-500">({doc.type}, {doc.size})</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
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
              onClick={handleCreateDocument}
              className="flex-1 flex items-center justify-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <FileText className="w-4 h-4" />
              <span>Opprett dokumentasjon</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Prosjektdokumentasjon</h2>
          <p className="text-gray-600">{project.name}</p>
          <p className="text-sm text-gray-500 mt-1">
            Kunde: {project.customer_name} {project.customer_email && `(${project.customer_email})`}
          </p>
          <p className="text-sm text-gray-500">
            {documents.length} {documents.length === 1 ? 'dokumentasjon' : 'dokumentasjoner'}
          </p>
        </div>
        
        <div className="flex items-center space-x-4">
          <button
            onClick={() => setShowCreateForm(true)}
            className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
          >
            <FileText className="w-4 h-4" />
            <span>Opprett dokumentasjon</span>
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

      {documents.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-xl border-2 border-dashed border-gray-300">
          <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500 text-lg mb-2">Ingen prosjektdokumentasjon opprettet ennå</p>
          <p className="text-gray-400 text-sm mb-4">Opprett den første prosjektdokumentasjonen for dette ferdigstilte prosjektet</p>
          <button
            onClick={() => setShowCreateForm(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition-colors"
          >
            Opprett dokumentasjon
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {documents.map((document) => (
            <div
              key={document.id}
              className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    <FileText className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 text-lg">{document.title}</h3>
                    <div className="flex items-center space-x-4 text-sm text-gray-500 mt-1">
                      <div className="flex items-center space-x-1">
                        <Calendar className="w-4 h-4" />
                        <span>Ferdigstilt: {new Date(document.completionDate).toLocaleDateString('no-NO')}</span>
                      </div>
                      <span>•</span>
                      <div className="flex items-center space-x-1">
                        <Building className="w-4 h-4" />
                        <span>Kunde: {document.customerName}</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(document.status)}`}>
                    {getStatusLabel(document.status)}
                  </span>
                  
                  {document.status === 'draft' && document.customerEmail && (
                    <button
                      onClick={() => handleSendToCustomer(document.id)}
                      className="flex items-center space-x-1 bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded-lg text-sm transition-colors"
                    >
                      <Send className="w-3 h-3" />
                      <span>Send til kunde</span>
                    </button>
                  )}
                  
                  <button
                    onClick={() => handleViewPDF(document)}
                    className="flex items-center space-x-1 bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded-lg text-sm transition-colors"
                    title="Åpne i ny fane"
                  >
                    <ExternalLink className="w-3 h-3" />
                    <span>Forhåndsvis</span>
                  </button>

                  <button
                    onClick={() => handleDownloadPDF(document)}
                    className="flex items-center space-x-1 bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded-lg text-sm transition-colors"
                  >
                    <Download className="w-3 h-3" />
                    <span>Last ned</span>
                  </button>
                </div>
              </div>

              {document.projectDescription && (
                <div className="mb-4">
                  <p className="text-gray-600 text-sm">{document.projectDescription}</p>
                </div>
              )}

              <div>
                <h4 className="font-medium text-gray-900 mb-3">
                  Innholdsfortegnelse ({document.tableOfContents.reduce((total, section) => total + section.documents.length, 0)} dokumenter)
                </h4>
                
                <div className="bg-gray-50 rounded-lg p-4">
                  {document.tableOfContents.map((section, index) => (
                    <div key={section.section} className="mb-3 last:mb-0">
                      <h5 className="font-medium text-gray-800 mb-2">
                        {index + 1}. {section.section} ({section.documents.length})
                      </h5>
                      <div className="ml-4 space-y-1">
                        {section.documents.slice(0, 3).map((doc, docIndex) => (
                          <div key={docIndex} className="flex justify-between items-center text-sm">
                            <span className="text-gray-700">
                              {index + 1}.{docIndex + 1} {doc.name}
                            </span>
                            <span className="text-gray-500">({doc.type})</span>
                          </div>
                        ))}
                        {section.documents.length > 3 && (
                          <p className="text-xs text-gray-500 ml-4">
                            + {section.documents.length - 3} flere dokumenter
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}