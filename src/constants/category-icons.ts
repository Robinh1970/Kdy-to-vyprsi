import type { MaterialIcons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';

import type { ItemCategory } from '@/data/items';

type IconName = ComponentProps<typeof MaterialIcons>['name'];

export const CATEGORY_ICON: Record<ItemCategory, IconName> = {
  zaruka: 'verified',
  revize: 'build',
  znamka: 'directions-car',
  pojisteni: 'shield',
  leky: 'medication',
  domena: 'public',
  jine: 'more-horiz',
};
