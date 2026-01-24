import { useState, useEffect, useCallback } from 'react';
import debounce from 'lodash/debounce';

const SYNC_URL = "https://n8n.creative297.ru/webhook/save-game";
const LOAD_URL = "https://n8n.creative297.ru/webhook/load-game";

export const useGameSync = () => {
  const [cloudState, setCloudState] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Загрузка
  useEffect(() => {
    const load = async () => {
      try {
        const tgId = (window as any).Telegram?.WebApp?.initDataUnsafe?.user?.id || 999999;
        const res = await fetch(`${LOAD_URL}?userId=${tgId}`);
        if (res.ok) {
          const data = await res.json();
          setCloudState(Array.isArray(data) ? data[0] : data);
        }
      } catch (e) { console.error("Load error:", e); }
      finally { setIsLoading(false); }
    };
    load();
  }, []);

  // Сохранение (задержка 2 сек)
  const saveGame = useCallback(
    debounce(async (data: any) => {
      try {
        await fetch(SYNC_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        });
      } catch (e) { console.error("Save error:", e); }
    }, 2000), []
  );

  return { cloudState, saveGame, isLoading };
};