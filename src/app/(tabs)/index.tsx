import HomeHeader from "@/components/headers/HomeHeader";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button, StyleSheet, Text, View } from "react-native";
import { getDB } from "@/libs/db/database";
import { INVOICE_ITEM_SCHEMA, INVOICE_ITEM_TAX_SCHEMA, INVOICE_SCHEMA } from "@/libs/db/schemas/invoice";
import globalStyles from "@/styles/globalStyles";
import { createTable, fetchTableData, getTablesList, readDb } from "@/utils/system/storage";

export default function HomeScreen() {
  const handleClick = async () => {
    try {
      const db = await getDB();
      const res = db.runAsync(
        `
        UPDATE invoices
        SET
          invoice_number = 'INV-ACME10-202609-908909'
        WHERE id = '05909da1-1029-4060-9ee1-f1cf5ff2b1d6';
        `
      )
      console.log(res)
    } catch (error) {
      console.log(error)
    }
  }
  return (
    <>
      <SafeAreaView edges={["left", "right"]} style={globalStyles.safeAreaView}>
        <HomeHeader />
        <View style={styles.container}>
          <Button
            title="Click Me"
            // onPress={handleClick}
          />
          <Text>Edit src/app/index.tsx to edit this screen.</Text>
        </View>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
