import { useState } from 'react';
import { supabase } from '../lib/supabase';

export interface Document {
  id: string;
  name: string;
  size: number;
  uploadedAt: string;
  storage_path: string;
  file_type: string;
  folder_name: string;
}

export function useDocuments() {
  const [uploading, setUploading] = useState(false);

  const uploadFiles = async (
    files: FileList,
    projectId: string | null,
    folderName: string
  ): Promise<Document[]> => {
    setUploading(true);
    const uploadedDocs: Document[] = [];

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const fileExt = file.name.split('.').pop();
        const sanitizedFileName = file.name
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .replace(/[æÆ]/g, 'ae')
          .replace(/[øØ]/g, 'o')
          .replace(/[åÅ]/g, 'a')
          .replace(/[^a-zA-Z0-9._-]/g, '_');
        const fileName = `${Date.now()}_${sanitizedFileName}`;

        let filePath: string;
        if (projectId) {
          filePath = `${projectId}/${folderName}/${fileName}`;
        } else if (folderName.startsWith('hms-')) {
          filePath = `hms/${folderName}/${fileName}`;
        } else {
          filePath = `employees/${folderName}/${fileName}`;
        }

        const { data: storageData, error: uploadError } = await supabase.storage
          .from('project-documents')
          .upload(filePath, file);

        if (uploadError) {
          console.error('Upload error:', uploadError);
          throw uploadError;
        }

        const { data: docData, error: dbError } = await supabase
          .from('documents')
          .insert({
            project_id: projectId,
            user_id: user.id,
            file_name: file.name,
            file_path: filePath,
            storage_path: filePath,
            file_type: fileExt || 'unknown',
            file_size: file.size,
            folder_name: folderName
          })
          .select()
          .single();

        if (dbError) {
          console.error('Database error:', dbError);
          await supabase.storage
            .from('project-documents')
            .remove([filePath]);
          throw dbError;
        }

        uploadedDocs.push({
          id: docData.id,
          name: docData.file_name,
          size: docData.file_size,
          uploadedAt: docData.created_at,
          storage_path: docData.storage_path,
          file_type: docData.file_type,
          folder_name: docData.folder_name
        });
      }

      return uploadedDocs;
    } catch (error) {
      console.error('Error uploading files:', error);
      throw error;
    } finally {
      setUploading(false);
    }
  };

  const getDocuments = async (projectId: string | null, folderName?: string): Promise<Document[]> => {
    try {
      let query = supabase
        .from('documents')
        .select('*');

      if (projectId === null) {
        query = query.is('project_id', null);
      } else {
        query = query.eq('project_id', projectId);
      }

      if (folderName) {
        query = query.eq('folder_name', folderName);
      }

      const { data, error } = await query.order('created_at', { ascending: false });

      if (error) throw error;

      return data.map(doc => ({
        id: doc.id,
        name: doc.file_name,
        size: doc.file_size,
        uploadedAt: doc.created_at,
        storage_path: doc.storage_path,
        file_type: doc.file_type,
        folder_name: doc.folder_name
      }));
    } catch (error) {
      console.error('Error fetching documents:', error);
      return [];
    }
  };

  const deleteDocument = async (documentId: string): Promise<void> => {
    try {
      const { data: doc, error: fetchError } = await supabase
        .from('documents')
        .select('storage_path')
        .eq('id', documentId)
        .single();

      if (fetchError) throw fetchError;

      await supabase.storage
        .from('project-documents')
        .remove([doc.storage_path]);

      const { error: deleteError } = await supabase
        .from('documents')
        .delete()
        .eq('id', documentId);

      if (deleteError) throw deleteError;
    } catch (error) {
      console.error('Error deleting document:', error);
      throw error;
    }
  };

  const downloadDocument = async (storagePath: string, fileName: string): Promise<void> => {
    try {
      const { data, error } = await supabase.storage
        .from('project-documents')
        .download(storagePath);

      if (error) throw error;

      const url = URL.createObjectURL(data);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading document:', error);
      throw error;
    }
  };

  const getDocumentCount = async (projectId: string | null, folderName?: string): Promise<number> => {
    try {
      let query = supabase
        .from('documents')
        .select('id', { count: 'exact', head: true });

      if (projectId === null) {
        query = query.is('project_id', null);
      } else {
        query = query.eq('project_id', projectId);
      }

      if (folderName) {
        query = query.eq('folder_name', folderName);
      }

      const { count, error } = await query;

      if (error) throw error;
      return count || 0;
    } catch (error) {
      console.error('Error getting document count:', error);
      return 0;
    }
  };

  const getDocumentUrl = async (storagePath: string): Promise<string | null> => {
    try {
      const { data, error } = await supabase.storage
        .from('project-documents')
        .download(storagePath);

      if (error) throw error;

      return URL.createObjectURL(data);
    } catch (error) {
      console.error('Error getting document URL:', error);
      return null;
    }
  };

  return {
    uploading,
    uploadFiles,
    getDocuments,
    deleteDocument,
    downloadDocument,
    getDocumentCount,
    getDocumentUrl
  };
}
