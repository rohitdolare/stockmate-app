import React from 'react';
import {StyleSheet, View} from 'react-native';
import {NavigationContainer} from '@react-navigation/native';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {DashboardScreen} from '../screens/DashboardScreen';
import {TradeScreen} from '../screens/TradeScreen';
import {FinanceScreen} from '../screens/FinanceScreen';
import {ItemsMasterScreen} from '../screens/ItemsMasterScreen';
import {PartiesNavigator} from './PartiesNavigator';
import {ReportsScreen} from '../screens/ReportsScreen';
import {COLORS} from '../theme';
import {
  IconGrid,
  IconTrade,
  IconWallet,
  IconBox,
  IconUsers,
  IconBarChart,
} from '../screens/components/Icons';

type RootTabs = {
  Home: undefined;
  Trade: undefined;
  Finance: undefined;
  Inventory: undefined;
  Parties: undefined;
  Reports: undefined;
};

const TABS: Record<
  string,
  {
    icon: (props: {color: string; focused: boolean}) => React.ReactElement;
    accent: string;
  }
> = {
  Home: {
    icon: ({color}) => <IconGrid color={color} size={21} />,
    accent: COLORS.primary,
  },
  Trade: {
    icon: ({color}) => <IconTrade color={color} size={21} />,
    accent: COLORS.success,
  },
  Finance: {
    icon: ({color}) => <IconWallet color={color} size={21} />,
    accent: COLORS.accent,
  },
  Inventory: {
    icon: ({color}) => <IconBox color={color} size={21} />,
    accent: COLORS.teal,
  },
  Parties: {
    icon: ({color}) => <IconUsers color={color} size={21} />,
    accent: COLORS.accent,
  },
  Reports: {
    icon: ({color}) => <IconBarChart color={color} size={21} />,
    accent: COLORS.purple,
  },
};

const Tab = createBottomTabNavigator<RootTabs>();

function TabIconWrapper({
  name,
  focused,
}: {
  name: string;
  focused: boolean;
}) {
  const meta = TABS[name];
  const color = focused ? meta.accent : COLORS.textMuted;
  return (
    <View style={tw.iconWrap}>
      {meta.icon({color, focused})}
      {focused && (
        <View style={[tw.activeDot, {backgroundColor: meta.accent}]} />
      )}
    </View>
  );
}

export function AppNavigator() {
  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={({route}) => ({
          headerShown: false,
          tabBarShowLabel: true,
          tabBarStyle: tw.tabBar,
          tabBarActiveTintColor: TABS[route.name]?.accent ?? COLORS.primary,
          tabBarInactiveTintColor: COLORS.textMuted,
          tabBarLabelStyle: tw.tabLabel,
          // eslint-disable-next-line react/no-unstable-nested-components
          tabBarIcon: ({focused}) => (
            <TabIconWrapper name={route.name} focused={focused} />
          ),
        })}>
        <Tab.Screen name="Home" component={DashboardScreen} />
        <Tab.Screen name="Trade" component={TradeScreen} />
        <Tab.Screen name="Finance" component={FinanceScreen} />
        <Tab.Screen name="Inventory" component={ItemsMasterScreen} />
        <Tab.Screen name="Parties" component={PartiesNavigator} />
        <Tab.Screen name="Reports" component={ReportsScreen} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}

const tw = StyleSheet.create({
  tabBar: {
    backgroundColor: 'rgba(13, 21, 40, 0.97)',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.07)',
    elevation: 20,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: -6},
    shadowOpacity: 0.4,
    shadowRadius: 16,
    height: 66,
    paddingBottom: 8,
    paddingTop: 6,
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 0.2,
    marginTop: 0,
  },
  iconWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  activeDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    marginTop: 3,
  },
});
