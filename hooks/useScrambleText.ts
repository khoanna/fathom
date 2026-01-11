import { useState, useEffect } from 'react';

export const useScrambleText = (targetText: string, interval: number = 30) => {
  const [scrambledText, setScrambledText] = useState(targetText);

  useEffect(() => {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()";
    let iterations = 0;

    const scrambleInterval = setInterval(() => {
      setScrambledText(
        targetText
          .split("")
          .map((letter, index) => {
            if (index < iterations) return targetText[index];
            return chars[Math.floor(Math.random() * chars.length)];
          })
          .join("")
      );

      if (iterations >= targetText.length) clearInterval(scrambleInterval);
      iterations += 1 / 3;
    }, interval);

    return () => clearInterval(scrambleInterval);
  }, [targetText, interval]);

  return scrambledText;
};
