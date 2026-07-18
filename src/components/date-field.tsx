import DateTimePicker from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { formatDate } from '@/data/items';
import { useTheme } from '@/hooks/use-theme';

interface DateFieldProps {
  /** Datum ve formátu YYYY-MM-DD. */
  value: string;
  onChange: (value: string) => void;
}

function toIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function DateField({ value, onChange }: DateFieldProps) {
  const theme = useTheme();
  const [showPicker, setShowPicker] = useState(false);

  return (
    <>
      <Pressable
        onPress={() => setShowPicker(true)}
        style={[styles.button, { borderColor: theme.backgroundElement }]}>
        <ThemedText>{formatDate(value)}</ThemedText>
      </Pressable>

      {showPicker && (
        <DateTimePicker
          value={new Date(value)}
          mode="date"
          display="default"
          onChange={(event, selectedDate) => {
            setShowPicker(false);
            if (event.type === 'set' && selectedDate) {
              onChange(toIsoDate(selectedDate));
            }
          }}
        />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  button: {
    borderWidth: 1,
    borderRadius: Spacing.two,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
    alignSelf: 'flex-start',
    minWidth: 160,
  },
});
