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
import { gray } from "@/constants/color-palettes";
import InvoiceTypeDialog from "@/features/invoices/shared/components/InvoiceTypeDialog";
import { InvoiceRow } from "@/features/invoices/invoice/components/Row";
import { getInvoices } from "@/features/invoices/services/sqlite/invoice";
import usePagination from "@/hooks/usePagination";
import globalStyles from "@/styles/globalStyles";
import { useRouter } from "expo-router";
import HorizontalFilter, { FilterOption } from "@/components/HorizontalFilter";
import { SortModal, SortOption, SortValue } from "@/components/modals/SortModal";
import { FilterGroup, FilterModal, FilterValues } from "@/components/modals/FilterModal";
import SearchModal from "@/components/modals/SearchModal";

// Item type	All, Products, Services
// Availability	All, Active, Archived
// Tax	All, Taxable, Exempt

type InvoiceSortField =
  | "invoice_date"
  | "invoice_number"
  | "total_amount"
  | "updated_at";

const sortOptions: SortOption<InvoiceSortField>[] = [
  { label: "Invoice date", value: "invoice_date" },
  { label: "Invoice number", value: "invoice_number" },
  { label: "Total amount", value: "total_amount" },
  { label: "Last updated", value: "updated_at" },
];



const invoiceFilters: FilterOption[] = [
  { label: "All", value: "all" },
  { label: "Draft", value: "draft" },
  { label: "Issued", value: "issued" },
  { label: "Cancelled", value: "cancelled" }
];

const invoiceFilterGroups: FilterGroup[] = [
  {
    key: "status",
    title: "Invoice Status",
    defaultValue: "all",
    options: [
      { label: "All", value: "all" },
      { label: "Draft", value: "draft" },
      { label: "Issued", value: "issued" },
      { label: "Cancelled", value: "cancelled" },
    ],
  },
  {
    key: "paymentStatus",
    title: "Payment Status",
    defaultValue: "all",
    options: [
      { label: "All", value: "all" },
      { label: "Unpaid", value: "unpaid" },
      { label: "Partially paid", value: "partially_paid" },
      { label: "Paid", value: "paid" },
    ],
  },
  {
    key: "invoiceType",
    title: "Invoice Type",
    defaultValue: "all",
    options: [
      { label: "All", value: "all" },
      { label: "Invoice", value: "none" },
      { label: "Tax invoice", value: "taxable" },
      { label: "Bill of supply", value: "exempt" },
    ],
  },
];

type ActiveModal = "filter" | "sort" | null;

export default function InvoicesScreen() {
  const router = useRouter();
  const [visible, setVisible] = useState<boolean>(false);
  const [openSearch, setOpenSearch] = useState<boolean>(false);

  // Fetch paginated invoices
  const { data, loading, hasMore, reset, fetchData, loadMore } = usePagination(getInvoices);

  const [activeModal, setActiveModal] = useState<ActiveModal>(null);

  const [sortValue, setSortValue] = useState<SortValue<InvoiceSortField>>({
    field: "updated_at",
    direction: "desc",
  });

  const [filters, setFilters] = useState<FilterValues>({
    status: "all",
    paymentStatus: "all",
    invoiceType: "all",
  });

  
  // Filter data to show
  const filteredInvoices = useMemo(() => {
    if (filters.status === "all") return data;

    return data.filter(
      (invoice) => invoice.status === filters.status
    );
  }, [data, filters]);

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
          <Text> Draft invoices are saved only on this device. They are not uploaded to the cloud. If you clear app data or uninstall the app, your unsynced drafts will be permanently lost.</Text>
        </View>

        <View style={{flexDirection: "row", gap: 8, paddingHorizontal: 20, paddingVertical: 14}}>
          <Text>Invoices</Text>
          <SortModal
            visible={activeModal === "sort"}
            options={sortOptions}
            selectedValue={sortValue}
            onApply={setSortValue}
            onOpen={() => setActiveModal("sort")}
            onClose={() => setActiveModal(null)}  
          />
          <FilterModal
            visible={activeModal === "filter"}
            groups={invoiceFilterGroups}
            selectedValues={filters}
            onApply={setFilters}
            onOpen={() => setActiveModal("filter")}
            onClose={() => setActiveModal(null)} 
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
          title={`No ${filters.status} invoices yet.`}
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
