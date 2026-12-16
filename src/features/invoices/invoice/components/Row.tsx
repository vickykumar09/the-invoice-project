import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

// Expo
import { useRouter } from "expo-router";

import { gray, green } from "@/constants/color-palettes";
import globalStyles from "@/styles/globalStyles";
import { formatDateString, getSmartTimestamp } from "@/utils/date-time/format";
import { formatCurrency } from "@/utils/money/format";
import { INVOICE_TYPE_DETAILS } from "../../shared/constants/invoice-types";
import Badge from "@/components/ui/Badge";

export const InvoiceRow = React.memo(function InvoiceRow({
  item,
}: {
  item: any;
}) {
  const router = useRouter();
  const itemStatus = item.status;

  const formatInvoiceDate = (date: string) => {
    const [year, month, day] = date.split("-");

    return {
      year,
      month: new Date(
        Number(year),
        Number(month) - 1
      ).toLocaleString("en-IN", { month: "short" }).toUpperCase(),
      day,
    };
  };

  const date = formatInvoiceDate(item.invoice_date);

  const pathname =
    item.status === "draft"
      ? "/invoices/new/[invoiceId]"
      : "/invoices/[invoiceId]";

  return (
    <Pressable
      onPress={() => {
        router.push({
          pathname: pathname,
          params: {
            invoiceId: item.id,
          },
        });
      }}
      android_ripple={{ color: gray[0] }}
      style={({ pressed }) => [styles.pressable, pressed && styles.pressed]}
    >
      {/* Top */}
      <View style={styles.section}>
        <View style={[styles.dateBadge, { backgroundColor: gray[1] }]}>
          <View style={{alignItems: 'center', justifyContent: 'center', flex: 1}}>
            <Text style={{fontSize: 10, color: gray[5]}}>{date.month}</Text>
            <Text style={styles.date}>{date.day}</Text>
          </View>
          <Text style={styles.day}>{date.year}</Text>
        </View>

        <View style={{ flex: 1}}>
          {/* Invoice Number & Invoice Type */}
          <View style={[globalStyles.flex_items_center_spaced_between]}>
            <Text style={{ fontSize: 14, lineHeight: 14 }}>
              {item.invoice_number ?? "- - - - - -"}
            </Text>
            <Badge
              label={item.payment_status}
              // backgroundColor="lime"
              size={14}
              color="orange"
            />
          </View>

          {/* Invoice Customer & Invoice Total */}
          <View style={globalStyles.flex_items_center_spaced_between}>
            <Text
              style={{ fontSize: 14, color: gray[5], flexShrink: 1 }}
              numberOfLines={1}
            >
              Customer Name
            </Text>
            <Text style={{ color: gray[9], fontSize: 14 }}>
              {formatCurrency(item.grand_total)}
            </Text>
          </View>

          {/* Invoice Status, Invoice Payment Status & Updated At */}
          <View
            style={[globalStyles.flex_items_center_spaced_between, { flex: 1, marginTop: 4 }]}
          >
            <Text>{INVOICE_TYPE_DETAILS[item?.invoice_type].title} · {itemStatus}</Text>
            <Text style={{ color: gray[4], fontSize: 13 }}>
              {getSmartTimestamp(item.updated_at)}
            </Text>
          </View>
        </View>
      </View>
    </Pressable>
  );
});

// Under 24 Hours: Use relative hours (e.g., "Updated 3 hours ago").
// Under 7 Days: Use relative days (e.g., "Updated 3 days ago")
// to emphasize recent weekly activity.Older than 7 Days:
// Switch to the full date (e.g., "Updated on 22 May 2026").

const styles = StyleSheet.create({
  pressable: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    backgroundColor: "#fff",
  },
  pressed: {
    opacity: 0.7,
  },
  section: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  dateBadge: {
    width: 40,
    alignSelf: "stretch",
    borderRadius: 6,
    justifyContent: "space-between",
  },
  date: {
    fontSize: 16,
    lineHeight: 20,
    fontWeight: 600,
    color: gray[7],
  },
  day: {
    fontSize: 10,
    color: gray[9],
    borderBottomLeftRadius:6,
    borderBottomRightRadius:6,
    backgroundColor: gray[2],
    textAlign:  'center',
    paddingVertical: 1
  },
});
