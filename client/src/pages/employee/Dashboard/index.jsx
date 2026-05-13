import React from 'react';
import { useSelector } from 'react-redux';
import { selectCurrentUser } from '../../../store/slices/authSlice';
import MainLayout from '../../../components/layout/MainLayout';
import AttendanceWidget from '../../../components/attendance/AttendanceWidget';
import { 
  Users, 
  FileText, 
  Calendar, 
  Clock, 
  TrendingUp,
  MoreHorizontal
} from 'lucide-react';
import { useGetNotesQuery } from '../../../store/api/noteApiSlice';
import { useGetAttendanceStatsQuery } from '../../../store/api/attendanceApiSlice';

const Dashboard = () => {
  const user = useSelector(selectCurrentUser);
  const { data: notesResponse } = useGetNotesQuery();
  const { data: statsResponse, isLoading: statsLoading } = useGetAttendanceStatsQuery();
  
  const notes = notesResponse?.data || [];
  const stats = statsResponse?.data;

  return (
    <MainLayout>
      <div className="fade-in">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">Dashboard</h1>
            <p className="text-slate-500 font-medium">Welcome back, {user?.username}. Here's what's happening today.</p>
          </div>
          <div className="flex gap-2">
             <button className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-bold text-slate-600 hover:bg-slate-50 transition-all">Download Report</button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard 
            title="Team Presence" 
            value={stats?.teamPresence || '0'} 
            icon={Users} 
            color="indigo" 
            trend="+12% from last week"
          />
          <StatCard 
            title="Total Working Days" 
            value={stats?.totalDays || '0'} 
            icon={Calendar} 
            color="emerald" 
            trend="This month"
          />
          <StatCard 
            title="Late Arrivals" 
            value={stats?.lateDays || '0'} 
            icon={Clock} 
            color="rose" 
            trend="Needs attention"
          />
          <StatCard 
            title="Work Hours" 
            value={statsLoading ? '--' : `${stats?.monthlyWorkHours || 0}h`} 
            icon={TrendingUp} 
            color="amber" 
            trend="Monthly total"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content: Notes/Announcements */}
          <div className="lg:col-span-2 space-y-8">
            <div className="glass-card overflow-hidden">
              <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                <h3 className="font-bold text-slate-900 flex items-center gap-2">
                  <FileText size={18} className="text-indigo-600" />
                  Recent Announcements
                </h3>
                <button className="p-1 hover:bg-slate-200 rounded-md transition-all">
                  <MoreHorizontal size={18} className="text-slate-400" />
                </button>
              </div>
              <div className="p-6 space-y-6">
                {notes.length === 0 ? (
                  <div className="text-center py-10 text-slate-400 font-medium italic">No new announcements.</div>
                ) : (
                  notes.map(note => (
                    <div key={note._id} className="flex gap-4 p-4 rounded-xl border border-slate-50 hover:border-slate-200 hover:bg-slate-50/50 transition-all group">
                       <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 shrink-0 font-bold">
                          {note.author?.username?.charAt(0).toUpperCase()}
                       </div>
                       <div className="flex-1">
                          <div className="flex justify-between mb-1">
                             <h4 className="font-bold text-slate-900 text-sm">{note.author?.username}</h4>
                             <span className="text-[10px] font-bold text-slate-400 uppercase">{new Date(note.createdAt).toLocaleDateString()}</span>
                          </div>
                          <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">{note.content}</p>
                       </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Sidebar Content: Attendance Widget */}
          <div className="lg:col-span-1">
            <AttendanceWidget />
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

const StatCard = ({ title, value, icon: Icon, color, trend }) => {
  const colors = {
    indigo: 'bg-indigo-50 text-indigo-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    rose: 'bg-rose-50 text-rose-600',
    amber: 'bg-amber-50 text-amber-600',
  };

  return (
    <div className="glass-card p-6">
      <div className="flex items-start justify-between mb-4">
        <div className={`p-2.5 rounded-xl ${colors[color]}`}>
          <Icon size={24} />
        </div>
      </div>
      <div>
        <p className="text-sm font-bold text-slate-500 mb-1">{title}</p>
        <h4 className="text-3xl font-black text-slate-900 tracking-tight mb-2">{value}</h4>
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider">{trend}</p>
      </div>
    </div>
  );
};

export default Dashboard;
