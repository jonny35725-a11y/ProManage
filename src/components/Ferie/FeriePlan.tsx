import React, { useState, useEffect } from 'react';
import { ArrowLeft, Calendar, Users, ChevronLeft, ChevronRight, Umbrella } from 'lucide-react';
import { useEmployees } from '../../hooks/useEmployees';
import { Employee } from '../../hooks/useEmployees';

interface FeriePlanProps {
  onBack: () => void;
}


interface VacationDay {
  employeeId: string;
  date: string; // YYYY-MM-DD format
}

export function FeriePlan({ onBack }: FeriePlanProps) {
  const { employees } = useEmployees();

  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [vacationDays, setVacationDays] = useState<VacationDay[]>([]);

  // Load vacation days from localStorage on component mount
  useEffect(() => {
    const savedVacationDays = localStorage.getItem('vacationDays');
    if (savedVacationDays) {
      setVacationDays(JSON.parse(savedVacationDays));
    }
  }, []);

  // Save vacation days to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('vacationDays', JSON.stringify(vacationDays));
    // Dispatch custom event to notify other components
    window.dispatchEvent(new Event('vacationDaysUpdated'));
  }, [vacationDays]);

  // Calendar functions
  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const formatDateString = (date: Date) => {
    return date.toISOString().split('T')[0];
  };

  const isEmployeeOnVacation = (employeeId: string, dateString: string) => {
    return vacationDays.some(vd => vd.employeeId === employeeId && vd.date === dateString);
  };

  const toggleVacationDay = (employeeId: string, dateString: string) => {
    setVacationDays(prev => {
      const isCurrentlyOnVacation = prev.some(vd => vd.employeeId === employeeId && vd.date === dateString);
      
      if (isCurrentlyOnVacation) {
        // Remove vacation day
        return prev.filter(vd => !(vd.employeeId === employeeId && vd.date === dateString));
      } else {
        // Add vacation day
        return [...prev, { employeeId, date: dateString }];
      }
    });
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentMonth(prev => {
      const newMonth = new Date(prev);
      if (direction === 'prev') {
        newMonth.setMonth(prev.getMonth() - 1);
      } else {
        newMonth.setMonth(prev.getMonth() + 1);
      }
      return newMonth;
    });
  };

  const getVacationStats = () => {
    const stats = employees.map(employee => {
      const vacationCount = vacationDays.filter(vd => vd.employeeId === employee.id).length;
      return {
        ...employee,
        vacationDays: vacationCount
      };
    });
    return stats;
  };

  const renderCalendar = () => {
    const daysInMonth = getDaysInMonth(currentMonth);
    const firstDay = getFirstDayOfMonth(currentMonth);
    const monthName = currentMonth.toLocaleDateString('no-NO', { month: 'long', year: 'numeric' });
    
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Feriekalender - Ansatte ferie</h3>
          <div className="flex items-center space-x-4">
            <button
              onClick={() => navigateMonth('prev')}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="font-medium text-gray-900 capitalize">{monthName}</span>
            <button
              onClick={() => navigateMonth('next')}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
        
        {/* Calendar Header */}
        <div className="grid grid-cols-8 gap-1 mb-4">
          <div className="h-10 flex items-center justify-center text-sm font-medium text-gray-500">
            Ansatt
          </div>
          {['Man', 'Tir', 'Ons', 'Tor', 'Fre', 'Lør', 'Søn'].map(day => (
            <div key={day} className="h-10 flex items-center justify-center text-sm font-medium text-gray-500">
              {day}
            </div>
          ))}
        </div>
        
        {/* Calendar Body */}
        <div className="space-y-2">
          {employees.map(employee => {
            const days = [];
            
            // Empty cells for days before the first day of the month
            for (let i = 0; i < firstDay; i++) {
              days.push(<div key={`empty-${i}`} className="h-8"></div>);
            }
            
            // Days of the month
            for (let day = 1; day <= daysInMonth; day++) {
              const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
              const dateString = formatDateString(date);
              const isOnVacation = isEmployeeOnVacation(employee.id, dateString);
              const isToday = dateString === formatDateString(new Date());
              
              days.push(
                <button
                  key={day}
                  onClick={() => toggleVacationDay(employee.id, dateString)}
                  className={`h-8 w-full rounded text-xs font-medium transition-colors ${
                    isToday ? 'ring-1 ring-blue-500' : ''
                  } ${
                    isOnVacation 
                      ? 'bg-yellow-200 text-yellow-800 hover:bg-yellow-300' 
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                  title={`${employee.name} - ${day}. ${monthName} - ${isOnVacation ? 'På ferie' : 'Ikke på ferie'}`}
                >
                  {day}
                </button>
              );
            }
            
            return (
              <div key={employee.id} className="grid grid-cols-8 gap-1 items-center">
                <div className="text-sm font-medium text-gray-900 pr-2 truncate" title={employee.name}>
                  {employee.name}
                </div>
                <div className="col-span-7 grid grid-cols-7 gap-1">
                  {days}
                </div>
              </div>
            );
          })}
        </div>
        
        <div className="flex items-center justify-center space-x-6 mt-6 text-sm">
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-yellow-200 rounded"></div>
            <span className="text-gray-600">På ferie</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-gray-100 rounded"></div>
            <span className="text-gray-600">Ikke på ferie</span>
          </div>
        </div>
      </div>
    );
  };

  const vacationStats = getVacationStats();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Ferieplan</h2>
          <p className="text-gray-600">Administrer ansattes feriedager</p>
        </div>
        
        <button
          onClick={onBack}
          className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Tilbake</span>
        </button>
      </div>

      {/* Vacation Statistics */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
        <div className="flex items-center space-x-3 mb-4">
          <Umbrella className="w-6 h-6 text-yellow-600" />
          <h3 className="text-xl font-semibold text-gray-900">Feriestatistikk</h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {vacationStats.map(employee => (
            <div
              key={employee.id}
              className="bg-yellow-50 border border-yellow-200 rounded-lg p-4"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium text-gray-900">{employee.name}</h4>
                  <p className="text-sm text-gray-600">{employee.email}</p>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-yellow-600">
                    {employee.vacationDays}
                  </div>
                  <div className="text-xs text-gray-500">feriedager</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Calendar Section */}
      <div className="mb-8">
        {renderCalendar()}
      </div>
    </div>
  );
}