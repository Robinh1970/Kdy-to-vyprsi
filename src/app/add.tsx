import { Image } from 'expo-image';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DateField } from '@/components/date-field';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { CATEGORY_ICON } from '@/constants/category-icons';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import type { ExpiringItem, ItemCategory } from '@/data/items';
import { CATEGORIES, CATEGORY_LABELS, generateId } from '@/data/items';
import { useItems, type ItemInput } from '@/hooks/use-items';
import { useTheme } from '@/hooks/use-theme';
import { capturePhoto, deletePersistedPhoto, pickPhotoFromLibrary } from '@/lib/photo-storage';

function defaultExpiryDate(): string {
  const date = new Date();
  date.setFullYear(date.getFullYear() + 1);
  return date.toISOString().slice(0, 10);
}

export default function AddEditScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { items, loading, addItem, updateItem, removeItem } = useItems();

  if (loading) return null;

  const editingItem = id ? items.find(item => item.id === id) : undefined;

  return (
    <ItemForm
      key={id ?? 'new'}
      editingItem={editingItem}
      onSave={async (input, formId) => {
        if (editingItem) {
          await updateItem(editingItem.id, input);
        } else {
          await addItem(input, formId);
        }
        router.back();
      }}
      onDelete={
        editingItem
          ? async () => {
              await removeItem(editingItem.id);
              router.back();
            }
          : undefined
      }
    />
  );
}

interface ItemFormProps {
  editingItem?: ExpiringItem;
  onSave: (input: ItemInput, formId: string) => Promise<void>;
  onDelete?: () => Promise<void>;
}

function ItemForm({ editingItem, onSave, onDelete }: ItemFormProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [formId] = useState(() => editingItem?.id ?? generateId());

  const [title, setTitle] = useState(editingItem?.title ?? '');
  const [category, setCategory] = useState<ItemCategory>(editingItem?.category ?? 'jine');
  const [expiresAt, setExpiresAt] = useState(editingItem?.expiresAt ?? defaultExpiryDate());
  const [photoUri, setPhotoUri] = useState(editingItem?.photoUri);
  const [note, setNote] = useState(editingItem?.note ?? '');
  const [capturing, setCapturing] = useState(false);
  const [saving, setSaving] = useState(false);

  const replacePhoto = (newUri: string | undefined) => {
    if (!newUri) return;
    if (photoUri) deletePersistedPhoto(photoUri);
    setPhotoUri(newUri);
  };

  const handleCapture = async () => {
    setCapturing(true);
    try {
      replacePhoto(await capturePhoto(formId));
    } finally {
      setCapturing(false);
    }
  };

  const handlePickFromLibrary = async () => {
    setCapturing(true);
    try {
      replacePhoto(await pickPhotoFromLibrary(formId));
    } finally {
      setCapturing(false);
    }
  };

  const handleSave = async () => {
    if (!title.trim()) return;
    setSaving(true);
    try {
      await onSave({ title: title.trim(), category, expiresAt, photoUri, note: note.trim() || undefined }, formId);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = () => {
    if (!onDelete) return;
    Alert.alert('Smazat položku?', `„${title}“ bude trvale odstraněna.`, [
      { text: 'Zrušit', style: 'cancel' },
      { text: 'Smazat', style: 'destructive', onPress: () => onDelete() },
    ]);
  };

  return (
    <ThemedView style={styles.container}>
      <Stack.Screen
        options={{
          headerRight: onDelete
            ? () => (
                <Pressable onPress={handleDelete} hitSlop={8}>
                  <SymbolView name={{ ios: 'trash.fill', android: 'delete', web: 'delete' }} size={20} tintColor="#ef4444" />
                </Pressable>
              )
            : undefined,
        }}
      />

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + Spacing.four }]}
        keyboardShouldPersistTaps="handled">
        <View style={styles.photoSection}>
          {photoUri ? (
            <Image source={{ uri: photoUri }} style={styles.photoPreview} contentFit="cover" />
          ) : (
            <View style={[styles.photoPreview, styles.photoFallback, { backgroundColor: theme.backgroundElement }]}>
              <SymbolView name={{ ios: 'photo.fill', android: 'image', web: 'image' }} size={28} tintColor={theme.textSecondary} />
            </View>
          )}

          <View style={styles.photoButtons}>
            <Pressable
              onPress={handleCapture}
              disabled={capturing}
              style={[styles.photoButton, { backgroundColor: theme.backgroundElement }]}>
              <SymbolView name={{ ios: 'camera.fill', android: 'photo_camera', web: 'photo_camera' }} size={16} tintColor={theme.text} />
              <ThemedText type="small">Vyfotit</ThemedText>
            </Pressable>
            <Pressable
              onPress={handlePickFromLibrary}
              disabled={capturing}
              style={[styles.photoButton, { backgroundColor: theme.backgroundElement }]}>
              <SymbolView name={{ ios: 'photo.fill', android: 'image', web: 'image' }} size={16} tintColor={theme.text} />
              <ThemedText type="small">Z galerie</ThemedText>
            </Pressable>
          </View>
        </View>

        <View style={styles.field}>
          <ThemedText type="smallBold">Název</ThemedText>
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="Např. Pojistka auta"
            placeholderTextColor={theme.textSecondary}
            style={[styles.input, { color: theme.text, borderColor: theme.backgroundElement }]}
          />
        </View>

        <View style={styles.field}>
          <ThemedText type="smallBold">Kategorie</ThemedText>
          <View style={styles.categoryRow}>
            {CATEGORIES.map(item => {
              const selected = category === item;
              return (
                <Pressable key={item} onPress={() => setCategory(item)}>
                  <ThemedView
                    type={selected ? 'backgroundSelected' : 'backgroundElement'}
                    style={styles.categoryChip}>
                    <SymbolView name={CATEGORY_ICON[item]} size={13} tintColor={theme.text} />
                    <ThemedText type="small">{CATEGORY_LABELS[item]}</ThemedText>
                  </ThemedView>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.field}>
          <ThemedText type="smallBold">Datum expirace</ThemedText>
          <DateField value={expiresAt} onChange={setExpiresAt} />
        </View>

        <View style={styles.field}>
          <ThemedText type="smallBold">Poznámka (nepovinné)</ThemedText>
          <TextInput
            value={note}
            onChangeText={setNote}
            placeholder="Např. číslo smlouvy, kontakt na servis…"
            placeholderTextColor={theme.textSecondary}
            multiline
            numberOfLines={3}
            style={[styles.input, styles.noteInput, { color: theme.text, borderColor: theme.backgroundElement }]}
          />
        </View>

        <Pressable
          onPress={handleSave}
          disabled={!title.trim() || saving}
          style={[styles.saveButton, { backgroundColor: title.trim() ? theme.text : theme.backgroundElement }]}>
          <ThemedText type="smallBold" themeColor={title.trim() ? 'background' : 'textSecondary'}>
            {saving ? 'Ukládám…' : 'Uložit'}
          </ThemedText>
        </Pressable>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
  },
  content: {
    width: '100%',
    maxWidth: MaxContentWidth,
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.three,
    gap: Spacing.four,
    alignSelf: 'center',
  },
  photoSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  photoPreview: {
    width: 84,
    height: 84,
    borderRadius: Spacing.three,
  },
  photoFallback: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  photoButtons: {
    gap: Spacing.two,
    flex: 1,
  },
  photoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: Spacing.two,
  },
  field: {
    gap: Spacing.two,
  },
  input: {
    borderWidth: 1,
    borderRadius: Spacing.two,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
    fontSize: 15,
  },
  noteInput: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  categoryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: Spacing.four,
  },
  saveButton: {
    alignItems: 'center',
    paddingVertical: Spacing.three,
    borderRadius: Spacing.three,
    marginTop: Spacing.two,
  },
});
