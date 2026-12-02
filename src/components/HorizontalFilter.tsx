import { gray } from "@/constants/color-palettes";
import { ScrollView, Pressable, Text, StyleSheet } from "react-native";

export type FilterOption = {
  label: string;
  value: string;
};

type Props = {
  options: FilterOption[];
  selectedValue: string;
  onChange: (value: string) => void;
};

export default function HorizontalFilter({
  options,
  selectedValue,
  onChange,
}: Props) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      {options.map((option) => {
        const isSelected = selectedValue === option.value;

        return (
          <Pressable
            key={option.value}
            onPress={() => onChange(option.value)}
            style={[
              styles.filter,
              isSelected && styles.selectedFilter,
            ]}
          >
            <Text
              style={[
                styles.label,
                isSelected && styles.selectedLabel,
              ]}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    gap: 8,
    paddingHorizontal: 20
  },
  filter: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: gray[2]
  },
  selectedFilter: {
    backgroundColor: gray[9],
  },
  label: {
    color: gray[6]
  },
  selectedLabel: {
    color: "#FFFFFF",
  },
});
