import React, { useRef, useState } from 'react';
import { Upload, File, Download, Trash2, Plus, ArrowLeft, Printer, Eye } from 'lucide-react';
import { DocumentPreviewModal } from './DocumentPreviewModal';

interface Document {
  id: string;
  name: string;
  size: number;
  uploadedAt: string;
  storage_path?: string;
}

interface DocumentFolderProps {
  folderName: string;
  projectName: string;
  documents: Document[];
  onUpload: (files: FileList) => void;
  onDelete: (documentId: string) => void;
  onDownload?: (storagePath: string, fileName: string) => void;
  getDocumentUrl?: (storagePath: string) => Promise<string | null>;
  onBack?: () => void;
}

export function DocumentFolder({
  folderName,
  projectName,
  documents,
  onUpload,
  onDelete,
  onDownload,
  getDocumentUrl,
  onBack
}: DocumentFolderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [previewDoc, setPreviewDoc] = useState<Document | null>(null);

  const handlePreview = (doc: Document) => {
    console.log('Preview clicked for document:', doc);
    if (!doc.storage_path) {
      console.error('No storage path for document');
      return;
    }
    if (!getDocumentUrl) {
      console.error('getDocumentUrl function not provided');
      return;
    }
    setPreviewDoc(doc);
  };

  const closePreview = () => {
    setPreviewDoc(null);
  };

  const handleFileSelect = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onUpload(e.target.files);
      // Reset input
      e.target.value = '';
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handlePrintDocument = (doc: Document) => {
    const printContent = `
      <div style="font-family: Arial, sans-serif; padding: 40px; max-width: 800px; margin: 0 auto;">
        <h1 style="color: #1f2937; border-bottom: 2px solid #3b82f6; padding-bottom: 10px;">Dokumentinformasjon</h1>

        <div style="margin: 15px 0; display: flex;">
          <span style="font-weight: bold; min-width: 150px; color: #374151;">Prosjekt:</span>
          <span style="color: #1f2937;">${projectName}</span>
        </div>

        <div style="margin: 15px 0; display: flex;">
          <span style="font-weight: bold; min-width: 150px; color: #374151;">Mappe:</span>
          <span style="color: #1f2937;">${folderName}</span>
        </div>

        <div style="margin: 15px 0; display: flex;">
          <span style="font-weight: bold; min-width: 150px; color: #374151;">Dokumentnavn:</span>
          <span style="color: #1f2937;">${doc.name}</span>
        </div>

        <div style="margin: 15px 0; display: flex;">
          <span style="font-weight: bold; min-width: 150px; color: #374151;">Filstørrelse:</span>
          <span style="color: #1f2937;">${formatFileSize(doc.size)}</span>
        </div>

        <div style="margin: 15px 0; display: flex;">
          <span style="font-weight: bold; min-width: 150px; color: #374151;">Lastet opp:</span>
          <span style="color: #1f2937;">${new Date(doc.uploadedAt).toLocaleDateString('no-NO')}</span>
        </div>

        <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #e5e7eb; color: #6b7280; font-size: 12px;">
          Utskrevet: ${new Date().toLocaleDateString('no-NO')} kl. ${new Date().toLocaleTimeString('no-NO')}
        </div>
      </div>
    `;

    const printFrame = document.createElement('iframe');
    printFrame.style.position = 'fixed';
    printFrame.style.top = '-9999px';
    printFrame.style.left = '-9999px';
    printFrame.style.width = '0';
    printFrame.style.height = '0';
    printFrame.style.border = 'none';

    document.body.appendChild(printFrame);

    const frameDoc = printFrame.contentWindow?.document;
    if (frameDoc) {
      frameDoc.open();
      frameDoc.write(`
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="UTF-8">
            <title>Dokumentinformasjon - ${doc.name}</title>
            <style>
              @media print {
                body { padding: 20px; }
              }
            </style>
          </head>
          <body>
            ${printContent}
          </body>
        </html>
      `);
      frameDoc.close();

      setTimeout(() => {
        printFrame.contentWindow?.focus();
        printFrame.contentWindow?.print();

        setTimeout(() => {
          document.body.removeChild(printFrame);
        }, 1000);
      }, 250);
    }
  };
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">{folderName}</h2>
          <p className="text-gray-600">{projectName}</p>
          <p className="text-sm text-gray-500 mt-1">
            {documents.length} {documents.length === 1 ? 'dokument' : 'dokumenter'}
          </p>
        </div>
        
        <div className="flex items-center space-x-4">
          {onBack && (
            <button
              onClick={onBack}
              className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Tilbake</span>
            </button>
          )}
          
          <button
            onClick={handleFileSelect}
            className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Last opp</span>
          </button>
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        multiple
        onChange={handleFileChange}
        className="hidden"
        accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.jpg,.jpeg,.png,.gif"
      />

      {documents.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-xl border-2 border-dashed border-gray-300">
          <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500 text-lg mb-2">Ingen dokumenter lastet opp ennå</p>
          <p className="text-gray-400 text-sm mb-4">Last opp dokumenter ved å klikke på "Last opp" knappen</p>
          <button
            onClick={handleFileSelect}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition-colors"
          >
            Velg filer
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {documents.map((doc) => (
            <div
              key={doc.id}
              className="bg-white p-4 rounded-lg border border-gray-200 hover:border-blue-300 transition-colors"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <File className="w-8 h-8 text-blue-600" />
                  <div>
                    <h4 className="font-medium text-gray-900">{doc.name}</h4>
                    <p className="text-sm text-gray-500">
                      {formatFileSize(doc.size)} • Lastet opp {new Date(doc.uploadedAt).toLocaleDateString('no-NO')}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => handlePreview(doc)}
                    className="p-2 text-gray-400 hover:text-green-600 transition-colors"
                    title="Forhåndsvisning"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handlePrintDocument(doc)}
                    className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                    title="Skriv ut"
                  >
                    <Printer className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      console.log('Download clicked for document:', doc);
                      if (!onDownload) {
                        console.error('onDownload function not provided');
                        return;
                      }
                      if (!doc.storage_path) {
                        console.error('No storage path for document');
                        return;
                      }
                      onDownload(doc.storage_path, doc.name);
                    }}
                    className="p-2 text-gray-400 hover:text-blue-600 transition-colors"
                    title="Last ned"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onDelete(doc.id)}
                    className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                    title="Slett"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {previewDoc && previewDoc.storage_path && getDocumentUrl && (
        <DocumentPreviewModal
          fileName={previewDoc.name}
          storagePath={previewDoc.storage_path}
          onClose={closePreview}
          onDownload={() => onDownload && previewDoc.storage_path && onDownload(previewDoc.storage_path, previewDoc.name)}
          getDocumentUrl={getDocumentUrl}
        />
      )}
    </div>
  );
}