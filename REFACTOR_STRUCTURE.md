# Project Structure Documentation

This project has been refactored into a clean, modular component-based architecture.

## Directory Structure

```
app/
├── components/
│   ├── effects/          # Visual effects components
│   │   └── BackgroundEffects.tsx
│   ├── layout/           # Layout components (header, footer, etc.)
│   │   └── Header.tsx
│   ├── sections/         # Page section components
│   │   ├── DataArchitectureSection.tsx
│   │   ├── Footer.tsx
│   │   ├── HeroSection.tsx
│   │   ├── MarketsGrid.tsx
│   │   ├── OperativeManualSection.tsx
│   │   └── SealedMechanismSection.tsx
│   └── ui/               # Reusable UI components
│       ├── FaqItem.tsx
│       ├── MarketCard.tsx
│       └── MechanismStep.tsx
├── constants/            # App constants and configuration
│   └── index.ts
├── hooks/                # Custom React hooks
│   ├── useCountdown.ts
│   ├── useIntersectionObserver.ts
│   ├── useInteractiveBackground.ts
│   ├── useMatrixRain.ts
│   ├── useScrambleText.ts
│   └── useTypingEffect.ts
├── styles/               # Global styles
│   └── globalStyles.ts
├── types/                # TypeScript type definitions
│   └── index.ts
└── page.tsx              # Main page (clean and simple!)
```

## Component Breakdown

### Custom Hooks (`app/hooks/`)

- **useScrambleText**: Animates text with a scramble effect
- **useCountdown**: Manages multiple countdown timers
- **useInteractiveBackground**: Handles mouse-based background interactions
- **useIntersectionObserver**: Detects when elements enter viewport
- **useTypingEffect**: Creates terminal-style typing animation
- **useMatrixRain**: Renders matrix-style rain effect on canvas

### Layout Components (`app/components/layout/`)

- **Header**: Navigation bar with logo and menu items

### Section Components (`app/components/sections/`)

- **HeroSection**: Hero banner with animated text
- **MarketsGrid**: Grid of market cards
- **SealedMechanismSection**: Animated mechanism explanation
- **DataArchitectureSection**: Public/hidden layer visualization
- **OperativeManualSection**: Terminal-style FAQ section
- **Footer**: Footer with matrix rain canvas effect

### UI Components (`app/components/ui/`)

- **MarketCard**: Individual market card component
- **MechanismStep**: Step component for mechanism section
- **FaqItem**: Individual FAQ item with typing effect

### Effects (`app/components/effects/`)

- **BackgroundEffects**: Noise filter and tech grid background

## Key Benefits of This Refactor

1. **Separation of Concerns**: Each component has a single responsibility
2. **Reusability**: Components can be easily reused across pages
3. **Maintainability**: Easy to find and update specific features
4. **Type Safety**: TypeScript interfaces for all component props
5. **Testability**: Small, focused components are easier to test
6. **Performance**: Custom hooks optimize re-renders
7. **Readability**: Main page.tsx is now only 70 lines vs 581

## Usage Example

The main `page.tsx` is now clean and declarative:

\`\`\`tsx
const Home = () => {
  const mechanismRef = useRef<HTMLElement>(null);
  const scrambledText = useScrambleText("PREDICT IN THE DARK");
  const { timers, formatTime } = useCountdown({ timer1: 84000, ... });
  
  return (
    <div>
      <BackgroundEffects />
      <Header />
      <HeroSection scrambledText={scrambledText} />
      <MarketsGrid timers={timers} formatTime={formatTime} />
      {/* ... more sections */}
    </div>
  );
};
\`\`\`

## Adding New Features

- **New hook**: Add to `app/hooks/`
- **New UI component**: Add to `app/components/ui/`
- **New section**: Add to `app/components/sections/`
- **New constant**: Add to `app/constants/index.ts`
- **New type**: Add to `app/types/index.ts`
