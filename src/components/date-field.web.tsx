import { StyleSheet, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

interface DateFieldProps {
  /** Datum ve formátu YYYY-MM-DD. */
  value: string;
  onChange: (value: string) => void;
}

export function DateField({ value, onChange }: DateFieldProps) {
  const theme = useTheme();

  return (
    <View style={styles.wrapper}>
      {/* @ts-ignore — nativní HTML input v React Native web prostředí */}
      <input
        type="date"
        value={value}
        onChange={e => onChange(e.target.value)}
        style={{
          fontSize: 15,
          padding: 12,
          borderRadius: Spacing.two,
          border: `1px solid ${theme.backgroundElement}`,
          backgroundColor: theme.background,
          color: theme.text,
          fontFamily: 'inherit',
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignSelf: 'flex-start',
  },
});
