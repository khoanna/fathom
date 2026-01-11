'use client';

import { useState, useEffect } from 'react';

interface DecryptionTextProps {
  text: string;
  reveal: boolean;
}

export default function DecryptionText({ text, reveal }: DecryptionTextProps) {
  const [display, setDisplay] = useState(text);
  const chars = "01010101XYZ#%&@";
  
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (!reveal) {
      interval = setInterval(() => {
        setDisplay(prev => prev.split('').map(() => chars[Math.floor(Math.random() * chars.length)]).join('').substring(0, text.length));
      }, 50);
    } else {
      setDisplay(text);
    }
    return () => clearInterval(interval);
  }, [reveal, text]);

  return <span className={reveal ? "text-white" : "text-gray-600 font-bold"}>{reveal ? text : "[ENCRYPTED]"}</span>;
}
