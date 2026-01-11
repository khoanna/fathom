import React from 'react';
import { ViewMode } from '@/types/markets';

interface ViewModeSelectorProps {
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
}

export const ViewModeSelector: React.FC<ViewModeSelectorProps> = ({ 
  viewMode, 
  onViewModeChange 
}) => {
  return (
    <div className="hidden md:flex items-center border border-white/10 rounded overflow-hidden">
      <button 
        onClick={() => onViewModeChange('grid')} 
        className={`p-2 transition-colors ${
          viewMode === 'grid' 
            ? 'bg-[#4CA2FF] text-black' 
            : 'hover:bg-white/5 text-gray-400'
        }`}
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <rect x="3" y="3" width="7" height="7" />
          <rect x="14" y="3" width="7" height="7" />
          <rect x="14" y="14" width="7" height="7" />
          <rect x="3" y="14" width="7" height="7" />
        </svg>
      </button>
      <button 
        onClick={() => onViewModeChange('list')} 
        className={`p-2 transition-colors ${
          viewMode === 'list' 
            ? 'bg-[#4CA2FF] text-black' 
            : 'hover:bg-white/5 text-gray-400'
        }`}
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <line x1="8" y1="6" x2="21" y2="6" />
          <line x1="8" y1="12" x2="21" y2="12" />
          <line x1="8" y1="18" x2="21" y2="18" />
          <line x1="3" y1="6" x2="3.01" y2="6" />
          <line x1="3" y1="12" x2="3.01" y2="12" />
          <line x1="3" y1="18" x2="3.01" y2="18" />
        </svg>
      </button>
    </div>
  );
};
