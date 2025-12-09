import React, { useState, useEffect } from 'react';
import { ArrowLeft, Plus, Trash2, CreditCard as Edit, Save, X, DollarSign, Calculator, Percent } from 'lucide-react';

interface BudgetItem {
  id: string;
  category: string;
  description: string;
  monthlyAmount: number;
  monthlyAmountWithMva: number;
  yearlyAmount: number;
  yearlyAmountWithMva: number;
  type: 'income' | 'expense';
  frequency: 'monthly' | 'one-time';
  createdAt: string;
  year: number;
  mvaPercent: number;
  actualSpent?: number;
}

interface BudsjettOverviewProps {
  onBack: () => void;
}

export function BudsjettOverview({ onBack }: BudsjettOverviewProps) {
  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [budgetItems, setBudgetItems] = useState<BudgetItem[]>([]);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingItem, setEditingItem] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    category: '',
    description: '',
    monthlyAmount: 0,
    type: 'expense' as 'income' | 'expense',
    frequency: 'monthly' as 'monthly' | 'one-time',
    mvaPercent: 25
  });

  // Load budget items from localStorage on component mount
  useEffect(() => {
    const savedBudgetItems = localStorage.getItem('budgetItems');
    if (savedBudgetItems) {
      setBudgetItems(JSON.parse(savedBudgetItems));
    } else {
      // Initialize with some example data
      const exampleItems: BudgetItem[] = [
        {
          id: '1',
          category: 'Inntekter',
          description: 'Prosjektinntekter',
          monthlyAmount: 150000,
          monthlyAmountWithMva: 187500,
          yearlyAmount: 1800000,
          yearlyAmountWithMva: 2250000,
          type: 'income',
          frequency: 'monthly',
          createdAt: new Date().toISOString(),
          year: currentYear,
          mvaPercent: 25,
          actualSpent: 0
        },
        {
          id: '2',
          category: 'Lønn',
          description: 'Ansatte lønn',
          monthlyAmount: 80000,
          monthlyAmountWithMva: 80000,
          yearlyAmount: 960000,
          yearlyAmountWithMva: 960000,
          type: 'expense',
          frequency: 'monthly',
          createdAt: new Date().toISOString(),
          year: currentYear,
          mvaPercent: 0,
          actualSpent: 320000
        },
        {
          id: '3',
          category: 'Materialer',
          description: 'Byggematerialer',
          monthlyAmount: 25000,
          monthlyAmountWithMva: 31250,
          yearlyAmount: 300000,
          yearlyAmountWithMva: 375000,
          type: 'expense',
          frequency: 'monthly',
          createdAt: new Date().toISOString(),
          year: currentYear,
          mvaPercent: 25,
          actualSpent: 125000
        },
        {
          id: '4',
          category: 'Transport',
          description: 'Drivstoff og vedlikehold',
          monthlyAmount: 8000,
          monthlyAmountWithMva: 10000,
          yearlyAmount: 96000,
          yearlyAmountWithMva: 120000,
          type: 'expense',
          frequency: 'monthly',
          createdAt: new Date().toISOString(),
          year: currentYear,
          mvaPercent: 25,
          actualSpent: 40000
        }
      ];
      setBudgetItems(exampleItems);
      localStorage.setItem('budgetItems', JSON.stringify(exampleItems));
    }
  }, []);

  // Save budget items to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('budgetItems', JSON.stringify(budgetItems));
  }, [budgetItems]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const monthlyWithMva = formData.monthlyAmount * (1 + formData.mvaPercent / 100);
    const yearlyBase = formData.frequency === 'monthly' ? formData.monthlyAmount * 12 : formData.monthlyAmount;
    const yearlyWithMva = yearlyBase * (1 + formData.mvaPercent / 100);

    const newItem: BudgetItem = {
      id: Date.now().toString(),
      category: formData.category,
      description: formData.description,
      monthlyAmount: formData.monthlyAmount,
      monthlyAmountWithMva: monthlyWithMva,
      yearlyAmount: yearlyBase,
      yearlyAmountWithMva: yearlyWithMva,
      type: formData.type,
      frequency: formData.frequency,
      createdAt: new Date().toISOString(),
      year: selectedYear,
      mvaPercent: formData.mvaPercent,
      actualSpent: 0
    };

    setBudgetItems(prev => [...prev, newItem]);
    setShowCreateForm(false);
    setFormData({
      category: '',
      description: '',
      monthlyAmount: 0,
      type: 'expense',
      frequency: 'monthly',
      mvaPercent: 25
    });
  };

  const handleEdit = (item: BudgetItem) => {
    setEditingItem(item.id);
    setFormData({
      category: item.category,
      description: item.description,
      monthlyAmount: item.monthlyAmount,
      type: item.type,
      frequency: item.frequency,
      mvaPercent: item.mvaPercent
    });
  };

  const handleUpdate = (itemId: string) => {
    const monthlyWithMva = formData.monthlyAmount * (1 + formData.mvaPercent / 100);
    const yearlyBase = formData.frequency === 'monthly' ? formData.monthlyAmount * 12 : formData.monthlyAmount;
    const yearlyWithMva = yearlyBase * (1 + formData.mvaPercent / 100);

    setBudgetItems(prev => prev.map(item =>
      item.id === itemId
        ? {
            ...item,
            category: formData.category,
            description: formData.description,
            monthlyAmount: formData.monthlyAmount,
            monthlyAmountWithMva: monthlyWithMva,
            yearlyAmount: yearlyBase,
            yearlyAmountWithMva: yearlyWithMva,
            type: formData.type,
            frequency: formData.frequency,
            mvaPercent: formData.mvaPercent
          }
        : item
    ));
    setEditingItem(null);
    setFormData({
      category: '',
      description: '',
      monthlyAmount: 0,
      type: 'expense',
      frequency: 'monthly',
      mvaPercent: 25
    });
  };

  const handleDelete = (itemId: string) => {
    if (confirm('Er du sikker på at du vil slette denne budsjettposten?')) {
      setBudgetItems(prev => prev.filter(item => item.id !== itemId));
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

  const calculateTotals = () => {
    const items = filteredItems;

    const monthlyIncome = items
      .filter(item => item.type === 'income')
      .reduce((sum, item) => sum + (item.frequency === 'monthly' ? item.monthlyAmountWithMva : item.monthlyAmountWithMva / 12), 0);

    const monthlyExpenses = items
      .filter(item => item.type === 'expense')
      .reduce((sum, item) => sum + (item.frequency === 'monthly' ? item.monthlyAmountWithMva : item.monthlyAmountWithMva / 12), 0);

    const yearlyIncome = items
      .filter(item => item.type === 'income')
      .reduce((sum, item) => sum + item.yearlyAmountWithMva, 0);

    const yearlyExpenses = items
      .filter(item => item.type === 'expense')
      .reduce((sum, item) => sum + item.yearlyAmountWithMva, 0);

    const actualSpentTotal = items
      .filter(item => item.type === 'expense')
      .reduce((sum, item) => sum + (item.actualSpent || 0), 0);

    return {
      monthlyIncome,
      monthlyExpenses,
      monthlyProfit: monthlyIncome - monthlyExpenses,
      yearlyIncome,
      yearlyExpenses,
      yearlyProfit: yearlyIncome - yearlyExpenses,
      actualSpentTotal
    };
  };

  const filteredItems = budgetItems.filter(item => item.year === selectedYear);
  const incomeItems = filteredItems.filter(item => item.type === 'income');
  const expenseItems = filteredItems.filter(item => item.type === 'expense');
  const totals = calculateTotals();

  const availableYears = Array.from(new Set(budgetItems.map(item => item.year))).sort((a, b) => b - a);
  if (!availableYears.includes(selectedYear)) {
    availableYears.push(selectedYear);
    availableYears.sort((a, b) => b - a);
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Driftsbudsjett</h2>
          <p className="text-gray-600">Administrer bedriftens inntekter og utgifter</p>
          <div className="flex items-center space-x-4 mt-3">
            <div className="flex items-center space-x-2">
              <label className="text-sm font-medium text-gray-700">Velg år:</label>
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(Number(e.target.value))}
                className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {availableYears.map(year => (
                  <option key={year} value={year}>{year}</option>
                ))}
              </select>
            </div>
            <p className="text-sm text-gray-500">
              {filteredItems.length} {filteredItems.length === 1 ? 'post' : 'poster'}
            </p>
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
          <button
            onClick={() => setShowCreateForm(true)}
            className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Ny post</span>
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

      {/* Budget Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
        <div className="bg-green-50 border border-green-200 rounded-xl p-6">
          <div className="flex items-center space-x-3 mb-4">
            <DollarSign className="w-8 h-8 text-green-600" />
            <h3 className="text-lg font-semibold text-green-900">Inntekter (inkl. MVA)</h3>
          </div>
          <div className="space-y-2">
            <div>
              <p className="text-sm text-green-600">Månedlig</p>
              <p className="text-2xl font-bold text-green-700">{formatCurrency(totals.monthlyIncome)}</p>
            </div>
            <div>
              <p className="text-sm text-green-600">Årlig</p>
              <p className="text-xl font-semibold text-green-700">{formatCurrency(totals.yearlyIncome)}</p>
            </div>
          </div>
        </div>

        <div className="bg-red-50 border border-red-200 rounded-xl p-6">
          <div className="flex items-center space-x-3 mb-4">
            <Calculator className="w-8 h-8 text-red-600" />
            <h3 className="text-lg font-semibold text-red-900">Utgifter (inkl. MVA)</h3>
          </div>
          <div className="space-y-2">
            <div>
              <p className="text-sm text-red-600">Månedlig</p>
              <p className="text-2xl font-bold text-red-700">{formatCurrency(totals.monthlyExpenses)}</p>
            </div>
            <div>
              <p className="text-sm text-red-600">Årlig</p>
              <p className="text-xl font-semibold text-red-700">{formatCurrency(totals.yearlyExpenses)}</p>
            </div>
          </div>
        </div>

        <div className={`${totals.monthlyProfit >= 0 ? 'bg-blue-50 border-blue-200' : 'bg-orange-50 border-orange-200'} border rounded-xl p-6`}>
          <div className="flex items-center space-x-3 mb-4">
            <DollarSign className={`w-8 h-8 ${totals.monthlyProfit >= 0 ? 'text-blue-600' : 'text-orange-600'}`} />
            <h3 className={`text-lg font-semibold ${totals.monthlyProfit >= 0 ? 'text-blue-900' : 'text-orange-900'}`}>
              {totals.monthlyProfit >= 0 ? 'Overskudd' : 'Underskudd'}
            </h3>
          </div>
          <div className="space-y-2">
            <div>
              <p className={`text-sm ${totals.monthlyProfit >= 0 ? 'text-blue-600' : 'text-orange-600'}`}>Månedlig</p>
              <p className={`text-2xl font-bold ${totals.monthlyProfit >= 0 ? 'text-blue-700' : 'text-orange-700'}`}>
                {formatCurrency(Math.abs(totals.monthlyProfit))}
              </p>
            </div>
            <div>
              <p className={`text-sm ${totals.monthlyProfit >= 0 ? 'text-blue-600' : 'text-orange-600'}`}>Årlig</p>
              <p className={`text-xl font-semibold ${totals.monthlyProfit >= 0 ? 'text-blue-700' : 'text-orange-700'}`}>
                {formatCurrency(Math.abs(totals.yearlyProfit))}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-purple-50 border border-purple-200 rounded-xl p-6">
          <div className="flex items-center space-x-3 mb-4">
            <Calculator className="w-8 h-8 text-purple-600" />
            <h3 className="text-lg font-semibold text-purple-900">Hittil i år</h3>
          </div>
          <div className="space-y-2">
            <div>
              <p className="text-sm text-purple-600">Brukt</p>
              <p className="text-2xl font-bold text-purple-700">{formatCurrency(totals.actualSpentTotal)}</p>
            </div>
            <div>
              <p className="text-sm text-purple-600">Gjenstår</p>
              <p className="text-xl font-semibold text-purple-700">
                {formatCurrency(Math.max(0, totals.yearlyExpenses - totals.actualSpentTotal))}
              </p>
            </div>
            <div className="pt-2 border-t border-purple-200">
              <p className="text-xs text-purple-600">Prosent brukt</p>
              <p className="text-sm font-semibold text-purple-700">
                {totals.yearlyExpenses > 0 ? Math.round((totals.actualSpentTotal / totals.yearlyExpenses) * 100) : 0}%
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Budget Graph */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
        <h3 className="text-xl font-semibold text-gray-900 mb-6">Budsjett oversikt</h3>

        <div className="space-y-6">
          {/* Income Chart */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-medium text-gray-700">Inntekter</h4>
              <span className="text-sm font-semibold text-green-700">{formatCurrency(totals.yearlyIncome)}</span>
            </div>
            <div className="space-y-2">
              {incomeItems.map((item) => {
                const percentage = totals.yearlyIncome > 0 ? (item.yearlyAmountWithMva / totals.yearlyIncome) * 100 : 0;
                return (
                  <div key={item.id} className="relative">
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="text-gray-600">{item.category}</span>
                      <span className="text-gray-700 font-medium">
                        {formatCurrency(item.yearlyAmountWithMva)} ({percentage.toFixed(1)}%)
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-6 overflow-hidden">
                      <div
                        className="bg-gradient-to-r from-green-400 to-green-600 h-6 rounded-full flex items-center justify-end pr-2 transition-all duration-500"
                        style={{ width: `${Math.max(percentage, 5)}%` }}
                      >
                        {percentage > 15 && (
                          <span className="text-xs font-medium text-white">{percentage.toFixed(0)}%</span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Expenses Chart */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-medium text-gray-700">Utgifter</h4>
              <span className="text-sm font-semibold text-red-700">{formatCurrency(totals.yearlyExpenses)}</span>
            </div>
            <div className="space-y-2">
              {expenseItems.map((item) => {
                const percentage = totals.yearlyExpenses > 0 ? (item.yearlyAmountWithMva / totals.yearlyExpenses) * 100 : 0;
                const spentPercentage = item.actualSpent && item.yearlyAmountWithMva > 0
                  ? (item.actualSpent / item.yearlyAmountWithMva) * 100
                  : 0;

                return (
                  <div key={item.id} className="relative">
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="text-gray-600">{item.category}</span>
                      <span className="text-gray-700 font-medium">
                        {formatCurrency(item.yearlyAmountWithMva)} ({percentage.toFixed(1)}%)
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-6 overflow-hidden relative">
                      <div
                        className="bg-gradient-to-r from-red-400 to-red-600 h-6 rounded-full flex items-center justify-end pr-2 transition-all duration-500"
                        style={{ width: `${Math.max(percentage, 5)}%` }}
                      >
                        {percentage > 15 && (
                          <span className="text-xs font-medium text-white">{percentage.toFixed(0)}%</span>
                        )}
                      </div>
                      {spentPercentage > 0 && (
                        <div
                          className="absolute top-0 left-0 bg-gradient-to-r from-orange-500 to-orange-700 h-6 rounded-full opacity-80 transition-all duration-500"
                          style={{ width: `${Math.min((spentPercentage * percentage) / 100, percentage)}%` }}
                          title={`Brukt: ${formatCurrency(item.actualSpent || 0)}`}
                        />
                      )}
                    </div>
                    {item.actualSpent && item.actualSpent > 0 && (
                      <div className="flex items-center justify-between text-xs mt-1 text-gray-500">
                        <span>Brukt: {formatCurrency(item.actualSpent)} ({spentPercentage.toFixed(0)}% av budsjett)</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Summary comparison */}
          <div className="pt-4 border-t border-gray-200">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-medium text-gray-700">Sammenligning</h4>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-xs text-gray-600 mb-2">Inntekter</div>
                <div className="flex items-center space-x-2">
                  <div className="flex-1 bg-gray-200 rounded-full h-8">
                    <div className="bg-gradient-to-r from-green-400 to-green-600 h-8 rounded-full flex items-center justify-center transition-all duration-500" style={{ width: '100%' }}>
                      <span className="text-xs font-medium text-white">{formatCurrency(totals.yearlyIncome)}</span>
                    </div>
                  </div>
                </div>
              </div>
              <div>
                <div className="text-xs text-gray-600 mb-2">Utgifter</div>
                <div className="flex items-center space-x-2">
                  <div className="flex-1 bg-gray-200 rounded-full h-8">
                    <div
                      className="bg-gradient-to-r from-red-400 to-red-600 h-8 rounded-full flex items-center justify-center transition-all duration-500"
                      style={{ width: totals.yearlyIncome > 0 ? `${Math.min((totals.yearlyExpenses / totals.yearlyIncome) * 100, 100)}%` : '100%' }}
                    >
                      <span className="text-xs font-medium text-white">{formatCurrency(totals.yearlyExpenses)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="mt-4 p-3 bg-blue-50 rounded-lg">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-blue-900">
                  {totals.yearlyProfit >= 0 ? 'Forventet overskudd' : 'Forventet underskudd'}
                </span>
                <span className={`text-lg font-bold ${totals.yearlyProfit >= 0 ? 'text-blue-700' : 'text-orange-700'}`}>
                  {formatCurrency(Math.abs(totals.yearlyProfit))}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Budget Items */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
        {/* Income Items */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center space-x-2">
            <DollarSign className="w-5 h-5 text-green-600" />
            <span>Inntekter ({incomeItems.length})</span>
          </h3>
          
          {incomeItems.length === 0 ? (
            <p className="text-gray-500 text-center py-8">Ingen inntektsposter lagt til</p>
          ) : (
            <div className="space-y-3">
              {incomeItems.map((item) => (
                <div key={item.id} className="border border-green-200 rounded-lg p-4 bg-green-50">
                  {editingItem === item.id ? (
                    <div className="space-y-3">
                      <input
                        type="text"
                        value={formData.category}
                        onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                        placeholder="Kategori"
                      />
                      <input
                        type="text"
                        value={formData.description}
                        onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                        placeholder="Beskrivelse"
                      />
                      <input
                        type="number"
                        value={formData.monthlyAmount}
                        onChange={(e) => setFormData(prev => ({ ...prev, monthlyAmount: Number(e.target.value) }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                        placeholder={formData.frequency === 'monthly' ? "Månedlig beløp" : "Engangsbeløp"}
                      />
                      <input
                        type="number"
                        value={formData.mvaPercent}
                        onChange={(e) => setFormData(prev => ({ ...prev, mvaPercent: Number(e.target.value) }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                        placeholder="MVA %"
                        min="0"
                        max="100"
                      />
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleUpdate(item.id)}
                          className="flex items-center space-x-1 bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700"
                        >
                          <Save className="w-3 h-3" />
                          <span>Lagre</span>
                        </button>
                        <button
                          onClick={() => setEditingItem(null)}
                          className="flex items-center space-x-1 bg-gray-500 text-white px-3 py-1 rounded text-sm hover:bg-gray-600"
                        >
                          <X className="w-3 h-3" />
                          <span>Avbryt</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-1">
                          <span className="font-medium text-green-800">{item.category}</span>
                        </div>
                        <p className="text-sm text-green-700 mb-2">{item.description}</p>
                        <div className="space-y-1">
                          <div className="flex items-center space-x-4 text-sm">
                            <span className="text-green-600">
                              Beløp uten MVA: <strong>{formatCurrency(item.monthlyAmount)}</strong>
                            </span>
                            <span className="text-green-600">
                              MVA ({item.mvaPercent}%): <strong>{formatCurrency(item.monthlyAmountWithMva - item.monthlyAmount)}</strong>
                            </span>
                          </div>
                          <div className="flex items-center space-x-4 text-sm">
                            <span className="text-green-700 font-semibold">
                              {item.frequency === 'monthly' ? 'Måned' : 'Engang'} inkl. MVA: <strong>{formatCurrency(item.monthlyAmountWithMva)}</strong>
                            </span>
                            <span className="text-green-700 font-semibold">
                              År inkl. MVA: <strong>{formatCurrency(item.yearlyAmountWithMva)}</strong>
                            </span>
                            {item.frequency === 'one-time' && (
                              <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs font-medium">
                                Engangssum
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleEdit(item)}
                          className="p-2 text-green-600 hover:text-green-800 transition-colors"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(item.id)}
                          className="p-2 text-red-600 hover:text-red-800 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Expense Items */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center space-x-2">
            <Calculator className="w-5 h-5 text-red-600" />
            <span>Utgifter ({expenseItems.length})</span>
          </h3>
          
          {expenseItems.length === 0 ? (
            <p className="text-gray-500 text-center py-8">Ingen utgiftsposter lagt til</p>
          ) : (
            <div className="space-y-3">
              {expenseItems.map((item) => (
                <div key={item.id} className="border border-red-200 rounded-lg p-4 bg-red-50">
                  {editingItem === item.id ? (
                    <div className="space-y-3">
                      <input
                        type="text"
                        value={formData.category}
                        onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                        placeholder="Kategori"
                      />
                      <input
                        type="text"
                        value={formData.description}
                        onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                        placeholder="Beskrivelse"
                      />
                      <input
                        type="number"
                        value={formData.monthlyAmount}
                        onChange={(e) => setFormData(prev => ({ ...prev, monthlyAmount: Number(e.target.value) }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                        placeholder={formData.frequency === 'monthly' ? "Månedlig beløp" : "Engangsbeløp"}
                      />
                      <input
                        type="number"
                        value={formData.mvaPercent}
                        onChange={(e) => setFormData(prev => ({ ...prev, mvaPercent: Number(e.target.value) }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                        placeholder="MVA %"
                        min="0"
                        max="100"
                      />
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleUpdate(item.id)}
                          className="flex items-center space-x-1 bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700"
                        >
                          <Save className="w-3 h-3" />
                          <span>Lagre</span>
                        </button>
                        <button
                          onClick={() => setEditingItem(null)}
                          className="flex items-center space-x-1 bg-gray-500 text-white px-3 py-1 rounded text-sm hover:bg-gray-600"
                        >
                          <X className="w-3 h-3" />
                          <span>Avbryt</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-1">
                          <span className="font-medium text-red-800">{item.category}</span>
                        </div>
                        <p className="text-sm text-red-700 mb-2">{item.description}</p>
                        <div className="space-y-1">
                          <div className="flex items-center space-x-4 text-sm">
                            <span className="text-red-600">
                              Beløp uten MVA: <strong>{formatCurrency(item.monthlyAmount)}</strong>
                            </span>
                            <span className="text-red-600">
                              MVA ({item.mvaPercent}%): <strong>{formatCurrency(item.monthlyAmountWithMva - item.monthlyAmount)}</strong>
                            </span>
                          </div>
                          <div className="flex items-center space-x-4 text-sm">
                            <span className="text-red-700 font-semibold">
                              {item.frequency === 'monthly' ? 'Måned' : 'Engang'} inkl. MVA: <strong>{formatCurrency(item.monthlyAmountWithMva)}</strong>
                            </span>
                            <span className="text-red-700 font-semibold">
                              År inkl. MVA: <strong>{formatCurrency(item.yearlyAmountWithMva)}</strong>
                            </span>
                            {item.frequency === 'one-time' && (
                              <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs font-medium">
                                Engangssum
                              </span>
                            )}
                          </div>
                          {item.actualSpent !== undefined && item.actualSpent > 0 && (
                            <div className="flex items-center space-x-2 text-sm pt-1 border-t border-red-200">
                              <span className="text-red-600">
                                Brukt hittil: <strong>{formatCurrency(item.actualSpent)}</strong>
                              </span>
                              <span className="text-red-600">
                                Gjenstår: <strong>{formatCurrency(Math.max(0, item.yearlyAmountWithMva - item.actualSpent))}</strong>
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleEdit(item)}
                          className="p-2 text-red-600 hover:text-red-800 transition-colors"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(item.id)}
                          className="p-2 text-red-600 hover:text-red-800 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Create Form Modal */}
      {showCreateForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-semibold text-gray-900">Ny budsjettpost</h3>
              <button
                onClick={() => setShowCreateForm(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Type *
                </label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value as 'income' | 'expense' }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                >
                  <option value="expense">Utgift</option>
                  <option value="income">Inntekt</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Frekvens *
                </label>
                <select
                  value={formData.frequency}
                  onChange={(e) => setFormData(prev => ({ ...prev, frequency: e.target.value as 'monthly' | 'one-time' }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                >
                  <option value="monthly">Månedlig</option>
                  <option value="one-time">Engangssum</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Kategori *
                </label>
                <input
                  type="text"
                  value={formData.category}
                  onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="f.eks. Lønn, Materialer, Inntekter"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Beskrivelse *
                </label>
                <input
                  type="text"
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Detaljert beskrivelse"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {formData.frequency === 'monthly' ? 'Månedlig beløp (NOK)' : 'Engangsbeløp (NOK)'} *
                </label>
                <input
                  type="number"
                  value={formData.monthlyAmount}
                  onChange={(e) => setFormData(prev => ({ ...prev, monthlyAmount: Number(e.target.value) }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="0"
                  min="0"
                  required
                />
                <p className="text-xs text-gray-500 mt-1">
                  {formData.frequency === 'monthly'
                    ? 'Årlig beløp beregnes automatisk (× 12)'
                    : 'Engangssum fordeles over året for beregninger'
                  }
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  MVA prosent *
                </label>
                <div className="relative">
                  <input
                    type="number"
                    value={formData.mvaPercent}
                    onChange={(e) => setFormData(prev => ({ ...prev, mvaPercent: Number(e.target.value) }))}
                    className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="25"
                    min="0"
                    max="100"
                    required
                  />
                  <Percent className="w-4 h-4 text-gray-400 absolute right-3 top-1/2 transform -translate-y-1/2" />
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  MVA legges automatisk til beløpet
                </p>
              </div>

              {formData.monthlyAmount > 0 && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h4 className="text-sm font-semibold text-blue-900 mb-2">Beregnet beløp inkl. MVA:</h4>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span className="text-blue-700">Beløp uten MVA:</span>
                      <span className="font-semibold text-blue-900">{formatCurrency(formData.monthlyAmount)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-blue-700">MVA ({formData.mvaPercent}%):</span>
                      <span className="font-semibold text-blue-900">
                        {formatCurrency(formData.monthlyAmount * (formData.mvaPercent / 100))}
                      </span>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-blue-300">
                      <span className="text-blue-900 font-medium">Totalt inkl. MVA:</span>
                      <span className="font-bold text-blue-900">
                        {formatCurrency(formData.monthlyAmount * (1 + formData.mvaPercent / 100))}
                      </span>
                    </div>
                    {formData.frequency === 'monthly' && (
                      <div className="flex justify-between text-xs text-blue-600 pt-1">
                        <span>Årlig inkl. MVA:</span>
                        <span className="font-semibold">
                          {formatCurrency(formData.monthlyAmount * 12 * (1 + formData.mvaPercent / 100))}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )}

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
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Opprett
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}