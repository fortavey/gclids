import * as React from 'react';
import { createStaticNavigation } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import NordpolmorningHomePage from './src/nordpolmorning_screens/NordpolmorningHomePage';
import NordpolmorningMenuPage from './src/nordpolmorning_screens/NordpolmorningMenuPage';
import NordpolmorningBookingPage from './src/nordpolmorning_screens/NordpolmorningBookingPage';
import NordpolmorningContactsPage from './src/nordpolmorning_screens/NordpolmorningContactsPage';
import NordpolmorningBroadcastsPage from './src/nordpolmorning_screens/NordpolmorningBroadcastsPage';
import NordpolmorningSuccessPage from './src/nordpolmorning_screens/NordpolmorningSuccessPage'

const RootStack = createNativeStackNavigator({
    initialRouteName: 'NordpolmorningHomePage',
    screens: {
        NordpolmorningHomePage: {
            screen: NordpolmorningHomePage,
            options: {
                title: 'Главная',
                headerShown: false
            },
        },
        NordpolmorningMenuPage: {
            screen: NordpolmorningMenuPage,
            options: {
                title: 'Наше меню',
            },
        },
        NordpolmorningBookingPage: {
            screen: NordpolmorningBookingPage,
            options: {
                title: 'Резерв столика',
            },
        },
        NordpolmorningSuccessPage: {
            screen: NordpolmorningSuccessPage,
            options: {
                title: 'Заказ успешен!',
            },
        },
        NordpolmorningContactsPage: {
            screen: NordpolmorningContactsPage,
            options: {
                title: 'Наши контакты',
            },
        },
        NordpolmorningBroadcastsPage: {
            screen: NordpolmorningBroadcastsPage,
            options: {
                title: 'Трансляции',
            },
        },
    },
  });

const Navigation = createStaticNavigation(RootStack);

export default function App1() {
  return <Navigation />;
}