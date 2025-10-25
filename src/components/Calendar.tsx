import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface CalendarProps {
  blockedDates: Date[];
  selectedStartDate: string;
  selectedEndDate: string;
  onDateSelect: (date: string) => void;
  selectingStart: boolean;
}

export default function Calendar({
  blockedDates,
  selectedStartDate,
  selectedEndDate,
  onDateSelect,
  selectingStart
}: CalendarProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const monthNames = [
    'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
    'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
  ];

  const dayNames = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();

    let firstDayOfWeek = firstDay.getDay() - 1;
    if (firstDayOfWeek === -1) firstDayOfWeek = 6;

    return { daysInMonth, firstDayOfWeek };
  };

  const isDateBlocked = (date: Date): boolean => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (date < today) return true;

    return blockedDates.some(
      blockedDate =>
        blockedDate.getFullYear() === date.getFullYear() &&
        blockedDate.getMonth() === date.getMonth() &&
        blockedDate.getDate() === date.getDate()
    );
  };

  const isDateSelected = (date: Date): boolean => {
    const dateStr = date.toISOString().split('T')[0];
    return dateStr === selectedStartDate || dateStr === selectedEndDate;
  };

  const isDateInRange = (date: Date): boolean => {
    if (!selectedStartDate || !selectedEndDate) return false;
    const start = new Date(selectedStartDate);
    const end = new Date(selectedEndDate);
    return date > start && date < end;
  };

  const handleDateClick = (day: number) => {
    const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
    if (!isDateBlocked(date)) {
      const dateStr = date.toISOString().split('T')[0];
      onDateSelect(dateStr);
    }
  };

  const { daysInMonth, firstDayOfWeek } = getDaysInMonth(currentMonth);

  const previousMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1));
  };

  const nextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1));
  };

  const renderDays = () => {
    const days = [];

    for (let i = 0; i < firstDayOfWeek; i++) {
      days.push(<div key={`empty-${i}`} className="aspect-square" />);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
      const blocked = isDateBlocked(date);
      const selected = isDateSelected(date);
      const inRange = isDateInRange(date);

      days.push(
        <button
          key={day}
          onClick={() => handleDateClick(day)}
          disabled={blocked}
          className={`
            aspect-square rounded-xl flex items-center justify-center text-sm font-medium transition-all
            ${blocked ? 'bg-gray-800/50 text-gray-600 cursor-not-allowed line-through' : ''}
            ${selected ? 'bg-purple-600 text-white shadow-lg scale-110' : ''}
            ${inRange ? 'bg-purple-600/30 text-white' : ''}
            ${!blocked && !selected && !inRange ? 'text-gray-200 hover:bg-purple-600/20 hover:scale-105' : ''}
          `}
        >
          {day}
        </button>
      );
    }

    return days;
  };

  return (
    <div className="bg-gray-900/50 backdrop-blur-sm rounded-3xl p-6 border border-purple-500/20">
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={previousMonth}
          className="p-2 hover:bg-purple-600/20 rounded-xl transition-colors"
        >
          <ChevronLeft size={20} className="text-gray-200" />
        </button>
        <h3 className="text-lg font-semibold text-white">
          {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
        </h3>
        <button
          onClick={nextMonth}
          className="p-2 hover:bg-purple-600/20 rounded-xl transition-colors"
        >
          <ChevronRight size={20} className="text-gray-200" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-2 mb-3">
        {dayNames.map(day => (
          <div key={day} className="text-center text-xs font-medium text-gray-400">
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-2">
        {renderDays()}
      </div>

      <div className="mt-6 flex items-center justify-between text-xs">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-gray-800/50 rounded"></div>
          <span className="text-gray-400">Indisponible</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-purple-600 rounded"></div>
          <span className="text-gray-400">Sélectionné</span>
        </div>
      </div>
    </div>
  );
}
