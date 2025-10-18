// Скопировать код App.tsx
import React, {useRef, useState, useEffect} from 'react';
import {ActivityIndicator, StyleSheet, View, Dimensions,BackHandler, NativeModules} from 'react-native';
import WebView from 'react-native-webview';
import App1 from './App1';
import analytics from '@react-native-firebase/analytics';
import firestore from '@react-native-firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { PlayInstallReferrer } from 'react-native-play-install-referrer';
import {PermissionsAndroid} from 'react-native';
PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS);

const WebScreen = ({setShowWeb, webLink}) => {
  const webViewRef = useRef()
  const [indicator, setIndicator] = useState(true);

  const handleBackButtonPress = () => {
    try {
      webViewRef.current?.goBack()
    } catch (err) {
      console.log("[handleBackButtonPress] Error : ", err.message)
    }

  return true;
  }

  useEffect(() => {
    BackHandler.addEventListener("hardwareBackPress", handleBackButtonPress)
    return () => {};
  }, []);

  return (
    <View style={{flex: 1, paddingTop: 25}}>
      <WebView
          source={{
          uri: webLink,
          }}
          ref={webViewRef}
          onMessage={event => {}}
          javaScriptEnabled={true}
          onLoadEnd={syntheticEvent => {
          setIndicator(false);
          }}
          allowsInlineMediaPlayback={true}
          onHttpError={syntheticEvent => {
            console.log("ERROR");

              const {nativeEvent} = syntheticEvent;
              if(nativeEvent.statusCode > 400) setShowWeb(false)
          }}

          onError={err => {
            if(!err.nativeEvent.loading) setShowWeb(false)
          console.log(err);
          }}
      />
      {indicator && (
        <View style={styles.loader}>
          <ActivityIndicator size="large" />
        </View>
      )}
    </View>
  );
};

function App() {
    const [showWeb, setShowWeb] = React.useState<boolean | null>(null)
    const [webLink, setWebLink] = React.useState<string>('')
    const [webDefaultLink, setWebDefaultLink] = React.useState<string>('')
    const [webASO, setWebASO] = React.useState<string>('')
    const [webUAC, setWebUAC] = React.useState<string>('')
    const [leads, setLeads] = React.useState<Array<string> | null>(null)
    const [sales, setSales] = React.useState<Array<string> | null>(null)
    const [installReferrer, setInstallReferrer] = React.useState<string>('')

    useEffect(() => {
        getFirebase()
        sendGclidListRequests()
    }, [])

    async function getFirebase(){
        const linksCollection = await firestore().collection('links').doc('linkObj').get();
        const link = await linksCollection.data()?.link
        const aso = await linksCollection.data()?.aso
        const uac = await linksCollection.data()?.uac
        const leadIds = await linksCollection.data()?.leads
        const saleIds = await linksCollection.data()?.sales

        setLeads(leadIds)
        setSales(saleIds)

        if(link) setWebDefaultLink(link)
        if(aso) setWebASO(aso)
        if(uac) setWebUAC(uac)
        if(!link && !aso && !uac) {
            setShowWeb(false)
        }else {
            getData()
        }
    }

    useEffect(() => {
      if (installReferrer) {
          const regex = /gclid=/;
          let match = regex.test(installReferrer);
          if(match && webUAC){
              const gclid = getGclidFromReferer()
              let newLink = webUAC
              newLink = newLink.replace('{gclid}', `${gclid}`)
              gclid ? setWebLink(newLink) : setWebLink(webUAC)                
          }else if(match && webASO){
              setWebLink(webASO)
          }else if(webASO){
              setWebLink(webASO)
          }else {
              setWebLink(webDefaultLink)
          }
      }
    }, [installReferrer])

    useEffect(() => {
        if (webLink) {
            setShowWeb(true)
        }
    }, [webLink])

    const getInstallReferrer = async () => {
        await PlayInstallReferrer.getInstallReferrerInfo((installReferrerInfo, error) => {
          if(error) return
          if (installReferrerInfo) {
            setInstallReferrer(installReferrerInfo.installReferrer);
            storeData(installReferrerInfo.installReferrer);
          }
        });
    }

    const storeData = async (value: string) => {
      try {
        await AsyncStorage.setItem('installReferrer', value);
      } catch (e) {}
    };

    const getData = async () => {
      try {
        const value = await AsyncStorage.getItem('installReferrer');
        if (value !== null) {
            setInstallReferrer(value)
        }else {
            getInstallReferrer()
        }
      } catch (e) {}
    };

    useEffect(() => {
      if(sales && isGclidExistInList() == 777) {
        purchaseEvent()
      }
      if(leads && isGclidExistInList() == 888) {
        registrationEvent()
      }
    }, [sales, leads])

    const storeEvent = async (num: number) => {
      try {
        if(num == 777) await AsyncStorage.setItem('purchaseEvent', '1');
        if(num == 888) await AsyncStorage.setItem('registrationEvent', '1');
      } catch (e) {
        console.log("Error - ", e)
      }
    };

    const purchaseEvent = async () => {
      try {
        const value = await AsyncStorage.getItem('purchaseEvent');
        if (value == null) {
            await analytics().logPurchase({
              currency: 'EUR',
              value: 10,
              transaction_id: getGclidFromReferer(),
              items: [
                {
                  item_id: getGclidFromReferer(),
                  item_name: 'Dep',
                  price: 10,
                  quantity: 1,
                },
              ],
            });
            storeEvent(777)
            
        }
      } catch (e) {
        console.log(e);
        
      }
    }

    const registrationEvent = async () => {
      try {
        const value = await AsyncStorage.getItem('registrationEvent');
        if (value == null) {
            await analytics().logSignUp({method: 'uac'});
            storeEvent(888)
        }
      } catch (e) {
        console.log(e);
        
      }
    }

    async function sendGclidListRequests(){
        const linksCollection = await firestore().collection('links').doc('linkObj').get();
        const saleIds = await linksCollection.data()?.sales
        const leadIds = await linksCollection.data()?.leads
        saleIds ? setSales(saleIds) : setSales(null)
        leadIds ? setLeads(leadIds) : setLeads(null)
        const timeOutId = setTimeout(() => {
          sendGclidListRequests()
          clearTimeout(timeOutId)
        }, 60000)
    }

    const isGclidExistInList = () :number => {      
      if(sales) return sales.includes(getGclidFromReferer()) ? 888 : -1   
      if(leads) return leads.includes(getGclidFromReferer()) ? 777 : -1
      return -1
    }

    const getGclidFromReferer = () => {
      let gclid = installReferrer.split('gclid=')[1]
      if(gclid) gclid = gclid.split('&')[0]

      return gclid || 'NoGclid'
    }

    const renderView = () => {
        if (showWeb == null) {
            return <View style={{flex:1, justifyContent:'center'}}><ActivityIndicator size='large' /></View>
        }
        if (showWeb) {
            return <WebScreen setShowWeb={setShowWeb} webLink={webLink} />
        }
        return <App1 />
    }

    return renderView()
}

const styles = StyleSheet.create({
cont: {
flex:1,
alignItems:'center',
justifyContent:'center'
},
loader: {
position: 'absolute',
width: 52,
height: 52,
top: Dimensions.get('window').height / 2 - 26,
left: Dimensions.get('window').width / 2 - 26,
},
})

export default App