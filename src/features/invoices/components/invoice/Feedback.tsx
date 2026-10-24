import { StyleSheet, Text, View } from 'react-native'
import { useState } from 'react'
import globalStyles from '@/styles/globalStyles'
import { FontAwesome, Ionicons } from '@expo/vector-icons'
import { gray } from '@/constants/color-palettes'

export default function InvoiceFeedback() {
  const [show, setShow] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Get Invoice Feedback
  const getFeedback = () => {
    if (feedback === null) {
      // Feedback exists
      console.log('getting feedback')
      setFeedback('gotFeedback')
      return
    }
    console.log('feedback')
    
  }

  return (
    <View>
      <View style={globalStyles.flex_items_center_spaced_between}>
        <Text style={{ fontSize: 16, fontWeight: 600 }}>
          Customer Feedback
        </Text>
        {show ?
          <FontAwesome
            name="eye-slash"
            size={18}
            color={gray[5]}
            onPress={() => setShow(false)}
          /> :
          <FontAwesome
            name="eye"
            size={18}
            color={gray[5]}
            onPress={() => {
              getFeedback()
              setShow(true);
            }}
          />
        }
      </View>

      <View style={globalStyles.flex_items_center}>
        <Ionicons
          name="chatbox-ellipses-outline"
          size={18}
          color={gray[4]}
          style={{ marginTop: 2 }}
        />
        {show ?
        <Text style={{color: gray[5], fontWeight: 400}}>
          {feedback ?? 'No Feedback Found '}
        </Text> :
        <Text style={{color: gray[5], fontWeight: 400}}>
          Click on the eye icon to view the customer feedback
        </Text>
        }
      </View>
    </View>
  )
}

const styles = StyleSheet.create({})