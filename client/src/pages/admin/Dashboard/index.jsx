import React from 'react';
import MainLayout from '../../../components/layout/MainLayout';
import { 
  ShieldCheck, Activity, Database, Server, 
  UserCheck, AlertTriangle, Terminal 
} from 'lucide-react';

const AdminDashboard = () => {
  return (
    <MainLayout>
      <div className="fade-in">
        <header className="mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-50 text-red-600 text-[10px] font-black uppercase tracking-widest mb-2 border border-red-100">
             <ShieldCheck size={12} />
             System Administrator Access
          </div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight">System Overview</h1>
          <p className="text-slate-500 font-medium mt-1">Manage ERP infrastructure and monitor system health.</p>
        </header>

        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
           <AdminStatCard title="Server Status" value="Online" icon={Server} color="green" />
           <AdminStatCard title="DB Connection" value="Healthy" icon={Database} color="blue" />
           <AdminStatCard title="Active Users" value="12" icon={UserCheck} color="purple" />
           <AdminStatCard title="System Load" value="12%" icon={Activity} color="orange" />
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
           <div className="lg:col-span-2 glass-card p-8">
              <h3 className="text-xl font-black text-slate-900 mb-6 flex items-center gap-2">
                 <Terminal size={20} className="text-primary-600" />
                 System Logs
              </h3>
              <div className="flex flex-col gap-3 font-mono text-xs">
                 <LogItem type="INFO" msg="MongoDB Connected successfully" time="10:14:02" />
                 <LogItem type="INFO" msg="Socket.IO server started on port 5000" time="10:14:05" />
                 <LogItem type="WARN" msg="Redundant index detected on User model" time="10:15:20" />
                 <LogItem type="ERROR" msg="Failed check-in attempt for User: test_user" time="11:30:12" />
              </div>
           </div>

           <div className="glass-card p-6 bg-slate-900 text-white">
              <h4 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-6">Quick Actions</h4>
              <div className="flex flex-col gap-3">
                 <AdminAction label="Restart Services" icon={Activity} />
                 <AdminAction label="Flush Redis Cache" icon={Database} />
                 <AdminAction label="System Backup" icon={ShieldCheck} />
              </div>
           </div>
        </div>
      </div>
    </MainLayout>
  );
};

const AdminStatCard = ({ title, value, icon: Icon, color }) => (
  <div className="glass-card p-6">
    <div className={`w-10 h-10 rounded-xl mb-4 flex items-center justify-center bg-${color}-50 text-${color}-600 border border-${color}-100`}>
       <Icon size={20} />
    </div>
    <div className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">{title}</div>
    <div className="text-2xl font-black text-slate-900">{value}</div>
  </div>
);

const LogItem = ({ type, msg, time }) => (
  <div className="flex gap-4 p-2 rounded bg-slate-50 border-l-4 border-slate-200">
     <span className={`font-black ${type === 'ERROR' ? 'text-red-600' : type === 'WARN' ? 'text-orange-600' : 'text-primary-600'}`}>[{type}]</span>
     <span className="flex-1 text-slate-600">{msg}</span>
     <span className="text-slate-400">{time}</span>
  </div>
);

const AdminAction = ({ label, icon: Icon }) => (
  <button className="flex items-center gap-3 w-full p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-all border border-white/10 text-left">
     <Icon size={18} className="text-primary-400" />
     <span className="text-sm font-bold">{label}</span>
  </button>
);

export default AdminDashboard;
