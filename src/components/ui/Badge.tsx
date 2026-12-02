import React from "react";
import { StyleSheet, Text, View } from "react-native";

type BadgeProps = {
  label: string;
  size: number;
  color: string;
  backgroundColor?: string;
};

export default function Badge({
  label,
  size,
  color,
  backgroundColor
}: BadgeProps) {
  return (
    <View 
      style={[
        styles.container,
        { backgroundColor: backgroundColor }
      ]}
    >
      <Text
        style={[
          styles.label,
          {
            fontSize: size, 
            color: color
          }
        ]}
        numberOfLines={1}
      >
        {label} Partially
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignSelf: "flex-start",
    paddingVertical: 0,
    paddingHorizontal: 4,
    borderRadius: 999,
  },
  label: {
    fontSize: 12,
    fontFamily: "NunitoBold",
    includeFontPadding: false,
    textAlignVertical: "center",
  }
});
