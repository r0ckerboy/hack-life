
import React from 'react';
import { useLocalization } from '../localization/LocalizationContext';
import { LanguageSwitcher } from './LanguageSwitcher';

export const Header: React.FC = () => {
  const { t } = useLocalization();
  return (
    <header className="relative text-center p-3 border-b-2 border-cyan-400/50 mb-1">
      <h1 className="text-2xl sm:text-3xl font-cyber-header text-cyan-400 cyber-glow-cyan tracking-widest">
        {t('mainTitle')}
      </h1>
      <LanguageSwitcher />
    </header>
  );
};
