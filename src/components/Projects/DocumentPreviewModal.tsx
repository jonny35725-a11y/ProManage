import React, { useEffect, useState } from 'react';
import { X, Download, ZoomIn, ZoomOut } from 'lucide-react';
import mammoth from 'mammoth';

interface DocumentPreviewModalProps {
  fileName: string;
  storagePath: string;
  fileType?: string;
  onClose: () => void;
  onDownload?: () => void;
  getDocumentUrl?: (path: string) => Promise<string | null>;
  onGetUrl?: (path: string) => Promise<string | null>;
}

export function DocumentPreviewModal({
  fileName,
  storagePath,
  fileType,
  onClose,
  onDownload,
  getDocumentUrl,
  onGetUrl
}: DocumentPreviewModalProps) {
  const getUrlFunction = getDocumentUrl || onGetUrl;
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [docxHtml, setDocxHtml] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [zoom, setZoom] = useState(100);
  const fileExt = fileName.split('.').pop()?.toLowerCase();

  useEffect(() => {
    const loadPreview = async () => {
      if (!getUrlFunction) {
        console.error('No getUrl function provided');
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const url = await getUrlFunction(storagePath);
        setPreviewUrl(url);

        if (fileExt === 'docx' && url) {
          try {
            const response = await fetch(url);
            const arrayBuffer = await response.arrayBuffer();
            const result = await mammoth.convertToHtml({ arrayBuffer });
            setDocxHtml(result.value);
          } catch (error) {
            console.error('Error converting DOCX:', error);
            setDocxHtml(null);
          }
        }
      } catch (error) {
        console.error('Error loading preview:', error);
        setPreviewUrl(null);
      }

      setLoading(false);
    };
    loadPreview();

    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [storagePath]);

  const isImage = ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp', 'svg'].includes(fileExt || '');
  const isPdf = fileExt === 'pdf';
  const isText = ['txt', 'csv', 'json', 'xml', 'md'].includes(fileExt || '');
  const isDocx = fileExt === 'docx';

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-6xl max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900">{fileName}</h3>
            <p className="text-sm text-gray-500">Forhåndsvisning</p>
          </div>

          <div className="flex items-center space-x-2">
            {isImage && (
              <div className="flex items-center space-x-2 mr-4">
                <button
                  onClick={() => setZoom(Math.max(25, zoom - 25))}
                  className="p-2 text-gray-600 hover:text-gray-900 transition-colors"
                  title="Zoom ut"
                >
                  <ZoomOut className="w-5 h-5" />
                </button>
                <span className="text-sm text-gray-600 min-w-[60px] text-center">{zoom}%</span>
                <button
                  onClick={() => setZoom(Math.min(200, zoom + 25))}
                  className="p-2 text-gray-600 hover:text-gray-900 transition-colors"
                  title="Zoom inn"
                >
                  <ZoomIn className="w-5 h-5" />
                </button>
              </div>
            )}

            {onDownload && (
              <button
                onClick={onDownload}
                className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>Last ned</span>
              </button>
            )}

            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto p-4 bg-gray-50">
          {loading ? (
            <div className="flex items-center justify-center h-full">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          ) : !previewUrl ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <p className="text-gray-500 mb-4">Kunne ikke laste forhåndsvisning</p>
                {onDownload && (
                  <button
                    onClick={onDownload}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition-colors"
                  >
                    Last ned fil
                  </button>
                )}
              </div>
            </div>
          ) : isImage ? (
            <div className="flex items-center justify-center h-full">
              <img
                src={previewUrl}
                alt={fileName}
                style={{ maxWidth: `${zoom}%`, maxHeight: `${zoom}%` }}
                className="object-contain"
              />
            </div>
          ) : isPdf ? (
            <iframe
              src={previewUrl}
              className="w-full h-full min-h-[600px] border-0"
              title={fileName}
            />
          ) : isText ? (
            <iframe
              src={previewUrl}
              className="w-full h-full min-h-[600px] border-0 bg-white"
              title={fileName}
            />
          ) : isDocx && docxHtml ? (
            <div className="bg-white p-8 rounded-lg shadow-inner max-w-4xl mx-auto">
              <div
                dangerouslySetInnerHTML={{ __html: docxHtml }}
                className="prose prose-sm max-w-none"
                style={{
                  fontFamily: 'Arial, sans-serif',
                  lineHeight: '1.6',
                  color: '#333'
                }}
              />
            </div>
          ) : (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <p className="text-gray-500 mb-2">Forhåndsvisning er ikke tilgjengelig for denne filtypen</p>
                <p className="text-sm text-gray-400 mb-4">Filtype: {fileExt?.toUpperCase()}</p>
                {onDownload && (
                  <button
                    onClick={onDownload}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition-colors"
                  >
                    Last ned fil
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
