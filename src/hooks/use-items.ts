import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import { generateId, type ExpiringItem, type ItemCategory } from '@/data/items';
import { deletePersistedPhoto } from '@/lib/photo-storage';
import { cancelReminders, scheduleReminders } from '@/lib/notifications';

const STORAGE_KEY = 'kdytovyprsi:items';

export interface ItemInput {
  title: string;
  category: ItemCategory;
  expiresAt: string;
  photoUri?: string;
  note?: string;
}

export function useItems() {
  const [items, setItems] = useState<ExpiringItem[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    AsyncStorage.getItem(STORAGE_KEY).then(raw => {
      setItems(raw ? (JSON.parse(raw) as ExpiringItem[]) : []);
      setLoading(false);
    });
  }, []);

  // Znovu načte data pokaždé, když se obrazovka dostane do popředí – opravuje
  // stav mezi seznamem a formulářem, které mají každý svou vlastní instanci hooku.
  useFocusEffect(load);

  const persist = useCallback(async (next: ExpiringItem[]) => {
    setItems(next);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }, []);

  const addItem = useCallback(
    async (input: ItemInput, presetId?: string) => {
      const id = presetId ?? generateId();
      const reminderIds = await scheduleReminders(input.title, input.expiresAt);
      const item: ExpiringItem = { id, reminderIds, ...input };
      await persist([...items, item]);
      return item;
    },
    [items, persist],
  );

  const updateItem = useCallback(
    async (id: string, input: ItemInput) => {
      const existing = items.find(i => i.id === id);
      if (!existing) return;
      await cancelReminders(existing.reminderIds);
      const reminderIds = await scheduleReminders(input.title, input.expiresAt);
      const updated: ExpiringItem = { ...existing, ...input, reminderIds };
      await persist(items.map(i => (i.id === id ? updated : i)));
    },
    [items, persist],
  );

  const removeItem = useCallback(
    async (id: string) => {
      const existing = items.find(i => i.id === id);
      if (!existing) return;
      await cancelReminders(existing.reminderIds);
      deletePersistedPhoto(existing.photoUri);
      await persist(items.filter(i => i.id !== id));
    },
    [items, persist],
  );

  const sorted = [...items].sort((a, b) => a.expiresAt.localeCompare(b.expiresAt));

  return { items: sorted, loading, addItem, updateItem, removeItem };
}
