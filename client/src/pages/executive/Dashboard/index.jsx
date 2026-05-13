import React from 'react';
import MainLayout from '../../../components/layout/MainLayout';
import { 
  BarChart3, PieChart, TrendingUp, Globe, 
  DollarSign, Target, Zap 
} from 'lucide-react';

const ExecutiveDashboard = () => {
  return (
    <MainLayout>
      <div className="fade-in">
        <header className="mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-blue-600 text-[10px] font-black uppercase tracking-widest mb-2 border border-blue-100">
             <Target size={12} />
             Executive Vision Portal
          </div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight">Company Overview</h1>
          <p className="text-slate-500 font-medium mt-1">High-level strategic insights and financial performance.</p>
        </header>

        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
           <ExecStatCard title="Revenue (Q2)" value="$1.2M" icon={DollarSign} color="green" />
           <ExecStatCard title="Net Profit" value="24%" icon={BarChart3} color="blue" />
           <ExecStatCard title="Global Reach" value="12 countries" icon={Globe} color="purple" />
           <ExecStatCard title="Efficiency" value="94%" icon={Zap} color="orange" />
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
           <div className="lg:col-span-2 glass-card p-8">
              <h3 className="text-xl font-black text-slate-900 mb-6">Revenue Growth Trend</h3>
              <div className="h-64 flex items-end gap-4 px-4 pb-4 bg-slate-50 rounded-2xl border border-slate-100">
                 <Bar h="40%" label="Jan" />
                 <Bar h="55%" label="Feb" />
                 <Bar h="45%" label="Mar" />
                 <Bar h="70%" label="Apr" />
                 <Bar h="85%" label="May" />
                 <Bar h="100%" label="Jun" active />
              </div>
           </div>

           <div className="glass-card p-8 bg-gradient-to-br from-slate-900 to-slate-800 text-white">
              <h4 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-6">Strategic Goals</h4>
              <div className="flex flex-col gap-6">
                 <GoalItem label="Market Expansion" progress={75} />
                 <GoalItem label="Digital Transformation" progress={45} />
                 <GoalItem label="Customer Satisfaction" progress={92} />
              </div>
           </div>
        </div>
      </div>
    </MainLayout>
  );
};

const ExecStatCard = ({ title, value, icon: Icon, color }) => (
  <div className="glass-card p-6">
    <div className={`w-10 h-10 rounded-xl mb-4 flex items-center justify-center bg-${color}-50 text-${color}-600 border border-${color}-100`}>
       <Icon size={20} />
    </div>
    <div className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">{title}</div>
    <div className="text-2xl font-black text-slate-900">{value}</div>
  </div>
);

const Bar = ({ h, label, active }) => (
  <div className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
     <div 
        className={`w-full rounded-t-lg transition-all duration-500 ${active ? 'bg-primary-600' : 'bg-primary-200 hover:bg-primary-300'}`}
        style={{ height: h }}
     ></div>
     <span className="text-[10px] font-black uppercase text-slate-400">{label}</span>
  </div>
);

const GoalItem = ({ label, progress }) => (
  <div>
     <div className="flex justify-between items-center mb-2">
        <span className="text-xs font-bold text-slate-300">{label}</span>
        <span className="text-xs font-black text-primary-400">{progress}%</span>
     </div>
     <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
        <div className="h-full bg-primary-500 transition-all duration-1000" style={{ width: `${progress}%` }}></div>
     </div>
  </div>
);

export default ExecutiveDashboard;
