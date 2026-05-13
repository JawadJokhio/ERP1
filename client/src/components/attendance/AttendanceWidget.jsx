import { useState, useEffect } from 'react';
import { Play, Coffee, LogOut, Clock, Calendar } from 'lucide-react';
import { 
  useGetTodayAttendanceQuery, 
  useCheckInMutation, 
  useCheckOutMutation, 
  useStartBreakMutation, 
  useEndBreakMutation 
} from '../../store/api/attendanceApiSlice';

const AttendanceWidget = () => {
  const { data: response, isLoading } = useGetTodayAttendanceQuery(undefined, {
    pollingInterval: 30000,
  });
  const [checkIn, { isLoading: isCheckingIn }] = useCheckInMutation();
  const [checkOut, { isLoading: isCheckingOut }] = useCheckOutMutation();
  const [startBreak, { isLoading: isStartingBreak }] = useStartBreakMutation();
  const [endBreak, { isLoading: isEndingBreak }] = useEndBreakMutation();

  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  if (isLoading) return <div className="p-6 text-center text-slate-400 font-bold">Syncing...</div>;

  const attendance = response?.data;
  const activeBreak = attendance?.breaks?.find(b => !b.endTime);
  const isOnBreak = Boolean(activeBreak);
  const hasCheckedIn = Boolean(attendance?.checkIn?.time);
  const hasCheckedOut = Boolean(attendance?.checkOut?.time);
  const isBusy = isCheckingIn || isCheckingOut || isStartingBreak || isEndingBreak;

  const formatTime = (date) => {
    if (!date) return '--:--';
    return new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatDuration = (milliseconds) => {
    const totalSeconds = Math.max(0, Math.floor(milliseconds / 1000));
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    return [hours, minutes, seconds]
      .map(value => String(value).padStart(2, '0'))
      .join(':');
  };

  const getBreakMilliseconds = () => {
    if (!attendance?.breaks?.length) return 0;

    return attendance.breaks.reduce((total, item) => {
      if (!item.startTime) return total;
      const start = new Date(item.startTime).getTime();
      const end = item.endTime ? new Date(item.endTime).getTime() : currentTime.getTime();
      return total + Math.max(0, end - start);
    }, 0);
  };

  const getWorkMilliseconds = () => {
    if (!attendance?.checkIn?.time) return 0;

    const start = new Date(attendance.checkIn.time).getTime();
    const end = attendance.checkOut?.time
      ? new Date(attendance.checkOut.time).getTime()
      : currentTime.getTime();
    return Math.max(0, end - start - getBreakMilliseconds());
  };

  const workDuration = formatDuration(getWorkMilliseconds());
  const breakDuration = formatDuration(getBreakMilliseconds());
  const requiredMilliseconds = (attendance?.requiredWorkMinutes || 0) * 60000;
  const remainingMilliseconds = Math.max(0, requiredMilliseconds - getWorkMilliseconds());

  const handleAttendanceAction = async (action) => {
    try {
      await action().unwrap();
    } catch (err) {
      alert(err?.data?.message || 'Attendance action failed.');
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 dark:bg-slate-900 dark:border-slate-700">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h3 className="font-bold text-slate-900 dark:text-white">Attendance</h3>
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1 mt-1">
            <Calendar size={12} />
            {currentTime.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' })}
          </p>
        </div>
        <div className="text-right">
          <div className="text-2xl font-black text-slate-900 tabular-nums dark:text-white">
            {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </div>
          <div className={`mt-1 text-[10px] font-black uppercase tracking-widest ${isOnBreak ? 'text-amber-600' : hasCheckedIn && !hasCheckedOut ? 'text-emerald-600' : 'text-slate-400'}`}>
            {isOnBreak ? 'On Break' : hasCheckedOut ? 'Completed' : hasCheckedIn ? 'Checked In' : 'Not Started'}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl dark:bg-slate-800 dark:border-slate-700">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Check In</p>
          <p className="text-lg font-black text-slate-900 dark:text-white">{formatTime(attendance?.checkIn?.time)}</p>
        </div>
        <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl dark:bg-slate-800 dark:border-slate-700">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Check Out</p>
          <p className="text-lg font-black text-slate-900 dark:text-white">{formatTime(attendance?.checkOut?.time)}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-100 dark:bg-emerald-500/10 dark:border-emerald-500/20">
          <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-1">Work Time</p>
          <p className="text-2xl font-black text-emerald-700 tabular-nums dark:text-emerald-300">{workDuration}</p>
        </div>
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-100 dark:bg-amber-500/10 dark:border-amber-500/20">
          <p className="text-[10px] font-black text-amber-600 uppercase tracking-widest mb-1">Break Time</p>
          <p className="text-2xl font-black text-amber-700 tabular-nums dark:text-amber-300">{breakDuration}</p>
        </div>
      </div>

      {hasCheckedIn && !hasCheckedOut && (
        <div className="mb-6 rounded-xl border border-slate-100 bg-slate-50 px-4 py-3 text-sm font-bold text-slate-600 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300">
          <div className="flex items-center justify-between gap-3">
            <span>{attendance?.employmentType || 'Full Time'} requirement</span>
            <span className="text-slate-900 dark:text-white">{formatDuration(requiredMilliseconds)}</span>
          </div>
          <div className="mt-2 flex items-center justify-between gap-3 text-xs text-slate-400">
            <span>Remaining before checkout</span>
            <span>{formatDuration(remainingMilliseconds)}</span>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {!hasCheckedIn ? (
          <button 
            onClick={() => handleAttendanceAction(checkIn)}
            disabled={isBusy}
            className="w-full py-3 bg-indigo-600 text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 disabled:opacity-60"
          >
            <Play size={18} />
            {isCheckingIn ? 'Checking In...' : 'Check In'}
          </button>
        ) : !hasCheckedOut ? (
          <>
            <div className="grid grid-cols-2 gap-3">
              <button 
                onClick={() => handleAttendanceAction(isOnBreak ? endBreak : startBreak)}
                disabled={isBusy}
                className={`py-3 rounded-xl font-bold flex items-center justify-center gap-2 border transition-all disabled:opacity-60 ${isOnBreak ? 'bg-indigo-600 text-white border-indigo-600 shadow-lg shadow-indigo-100' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-200 dark:border-slate-700 dark:hover:bg-slate-800'}`}
              >
                <Coffee size={18} />
                {isOnBreak ? (isEndingBreak ? 'Ending...' : 'End Break') : (isStartingBreak ? 'Starting...' : 'Start Break')}
              </button>
              <button 
                onClick={() => handleAttendanceAction(checkOut)}
                disabled={isOnBreak || isBusy}
                className="py-3 bg-red-50 text-red-600 border border-red-100 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-red-100 transition-all disabled:opacity-50"
              >
                <LogOut size={18} />
                {isCheckingOut ? 'Checking Out...' : 'Check Out'}
              </button>
            </div>
            {isOnBreak && (
              <div className="p-3 bg-amber-50 border border-amber-100 rounded-xl text-amber-700 text-xs font-bold flex items-center justify-center gap-2 animate-pulse">
                <Clock size={14} />
                On Break
              </div>
            )}
          </>
        ) : (
          <div className="p-4 bg-green-50 border border-green-100 rounded-xl text-green-700 text-center font-bold text-sm">
            Daily Shift Completed
          </div>
        )}
      </div>
    </div>
  );
};

export default AttendanceWidget;
