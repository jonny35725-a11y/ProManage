import React, { useState, useEffect } from 'react';
import { ArrowLeft, Save, Calendar, Settings, Download } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useCompany } from '../../hooks/useCompany';
import { ManageCategoriesModal } from './ManageCategoriesModal';

interface Category {
  id: string;
  name: string;
  type: 'innbetaling' | 'utbetaling' | 'ingaende';
  sort_order: number;
  is_default: boolean;
}

interface CategoryValue {
  categoryId: string;
  month: number;
  amount: number;
}

interface LikviditetsbudsjettOverviewProps {
  onBack: () => void;
}

const MONTHS = ['Januar', 'Februar', 'Mars', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Desember'];

const DEFAULT_CATEGORIES = [
  { name: 'Inngående beholdning', type: 'ingaende' as const, sort_order: 0 },
  { name: 'Salg', type: 'innbetaling' as const, sort_order: 1 },
  { name: 'Annet salg', type: 'innbetaling' as const, sort_order: 2 },
  { name: 'Varekjøp', type: 'utbetaling' as const, sort_order: 1 },
  { name: 'Underleverandører', type: 'utbetaling' as const, sort_order: 2 },
  { name: 'Husleie', type: 'utbetaling' as const, sort_order: 3 },
  { name: 'Strømregning', type: 'utbetaling' as const, sort_order: 4 },
  { name: 'Telefon og internett', type: 'utbetaling' as const, sort_order: 5 },
  { name: 'Lønnsutbetaling', type: 'utbetaling' as const, sort_order: 6 },
  { name: 'Arbeidsgiveravgift', type: 'utbetaling' as const, sort_order: 7 },
  { name: 'Mva termin', type: 'utbetaling' as const, sort_order: 8 }
];

export function LikviditetsbudsjettOverview({ onBack }: LikviditetsbudsjettOverviewProps) {
  const { company, loading: companyLoading } = useCompany();
  const [year, setYear] = useState(new Date().getFullYear());
  const [categories, setCategories] = useState<Category[]>([]);
  const [values, setValues] = useState<CategoryValue[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showCategoriesModal, setShowCategoriesModal] = useState(false);

  useEffect(() => {
    if (company?.id) {
      initializeData();
    }
  }, [company?.id]);

  useEffect(() => {
    if (company?.id && categories.length > 0) {
      loadValues();
    }
  }, [year, company?.id, categories.length]);

  const initializeData = async () => {
    if (!company?.id) return;

    try {
      setLoading(true);

      const { data: existingCategories, error: categoriesError } = await supabase
        .from('likviditetsbudsjett_categories')
        .select('*')
        .eq('company_id', company.id)
        .order('type')
        .order('sort_order');

      if (categoriesError) throw categoriesError;

      if (!existingCategories || existingCategories.length === 0) {
        const categoriesToInsert = DEFAULT_CATEGORIES.map(cat => ({
          company_id: company.id,
          name: cat.name,
          type: cat.type,
          sort_order: cat.sort_order,
          is_default: true
        }));

        const { data: newCategories, error: insertError } = await supabase
          .from('likviditetsbudsjett_categories')
          .insert(categoriesToInsert)
          .select();

        if (insertError) throw insertError;
        setCategories(newCategories || []);
      } else {
        setCategories(existingCategories);
      }
    } catch (error) {
      console.error('Error initializing data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadValues = async () => {
    if (!company?.id || categories.length === 0) return;

    try {
      const { data: valuesData, error } = await supabase
        .from('likviditetsbudsjett_values')
        .select('*')
        .eq('company_id', company.id)
        .eq('year', year);

      if (error) throw error;

      const loadedValues: CategoryValue[] = [];
      for (let month = 1; month <= 12; month++) {
        for (const category of categories) {
          const existing = valuesData?.find(v => v.category_id === category.id && v.month === month);
          loadedValues.push({
            categoryId: category.id,
            month,
            amount: existing ? Number(existing.amount) : 0
          });
        }
      }

      setValues(loadedValues);
    } catch (error) {
      console.error('Error loading values:', error);
    }
  };

  const getValue = (categoryId: string, month: number): number => {
    const value = values.find(v => v.categoryId === categoryId && v.month === month);
    return value ? value.amount : 0;
  };

  const updateValue = (categoryId: string, month: number, amount: number) => {
    setValues(prev => {
      const existing = prev.find(v => v.categoryId === categoryId && v.month === month);
      if (existing) {
        return prev.map(v =>
          v.categoryId === categoryId && v.month === month
            ? { ...v, amount }
            : v
        );
      } else {
        return [...prev, { categoryId, month, amount }];
      }
    });
  };

  const calculateSumByType = (type: 'innbetaling' | 'utbetaling', month: number): number => {
    return categories
      .filter(c => c.type === type)
      .reduce((sum, cat) => sum + getValue(cat.id, month), 0);
  };

  const calculateIngaende = (month: number): number => {
    const ingaendeCategory = categories.find(c => c.type === 'ingaende');
    return ingaendeCategory ? getValue(ingaendeCategory.id, month) : 0;
  };

  const calculateUtgaende = (month: number): number => {
    const ingaende = calculateIngaende(month);
    const innbetalinger = calculateSumByType('innbetaling', month);
    const utbetalinger = calculateSumByType('utbetaling', month);
    return ingaende + innbetalinger - utbetalinger;
  };

  const saveData = async () => {
    if (!company?.id) return;

    try {
      setSaving(true);

      for (const value of values) {
        if (value.amount === 0) continue;

        const { error } = await supabase
          .from('likviditetsbudsjett_values')
          .upsert({
            company_id: company.id,
            category_id: value.categoryId,
            year,
            month: value.month,
            amount: value.amount,
            updated_at: new Date().toISOString()
          }, {
            onConflict: 'company_id,category_id,year,month'
          });

        if (error) throw error;
      }

      alert('Likviditetsbudsjett lagret!');
    } catch (error) {
      console.error('Error saving data:', error);
      alert('Feil ved lagring av likviditetsbudsjett');
    } finally {
      setSaving(false);
    }
  };

  const handleCategoriesUpdated = () => {
    initializeData();
  };

  const downloadCSV = () => {
    if (!company) return;

    const ingaendeCategory = categories.find(c => c.type === 'ingaende');
    const innbetalingCategories = categories.filter(c => c.type === 'innbetaling');
    const utbetalingCategories = categories.filter(c => c.type === 'utbetaling');

    let csvContent = '\uFEFF';

    csvContent += `Likviditetsbudsjett - ${company.name} - ${year}\n\n`;

    csvContent += 'Kategori;' + MONTHS.join(';') + '\n';

    if (ingaendeCategory) {
      const row = [ingaendeCategory.name];
      for (let month = 1; month <= 12; month++) {
        row.push(getValue(ingaendeCategory.id, month).toString());
      }
      csvContent += row.join(';') + '\n';
    }

    csvContent += '\nInnbetalinger\n';
    innbetalingCategories.forEach(category => {
      const row = [category.name];
      for (let month = 1; month <= 12; month++) {
        row.push(getValue(category.id, month).toString());
      }
      csvContent += row.join(';') + '\n';
    });

    const sumInnbetalingerRow = ['Sum innbetalinger'];
    for (let month = 1; month <= 12; month++) {
      sumInnbetalingerRow.push(calculateSumByType('innbetaling', month).toString());
    }
    csvContent += sumInnbetalingerRow.join(';') + '\n';

    csvContent += '\nUtbetalinger\n';
    utbetalingCategories.forEach(category => {
      const row = [category.name];
      for (let month = 1; month <= 12; month++) {
        row.push(getValue(category.id, month).toString());
      }
      csvContent += row.join(';') + '\n';
    });

    const sumUtbetalingerRow = ['Sum utbetalinger'];
    for (let month = 1; month <= 12; month++) {
      sumUtbetalingerRow.push(calculateSumByType('utbetaling', month).toString());
    }
    csvContent += sumUtbetalingerRow.join(';') + '\n';

    csvContent += '\n';
    const utgaendeRow = ['Utgående beholdning'];
    for (let month = 1; month <= 12; month++) {
      utgaendeRow.push(calculateUtgaende(month).toString());
    }
    csvContent += utgaendeRow.join(';') + '\n';

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `Likviditetsbudsjett_${company.name}_${year}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading || companyLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center py-12">
          <p className="text-gray-500">Laster likviditetsbudsjett...</p>
        </div>
      </div>
    );
  }

  if (!company?.id) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <button
            onClick={onBack}
            className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Tilbake</span>
          </button>
        </div>
        <div className="text-center py-12 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-yellow-800">Du må opprette eller velge et firma først.</p>
        </div>
      </div>
    );
  }

  const ingaendeCategory = categories.find(c => c.type === 'ingaende');
  const innbetalingCategories = categories.filter(c => c.type === 'innbetaling');
  const utbetalingCategories = categories.filter(c => c.type === 'utbetaling');

  const renderTable = (monthsRange: number[]) => (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-x-auto">
      <table className="w-full border-collapse">
        <thead>
          <tr className="bg-blue-600 text-white">
            <th className="px-4 py-3 text-left font-semibold border-r border-blue-500 sticky left-0 bg-blue-600 z-10 min-w-[200px]">
              Likviditetsbudsjett
            </th>
            {monthsRange.map(month => (
              <th key={month} className="px-4 py-3 text-center font-semibold border-r border-blue-500 min-w-[120px]">
                {MONTHS[month - 1]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ingaendeCategory && (
            <tr className="bg-gray-50">
              <td className="px-4 py-2 font-semibold border-r border-gray-200 sticky left-0 bg-gray-50 z-10">
                {ingaendeCategory.name}
              </td>
              {monthsRange.map(month => (
                <td key={month} className="px-2 py-2 border-r border-gray-200">
                  <input
                    type="number"
                    value={getValue(ingaendeCategory.id, month) || ''}
                    onChange={(e) => updateValue(ingaendeCategory.id, month, Number(e.target.value) || 0)}
                    className="w-full px-2 py-1 text-right border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </td>
              ))}
            </tr>
          )}

          <tr className="bg-green-50">
            <td colSpan={monthsRange.length + 1} className="px-4 py-2 font-bold text-green-800">
              Innbetalinger
            </td>
          </tr>

          {innbetalingCategories.map(category => (
            <tr key={category.id}>
              <td className="px-4 py-2 border-r border-gray-200 sticky left-0 bg-white z-10">
                {category.name}
              </td>
              {monthsRange.map(month => (
                <td key={month} className="px-2 py-2 border-r border-gray-200">
                  <input
                    type="number"
                    value={getValue(category.id, month) || ''}
                    onChange={(e) => updateValue(category.id, month, Number(e.target.value) || 0)}
                    className="w-full px-2 py-1 text-right border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </td>
              ))}
            </tr>
          ))}

          <tr className="bg-gray-100 font-semibold">
            <td className="px-4 py-2 border-r border-gray-200 sticky left-0 bg-gray-100 z-10">Sum innbetalinger</td>
            {monthsRange.map(month => (
              <td key={month} className="px-4 py-2 text-right border-r border-gray-200">
                {calculateSumByType('innbetaling', month).toLocaleString('no-NO')}
              </td>
            ))}
          </tr>

          <tr className="bg-red-50">
            <td colSpan={monthsRange.length + 1} className="px-4 py-2 font-bold text-red-800">
              Utbetalinger
            </td>
          </tr>

          {utbetalingCategories.map(category => (
            <tr key={category.id}>
              <td className="px-4 py-2 border-r border-gray-200 sticky left-0 bg-white z-10">
                {category.name}
              </td>
              {monthsRange.map(month => (
                <td key={month} className="px-2 py-2 border-r border-gray-200">
                  <input
                    type="number"
                    value={getValue(category.id, month) || ''}
                    onChange={(e) => updateValue(category.id, month, Number(e.target.value) || 0)}
                    className="w-full px-2 py-1 text-right border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </td>
              ))}
            </tr>
          ))}

          <tr className="bg-gray-100 font-semibold">
            <td className="px-4 py-2 border-r border-gray-200 sticky left-0 bg-gray-100 z-10">Sum utbetalinger</td>
            {monthsRange.map(month => (
              <td key={month} className="px-4 py-2 text-right border-r border-gray-200">
                {calculateSumByType('utbetaling', month).toLocaleString('no-NO')}
              </td>
            ))}
          </tr>

          <tr className="bg-blue-100 font-bold">
            <td className="px-4 py-3 border-r border-gray-200 sticky left-0 bg-blue-100 z-10">Utgående beholdning</td>
            {monthsRange.map(month => (
              <td key={month} className="px-4 py-3 text-right border-r border-gray-200">
                {calculateUtgaende(month).toLocaleString('no-NO')}
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  );

  return (
    <div className="max-w-full mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
      <div className="flex flex-col space-y-4 mb-6 sm:mb-8">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-1 sm:mb-2">Likviditetsbudsjett</h2>
            <p className="text-sm sm:text-base text-gray-600">Oversikt over kontantstrøm per måned</p>
          </div>

          <button
            onClick={onBack}
            className="sm:hidden flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors self-start"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Tilbake</span>
          </button>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 sm:flex-wrap">
          <button
            onClick={() => setShowCategoriesModal(true)}
            className="flex items-center justify-center space-x-2 bg-gray-600 hover:bg-gray-700 text-white px-4 py-2.5 rounded-lg transition-colors w-full sm:w-auto"
          >
            <Settings className="w-4 h-4" />
            <span className="text-sm sm:text-base">Administrer kategorier</span>
          </button>

          <div className="flex items-center space-x-2 w-full sm:w-auto">
            <Calendar className="w-5 h-5 text-gray-400" />
            <select
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              className="flex-1 sm:flex-none px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm sm:text-base"
            >
              {[2023, 2024, 2025, 2026].map(y => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>

          <button
            onClick={downloadCSV}
            className="flex items-center justify-center space-x-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2.5 rounded-lg transition-colors w-full sm:w-auto"
          >
            <Download className="w-4 h-4" />
            <span className="text-sm sm:text-base">Last ned</span>
          </button>

          <button
            onClick={saveData}
            disabled={saving}
            className="flex items-center justify-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg transition-colors disabled:opacity-50 w-full sm:w-auto"
          >
            <Save className="w-4 h-4" />
            <span className="text-sm sm:text-base">{saving ? 'Lagrer...' : 'Lagre'}</span>
          </button>

          <button
            onClick={onBack}
            className="hidden sm:flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Tilbake</span>
          </button>
        </div>
      </div>

      {renderTable([1, 2, 3, 4, 5, 6])}

      <div className="mt-8">
        {renderTable([7, 8, 9, 10, 11, 12])}
      </div>

      <ManageCategoriesModal
        isOpen={showCategoriesModal}
        onClose={() => setShowCategoriesModal(false)}
        companyId={company.id}
        onCategoriesUpdated={handleCategoriesUpdated}
      />
    </div>
  );
}
