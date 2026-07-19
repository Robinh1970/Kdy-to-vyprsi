import { MaterialIcons } from '@expo/vector-icons';
import { router, Stack } from 'expo-router';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ItemCard } from '@/components/item-card';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useItems } from '@/hooks/use-items';
import { useTheme } from '@/hooks/use-theme';

export default function ItemListScreen() {
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  const { items, loading } = useItems();

  return (
    <ThemedView style={styles.container}>
      <Stack.Screen
        options={{
          headerRight: () => (
            <Pressable onPress={() => router.push('/add')} hitSlop={8}>
              <MaterialIcons name="add" size={22} color={theme.text} />
            </Pressable>
          ),
        }}
      />

      <FlatList
        data={items}
        keyExtractor={item => item.id}
        style={styles.flatList}
        contentContainerStyle={[
          styles.list,
          { paddingBottom: insets.bottom + Spacing.four },
        ]}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListEmptyComponent={
          !loading ? (
            <View style={styles.empty}>
              <ThemedText type="subtitle" style={styles.emptyTitle}>
                Zatím nic nevyprší
              </ThemedText>
              <ThemedText type="small" themeColor="textSecondary" style={styles.emptyText}>
                Přidej záruku, revizi, pojistku nebo cokoli jiného, na co nechceš zapomenout.
              </ThemedText>
              <Pressable onPress={() => router.push('/add')} style={[styles.emptyButton, { backgroundColor: theme.text }]}>
                <ThemedText type="smallBold" themeColor="background">
                  Přidat první položku
                </ThemedText>
              </Pressable>
            </View>
          ) : null
        }
        renderItem={({ item }) => <ItemCard item={item} onPress={() => router.push(`/add?id=${item.id}`)} />}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  flatList: {
    flex: 1,
    width: '100%',
  },
  list: {
    width: '100%',
    maxWidth: MaxContentWidth,
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.three,
    alignSelf: 'center',
    flexGrow: 1,
  },
  separator: {
    height: Spacing.two,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    paddingTop: Spacing.six,
    paddingHorizontal: Spacing.four,
  },
  emptyTitle: {
    textAlign: 'center',
    width: '100%',
  },
  emptyText: {
    textAlign: 'center',
    width: '100%',
  },
  emptyButton: {
    marginTop: Spacing.two,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.two,
    borderRadius: Spacing.three,
  },
});
