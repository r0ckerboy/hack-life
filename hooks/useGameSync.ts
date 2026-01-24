import { useState, useEffect, useCallback } from 'react';
import debounce from 'lodash/debounce';

// Твой адрес вебхука из n8n (тот, что мы делали для SAVE)
// Если у тебя один вебхук и на чтение и на запись, используй его.
// Если разные - раздели.
const SYNC_URL = "https://n8n.creative297.ru/webhook/save-game"; 
const LOAD_URL = "https://n8n.creative297.ru/webhook/load-game"; // Если делал отдельный на загрузку

export const useGameSync = () => {
  const [gameState, setGameState] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  // 1. ЗАГРУЗКА ДАННЫХ ПРИ СТАРТЕ
  useEffect(() => {
    const loadFromCloud = async () => {
      try {
        // Берем ID из Телеграма
        const tg = (window as any).Telegram?.WebApp;
        const user = tg?.initDataUnsafe?.user;
        const userId = user?.id || 999999; // Тестовый ID для браузера

        console.log(`📡 Загрузка данных для UserID: ${userId}...`);

        // Шлем запрос в n8n (GET или POST в зависимости от настройки вебхука)
        const response = await fetch(`${LOAD_URL}?userId=${userId}`, {
            method: 'GET', // Или POST, если так настроил n8n
            headers: { 'Content-Type': 'application/json' }
        });

        if (response.ok) {
            const data = await response.json();
            // n8n может вернуть массив или объект, проверяем
            const userData = Array.isArray(data) ? data[0] : data;
            
            if (userData) {
                console.log("✅ Данные загружены:", userData);
                setGameState(userData);
            } else {
                console.log("⚠️ Юзер новый, данных нет.");
            }
        }
      } catch (error) {
        console.error("❌ Ошибка загрузки:", error);
      } finally {
        setIsLoading(false);
      }
    };

    loadFromCloud();
  }, []);

  // 2. СОХРАНЕНИЕ (Debounced)
  // Мы используем useCallback + debounce, чтобы функция не пересоздавалась
  // и не отправляла запрос на каждую букву/клик. Ждем 2 сек тишины.
  const saveGame = useCallback(
    debounce(async (data: any) => {
      try {
        console.log("💾 Сохранение в облако...", data);
        await fetch(SYNC_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        });
        console.log("✅ Успешно сохранено!");
      } catch (error) {
        console.error("❌ Ошибка сохранения:", error);
      }
    }, 2000),
    []
  );

  return { gameState, saveGame, isLoading };
};