import { useEffect, useState } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { FontAwesome6 } from "@expo/vector-icons";
import { gray } from "@/constants/color-palettes";
import IconBtn from "../IconBtn";

export type SortDirection = "asc" | "desc";

export type SortOption<T extends string> = {
  label: string;
  value: T;
};

export type SortValue<T extends string> = {
  field: T;
  direction: SortDirection;
};

type SortModalProps<T extends string> = {
  visible: boolean;
  options: SortOption<T>[];
  selectedValue: SortValue<T>;
  onApply: (value: SortValue<T>) => void;
  onOpen: () => void;
  onClose: () => void;
};

const orderOptions = [
  { label: "Ascending", value: "asc" },
  { label: "Descending", value: "desc" },
]

export function SortModal<T extends string>({
  visible,
  options,
  selectedValue,
  onApply,
  onOpen,
  onClose,
}: SortModalProps<T>) {
  const [field, setField] = useState(selectedValue.field);
  const [direction, setDirection] = useState(selectedValue.direction);

  useEffect(() => {
    if (visible) {
      setField(selectedValue.field);
      setDirection(selectedValue.direction);
    }
  }, [visible, selectedValue]);

  const handleApply = () => {
    onApply({ field, direction });
    onClose();
  };

  return (
    <>
      <Pressable
        style={styles.pressableSort}
        onPress={onOpen}
      >
        <Text style={{ color: gray[6], fontWeight: 600 }}>Sort</Text>
        <IconBtn
          icon={FontAwesome6}
          name="sort"
          size={14}
          color={gray[6]}
          onPress={() => console.log("hello")}
        />
      </Pressable>

      <Modal
        visible={visible}
        animationType="slide"
        presentationStyle="fullScreen"
        onRequestClose={onClose}
      >
        <View style={styles.container}>
          <View style={styles.header}>
            <Pressable onPress={onClose}>
              <Text>Cancel</Text>
            </Pressable>

            <Text style={styles.title}>Sort</Text>

            <Pressable onPress={handleApply}>
              <Text style={styles.apply}>Apply</Text>
            </Pressable>
          </View>

          <ScrollView>
            <Text style={styles.sectionTitle}>Sort by</Text>

            {options.map((option) => {
              const selected = field === option.value;

              return (
                <Pressable
                  key={option.value}
                  style={styles.option}
                  onPress={() => setField(option.value)}
                >
                  <Text>{option.label}</Text>
                  <Text>{selected ? "✓" : ""}</Text>
                </Pressable>
              );
            })}

            <Text style={styles.sectionTitle}>Order</Text>

            {orderOptions.map((option) => (
              <Pressable
                key={option.value}
                style={styles.option}
                onPress={() =>
                  setDirection(option.value as SortDirection)
                }
              >
                <Text>{option.label}</Text>
                <Text>{direction === option.value ? "✓" : ""}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  pressableSort: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: gray[2],
    backgroundColor: 'white'
  },
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  header: {
    height: 56,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#ddd",
  },
  title: {
    fontSize: 18,
    fontWeight: "600",
  },
  apply: {
    fontWeight: "600",
    color: "green",
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "600",
    marginHorizontal: 16,
    marginTop: 24,
    marginBottom: 8,
  },
  option: {
    minHeight: 48,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
});