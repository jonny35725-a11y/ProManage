import React, { useState, useEffect } from 'react';
import { X, Plus, Trash2, Edit, GripVertical } from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface Category {
  id: string;
  name: string;
  type: 'innbetaling' | 'utbetaling' | 'ingaende';
  sort_order: number;
  is_default: boolean;
}

interface ManageCategoriesModalProps {
  isOpen: boolean;
  onClose: () => void;
  companyId: string;
  onCategoriesUpdated: () => void;
}

export function ManageCategoriesModal({ isOpen, onClose, companyId, onCategoriesUpdated }: ManageCategoriesModalProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryType, setNewCategoryType] = useState<'innbetaling' | 'utbetaling'>('innbetaling');

  useEffect(() => {
    if (isOpen) {
      loadCategories();
    }
  }, [isOpen]);

  const loadCategories = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('likviditetsbudsjett_categories')
        .select('*')
        .eq('company_id', companyId)
        .order('type')
        .order('sort_order');

      if (error) throw error;
      setCategories(data || []);
    } catch (error) {
      console.error('Error loading categories:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddCategory = async () => {
    if (!newCategoryName.trim()) return;

    try {
      const maxOrder = Math.max(...categories.filter(c => c.type === newCategoryType).map(c => c.sort_order), 0);

      const { error } = await supabase
        .from('likviditetsbudsjett_categories')
        .insert({
          company_id: companyId,
          name: newCategoryName.trim(),
          type: newCategoryType,
          sort_order: maxOrder + 1,
          is_default: false
        });

      if (error) throw error;

      setNewCategoryName('');
      await loadCategories();
      onCategoriesUpdated();
    } catch (error) {
      console.error('Error adding category:', error);
      alert('Feil ved opprettelse av kategori');
    }
  };

  const handleUpdateCategory = async (id: string) => {
    if (!editName.trim()) return;

    try {
      const { error } = await supabase
        .from('likviditetsbudsjett_categories')
        .update({ name: editName.trim(), updated_at: new Date().toISOString() })
        .eq('id', id);

      if (error) throw error;

      setEditingId(null);
      setEditName('');
      await loadCategories();
      onCategoriesUpdated();
    } catch (error) {
      console.error('Error updating category:', error);
      alert('Feil ved oppdatering av kategori');
    }
  };

  const handleDeleteCategory = async (id: string, isDefault: boolean) => {
    if (isDefault) {
      alert('Kan ikke slette standard kategorier');
      return;
    }

    if (!confirm('Er du sikker på at du vil slette denne kategorien? Dette vil også slette alle tilknyttede verdier.')) {
      return;
    }

    try {
      const { error } = await supabase
        .from('likviditetsbudsjett_categories')
        .delete()
        .eq('id', id);

      if (error) throw error;

      await loadCategories();
      onCategoriesUpdated();
    } catch (error) {
      console.error('Error deleting category:', error);
      alert('Feil ved sletting av kategori');
    }
  };

  const startEdit = (category: Category) => {
    setEditingId(category.id);
    setEditName(category.name);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditName('');
  };

  if (!isOpen) return null;

  const innbetalinger = categories.filter(c => c.type === 'innbetaling');
  const utbetalinger = categories.filter(c => c.type === 'utbetaling');

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl max-w-3xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        <div className="flex justify-between items-center p-6 border-b border-gray-200">
          <h3 className="text-xl font-bold text-gray-900">Administrer kategorier</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <div className="text-center py-8">
              <p className="text-gray-500">Laster kategorier...</p>
            </div>
          ) : (
            <div className="space-y-8">
              <div>
                <h4 className="text-lg font-semibold text-green-700 mb-4">Innbetalinger</h4>
                <div className="space-y-2">
                  {innbetalinger.map(category => (
                    <div key={category.id} className="flex items-center space-x-2 bg-gray-50 p-3 rounded-lg">
                      <GripVertical className="w-4 h-4 text-gray-400" />
                      {editingId === category.id ? (
                        <>
                          <input
                            type="text"
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            autoFocus
                          />
                          <button
                            onClick={() => handleUpdateCategory(category.id)}
                            className="px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                          >
                            Lagre
                          </button>
                          <button
                            onClick={cancelEdit}
                            className="px-3 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-colors"
                          >
                            Avbryt
                          </button>
                        </>
                      ) : (
                        <>
                          <span className="flex-1 text-gray-900">{category.name}</span>
                          {category.is_default && (
                            <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">Standard</span>
                          )}
                          <button
                            onClick={() => startEdit(category)}
                            className="p-2 text-gray-600 hover:text-blue-600 transition-colors"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          {!category.is_default && (
                            <button
                              onClick={() => handleDeleteCategory(category.id, category.is_default)}
                              className="p-2 text-gray-600 hover:text-red-600 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-lg font-semibold text-red-700 mb-4">Utbetalinger</h4>
                <div className="space-y-2">
                  {utbetalinger.map(category => (
                    <div key={category.id} className="flex items-center space-x-2 bg-gray-50 p-3 rounded-lg">
                      <GripVertical className="w-4 h-4 text-gray-400" />
                      {editingId === category.id ? (
                        <>
                          <input
                            type="text"
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            autoFocus
                          />
                          <button
                            onClick={() => handleUpdateCategory(category.id)}
                            className="px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                          >
                            Lagre
                          </button>
                          <button
                            onClick={cancelEdit}
                            className="px-3 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-colors"
                          >
                            Avbryt
                          </button>
                        </>
                      ) : (
                        <>
                          <span className="flex-1 text-gray-900">{category.name}</span>
                          {category.is_default && (
                            <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">Standard</span>
                          )}
                          <button
                            onClick={() => startEdit(category)}
                            className="p-2 text-gray-600 hover:text-blue-600 transition-colors"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          {!category.is_default && (
                            <button
                              onClick={() => handleDeleteCategory(category.id, category.is_default)}
                              className="p-2 text-gray-600 hover:text-red-600 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t pt-6">
                <h4 className="text-lg font-semibold text-gray-900 mb-4">Legg til ny kategori</h4>
                <div className="flex space-x-2">
                  <select
                    value={newCategoryType}
                    onChange={(e) => setNewCategoryType(e.target.value as 'innbetaling' | 'utbetaling')}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="innbetaling">Innbetaling</option>
                    <option value="utbetaling">Utbetaling</option>
                  </select>
                  <input
                    type="text"
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    placeholder="Navn på kategori"
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        handleAddCategory();
                      }
                    }}
                  />
                  <button
                    onClick={handleAddCategory}
                    className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Legg til</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="p-6 border-t border-gray-200">
          <button
            onClick={onClose}
            className="w-full px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
          >
            Lukk
          </button>
        </div>
      </div>
    </div>
  );
}
