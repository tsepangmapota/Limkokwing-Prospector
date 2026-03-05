import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Icon from 'react-native-vector-icons/MaterialIcons';

import HomeScreen from '../screens/HomeScreen';
import FacultyScreen from '../screens/FacultyScreen';
import CourseDetailScreen from '../screens/CourseDetailScreen';
import CareerQuizScreen from '../screens/CareerQuizScreen';

const Colors = {
  primary: '#2C3E50',
  accent: '#3498DB',
  surface: '#FFFFFF',
  text: '#2C3E50',
  textLight: '#7F8C8D',
  border: '#ECF0F1',
};

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

const screenOptions = {
  headerStyle: {
    backgroundColor: Colors.surface,
    elevation: 0,
    shadowOpacity: 0,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerTitleStyle: {
    color: Colors.text,
    fontSize: 18,
    fontWeight: '500',
  },
  headerTintColor: Colors.accent,
};

const HomeStack = () => (
  <Stack.Navigator screenOptions={screenOptions}>
    <Stack.Screen 
      name="Home" 
      component={HomeScreen} 
      options={{ headerShown: false }}
    />
    <Stack.Screen 
      name="Faculty" 
      component={FacultyScreen} 
      options={({ route }) => ({ 
        title: route.params?.faculty?.name || 'Faculty',
        headerBackTitle: 'Back'
      })}
    />
    <Stack.Screen 
      name="CourseDetail" 
      component={CourseDetailScreen} 
      options={{ title: 'Course Details' }}
    />
  </Stack.Navigator>
);

const QuizStack = () => (
  <Stack.Navigator screenOptions={screenOptions}>
    <Stack.Screen 
      name="CareerQuiz" 
      component={CareerQuizScreen} 
      options={{ title: 'Career Guide Quiz' }}
    />
    <Stack.Screen 
      name="Faculty" 
      component={FacultyScreen} 
      options={({ route }) => ({ 
        title: route.params?.faculty?.name || 'Faculty',
        headerBackTitle: 'Back'
      })}
    />
  </Stack.Navigator>
);

const AppNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;
          if (route.name === 'HomeTab') {
            iconName = 'home';
          } else if (route.name === 'QuizTab') {
            iconName = 'help-outline';
          }
          return <Icon name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: Colors.accent,
        tabBarInactiveTintColor: Colors.textLight,
        tabBarStyle: {
          backgroundColor: Colors.surface,
          borderTopWidth: 1,
          borderTopColor: Colors.border,
          elevation: 0,
          height: 60,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '400',
        },
      })}
    >
      <Tab.Screen 
        name="HomeTab" 
        component={HomeStack} 
        options={{ 
          headerShown: false, 
          title: 'Home',
        }}
      />
      <Tab.Screen 
        name="QuizTab" 
        component={QuizStack} 
        options={{ 
          headerShown: false, 
          title: 'Career Quiz',
        }}
      />
    </Tab.Navigator>
  );
};

export default AppNavigator;