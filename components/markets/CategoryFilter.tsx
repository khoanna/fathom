import React from 'react';

interface CategoryFilterProps {
  categories: readonly string[];
  activeCategory: string;
  onCategoryChange: (category: string) => void;
}

export const CategoryFilter: React.FC<CategoryFilterProps> = ({ 
  categories, 
  activeCategory, 
  onCategoryChange 
}) => {
  return (
    <div className="flex items-center justify-start gap-2 overflow-x-auto p-4 scrollbar-thin w-full">
      {categories.map(cat => (
        <button 
          key={cat}
          onClick={() => onCategoryChange(cat)}
          className={`px-4 py-1 text-xs font-mono font-bold uppercase border transition-all skew-x-[-10deg] ${
            activeCategory === cat 
              ? 'border-[#CCFF00] text-[#CCFF00] bg-[#CCFF00]/10 shadow-[0_0_10px_rgba(204,255,0,0.3)]' 
              : 'border-white/10 text-gray-400 hover:text-white hover:border-white/30'
          }`}
        >
          <span className="block skew-x-[10deg]">{cat}</span>
        </button>
      ))}
    </div>
  );
};
