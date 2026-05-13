import React from 'react';
import MainLayout from '../../../components/layout/MainLayout';
import { 
  BarChart, Users, CheckSquare, Clock, 
  MessageSquare, Layers, Rocket, Send, ArrowUpRight
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useCreateNoteMutation } from '../../../store/api/noteApiSlice';
import { useGetEmployeesQuery } from '../../../store/api/employeeApiSlice';

const ManagerDashboard = () => {
  const [noteContent, setNoteContent] = React.useState('');
  const [targetUser, setTargetUser] = React.useState('');
  const [category, setCategory] = React.useState('Note');
  const [createNote, { isLoading: isCreating }] = useCreateNoteMutation();
  const { data: employeesResponse } = useGetEmployeesQuery('');
  const employees = employeesResponse?.data || [];

  const handlePostNote = async () => {
    if (!noteContent.trim()) return;
    try {
      await createNote({ 
        content: noteContent, 
        targetUser: targetUser || null,
        category,
        type: category === 'Task' ? 'Urgent' : 'Info' 
      }).unwrap();
      setNoteContent('');
      setTargetUser('');
      alert(`${category} posted successfully!`);
    } catch (err) {
      alert('Failed to post: ' + (err?.data?.message || 'Server error'));
    }
  };

  return (
    <MainLayout>
      <div className="fade-in max-w-7xl mx-auto">
        <header className="mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-400 text-[10px] font-black uppercase tracking-[0.3em] mb-4 border border-indigo-500/20">
             <Layers size={12} />
             Operations Terminal
          </div>
          <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tighter">Managerial <span className="text-indigo-600 dark:text-indigo-400">Intelligence</span></h1>
          <p className="text-slate-600 dark:text-slate-400 font-medium mt-1 max-w-2xl">Orchestrate your team performance and resource allocation with real-time insights and clear operational context.</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-10">
          <div className="glass-panel border border-white/10 p-6 bg-slate-50/90 dark:bg-white/5 shadow-[0_20px_80px_-50px_rgba(99,102,241,0.2)] dark:shadow-[0_20px_80px_-50px_rgba(99,102,241,0.8)]">
            <div className="text-xs uppercase tracking-[0.25em] text-indigo-600 dark:text-indigo-300 font-black mb-3">Terminal Summary</div>
            <div className="space-y-3">
              <div className="flex items-center justify-between rounded-2xl bg-slate-100/90 dark:bg-slate-950/60 border border-slate-200/70 dark:border-white/10 px-4 py-3">
                <div>
                  <div className="text-[10px] uppercase tracking-[0.3em] text-slate-500 dark:text-slate-400">Live Agents</div>
                  <div className="text-2xl font-black text-slate-900 dark:text-white">12</div>
                </div>
                <div className="text-sm text-emerald-600 dark:text-emerald-300 font-bold">+8%</div>
              </div>
              <div className="flex items-center justify-between rounded-2xl bg-slate-100/90 dark:bg-slate-950/60 border border-slate-200/70 dark:border-white/10 px-4 py-3">
                <div>
                  <div className="text-[10px] uppercase tracking-[0.3em] text-slate-500 dark:text-slate-400">Avg. SLA</div>
                  <div className="text-2xl font-black text-slate-900 dark:text-white">97.2%</div>
                </div>
                <div className="text-sm text-cyan-600 dark:text-cyan-300 font-bold">Stable</div>
              </div>
              <div className="flex items-center justify-between rounded-2xl bg-slate-100/90 dark:bg-slate-950/60 border border-slate-200/70 dark:border-white/10 px-4 py-3">
                <div>
                  <div className="text-[10px] uppercase tracking-[0.3em] text-slate-500 dark:text-slate-400">Pending Tickets</div>
                  <div className="text-2xl font-black text-slate-900 dark:text-white">7</div>
                </div>
                <div className="text-sm text-orange-600 dark:text-orange-300 font-bold">Low</div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="glass-panel p-6 border border-white/10"
            >
              <ManagerStatCard title="Team Velocity" value="84%" icon={Rocket} color="indigo" />
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.05 }}
              className="glass-panel p-6 border border-white/10"
            >
              <ManagerStatCard title="Active Projects" value="4" icon={BarChart} color="purple" />
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="glass-panel p-6 border border-white/10"
            >
              <ManagerStatCard title="Open Tasks" value="18" icon={CheckSquare} color="orange" />
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.15 }}
              className="glass-panel p-6 border border-white/10"
            >
              <ManagerStatCard title="Avg. Response" value="2.5h" icon={Clock} color="cyan" />
            </motion.div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
           <div className="lg:col-span-2 glass-panel p-8 bg-slate-50/90 dark:bg-slate-900/95">
              <div className="flex items-center justify-between mb-8">
                 <h3 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">Resource Utilization</h3>
                 <button className="text-xs font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-widest hover:text-indigo-500 dark:hover:text-indigo-300">Detailed Analytics</button>
              </div>
              <div className="flex flex-col gap-8">
                 <MemberProgress name="Jawad Akhtar" tasks={8} progress={85} />
                 <MemberProgress name="Ali Murtaza" tasks={5} progress={60} />
                 <MemberProgress name="Zainab Bibi" tasks={12} progress={95} />
              </div>
           </div>

           <motion.div
             initial={{ opacity: 0, y: 20 }}
             animate={{ opacity: 1, y: 0 }}
             transition={{ duration: 0.55, delay: 0.1 }}
             className="glass-panel p-8 border border-slate-200/60 dark:border-white/10 bg-slate-50/90 dark:bg-slate-950/70 shadow-2xl shadow-indigo-500/10"
           >
              <div className="flex items-center justify-between mb-6">
                 <div>
                   <div className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-[0.2em] flex items-center gap-3">
                     <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-indigo-100/90 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300">
                       <Send size={14} />
                     </span>
                     Initialization Console
                   </div>
                   <p className="text-slate-600 dark:text-slate-400 text-sm mt-2 max-w-xl">Send a mission note or urgent task assignment to your team with clear delivery context.</p>
                 </div>
                 <span className="text-[10px] uppercase tracking-[0.35em] text-slate-500 dark:text-slate-400 font-black">v2.1</span>
              </div>
              
              <div className="space-y-5">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-[10px] uppercase tracking-[0.3em] text-slate-600 dark:text-slate-400 font-black">Classification</label>
                    <span className="text-[10px] text-indigo-600 dark:text-indigo-300 uppercase">{category === 'Task' ? 'Urgent' : 'General'}</span>
                  </div>
                  <select 
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full rounded-2xl bg-slate-100/90 dark:bg-white/5 border border-slate-200/60 dark:border-white/10 px-4 py-3 text-sm text-slate-900 dark:text-white outline-none focus:border-indigo-400 focus-visible:ring-2 focus-visible:ring-indigo-400/20 transition-all"
                  >
                    <option value="Note">General Note</option>
                    <option value="Task">Direct Task</option>
                  </select>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-[10px] uppercase tracking-[0.3em] text-slate-600 dark:text-slate-400 font-black">Target Recipient</label>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 uppercase">optional</span>
                  </div>
                  <select 
                    value={targetUser}
                    onChange={(e) => setTargetUser(e.target.value)}
                    className="w-full rounded-2xl bg-slate-100/90 dark:bg-white/5 border border-slate-200/60 dark:border-white/10 px-4 py-3 text-sm text-slate-900 dark:text-white outline-none focus:border-indigo-400 focus-visible:ring-2 focus-visible:ring-indigo-400/20 transition-all"
                  >
                    <option value="">Whole Network</option>
                    {employees.map(emp => (
                      <option key={emp._id} value={emp._id}>{emp.username}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-[10px] uppercase tracking-[0.3em] text-slate-600 dark:text-slate-400 font-black">Instruction / Content</label>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 uppercase">{category === 'Task' ? 'Priority' : 'Broadcast'}</span>
                  </div>
                  <textarea 
                    className="w-full min-h-[180px] rounded-3xl bg-slate-100/90 dark:bg-white/5 border border-slate-200/60 dark:border-white/10 px-4 py-3 text-sm text-slate-900 dark:text-white outline-none focus:border-indigo-400 focus-visible:ring-2 focus-visible:ring-indigo-400/20 transition-all resize-none"
                    placeholder={category === 'Task' ? "Input objective..." : "Broadcast message..."}
                    value={noteContent}
                    onChange={(e) => setNoteContent(e.target.value)}
                  ></textarea>
                </div>

                <button 
                  onClick={handlePostNote}
                  disabled={isCreating}
                  className="w-full h-14 rounded-3xl bg-indigo-500 text-white uppercase tracking-[0.2em] text-xs font-black hover:bg-indigo-400 transition-all disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isCreating ? 'Processing...' : `Execute ${category}`}
                </button>

                <div className="rounded-3xl border border-slate-200/60 dark:border-white/10 bg-slate-100/90 dark:bg-slate-950/50 px-4 py-3 text-sm text-slate-700 dark:text-slate-400">
                  <div className="font-semibold text-slate-900 dark:text-white mb-1">Quick Tip</div>
                  Use the task option for time-sensitive assignments and general notes for team updates.
                </div>
              </div>
           </motion.div>
        </div>
      </div>
    </MainLayout>
  );
};

const ManagerStatCard = ({ title, value, icon: Icon, color }) => {
  const themes = {
    indigo: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20',
    purple: 'text-purple-400 bg-purple-500/10 border-purple-500/20',
    orange: 'text-orange-400 bg-orange-500/10 border-orange-500/20',
    cyan: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20',
  };

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ type: 'spring', stiffness: 180, damping: 18 }}
      className="glass-panel p-6 flex flex-col items-start gap-4 border border-slate-200/60 dark:border-white/10 shadow-xl shadow-indigo-500/10"
    >
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center border ${themes[color]}`}>
         <Icon size={20} />
      </div>
      <div>
        <div className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-1">{title}</div>
        <div className="text-2xl font-black text-slate-900 dark:text-white">{value}</div>
      </div>
    </motion.div>
  );
};

const MemberProgress = ({ name, tasks, progress }) => (
  <motion.div
    whileHover={{ y: -2 }}
    transition={{ type: 'spring', stiffness: 180, damping: 18 }}
    className="rounded-3xl border border-slate-200/60 dark:border-white/10 bg-slate-100/90 dark:bg-slate-950/60 p-5 shadow-xl shadow-indigo-500/10"
  >
     <div className="flex justify-between items-center mb-3">
        <div className="flex items-center gap-3">
           <div className="w-8 h-8 rounded-full bg-slate-200/80 dark:bg-white/5 border border-slate-300/60 dark:border-white/10 flex items-center justify-center text-xs font-black text-indigo-600 dark:text-indigo-400">
              {name.charAt(0)}
           </div>
           <div>
             <span className="text-sm font-bold text-slate-900 dark:text-white block leading-none mb-1">{name}</span>
             <span className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">{tasks} Active Tasks</span>
           </div>
        </div>
        <span className="text-xs font-black text-indigo-600 dark:text-indigo-400">{progress}%</span>
     </div>
     <div className="h-1.5 w-full bg-slate-200/60 dark:bg-white/10 rounded-full overflow-hidden border border-slate-200/80 dark:border-white/10">
        <motion.div 
           initial={{ width: 0 }}
           animate={{ width: `${progress}%` }}
           transition={{ duration: 0.9, ease: 'easeOut' }}
           className="h-full bg-gradient-to-r from-indigo-600 to-indigo-400 rounded-full"
        />
     </div>
  </motion.div>
);

export default ManagerDashboard;
