import MainLayout from '../../components/layout/MainLayout';
import AttendanceWidget from '../../components/attendance/AttendanceWidget';
import { useGetTodayAttendanceQuery } from '../../store/api/attendanceApiSlice';
import { Clock, Coffee, LogIn, LogOut } from 'lucide-react';

const AttendancePage = () => {
  const { data: response } = useGetTodayAttendanceQuery(undefined, {
    pollingInterval: 30000,
  });
  const attendance = response?.data;
  const breaks = attendance?.breaks || [];

  const formatTime = (date) => {
    if (!date) return '--:--';
    return new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatMinutes = (minutes = 0) => {
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    if (hours === 0) return `${remainingMinutes}m`;
    return `${hours}h ${remainingMinutes}m`;
  };

  return (
    <MainLayout>
      <div className="fade-in">
        <header className="mb-8">
          <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight mb-2">Attendance</h1>
          <p className="text-slate-500 dark:text-slate-400 font-medium">Check in, check out, and track live break time for today.</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1">
            <AttendanceWidget />
          </div>

          <div className="lg:col-span-2 space-y-6">
            <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <AttendanceMetric title="Check In" value={formatTime(attendance?.checkIn?.time)} icon={LogIn} />
              <AttendanceMetric title="Check Out" value={formatTime(attendance?.checkOut?.time)} icon={LogOut} />
              <AttendanceMetric title="Work Minutes" value={formatMinutes(attendance?.currentWorkMinutes || attendance?.totalWorkHours || 0)} icon={Clock} />
              <AttendanceMetric title="Break Minutes" value={formatMinutes(attendance?.currentBreakMinutes || attendance?.totalBreakDuration || 0)} icon={Coffee} />
              <AttendanceMetric title="Shift Required" value={formatMinutes(attendance?.requiredWorkMinutes || 0)} icon={Clock} />
              <AttendanceMetric title="Remaining" value={formatMinutes(attendance?.remainingRequiredMinutes || 0)} icon={Clock} />
            </section>

            <section className="glass-card p-6 dark:bg-slate-900 dark:border dark:border-slate-700">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-lg font-black text-slate-900 dark:text-white">Today's Breaks</h2>
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                  {breaks.length} {breaks.length === 1 ? 'Entry' : 'Entries'}
                </span>
              </div>

              {breaks.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center text-slate-400 font-bold dark:border-slate-700">
                  No breaks recorded yet.
                </div>
              ) : (
                <div className="space-y-3">
                  {breaks.map((item, index) => (
                    <div key={item._id || item.startTime} className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-4 py-3 dark:bg-slate-800 dark:border-slate-700">
                      <div>
                        <div className="text-sm font-black text-slate-900 dark:text-white">Break {index + 1}</div>
                        <div className="text-xs font-bold text-slate-400">
                          {formatTime(item.startTime)} - {item.endTime ? formatTime(item.endTime) : 'Active'}
                        </div>
                      </div>
                      <div className="text-sm font-black text-amber-600 dark:text-amber-300">
                        {item.endTime ? formatMinutes(item.duration || 0) : 'Running'}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

const AttendanceMetric = ({ title, value, icon: Icon }) => (
  <div className="glass-card p-5 dark:bg-slate-900 dark:border dark:border-slate-700">
    <div className="flex items-center justify-between mb-4">
      <div className="text-[10px] font-black uppercase tracking-widest text-slate-400">{title}</div>
      <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center dark:bg-indigo-500/10 dark:text-indigo-300">
        <Icon size={18} />
      </div>
    </div>
    <div className="text-2xl font-black text-slate-900 dark:text-white">{value}</div>
  </div>
);

export default AttendancePage;
