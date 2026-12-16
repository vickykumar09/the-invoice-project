import { useCallback, useEffect, useMemo, useState } from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// Expo
import { useLocalSearchParams, useRouter } from "expo-router";

// Components
import Separator from "@/components/flatlist/ItemSeparator";

// Invoice
import { InvoiceHero } from "@/features/invoices/shared/components/InvoiceHero";
import { PaymentRow } from "@/features/invoices/invoice-transactions/components/rows/Payment";

import ListEmpty from "@/components/flatlist/ListEmpty";
import { blue, gray, rose } from "@/constants/color-palettes";
import { getInvoicePayments } from "@/features/invoices/services/sqlite/transactions/payment";
import usePagination from "@/hooks/usePagination";
import globalStyles from "@/styles/globalStyles";
import NewPaymentComponent from "@/features/invoices/invoice-transactions/components/create/Payment";
import TextLink from "@/components/ui/TextLink";
import HorizontalFilter, { FilterOption } from "@/components/HorizontalFilter";
import { InvoicePayment } from "@/features/invoices/invoice-transactions/types";
import { createTable, fetchTableColumnsInfo } from "@/utils/system/storage";
import { INVOICE_PAYMENT_SCHEMA } from "@/libs/db/schemas/invoice";

const paymentFilters: FilterOption[] = [
  { label: "All", value: "all" },
  { label: "Completed", value: "completed" },
  { label: "Pending", value: "pending" },
  { label: "Failed", value: "failed" }
];

export default function InvoicePaymentsScreen() {
  const router = useRouter();
  const { invoiceId } = useLocalSearchParams();

  // Fetch paginated payments belonging to the current invoice
  const { data, loading, hasMore, reset, fetchData, loadMore } = usePagination(
    (params) => getInvoicePayments(invoiceId as string),
  );

  useEffect(() => {
    fetchData();
  }, []);

  // Filter data To show
  const [selectedFilter, setSelectedFilter] = useState("all");
  const filteredData = useMemo(() => {
    if (selectedFilter === "all") return data;

    return data.filter(
      (invoice) => invoice.status === selectedFilter
    );
  }, [data, selectedFilter]);

  // Handle Setting Invoice Payment Status to Paid Manually
  const handleMarkAsPaid = () => {
    return
  }

  // Render Item
  const renderItem = useCallback(({ item }: { item: InvoicePayment }) => {
    return <PaymentRow item={item} />;
  }, []);

  // Render Header
  const renderHeader = () => {
    const paymentSummaryItems = [
      { label: "Invoice Amount", value: 890 },
      { label: "Amount Received", value: 800 },
    ];

    return (
      <View style={{}}>
        <View>
          <Text style={{ fontFamily: "RajdhaniBold", fontSize: 18, paddingHorizontal: 20, paddingVertical: 12, backgroundColor: gray[0] }}>Summary</Text>
          <View style={{gap: 8, backgroundColor: 'white', padding: 20}}>
            {paymentSummaryItems.map((each) => {
              const { label, value } = each;
              return (
                <View
                  key={label}
                  style={{flexDirection: 'row', alignItems: 'flex-start'}}
                >
                  <Text style={styles.titleTxt}>{label}</Text>
                  <Text style={styles.valueTxt}>{value}</Text>
                </View>
              );
            })}
            <View style={{flexDirection: 'row', alignItems: 'flex-start', borderBottomWidth: 1.5, borderTopWidth: 1.5,  borderStyle: 'dotted', paddingVertical: 6}}>
              <Text style={styles.titleTxt}>Balance Due</Text>
              <Text style={styles.valueTxt}>90</Text>
            </View>
            <View style={{flexDirection: 'row', alignItems: 'flex-start' }}>
              <Text style={styles.titleTxt}>Payment Status</Text>
              <Text style={styles.valueTxt}>partially paid</Text>
            </View>
          <View style={{alignItems: 'center', marginTop:12}}>
            <TextLink
              text="Mark As Paid"
              onPress={() => fetchTableColumnsInfo('invoice_payments')}
              size={18}
              color={blue[7]}
            />
          </View>
          </View>
        </View>
        <View style={styles.listHeader}>
          <HorizontalFilter
            options={paymentFilters}
            selectedValue={selectedFilter}
            onChange={setSelectedFilter}
          />
        </View>
      </View>
    )
  }

  // Render Footer
  const renderFooter = () => {
    return (
      <View style={styles.invoiceItemComponentContainer}>
        <NewPaymentComponent invoiceId={invoiceId as string} />
      </View>
    );
  };

  // Render Empty
  const renderEmpty = () => {
    return (
      <ListEmpty
        icon="money"
        title="No payment history found for this invoice yet."
        subtitle="Payments recorded against this invoice will appear here."
      />
    );
  };

  return (
    <>
      <SafeAreaView edges={["bottom", "left", "right"]} style={globalStyles.safeAreaView}>
        <View style={{ flex: 1 }}>
          <InvoiceHero />
          <FlatList
            data={data}
            keyExtractor={(item) => item.id}
            renderItem={renderItem}
            ItemSeparatorComponent={Separator}
            ListHeaderComponent={renderHeader}
            ListFooterComponent={renderFooter}
            ListEmptyComponent={!loading ? renderEmpty : null}
            contentContainerStyle={
              data.length <= 0 && { flex: 1, backgroundColor: 'white' }
            }
          />
        </View>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  section: {
    flex: 1,
    gap: 0,
    backgroundColor: "white",
  },
  sectionHeaderTxt: {
    fontFamily: "RajdhaniBold",
    fontSize: 20,
    letterSpacing: 0.5,
  },
  container: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: gray[1],
    backgroundColor: "white",
  },
  titleTxt: {
    flex: 1,
    fontSize: 15,
    color: gray[5]
  },
  valueTxt: {
    flex: 1,
    flexShrink: 1,
    textAlign: 'right',
    fontSize: 15,
  },
  metaContainer: {
    alignItems: "center",
    paddingBottom: 10,
    borderBottomWidth: 1.5,
    borderBottomColor: gray[1],
  },
  invoiceItemComponentContainer: {
    zIndex: 99,
    position: "absolute",
    bottom: 0,
    right: 0,
    margin: 20,
    padding: 12,
    borderRadius: 12,
    backgroundColor: rose[2],
  },
  listHeader: {
    gap: 6,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: gray[1],
    borderBottomWidth: 1,
    borderBottomColor: gray[1],
    backgroundColor: gray[0],
  },
});
