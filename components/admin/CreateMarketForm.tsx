import React, { useState, useEffect } from 'react';
import { AdminIcons } from './AdminIcons';
import { useAdmin } from '@/hooks/useAdmin';
import { CATEGORIES } from '@/constants/markets';

// Simple Chip component for Tags
const TagChip = ({ label, onRemove }: { label: string, onRemove: () => void }) => (
  <span className="inline-flex items-center gap-1 bg-[#FF6B00]/10 text-[#FF6B00] border border-[#FF6B00]/30 px-2 py-1 text-xs font-mono mr-2 mb-2">
    {label}
    <button onClick={onRemove} className="hover:text-white"><AdminIcons.XCircle className="w-3 h-3" /></button>
  </span>
);

const CreateMarketForm = () => {
    const { createMarket } = useAdmin();
    
    // Form State matching contract arguments
    const [question, setQuestion] = useState('');
    const [description, setDescription] = useState('');
    
    // Default deadline: 24 hours from now
    const [deadline, setDeadline] = useState(() => {
        const d = new Date();
        d.setHours(d.getHours() + 24);
        return d.toISOString().slice(0, 16); // Format: YYYY-MM-DDTHH:mm
    });

    const [options, setOptions] = useState<string[]>(['YES', 'NO']);
    const [tags, setTags] = useState<string[]>([]);
    
    // UI Helpers
    const [newOption, setNewOption] = useState('');
    const [newTag, setNewTag] = useState('');
    const [longPressTimer, setLongPressTimer] = useState<number | null>(null);
    const [longPressProgress, setLongPressProgress] = useState(0);
    const [isDeploying, setIsDeploying] = useState(false);

    // Handlers
    const addOption = () => {
        if (newOption.trim()) {
            setOptions([...options, newOption.trim().toUpperCase()]);
            setNewOption('');
        }
    };

    const removeOption = (index: number) => {
        setOptions(options.filter((_, i) => i !== index));
    };

    const addTag = () => {
        if (newTag.trim()) {
            setTags([...tags, newTag.trim().toUpperCase()]);
            setNewTag('');
        }
    };

    const removeTag = (index: number) => {
        setTags(tags.filter((_, i) => i !== index));
    };

    // --- LONG PRESS HANDLERS ---
    const startPress = () => {
        if (isDeploying) return;
        let progress = 0;
        const interval = window.setInterval(() => {
            // Increase progress (simulating 2 seconds hold)
            setLongPressProgress(prev => {
                const next = prev + 2;
                if (next >= 100) return 100;
                return next;
            });
        }, 30);
        setLongPressTimer(interval);
    };

    const endPress = () => {
        if (longPressTimer) clearInterval(longPressTimer);
        if (longPressProgress >= 100) {
            handleDeploy();
        } else {
            setLongPressProgress(0);
        }
    };
    
    // Clear interval if progress hits 100 while holding
    useEffect(() => {
       if (longPressProgress >= 100 && longPressTimer) {
           clearInterval(longPressTimer);
           handleDeploy(); // Trigger if held long enough
       }
    }, [longPressProgress, longPressTimer]);

    const handleDeploy = () => {
        if(isDeploying) return;
        setIsDeploying(true);
        
        // Convert deadline to milliseconds timestamp
        const deadlineMs = new Date(deadline).getTime();
        
        createMarket({
            question,
            options,
            tags,
            description,
            deadline: deadlineMs,
        })
        .then(() => {
            // Reset form on success
            setQuestion('');
            setDescription('');
            setDeadline('');
            setOptions(['YES', 'NO']);
            setTags([]);
            setIsDeploying(false);
            setLongPressProgress(0);
        })
        .catch((error) => {
            console.error('Deployment failed:', error);
            setIsDeploying(false);
            setLongPressProgress(0);
        });
    }


    const minDate = new Date().toISOString().slice(0, 16);
    const isPastDeadline = deadline ? new Date(deadline).getTime() < Date.now() : false;

    return (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <header className="mb-12 border-b border-white/10 pb-6">
                <h1 className="text-4xl font-sans font-light text-white mb-2">MARKET <span className="text-[#FF6B00] font-bold">GENESIS</span></h1>
                <p className="text-gray-500 text-sm font-mono">Deploy new prediction contracts to the Sui Mainnet.</p>
            </header>
            
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-12">
                {/* Form Area */}
                <div className="xl:col-span-2 space-y-8">
                    
                    {/* QUESTION */}
                    <div className="group">
                        <label className="text-xs text-[#FF6B00] mb-2 block uppercase tracking-widest font-bold">[01] QUESTION_STRING</label>
                        <div className="relative">
                            <input 
                                type="text" 
                                value={question}
                                onChange={(e) => setQuestion(e.target.value)}
                                placeholder="e.g. Will BTC break $100k by Q4?" 
                                className="w-full bg-[#0F1016] border border-white/20 p-5 text-xl text-white outline-none focus:border-[#FF6B00] transition-colors placeholder-gray-700 font-mono" 
                            />
                            <div className="absolute right-0 top-0 bottom-0 w-2 bg-[#FF6B00]/20"></div>
                        </div>
                    </div>

                    {/* DESCRIPTION */}
                     <div className="group">
                        <label className="text-xs text-gray-500 mb-2 block uppercase tracking-widest">[02] DESCRIPTION_TEXT</label>
                        <textarea 
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Detailed resolution criteria..." 
                            className="w-full bg-[#0F1016] border border-white/20 p-4 text-sm text-gray-300 outline-none focus:border-[#FF6B00] transition-colors placeholder-gray-700 font-mono h-32" 
                        />
                    </div>
                    
                    {/* OPTIONS & TAGS GRID */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        
                        {/* OPTIONS */}
                        <div>
                            <label className="text-xs text-gray-500 mb-2 block uppercase tracking-widest">[03] OUTCOME_OPTIONS (VECTOR&lt;STRING&gt;)</label>
                            <div className="bg-[#0F1016] border border-white/20 p-4 min-h-[120px]">
                                <div className="flex gap-2 mb-4">
                                    <input 
                                        type="text" 
                                        value={newOption}
                                        onChange={(e) => setNewOption(e.target.value)}
                                        onKeyDown={(e) => e.key === 'Enter' && addOption()}
                                        placeholder="Add Option" 
                                        className="flex-1 bg-black/30 border border-white/10 p-2 text-sm text-white outline-none focus:border-[#FF6B00] font-mono"
                                    />
                                    <button onClick={addOption} className="bg-white/10 hover:bg-[#FF6B00] hover:text-black text-white px-3 transition-colors"><AdminIcons.Plus /></button>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    {options.map((opt, idx) => (
                                        <div key={idx} className="flex items-center gap-2 bg-white/5 border border-white/10 px-3 py-1 text-xs font-mono">
                                            <span>{idx}: {opt}</span>
                                            <button onClick={() => removeOption(idx)} className="text-red-500 hover:text-red-400"><AdminIcons.XCircle className="w-3 h-3" /></button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* TAGS */}
                        <div>
                            <label className="text-xs text-gray-500 mb-2 block uppercase tracking-widest">[04] MARKET_TAGS (VECTOR&lt;STRING&gt;)</label>
                            <div className="bg-[#0F1016] border border-white/20 p-4 min-h-[120px]">
                                <div className="flex gap-2 mb-4">
                                    <div className="relative flex-1">
                                        <select 
                                            value={newTag}
                                            onChange={(e) => setNewTag(e.target.value)}
                                            className="w-full bg-[#05050A] border border-white/20 p-3 pr-10 text-sm text-[#FF6B00] outline-none focus:border-[#FF6B00] font-mono appearance-none cursor-pointer hover:bg-white/5 transition-colors"
                                        >
                                            <option value="" className="text-gray-500 bg-[#05050A]">Select Category...</option>
                                            {CATEGORIES.filter(cat => cat !== 'ALL' && !tags.includes(cat)).map(cat => (
                                                <option key={cat} value={cat} className="bg-[#05050A] text-white">{cat}</option>
                                            ))}
                                        </select>
                                        <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-[#FF6B00]">
                                            <svg width="10" height="6" viewBox="0 0 10 6" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                <path d="M1 1L5 5L9 1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                            </svg>
                                        </div>
                                    </div>
                                    <button onClick={addTag} disabled={!newTag} className="bg-[#FF6B00]/10 border border-[#FF6B00]/30 hover:bg-[#FF6B00] hover:text-black text-[#FF6B00] px-4 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                                        <AdminIcons.Plus />
                                    </button>
                                </div>
                                <div>
                                    {tags.map((tag, idx) => (
                                        <TagChip key={idx} label={tag} onRemove={() => removeTag(idx)} />
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* DEADLINE */}
                    <div>
                        <div className="flex justify-between items-center mb-2">
                             <label className="text-xs text-gray-500 block uppercase tracking-widest">[05] DEADLINE_TIMESTAMP (U64)</label>
                             {isPastDeadline && <span className="text-xs text-red-500 font-bold bg-red-900/20 px-2 py-0.5 border border-red-500/50">INVALID: DATE IN PAST</span>}
                        </div>
                        <input 
                            type="datetime-local" 
                            value={deadline}
                            min={minDate}
                            onChange={(e) => setDeadline(e.target.value)}
                            className={`w-full bg-[#0F1016] border p-4 text-sm text-white outline-none font-mono transition-colors ${isPastDeadline ? 'border-red-500 focus:border-red-500' : 'border-white/20 focus:border-[#FF6B00]'}`} 
                        />
                    </div>
                </div>

                {/* Deploy Action Area */}
                <div className="border border-white/10 bg-[#0F1016] p-6 flex flex-col justify-between h-full min-h-[400px]">
                    <div className="space-y-4 font-mono text-xs">
                        <div className="text-gray-500 border-b border-white/10 pb-2">PRE-FLIGHT CHECKLIST</div>
                        <p className="flex justify-between"><span>CONTRACT_COMPILE:</span> <span className="text-green-500">READY</span></p>
                        <p className="flex justify-between">
                            <span>FIELDS_VALIDATION:</span> 
                            <span className={question && deadline && !isPastDeadline && options.length >= 2 ? "text-green-500" : "text-red-500"}>
                                {question && deadline && !isPastDeadline && options.length >= 2 ? "PASS" : "FAIL"}
                            </span>
                        </p>
                        <p className="flex justify-between"><span>GAS_ESTIMATE:</span> <span className="text-white">0.005 SUI</span></p>
                    </div>
                    
                    <div className="mt-8">
                        <div className="text-[10px] text-gray-500 mb-3 text-center uppercase tracking-widest">
                            Hold [2s] to Initialize Protocol
                        </div>
                        
                        <button 
                            onMouseDown={startPress}
                            onMouseUp={endPress}
                            onMouseLeave={endPress}
                            onTouchStart={startPress}
                            onTouchEnd={endPress}
                            disabled={isDeploying || !question || !deadline || isPastDeadline}
                            className={`w-full h-20 bg-[#151515] border border-[#FF6B00]/30 relative overflow-hidden group select-none transition-transform ${(!question || !deadline || isPastDeadline) ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer active:scale-[0.99]'}`}
                        >
                            {/* Hazard Background */}
                            <div className="absolute inset-0 opacity-10 hazard-stripe"></div>
                            
                            {/* Progress Fill */}
                            <div 
                                className="absolute top-0 left-0 bottom-0 bg-[#FF6B00] transition-all duration-75 ease-linear shadow-[0_0_20px_#FF6B00]"
                                style={{ width: `${longPressProgress}%` }}
                            ></div>
                            
                            {/* Text Overlay */}
                            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none z-10">
                                <span className={`font-mono text-lg font-bold tracking-widest ${longPressProgress > 50 ? 'text-black' : 'text-[#FF6B00]'}`}>
                                    {isDeploying ? 'DEPLOYING...' : 'INITIALIZE'}
                                </span>
                                {!isDeploying && <span className="text-[10px] text-gray-500 mt-1">MARKET_PROTOCOL_V1</span>}
                            </div>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CreateMarketForm;
