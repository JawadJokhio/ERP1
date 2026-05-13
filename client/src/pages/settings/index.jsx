import MainLayout from '../../components/layout/MainLayout';

const SettingsPage = () => (
  <MainLayout>
    <div className="fade-in">
      <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight mb-2">Settings</h1>
      <p className="text-slate-500 dark:text-slate-400 font-medium mb-8">Manage application preferences.</p>
      <div className="glass-card p-12 text-center text-slate-400 font-bold dark:bg-slate-900 dark:border dark:border-slate-700">
        Settings module coming soon...
      </div>
    </div>
  </MainLayout>
);

export default SettingsPage;
