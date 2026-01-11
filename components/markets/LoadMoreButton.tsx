import React from 'react';

interface LoadMoreButtonProps {
  isLoading: boolean;
  onClick: () => void;
}

export const LoadMoreButton: React.FC<LoadMoreButtonProps> = ({ isLoading, onClick }) => {
  return (
    <div className="mt-12 flex justify-center">
      <button 
        onClick={onClick}
        disabled={isLoading}
        className="group relative px-8 py-3 bg-black/50 border border-white/20 hover:border-[#4CA2FF] transition-all overflow-hidden disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <div className="absolute inset-0 bg-[#4CA2FF]/10 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
        <span className="relative font-mono text-sm text-gray-400 group-hover:text-white flex items-center gap-3">
          {!isLoading ? (
            <span>{'>'} fetch_next_batch --limit=20</span>
          ) : (
            <span className="flex items-center gap-2">
              <div className="radar-spinner"></div>
              ACCESSING NODE...
            </span>
          )}
        </span>
      </button>
    </div>
  );
};
