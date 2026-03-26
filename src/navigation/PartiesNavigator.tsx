import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {PartiesMasterScreen} from '../screens/PartiesMasterScreen';
import {PartyDetailScreen} from '../screens/PartyDetailScreen';
import type {Party} from '../models/entities';

export type PartiesStackParams = {
  PartiesList: undefined;
  PartyDetail: {party: Party};
};

const Stack = createNativeStackNavigator<PartiesStackParams>();

export function PartiesNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{headerShown: false, animation: 'slide_from_right'}}>
      <Stack.Screen name="PartiesList" component={PartiesMasterScreen} />
      <Stack.Screen name="PartyDetail" component={PartyDetailScreen} />
    </Stack.Navigator>
  );
}
