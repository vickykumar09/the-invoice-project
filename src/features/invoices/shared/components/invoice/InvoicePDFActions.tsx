import { StyleSheet, Text, View } from 'react-native'
import globalStyles from '@/styles/globalStyles';
import ActionBtn from '@/components/ui/buttons/ActionBtn';
import { rose } from '@/constants/color-palettes';
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { useEffect, useState } from 'react';
import TextLink from '@/components/ui/TextLink';
import { generateInvoicePdf } from '@/features/invoices/invoice/utils/generator';

export default function InvoicePDFActions({
  invoiceId
} : {
  invoiceId: string
}) {  
  const [pdfUri, setPdfUri] = useState<string | null>(null);
  const [loadingPdf, setLoadingPdf] = useState(false);
  
  useEffect(() => {
    const handleGeneratePdf = async () => {
      try {
        setLoadingPdf(true);

        const uri = await generateInvoicePdf();

        setPdfUri(uri);
      } finally {
        setLoadingPdf(false);
      }
    };
    handleGeneratePdf();
  }, []);

  const handleShare = async () => {
    await Sharing.shareAsync(pdfUri as string);
  };

  const handlePrint = async () => {
    await Print.printAsync({ uri: pdfUri as string });
  };
  
  return (
    <View style={{gap: 20, alignItems: 'center'}}>
      <TextLink
        text='Share invoice'
        onPress={handleShare}
      />
      <ActionBtn
        variant="filled"
        iconName="download"
        btnLabel="Download Invoice"
        rippleColor={rose[1]}
        color={rose[7]}
        onPress={handlePrint}
      />
    </View>
  )
}

const styles = StyleSheet.create({
})