import { useEffect, useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { ActivityIndicator, Alert, Button, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";

// Expo
import { Feather, FontAwesome } from "@expo/vector-icons";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";

// Components
import IconBtn from "@/components/IconBtn";
import TextLink from "@/components/ui/TextLink";
import ActionBtn from "@/components/ui/buttons/ActionBtn";

import { blue, gray, orange, red, rose } from "@/constants/color-palettes";
import InvoiceCustomer from "@/features/invoices/invoice-customer/components/Details";
import InvoiceInfo from "@/features/invoices/invoice/components/Info";
import InvoiceDiscount from "@/features/invoices/invoice-adjustments/components/create/Discount";
import InvoiceRoundOff from "@/features/invoices/invoice-adjustments/components/create/RoundOff";
import InvoiceItems from "@/features/invoices/shared/components/invoice/Items";
import InvoiceMeta from "@/features/invoices/components/invoice/view-only/Meta";
import InvoiceSummaryComponent from "@/features/invoices/invoice/components/Summary";
import InvoiceCustomerFormComponent from "@/features/invoices/invoice-customer/components/Create";
import InvoiceItemComponent from "@/features/invoices/invoice-item/components/Create";
import { InvoiceItemRow } from "@/features/invoices/invoice-item/components/Row";
import { INVOICE_TYPE_DETAILS } from "@/features/invoices/shared/constants/invoice-types";
import { getInvoiceCustomer } from "@/features/invoices/services/sqlite/customer";
import { deleteInvoice, getInvoice, issueInvoice } from "@/features/invoices/services/sqlite/invoice";
import { getInvoiceItems } from "@/features/invoices/services/sqlite/item";
import { InvoiceCustomerDisplay } from "@/features/invoices/types/customer";
import { Invoice } from "@/features/invoices/types/invoice";
import { InvoiceItem } from "@/features/invoices/invoice-item/types";
import { calculateInvoiceSummary } from "@/features/invoices/shared/utils/calculators/invoiceSummary";
import { mapInvoice } from "@/features/invoices/utils/mappers/invoice-mapper";
import globalStyles from "@/styles/globalStyles";
import { confirmDelete, showError, showSuccess } from "@/utils/alerts";
import InvoiceDetails from "@/features/invoices/invoice/components/Details";

// Check Invoice Id existence
// Check Invoice Status === 'draft'

// Draft invoice: Recalculate everything whenever the invoice changes.
// Issued invoice: Never recalculate; use the stored values.

/**
 * Where sync_queue might contain:
 *
 * id
 * entity_type (invoice, customer, etc.)
 * entity_id
 * operation (create, update, delete)
 * status (pending, syncing, failed)
 * retry_count
 * last_error
 * created_at
 * updated_at
 */

export default function InvoiceIssueScreen() {
  const router = useRouter();
  const { invoiceId } = useLocalSearchParams();
  const [view, setView] = useState<"review" | "items">("review");

  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [customer, setCustomer] = useState<InvoiceCustomerDisplay | null>(null);
  const [invoiceItems, setInvoiceItems] = useState<InvoiceItem[]>([]);

  const loadData = async () => {
    try {
      const [invoiceData, customerData, itemsData] = await Promise.all([
        getInvoice(invoiceId as string),
        getInvoiceCustomer(invoiceId as string),
        getInvoiceItems(invoiceId as string),
      ]);
      console.log(customerData);

      setInvoice(invoiceData);
      setCustomer(customerData);
      setInvoiceItems(itemsData);
      console.log(itemsData)
    } catch (error) {
      console.log(error);
    }
  };

  // Fetch & Set Invoice Data
  useEffect(() => {
    loadData();
  }, [invoiceId]);

  if (!invoice) {
    return <ActivityIndicator />;
  }

  // Destructure invoice data
  const { info, details, discount, roundoff, meta } = mapInvoice(invoice);

  // Invoice Summary
  const summary = calculateInvoiceSummary(invoiceItems, invoice);
  console.log('Invoice Summary', summary)

  // Handles adding a new invoice item to the current draft invoice.
  const handleAddInvoiceItem = (item: InvoiceItem) => {
    setInvoiceItems((prev) => [item, ...prev]);
  };

  // Handle Invoice Item Deletion
  const handleInvoiceItemDelete = (itemId: string) => {
    setInvoiceItems((prev) => prev.filter((item) => item.id !== itemId));
  };

  // Handles issuing the current draft invoice.
  const handleIssueInvoice = async () => {
    if (!invoiceId) {
      Alert.alert('Issue Failed!', 'Invoice ID is missing. Please try again.');
      return;
    }

    if(!customer) {
      Alert.alert("Issue Failed!", "Please add customer details before issuing the invoice.");
      return;
    }

    if (invoiceItems.length === 0) {
      Alert.alert("Issue Failed!", "Please add at least one item before issuing the invoice.");
      return;
    }

    try {
      const result = await issueInvoice(invoiceId as string, invoice);
      if (!result.success) {
        Alert.alert(result.error.message);
        return;
      }

      showSuccess(
        "Invoice issued successfully.", 
        () => router.replace(`/invoices/${result.data.id}`)
      );
    } catch (e) {
      console.log(e);
      showError("Something went wrong. Please try again.");
    }
  };

  // Handle deleting an invoice when in draft stage
  const handleDeleteInvoice = () => {
    const deleteFn = async () => {
      if (!invoiceId) {
        Alert.alert("Delete failed!", "Invoice ID is missing. Please try again.");
        return;
      }

      try {
        const result = await deleteInvoice(invoiceId as string);

        if (!result.success) {
          Alert.alert("Delete failed!", result.error?.message);
          return;
        }

        showSuccess("Invoice deleted successfully.", () => router.back());
      } catch (e) {
        console.log(e);
        showError("Something went wrong. Please try again.");
      }
    };

    confirmDelete("Invoice", deleteFn);
  };

  const handleShareInvoice = async() => {
    console.log('sharing invoice');
    return;
  } 

  const formData = customer
    ? (({ invoice_id, created_at, updated_at, bill_to_state, ship_to_state, ...data }) => data)(customer)
    : null;
  
  console.log('INVOICE', invoice)
  return (
    <>
      <Stack.Screen
        options={{
          headerTitle: `${INVOICE_TYPE_DETAILS[invoice?.invoice_type].title} (${invoice?.status})`,
        }}
      />
      <SafeAreaView edges={["bottom", "left", "right"]} style={globalStyles.safeAreaView}>
        {/* Screen View - Invoice Review */}
        {view === "review" && (
          <View style={[styles.section, { backgroundColor: gray[0] }]}>
            <ScrollView
              overScrollMode="never"
              bounces={false}
              alwaysBounceVertical={false}
              showsVerticalScrollIndicator={false}
            >
              <View style={{ flex: 1, gap: 12 }}>
                {/* Local-only draft warning */}
                <View style={[styles.container, {alignItems: 'center', backgroundColor: orange[0]}]}>
                  <View style={globalStyles.flex_items_center}>
                    <Feather name="info" size={17} color={orange[7]} style={{ marginTop: 2}}/>
                    <Text style={{ fontSize: 16, fontWeight: 600, color: orange[6] }}>Draft saved locally</Text>
                  </View>
                  <Text style={{color: orange[4], textAlign: 'center'}}>This draft is saved only on this device and isn't uploaded to the cloud. Clearing app data or uninstalling the app will permanently delete it.</Text>
                </View>

                {/* Invoice Info */}
                <View style={styles.container}>
                  <InvoiceInfo
                    data={info}
                  />
                </View>

                {/* Invoice Details */}
                <View style={styles.container}>
                  <InvoiceDetails
                    data={details}
                  />
                </View>

                {/* Invoice Customer */}
                <View style={[styles.container, { gap: 20 }]}>
                  <InvoiceCustomer
                    data={customer}
                  />
                  <InvoiceCustomerFormComponent
                    invoiceId={invoice.id}
                    initialData={formData}
                    onChange={loadData}
                  />
                </View>

                {/* Invoice Items */}
                <View style={[styles.container, globalStyles.flex_items_center_spaced_between]}>
                  <Text style={styles.sectionHeaderTxt}>Items ({invoiceItems.length})</Text>
                  <IconBtn
                    icon={Feather}
                    name="chevron-right"
                    size={24}
                    onPress={() => setView('items')}
                  />
                </View>

                {/* Invoice Adjustments */}
                <View style={[styles.container, { gap: 20 }]}>
                  <InvoiceDiscount
                    data={discount}
                    onChange={(key, value) => {
                      setInvoice(prev => {
                        if (!prev) return prev;
                        return { ...prev, [key]: value };
                      });
                    }}
                  />
                  <InvoiceRoundOff
                    data={roundoff}
                    onChange={(value) => {
                      setInvoice(prev => {
                        if (!prev) return prev;
                        return { ...prev, round_off_mode: value };
                      });
                    }}
                  />
                </View>

                {/* Invoice Summary */}
                <View style={styles.container}>
                  <InvoiceSummaryComponent
                    summary={summary}
                  />
                </View>

                {/* Btn - Generate Invoice */}
                <View style={{ alignItems: 'center', padding: 20, gap: 12 }}>
                  <ActionBtn
                    variant="filled"
                    iconName="file-plus"
                    btnLabel="Issue"
                    rippleColor={blue[1]}
                    color={blue[7]}
                    onPress={handleIssueInvoice}
                  />
                  <Text style={{ textAlign: "center", color: rose[4], paddingHorizontal: 8 }}>
                    Please review all invoice details carefully. Once issued, the invoice cannot be edited.
                  </Text>
                </View>

                {/* Invoice Metadata */}
                <View style={styles.container}>
                  <InvoiceMeta
                    id={invoiceId as string}
                    invoice_type={invoice?.invoice_type}
                    data={meta}
                  />
                </View>

                {/* Delete Invoice */}
                <View style={[globalStyles.flex_items_center_spaced_between, { padding: 20 }]}>
                  <ActionBtn
                    variant="filled"
                    size="medium"
                    iconName="trash"
                    btnLabel="Delete"
                    rippleColor={red[1]}
                    color={red[7]}
                    onPress={handleDeleteInvoice}
                  />
                  <ActionBtn
                    variant="filled"
                    size="medium"
                    iconName="file-plus"
                    btnLabel="Share as PDF"
                    rippleColor={blue[1]}
                    color={blue[7]}
                    onPress={handleShareInvoice}
                  />
                </View>
              </View>
            </ScrollView>
          </View>
        )}

        {/* Screen View - Invoice Items */}
        {view === "items" && (
          <View style={[styles.section]}>
            <InvoiceItems
              invoice_id={invoice.id}
              invoice_status={invoice.status}
              invoice_type={invoice.invoice_type}
              is_igst={invoice.is_igst}
              items={invoiceItems}
              onDeleteItem={(itemId) => handleInvoiceItemDelete(itemId)}
            />
            <View style={styles.invoiceItemComponentContainer}>
              <InvoiceItemComponent
                invoice_id={invoice?.id}
                invoice_type={invoice?.invoice_type}
                is_igst={invoice?.is_igst}
                onAddItem={(item) => handleAddInvoiceItem(item)}
              />
            </View>
            <Button
              title="Back to Review"
              onPress={() => setView("review")}
            />
          </View>
        )}
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  section: {
    flex: 1,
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
    fontSize: 15,
    color: gray[6],
  },
  valueTxt: {
    fontSize: 15,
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
});
