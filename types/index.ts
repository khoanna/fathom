export interface MarketCardProps {
  id: string;
  title: string;
  pool: string;
  agents: string;
  time: number;
  label: string;
  formatTime: (seconds: number) => string;
}

export interface MechanismStepProps {
  id: string;
  title: string;
  desc: string;
  iconPath: string;
  color: string;
  border: string;
  delay: string;
  isActive: boolean;
}

export interface FaqItemProps {
  id: string;
  cmd: string;
  answer: string;
  isOpen: boolean;
  typedAnswer: string;
  onClick: (id: string, answer: string) => void;
}
