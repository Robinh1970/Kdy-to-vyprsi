import type { SymbolViewProps } from 'expo-symbols';

import type { ItemCategory } from '@/data/items';

export const CATEGORY_ICON: Record<ItemCategory, SymbolViewProps['name']> = {
  zaruka: { ios: 'checkmark.seal.fill', android: 'verified', web: 'verified' },
  revize: { ios: 'wrench.and.screwdriver.fill', android: 'build', web: 'build' },
  znamka: { ios: 'car.fill', android: 'directions_car', web: 'directions_car' },
  pojisteni: { ios: 'shield.fill', android: 'shield', web: 'shield' },
  leky: { ios: 'pills.fill', android: 'medication', web: 'medication' },
  domena: { ios: 'globe', android: 'public', web: 'public' },
  jine: { ios: 'ellipsis.circle.fill', android: 'more_horiz', web: 'more_horiz' },
};
