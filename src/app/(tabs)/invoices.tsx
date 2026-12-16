import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import ItemSeparator from "@/components/flatlist/ItemSeparator";
import ListEmpty from "@/components/flatlist/ListEmpty";
import ListFooter from "@/components/flatlist/ListFooter";
import TabHeader from "@/components/headers/TabHeader";
import SearchModal from "@/components/SearchModal";
import { gray } from "@/constants/color-palettes";
import InvoiceTypeDialog from "@/features/invoices/shared/components/InvoiceTypeDialog";
import { InvoiceRow } from "@/features/invoices/invoice/components/Row";
import { getInvoices } from "@/features/invoices/services/sqlite/invoice";
import usePagination from "@/hooks/usePagination";
import globalStyles from "@/styles/globalStyles";
import { useRouter } from "expo-router";
import { InvoiceStatus } from "@/features/invoices/types/invoice";
import HorizontalFilter, { FilterOption } from "@/components/HorizontalFilter";

// Item type	All, Products, Services
// Availability	All, Active, Archived
// Tax	All, Taxable, Exempt

const invoiceFilters: FilterOption[] = [
  { label: "All", value: "all" },
  { label: "Draft", value: "draft" },
  { label: "Issued", value: "issued" },
  { label: "Cancelled", value: "cancelled" }
];

export default function InvoicesScreen() {
  const router = useRouter();
  const [visible, setVisible] = useState<boolean>(false);
  const [openSearch, setOpenSearch] = useState<boolean>(false);

  // Fetch paginated invoices
  const { data, loading, hasMore, reset, fetchData, loadMore } = usePagination(getInvoices);
  
  // Filter data to show
  const [status, setStatus] = useState("all");
  const filteredInvoices = useMemo(() => {
    if (status === "all") return data;

    return data.filter(
      (invoice) => invoice.status === status
    );
  }, [data, status]);

  // Render Item
  const renderItem = useCallback(({ item }: { item: any }) => {
    return <InvoiceRow item={item} />;
  }, []);

  // Render Header
  const renderHeader = () => {
    return (
      <>
        <View style={styles.header}>
          <View style={{ gap: 8 }}>
            <Text style={{ color: gray[9], fontSize: 16 }}>This Month</Text>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                gap: 16,
              }}
            >
              <View style={{ flex: 1 }}>
                <Text style={{ color: gray[4] }}>Revenue</Text>
                <Text style={{ fontWeight: 600, fontSize: 18 }}>
                  ₹20000000000000.00
                </Text>
              </View>
              <View
                style={{
                  backgroundColor: gray[4],
                  width: 2,
                  alignSelf: "stretch",
                }}
              ></View>
              <View style={{}}>
                <Text
                  style={{ textAlign: "right", fontSize: 14, color: gray[5] }}
                >
                  Invoices
                </Text>
                <Text
                  style={{ fontWeight: 600, textAlign: "right", fontSize: 18 }}
                >
                  8000
                </Text>
              </View>
            </View>
          </View>
          <Text>Draft invoices are saved only on this device. They are not uploaded to the cloud. If you clear app data or uninstall the app, your unsynced drafts will be permanently lost.</Text>
        </View>

        <View style={styles.listHeader}>
          <HorizontalFilter
            options={invoiceFilters}
            selectedValue={status}
            onChange={setStatus}
          />
        </View>
      </>
    );
  };

  // Render Footer
  const renderFooter = useCallback(() => {
    if (filteredInvoices.length === 0) return null;

    if (loading) return <ActivityIndicator />;

    if (!hasMore) {
      return (
        <ListFooter
          text={`Showing ${filteredInvoices.length} ${filteredInvoices.length === 1 ? "item" : "items"}`}
        />
      );
    }

    return null;
  }, [filteredInvoices.length, loading, hasMore]);

  // Render Empty
  const renderEmpty = () => {
    if (!loading) {
      return (
        <ListEmpty
          icon="inbox"
          title={`No ${status} invoices yet.`}
          subtitle="Tap + in the top-right corner to create your first invoice."
        />
      );
    }

    return null;
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Pending Amount
  // Overdue Invoices
  // This Month Revenue
  // Last Month Revenue

  // Fetch Recent Invoices
  // Initial Load

  return (
    <>
      <SafeAreaView
        edges={["left", "right"]}
        style={[globalStyles.safeAreaView]}
      >
        <TabHeader
          label="Invoices"
          onPress={() => setVisible(true)}
          onSearchPress={() => setOpenSearch(true)}
        />
        <FlatList
          data={filteredInvoices}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          ItemSeparatorComponent={ItemSeparator}
          ListHeaderComponent={renderHeader}
          ListFooterComponent={renderFooter}
          ListEmptyComponent={renderEmpty}
          contentContainerStyle={
            filteredInvoices.length <= 0 && { flex: 1, backgroundColor: "white" }
          }
          onEndReached={hasMore ? loadMore : undefined}
          onEndReachedThreshold={0.5}
        />

        {/* Search Modal */}
        <SearchModal
          entity="invoices"
          visible={openSearch}
          onClose={() => setOpenSearch(false)}
          keyExtractor={(item: any) => item.id}
          renderItem={renderItem}
          searchFn={getInvoices}
        />
      </SafeAreaView>

      <InvoiceTypeDialog
        visible={visible}
        onClose={() => setVisible(false)}
        hasGSTIN={false}
      />
    </>
  );
}

const styles = StyleSheet.create({
  header: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: gray[1],
    backgroundColor: "white",
  },
  labelTxt: {
    fontSize: 20,
    fontWeight: 600,
    color: gray[7],
  },
  countTxt: {
    fontSize: 16,
    color: gray[5],
  },
  listHeader: {
    gap: 6,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: gray[1],
    backgroundColor: gray[0],
  },
  listHeaderTxt: {
    fontSize: 18,
    fontWeight: 600,
  },
});
