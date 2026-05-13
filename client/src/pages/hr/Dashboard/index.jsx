import React from 'react';
import MainLayout from '../../../components/layout/MainLayout';
import { 
  Users, UserPlus, FileText, Calendar, 
  TrendingUp, Award, Briefcase 
} from 'lucide-react';

const HRDashboard = () => {
  return (
    <MainLayout>
      <div className="fade-in">
        <header className="mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-50 text-purple-600 text-[10px] font-black uppercase tracking-widest mb-2 border border-purple-100">
             <Briefcase size={12} />
             Human Resources Portal
          </div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight">HR Management</h1>
          <p className="text-slate-500 font-medium mt-1">Overview of company workforce and recruitment.</p>
        </header>

        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
           <HRStatCard title="Total Employees" value="125" icon={Users} color="blue" />
           <HRStatCard title="New Joiners" value="5" icon={UserPlus} color="green" />
           <HRStatCard title="Leave Requests" value="3" icon={Calendar} color="orange" />
           <HRStatCard title="Turnover Rate" value="2.1%" icon={TrendingUp} color="purple" />
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
           <div className="lg:col-span-2 glass-card p-8">
              <h3 className="text-xl font-black text-slate-900 mb-6">Recent Leave Requests</h3>
              <div className="flex flex-col gap-4">
                 <LeaveRow name="Ahmed Ali" dept="Engineering" type="Sick Leave" status="Pending" />
                 <LeaveRow name="Sara Khan" dept="Finance" type="Casual Leave" status="Approved" />
                 <LeaveRow name="Bilal Sheikh" dept="Operations" type="Annual Leave" status="Pending" />
              </div>
           </div>

           <div className="glass-card p-6">
              <h4 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-6">Upcoming Anniversaries</h4>
              <div className="flex flex-col gap-4">
                 <AnniversaryItem name="Zeeshan Malik" role="Lead Engineer" years="3 Years" />
                 <AnniversaryItem name="Fatima Zahra" role="HR Specialist" years="1 Year" />
              </div>
           </div>
        </div>
      </div>
    </MainLayout>
  );
};

const HRStatCard = ({ title, value, icon: Icon, color }) => (
  <div className="glass-card p-6">
    <div className={`w-10 h-10 rounded-xl mb-4 flex items-center justify-center bg-${color}-50 text-${color}-600 border border-${color}-100`}>
       <Icon size={20} />
    </div>
    <div className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">{title}</div>
    <div className="text-2xl font-black text-slate-900">{value}</div>
  </div>
);

const LeaveRow = ({ name, dept, type, status }) => (
  <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 border border-slate-100">
     <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-white border border-slate-200 flex items-center justify-center font-black text-primary-600">
           {name.charAt(0)}
        </div>
        <div>
           <div className="text-sm font-black text-slate-900">{name}</div>
           <div className="text-[10px] font-bold text-slate-400 uppercase">{dept}</div>
        </div>
     </div>
     <div className="text-xs font-bold text-slate-600">{type}</div>
     <div className={`px-2 py-1 rounded-md text-[10px] font-black uppercase tracking-wider ${status === 'Approved' ? 'bg-green-100 text-green-600' : 'bg-orange-100 text-orange-600'}`}>
        {status}
     </div>
  </div>
);

const AnniversaryItem = ({ name, role, years }) => (
  <div className="flex items-center gap-3">
     <div className="w-8 h-8 rounded-lg bg-primary-50 text-primary-600 flex items-center justify-center">
        <Award size={18} />
     </div>
     <div>
        <div className="text-sm font-black text-slate-900">{name}</div>
        <div className="text-[10px] font-bold text-slate-400">{role} • {years}</div>
     </div>
  </div>
);

export default HRDashboard;
