import { InvoiceHero } from "@/features/invoices/components/InvoiceHero";
import globalStyles from "@/styles/globalStyles";
import { StyleSheet, Text, View } from "react-native";

export default function InvoiceRefundsScreen() {
  return (
    <View>
      <InvoiceHero />
      <Text style={{ fontFamily: "RajdhaniBold", fontSize: 20, paddingHorizontal: 20}}>Refunds</Text>
      <View>
        <View style={{backgroundColor: "white", padding: 20}}>
          <View style={globalStyles.flex_items_center_spaced_between}>
            <Text>REF-01</Text>
            <Text>₹7,000</Text>
          </View>
          <View>
            <Text>Bank Transfer · 24 Nov 2026, 09:90:90 AM </Text>
          </View>
        </View>
        <Text>Hello</Text>
        <Text>Payment Summary</Text>
        <Text>Invoice Amount</Text>
        <Text>Amount Received</Text>
        <Text>Balance Due</Text>
        <Text>Payment Status : Partially Paid</Text>
        <Text>Mark as Paid</Text>
      </View>
      <Text>refunds</Text>
    </View>
  );
}

const styles = StyleSheet.create({});
