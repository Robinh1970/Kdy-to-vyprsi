import { MaterialIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { CATEGORY_ICON } from '@/constants/category-icons';
import { Spacing } from '@/constants/theme';
import type { ExpiringItem } from '@/data/items';
import { CATEGORY_LABELS, URGENCY_COLOR, formatDate, urgencyFor, urgencyLabel } from '@/data/items';
import { useTheme } from '@/hooks/use-theme';

interface ItemCardProps {
  item: ExpiringItem;
  onPress: () => void;
}

export function ItemCard({ item, onPress }: ItemCardProps) {
  const theme = useTheme();
  const urgency = urgencyFor(item.expiresAt);
  const color = URGENCY_COLOR[urgency];

  return (
    <Pressable onPress={onPress} style={({ pressed }) => pressed && styles.pressed}>
      <ThemedView type="backgroundElement" style={styles.card}>
        <View style={[styles.urgencyBar, { backgroundColor: color }]} />

        {item.photoUri ? (
          <Image source={{ uri: item.photoUri }} style={styles.thumb} contentFit="cover" />
        ) : (
          <View style={[styles.thumb, styles.thumbFallback, { backgroundColor: theme.background }]}>
            <MaterialIcons name={CATEGORY_ICON[item.category]} size={20} color={theme.textSecondary} />
          </View>
        )}

        <View style={styles.body}>
          <ThemedText type="default" style={styles.title} numberOfLines={1}>
            {item.title}
          </ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            {CATEGORY_LABELS[item.category]} · {formatDate(item.expiresAt)}
          </ThemedText>
          <ThemedText type="smallBold" style={{ color }}>
            {urgencyLabel(item.expiresAt)}
          </ThemedText>
        </View>
      </ThemedView>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressed: { opacity: 0.8 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Spacing.three,
    overflow: 'hidden',
    gap: Spacing.three,
    paddingRight: Spacing.three,
  },
  urgencyBar: {
    width: 5,
    alignSelf: 'stretch',
  },
  thumb: {
    width: 52,
    height: 52,
    borderRadius: Spacing.two,
    marginVertical: Spacing.two,
  },
  thumbFallback: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  body: {
    flex: 1,
    gap: 2,
    paddingVertical: Spacing.two,
  },
  title: {
    fontWeight: '600',
  },
});
