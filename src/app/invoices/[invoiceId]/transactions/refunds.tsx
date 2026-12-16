import ListEmpty from "@/components/flatlist/ListEmpty";
import ListFooter from "@/components/flatlist/ListFooter";
import HorizontalFilter, { FilterOption } from "@/components/HorizontalFilter";
import { gray } from "@/constants/color-palettes";
import { InvoiceHero } from "@/features/invoices/shared/components/InvoiceHero";
import { getInvoiceRefunds } from "@/features/invoices/services/sqlite/transactions/refund";
import usePagination from "@/hooks/usePagination";
import globalStyles from "@/styles/globalStyles";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from "react-native";

const refundFilters: FilterOption[] = [
  { label: "All", value: "all" },
  { label: "Completed", value: "completed" },
  { label: "Pending", value: "pending" },
  { label: "Failed", value: "failed" }
];

export default function InvoiceRefundsScreen() {
  const router = useRouter();
  const { invoiceId } = useLocalSearchParams();
  
  // Fetch paginated refunds belonging to the current invoice
  const { data, loading, hasMore, reset, fetchData, loadMore } = usePagination(
    (params) => getInvoiceRefunds(invoiceId as string),
  );

  // Filter data To show
  const [selectedFilter, setSelectedFilter] = useState("all");
  const filteredInvoices = useMemo(() => {
    if (selectedFilter === "all") return data;

    return data.filter(
      (invoice) => invoice.status === selectedFilter
    );
  }, [data, selectedFilter]);

  // Render Item
  const renderItem = ({ item }: { item: any }) => {
    return (
      <></>
    )
  }

  // Render Header Component
  const renderHeader = () => {
    return (
      <>
        <InvoiceHero/>
        <View style={styles.filterContainer}>
          <HorizontalFilter
            options={refundFilters}
            selectedValue={selectedFilter}
            onChange={setSelectedFilter}
          />
        </View>
      </>
    )
  }

  // Render Footer Component
  const renderFooter = useCallback(() => {
    if (data.length === 0) return null;

    if (loading) {
      return <ActivityIndicator />;
    }

    if (!hasMore) {
      return (
        <ListFooter
          text={`Showing ${data.length} ${data.length === 1 ? "item" : "items"}`}
        />
      );
    }

    return null;
  }, [data.length, loading, hasMore]);

  // Render Emtpy Component
  const renderEmpty = () => {
    if (!loading) {
      return (
        <ListEmpty
          icon="inbox"
          title={`No ${status} refunds yet.`}
          subtitle="Tap + in the top-right corner to create your first invoice."
        />
      );
    }

    return null;
  };
  return (
    <View>
      <View>
        <View style={{backgroundColor: "white", padding: 20}}>
          <View style={globalStyles.flex_items_center_spaced_between}>
            <Text>REF-01</Text>
            <Text>₹7,000</Text>
          </View>
          <View style={globalStyles.flex_items_center_spaced_between}>
            <Text>Bank Transfer</Text>
            <Text>24 Nov 2026  ·  09:30 AM</Text>
          </View>
        </View>
      </View>

      <FlatList
        data={filteredInvoices}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        ItemSeparatorComponent={ItemSeparator}
        ListHeaderComponent={renderHeader}
        ListFooterComponent={renderFooter}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={
          data.length <= 0 && { flex: 1, backgroundColor: "white" }
        }
        onEndReached={hasMore ? loadMore : undefined}
        onEndReachedThreshold={0.5}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  filterContainer: {
    gap: 6,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: gray[1],
    backgroundColor: gray[0],
  },
});
