import { gray } from "@/constants/color-palettes";
import globalStyles from "@/styles/globalStyles";
import { getRoundOffSign } from "@/utils/helpers/getRoundOffSign";
import { fromPaise } from "@/utils/money/convert";
import { formatCurrency } from "@/utils/money/format";
import { Feather } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { InvoiceSummary } from "../../types/invoice";

export default function InvoiceSummaryComponent({
  summary,
}: {
  summary: InvoiceSummary;
}) {
  const {
    is_igst,
    subtotal,
    item_discounts_total,
    invoice_discount_amount,
    taxable_amount,
    cgst_total,
    sgst_total,
    igst_total,
    cess_total,
    tax_total,
    round_off_mode,
    round_off_amount,
    grand_total,
  } = summary;

  const summaryItems = [
    {
      title: "Subtotal (Excl. GST)",
      amount: subtotal,
    },
    { title: "Item Discounts",
      amount: item_discounts_total
    },
    { title: "Invoice Discount",
      amount: invoice_discount_amount
    },
    {
      title: "Taxable Amount",
      amount: taxable_amount,
    },
    
    ...(is_igst
      ? [{ title: "IGST", amount: igst_total }]
      : [
          { title: "CGST", amount: cgst_total },
          { title: "SGST", amount: sgst_total },
        ]),
    
    { title: "CESS",
      amount: cess_total
    },
    {
      title: "Round Off",
      amount: round_off_amount,
    },
  ];

  return (
    <View style={styles.container}>
      <View style={globalStyles.flex_items_center_spaced_between}>
        <Text
          style={{
            fontFamily: "RajdhaniBold",
            fontSize: 20,
            letterSpacing: 0.5,
          }}
        >
          Summary
        </Text>
      </View>

      {summaryItems.map((each) => {
        const { title, amount } = each;
        return (
          <View key={title} style={globalStyles.flex_items_center_spaced_between}>
            <Text style={styles.titleTxt}>{title}</Text>
            <Text style={styles.valueTxt}>
              {title === "Round Off" && getRoundOffSign(round_off_mode)}
              {formatCurrency(fromPaise(amount))}
            </Text>
          </View>
        );
      })}

      {/* Grand Total */}
      <View style={[
          globalStyles.flex_items_center_spaced_between,
          { borderTopWidth: 1, borderBottomWidth: 1, borderStyle: "dotted", paddingVertical: 8 },
        ]}
      >
        <Text style={{ fontSize: 16, fontWeight: 600, color: gray[9] }}>Grand Total</Text>
        <Text style={{ fontSize: 16, fontWeight: 600 }}>
          {formatCurrency(fromPaise(grand_total))}
        </Text>
      </View>

      {/* Debit Note */}
      <View style={globalStyles.flex_items_center_spaced_between}>
        <Text style={styles.titleTxt}>Debit Note</Text>
        <Text style={styles.valueTxt}>
          {formatCurrency(fromPaise(summary.paid_total))}
        </Text>
      </View>

      {/* Credit Note */}
      <View style={globalStyles.flex_items_center_spaced_between}>
        <Text style={styles.titleTxt}>Credit Note</Text>
        <Text style={styles.valueTxt}>
          - {formatCurrency(fromPaise(summary.paid_total))}
        </Text>
      </View>

      {/* Grand Total */}
      <View style={[
          globalStyles.flex_items_center_spaced_between,
          { borderTopWidth: 1, borderBottomWidth: 1, borderStyle: "dotted", paddingVertical: 8 },
        ]}
      >
        <Text style={{ fontSize: 16, fontWeight: 600, color: gray[9] }}>Adjusted Grand Total</Text>
        <Text style={{ fontSize: 16, fontWeight: 600 }}>
          {formatCurrency(fromPaise(grand_total))}
        </Text>
      </View>

      {/* Paid Total */}
      <View style={globalStyles.flex_items_center_spaced_between}>
        <Text style={styles.titleTxt}>Paid Total</Text>
        <Text style={styles.valueTxt}>
          {formatCurrency(fromPaise(summary.paid_total))}
        </Text>
      </View>

      {/* Balance Due */}
      <View style={globalStyles.flex_items_center_spaced_between}>
        <Text style={styles.titleTxt}>Balance Due</Text>
        <Text style={styles.valueTxt}>
          {formatCurrency(fromPaise(summary.grand_total - summary.paid_total))}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 8
  },
  titleTxt: {
    fontSize: 15,
    color: gray[6],
  },
  valueTxt: {
    fontSize: 15,
  },
});
