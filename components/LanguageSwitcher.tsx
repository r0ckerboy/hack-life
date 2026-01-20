
import React from 'react';
import { useLocalization } from '../localization/LocalizationContext';
import { Language } from '../types';

export const LanguageSwitcher: React.FC = () => {
    const { language, setLanguage } = useLocalization();

    const handleLanguageChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
        setLanguage(event.target.value as Language);
    };

    return (
        <div className="absolute top-2 right-2">
            <select 
                value={language} 
                onChange={handleLanguageChange}
                className="bg-black/50 border border-gray-600 text-cyan-400 text-xs font-bold focus:outline-none focus:ring-1 focus:ring-cyan-400 appearance-none p-1"
            >
                <option value="ru">RU</option>
                <option value="en">EN</option>
            </select>
        </div>
    );
};