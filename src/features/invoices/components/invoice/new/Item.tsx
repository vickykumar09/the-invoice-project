import { Alert, Modal, ScrollView, StyleSheet, Text, View } from "react-native";
import FormGuidelines from "@/components/common/FormGuidelines";
import ModalHeader from "@/components/headers/ModalHeader";
import { gray, orange, rose } from "@/constants/color-palettes";
import { itemFieldRenderer } from "@/features/catalog/constants/ItemFormRenderer";
import { InvoiceType } from "@/features/invoices/types/invoice";
import { InvoiceItem, InvoiceItemTax } from "@/features/invoices/types/item";
import { calculateInvoiceItemSummary } from "@/features/invoices/utils/calculators/invoiceItemSummary";
import Form from "@/form/Form";
import { FormController } from "@/form/types";
import { useModal } from "@/hooks/useModal";
import globalStyles from "@/styles/globalStyles";
import modalStyle from "@/styles/modalStyles";
import { confirmDiscard, showError, showSuccess } from "@/utils/alerts";
import { Feather } from "@expo/vector-icons";
import { INVOICE_ITEM_CORE_FIELDS, INVOICE_ITEM_DISCOUNT_FIELDS, INVOICE_ITEM_GUIDELINES, INVOICE_ITEM_TAX_FIELDS } from "../../../constants/form-fields/item";
import { INITIAL_INVOICE_ITEM_STATE } from "../../../constants/initial-states/invoice-item";
import IconBtn from "@/components/IconBtn";
import ActionBtn from "@/components/ui/buttons/ActionBtn";
import { insertInvoiceItem } from "@/features/invoices/services/sqlite/item";
import InvoiceItemSummary from "../view-only/ItemSummary";
import { validateForm } from "@/form/validators/form";
import { toInvoiceInsert } from "@/features/invoices/utils/mappers";
import { normalizeBooleanString } from "@/form/utils/normalize";

type Props = {
  invoice_id: string;
  invoice_type: InvoiceType;
  is_igst: boolean;
  onAddItem: (item: InvoiceItem) => void;
};

export default function InvoiceItemComponent({
  invoice_id,
  invoice_type,
  is_igst,
  onAddItem
}: Props) {
  const { visible, openModal, closeModal } = useModal();

  // Form Sections
  const formSections = [
    { title: "Item Details", fields: INVOICE_ITEM_CORE_FIELDS },
    { title: "Discount Details", fields: INVOICE_ITEM_DISCOUNT_FIELDS },
    ...(invoice_type === 'taxable'
      ? [{ title: "Tax Details", fields: INVOICE_ITEM_TAX_FIELDS }]
      : [])
  ];

  // Handle Invoice Item Addition
  const handleSubmit = async (
    data,
    setErrors
  ) => {
    if (!invoice_id) {
      Alert.alert("Addition failed", "Invoice ID is missing.");
      return;
    }
    console.log('data', data)

    const FIELDS = invoice_type === 'taxable'
      ? [...INVOICE_ITEM_CORE_FIELDS, ...INVOICE_ITEM_DISCOUNT_FIELDS, ...INVOICE_ITEM_TAX_FIELDS]
      : [...INVOICE_ITEM_CORE_FIELDS, ...INVOICE_ITEM_DISCOUNT_FIELDS]
    
    // 1. Validate form values
    const formErrors = validateForm<InvoiceItem>(data, FIELDS);
    if (Object.keys(formErrors).length > 0) {
      setErrors(formErrors);
      return;
    }

    // 2. Convert form values to database insert values
    const insertData = toInvoiceInsert(data);

    // 3. Send database-ready data to SQLite
    try {
      const res = await insertInvoiceItem(invoice_id, data)
      if (!res.success) {
        if (res.error.code === "VALIDATION_ERROR") {
          setErrors(res.error.fields ?? {});
        }

        Alert.alert(res.error.message);
        return;
      }

      showSuccess("Invoice Item Added successfully.", () => {
        onAddItem(data);
        closeModal();
      });
    } catch (e) {
      console.log(e);
      showError("Something went wrong. Please try again.");
    }  
  }

  // Render Footer
  const renderFooter = ({
    data,
    setErrors
  }: FormController<InvoiceItem>) => {
    // First convert the form values to db types with toInsert invoice before sending to calculator
    console.log('data', data)
    const summary = calculateInvoiceItemSummary(data);
    console.log("Invoice Item Summary", summary)

    return (
      <View style={styles.footerContainer}>
        <View style={styles.summaryContainer}>
          <Text style={{ fontFamily: "RajdhaniBold", fontSize: 20, letterSpacing: 0.5 }}>Summary</Text>
          <View style={{paddingHorizontal: 12 }}>
            <InvoiceItemSummary
              invoiceType={invoice_type}
              isIgst={is_igst}
              summary={summary}
            />
          </View>
        </View>
        <View style={[globalStyles.flex_items_center_spaced_between, {paddingHorizontal: 32, paddingVertical: 16, justifyContent: 'center'}]}>
          <ActionBtn
            size="medium"
            variant="filled"
            iconName="plus"
            btnLabel="ADD"
            rippleColor={rose[0]}
            color={rose[8]}
            onPress={() => handleSubmit(data, setErrors)}
          />
        </View>
      </View>
    );
  };

  return (
    <>
      <IconBtn
        icon={Feather}
        name="plus"
        size={28}
        color={rose[8]}
        onPress={openModal}
      />

      <Modal
        visible={visible}
        transparent
        statusBarTranslucent
        animationType="fade"
        onRequestClose={() => confirmDiscard(closeModal)}
      >
        <View style={modalStyle.overlay}>
          <View style={modalStyle.container}>
            <ModalHeader
              header="New Invoice Item"
              onPress={() => confirmDiscard(closeModal)}
            />
            <ScrollView
              overScrollMode="never"
              bounces={false}
              alwaysBounceVertical={false}
              showsVerticalScrollIndicator={false}
              style={{ backgroundColor: gray[0] }}
            >
              <View style={{backgroundColor: 'white', paddingHorizontal: 20, paddingTop: 12}}>
                <Text style={{padding: 12, borderRadius: 8, backgroundColor: orange[0], color: orange[7], textAlign: "center"}}>"This item will be added only to the current invoice and will not be saved to your catalog items."</Text>
              </View>
              <View style={{ gap: 12 }}>

                <Form<InvoiceItem & InvoiceItemTax>
                  initialData={INITIAL_INVOICE_ITEM_STATE}
                  sections={formSections}
                  fieldRenderer={itemFieldRenderer}
                  renderFooter={renderFooter}
                />
                <FormGuidelines
                  points={INVOICE_ITEM_GUIDELINES}
                />
              </View>
              <Text>"Discount applies to the entire item amount before GST, not per unit."</Text>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  itemTotalContainer: {
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: gray[2],
    backgroundColor: gray[0],
  },
  text: {
    fontSize: 18,
    fontFamily: "RajdhaniSemiBold",
  },
  titleTxt: {
    fontSize: 15,
    color: gray[6],
  },
  valueTxt: {
    fontSize: 16,
    fontFamily: "RajdhaniSemiBold",
  },
  footerContainer: {
    gap: 12,
  },
  summaryContainer: {
    gap: 16,
    padding: 20,
    backgroundColor: "white",
    borderBottomWidth: 1,
    borderBottomColor: gray[1]
  },
});

// onChangeText
//     ↓
// validateInput()
//     ↓
// update state

// onBlur
//     ↓
// validateField()
//     ↓
// set field error

// Submit
//     ↓
// validateInvoiceItem() - FrontEnd & BackEnd
//     ↓
// save item
