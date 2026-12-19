import React, { useEffect, useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import IconBtn from "../IconBtn";
import { FontAwesome6 } from "@expo/vector-icons";
import { gray } from "@/constants/color-palettes";

export type FilterOption = {
  label: string;
  value: string;
};

export type FilterGroup = {
  key: string;
  title: string;
  options: FilterOption[];
  defaultValue: string;
};

export type FilterValues = Record<string, string>;

type FilterModalProps = {
  visible: boolean;
  groups: FilterGroup[];
  selectedValues: FilterValues;
  onApply: (values: FilterValues) => void;
  onOpen: () => void;
  onClose: () => void;
};

export function FilterModal({
  visible,
  groups,
  selectedValues,
  onApply,
  onOpen,
  onClose,
}: FilterModalProps) {
  const [values, setValues] = useState<FilterValues>(selectedValues);

  useEffect(() => {
    if (visible) {
      setValues(selectedValues);
    }
  }, [visible, selectedValues]);

  const handleSelect = (key: string, value: string) => {
    setValues((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleReset = () => {
    const defaults: FilterValues = {};

    groups.forEach((group) => {
      defaults[group.key] = group.defaultValue;
    });

    setValues(defaults);
  };

  const handleApply = () => {
    onApply(values);
    onClose();
  };

  return (
    <>
      <Pressable
        onPress={onOpen}
        style={styles.pressableSort}
      >
        <Text style={{ color: gray[6], fontWeight: 600 }}>Filter</Text>
        <IconBtn
          icon={FontAwesome6}
          name="filter"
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
          {/* Header */}
          <View style={styles.header}>
            <Pressable onPress={onClose}>
              <Text style={styles.headerAction}>Cancel</Text>
            </Pressable>

            <Text style={styles.title}>Filter</Text>

            <Pressable onPress={handleApply}>
              <Text style={styles.apply}>Apply</Text>
            </Pressable>
          </View>

          {/* Filter groups */}
          <ScrollView contentContainerStyle={styles.content}>
            {groups.map((group) => (
              <View key={group.key} style={styles.group}>
                <Text style={styles.sectionTitle}>{group.title}</Text>

                {group.options.map((option) => {
                  const selected =
                    values[group.key] === option.value;

                  return (
                    <Pressable
                      key={option.value}
                      style={styles.option}
                      onPress={() =>
                        handleSelect(group.key, option.value)
                      }
                    >
                      <Text style={styles.optionLabel}>
                        {option.label}
                      </Text>

                      <View
                        style={[
                          styles.radio,
                          selected && styles.radioSelected,
                        ]}
                      >
                        {selected && (
                          <View style={styles.radioInner} />
                        )}
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            ))}
          </ScrollView>

          {/* Footer */}
          <View style={styles.footer}>
            <Pressable
              style={styles.resetButton}
              onPress={handleReset}
            >
              <Text style={styles.resetText}>Reset</Text>
            </Pressable>

            <Pressable
              style={styles.applyButton}
              onPress={handleApply}
            >
              <Text style={styles.applyButtonText}>
                Apply Filters
              </Text>
            </Pressable>
          </View>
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
  headerAction: {
    fontSize: 15,
  },
  apply: {
    fontSize: 15,
    fontWeight: "600",
    color: "green",
  },
  content: {
    paddingBottom: 24,
  },
  group: {
    marginTop: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginHorizontal: 16,
    marginBottom: 8,
  },
  option: {
    minHeight: 48,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  optionLabel: {
    fontSize: 15,
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: "#999",
    alignItems: "center",
    justifyContent: "center",
  },
  radioSelected: {
    borderColor: "green",
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "green",
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 16,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "#ddd",
  },
  resetButton: {
    flex: 1,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
  },
  resetText: {
    fontSize: 15,
    fontWeight: "600",
  },
  applyButton: {
    flex: 2,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "green",
    borderRadius: 8,
  },
  applyButtonText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600",
  },
});