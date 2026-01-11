import React from 'react';
import { FaqItemProps } from '@/types';

export const FaqItem: React.FC<FaqItemProps> = ({
  id,
  cmd,
  answer,
  isOpen,
  typedAnswer,
  onClick,
}) => {
  return (
    <div className="cursor-pointer group" onClick={() => onClick(id, answer)}>
      <div className="flex gap-2 text-gray-400 group-hover:text-white transition-colors">
        <span className="text-[#CCFF00]">➜</span>
        <span className="font-bold">{cmd}</span>
      </div>
      {isOpen && (
        <div className="pl-6 mt-2 text-[#CCFF00]">
          {typedAnswer}<span className="typing-cursor"></span>
        </div>
      )}
    </div>
  );
};
