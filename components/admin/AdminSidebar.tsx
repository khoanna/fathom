import React from 'react';
import { AdminIcons } from './AdminIcons';

type ViewType = 'genesis' | 'judgment' | 'disputes' | 'logs';

interface AdminSidebarProps {
  currentView: ViewType;
  onViewChange: (view: ViewType) => void;
}

const AdminSidebar: React.FC<AdminSidebarProps> = ({ currentView, onViewChange }) => {
  const menuItems = [
    { id: 'genesis', label: 'GENESIS CONSOLE', icon: AdminIcons.FilePlus },
    { id: 'judgment', label: 'JUDGMENT TABLE', icon: AdminIcons.Gavel },
    { id: 'disputes', label: 'DISPUTE RESOLUTION', icon: AdminIcons.ShieldAlert },
  ];

  return (
    <aside className="w-20 lg:w-64 border-r border-white/10 bg-[#0F1016] flex flex-col fixed h-full z-20">
      <div className="p-6 border-b border-white/10 flex items-center gap-3">
        <div className="w-8 h-8 bg-[#FF6B00] flex items-center justify-center font-bold text-black rounded-none">O</div>
        <span className="hidden lg:block font-bold tracking-widest text-[#FF6B00]">OVERSEER</span>
      </div>
      
      <nav className="flex-1 py-6 space-y-1">
        {menuItems.map(item => (
          <button 
            key={item.id}
            onClick={() => onViewChange(item.id as ViewType)}
            className={`w-full flex items-center gap-4 px-6 py-4 transition-all relative border-l-2 ${currentView === item.id ? 'bg-[#FF6B00]/10 text-[#FF6B00] border-[#FF6B00]' : 'border-transparent text-gray-500 hover:text-white hover:bg-white/5'}`}
          >
            <item.icon />
            <span className="hidden lg:block text-xs font-bold tracking-wider">{item.label}</span>
          </button>
        ))}
      </nav>
      
      <div className="p-6 border-t border-white/10">
        <div className="flex items-center gap-3 text-xs text-red-500 border border-red-900/30 p-3 bg-red-900/10">
          <AdminIcons.ShieldAlert className="w-4 h-4" />
          <span className="hidden lg:block font-bold">ROOT ACCESS GRANTED</span>
        </div>
      </div>
    </aside>
  );
};

export default AdminSidebar;
