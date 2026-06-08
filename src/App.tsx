import { useEffect, useState } from 'react';
import { useGameStore, useSettingsStore } from '@/stores';
import {
  MainMenuScreen,
  GameScreen,
  EndingScreen,
  SettingsScreen,
} from '@/components/screens';

type Screen = 'menu' | 'game' | 'settings';

export default function App() {
  const [screen, setScreen] = useState<Screen>('menu');
  const phase = useGameStore((s) => s.state?.phase);
  const highContrast = useSettingsStore((s) => s.highContrast);

  // 高对比度模式（§11.5）
  useEffect(() => {
    document.body.classList.toggle('high-contrast', highContrast);
  }, [highContrast]);

  // 游戏结束时自动切到结局屏
  if (screen === 'game' && phase === 'ended') {
    return <EndingScreen onRestart={() => setScreen('menu')} />;
  }

  switch (screen) {
    case 'game':
      return <GameScreen />;
    case 'settings':
      return <SettingsScreen onBack={() => setScreen('menu')} />;
    case 'menu':
    default:
      return (
        <MainMenuScreen
          onPlay={() => setScreen('game')}
          onSettings={() => setScreen('settings')}
        />
      );
  }
}
