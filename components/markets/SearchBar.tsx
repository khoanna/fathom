import React from 'react';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
}

export const SearchBar: React.FC<SearchBarProps> = ({ value, onChange }) => {
  return (
    <div className="flex items-center bg-black/60 border border-white/10 px-3 py-2 w-full md:w-auto min-w-[300px] shadow-inner">
      <span className="text-[#CCFF00] mr-2 font-mono text-lg animate-pulse">{'>'}</span>
      <input 
        type="text" 
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="search_query" 
        className="bg-transparent border-none outline-none font-mono text-sm text-white placeholder-gray-600 w-full"
      />
      <div className="w-2 h-4 bg-[#CCFF00] ml-1"></div>
    </div>
  );
};
