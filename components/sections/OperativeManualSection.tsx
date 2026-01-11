import React from 'react';
import { FaqItem } from '@/components/ui/FaqItem';
import { FAQ_DATA } from '@/constants';

interface OperativeManualSectionProps {
  openFaq: string | null;
  typedAnswer: string;
  handleFaqClick: (id: string, answer: string) => void;
}

export const OperativeManualSection: React.FC<OperativeManualSectionProps> = ({
  openFaq,
  typedAnswer,
  handleFaqClick,
}) => {
  return (
    <section className="py-24 max-w-4xl mx-auto px-6">
      <div className="flex items-center gap-4 mb-12">
        <div className="w-12 h-[1px] bg-[#CCFF00]"></div>
        <h2 className="text-2xl font-bold tracking-widest uppercase">Operative Manual</h2>
      </div>

      <div className="bg-black border border-gray-800 rounded-lg overflow-hidden shadow-2xl font-mono text-sm">
        <div className="bg-gray-900 px-4 py-2 flex items-center gap-2 border-b border-gray-800">
          <div className="w-3 h-3 rounded-full bg-red-500"></div>
          <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
          <div className="w-3 h-3 rounded-full bg-green-500"></div>
          <span className="ml-4 text-gray-500 text-xs">user@dorksense:~</span>
        </div>

        <div className="p-6 space-y-4 min-h-[300px]">
          {FAQ_DATA.map((item) => (
            <FaqItem
              key={item.id}
              id={item.id}
              cmd={item.cmd}
              answer={item.answer}
              isOpen={openFaq === item.id}
              typedAnswer={typedAnswer}
              onClick={handleFaqClick}
            />
          ))}
          <div className="mt-8 animate-pulse text-gray-500">_</div>
        </div>
      </div>
    </section>
  );
};
