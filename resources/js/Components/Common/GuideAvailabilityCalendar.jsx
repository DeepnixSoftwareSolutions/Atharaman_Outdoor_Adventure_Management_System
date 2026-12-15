import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const MONTHS = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
];

function toIsoDate(year, month, day) {
    return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export default function GuideAvailabilityCalendar({
    bookedDates = [],
    blockedDates = [],
    selectedStart = '',
    selectedEnd = '',
    onSelectDate = null,
    mode = 'public', // 'public' | 'vendor'
    busyDate = null,
}) {
    const today = useMemo(() => {
        const now = new Date();
        return toIsoDate(now.getFullYear(), now.getMonth(), now.getDate());
    }, []);

    const [viewDate, setViewDate] = useState(() => {
        const now = new Date();
        return { year: now.getFullYear(), month: now.getMonth() };
    });

    const bookedSet = useMemo(() => new Set(bookedDates), [bookedDates]);
    const blockedSet = useMemo(() => new Set(blockedDates), [blockedDates]);

    const firstDayOfMonth = new Date(viewDate.year, viewDate.month, 1).getDay();
    const daysInMonth = new Date(viewDate.year, viewDate.month + 1, 0).getDate();

    const cells = [];
    for (let i = 0; i < firstDayOfMonth; i += 1) {
        cells.push(null);
    }
    for (let day = 1; day <= daysInMonth; day += 1) {
        cells.push(day);
    }

    const prevMonth = () => {
        setViewDate(prev =>
            prev.month === 0
                ? { year: prev.year - 1, month: 11 }
                : { year: prev.year, month: prev.month - 1 }
        );
    };

    const nextMonth = () => {
        setViewDate(prev =>
            prev.month === 11
                ? { year: prev.year + 1, month: 0 }
                : { year: prev.year, month: prev.month + 1 }
        );
    };

    return (
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <div className="mb-3 flex items-center justify-between">
                <button
                    type="button"
                    onClick={prevMonth}
                    className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100"
                    aria-label="Previous month"
                >
                    <ChevronLeft size={16} />
                </button>
                <p className="text-sm font-black text-slate-900">
                    {MONTHS[viewDate.month]} {viewDate.year}
                </p>
                <button
                    type="button"
                    onClick={nextMonth}
                    className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100"
                    aria-label="Next month"
                >
                    <ChevronRight size={16} />
                </button>
            </div>

            <div className="mb-1.5 grid grid-cols-7 gap-1 text-center text-[10px] font-black uppercase text-slate-400">
                {WEEKDAYS.map(day => (
                    <div key={day}>{day}</div>
                ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
                {cells.map((day, index) => {
                    if (!day) {
                        return <div key={`empty-${index}`} />;
                    }

                    const iso = toIsoDate(viewDate.year, viewDate.month, day);
                    const isPast = iso < today;
                    const isBooked = bookedSet.has(iso);
                    const isBlocked = blockedSet.has(iso);
                    const isSelected =
                        selectedStart
                        && (iso === selectedStart || (selectedEnd && iso >= selectedStart && iso <= selectedEnd));

                    let cellClass = 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100';
                    let disabled = false;

                    if (isPast) {
                        cellClass = 'bg-slate-50 text-slate-300 cursor-not-allowed';
                        disabled = true;
                    } else if (isBooked) {
                        cellClass = 'bg-orange-500 text-white font-black cursor-not-allowed';
                        disabled = true;
                    } else if (isBlocked) {
                        cellClass =
                            mode === 'vendor'
                                ? 'bg-slate-300 text-slate-700 line-through hover:bg-slate-400 cursor-pointer'
                                : 'bg-slate-200 text-slate-400 line-through cursor-not-allowed';
                        disabled = mode !== 'vendor';
                    } else if (isSelected) {
                        cellClass = 'bg-blue-600 text-white font-black shadow-sm';
                    }

                    return (
                        <button
                            key={iso}
                            type="button"
                            disabled={disabled || busyDate === iso}
                            onClick={() => onSelectDate && onSelectDate(iso)}
                            title={
                                isBooked
                                    ? 'Booked'
                                    : isBlocked
                                        ? mode === 'vendor'
                                            ? 'Blocked (click to unblock)'
                                            : 'Unavailable'
                                        : isPast
                                            ? 'Past date'
                                            : mode === 'vendor'
                                                ? 'Available (click to block)'
                                                : 'Available (click to select)'
                            }
                            className={`flex h-9 items-center justify-center rounded-lg text-xs font-bold transition ${cellClass}`}
                        >
                            {day}
                        </button>
                    );
                })}
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-3 text-[11px] font-bold text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                    Available
                </span>
                <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-orange-500" />
                    Booked
                </span>
                <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                    Blocked
                </span>
                {mode === 'public' && (
                    <span className="inline-flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-full bg-blue-600" />
                        Selected
                    </span>
                )}
            </div>
        </div>
    );
}
