import React from 'react';
import MainLayout from '../../components/layout/MainLayout';

const NotificationsPage = () => (
  <MainLayout>
    <div className="fade-in">
      <h1 className="text-3xl font-black text-slate-900 tracking-tight mb-2">Notifications</h1>
      <p className="text-slate-500 font-medium mb-8">Stay updated with the latest alerts and company news.</p>
      <div className="glass-card p-12 text-center text-slate-400 font-bold">
         Your notification center is empty for now.
      </div>
    </div>
  </MainLayout>
);

export default NotificationsPage;
