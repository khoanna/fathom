import { useState, useCallback } from 'react';

export const useTypingEffect = () => {
  const [openFaq, setOpenFaq] = useState<string | null>(null);
  const [typedAnswer, setTypedAnswer] = useState("");

  const handleFaqClick = useCallback((id: string, answer: string) => {
    if (openFaq === id && typedAnswer.length === answer.length) {
      setOpenFaq(null);
      setTypedAnswer("");
      return;
    }

    setOpenFaq(id);
    setTypedAnswer("");
    let i = 0;
    const typeInterval = setInterval(() => {
      setTypedAnswer(answer.substring(0, i + 1));
      i++;
      if (i >= answer.length) clearInterval(typeInterval);
    }, 20);
  }, [openFaq, typedAnswer.length]);

  return { openFaq, typedAnswer, handleFaqClick };
};
