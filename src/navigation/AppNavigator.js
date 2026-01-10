import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../services/firebase";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";

import LoginScreen from "../screens/LoginScreen";
import RegisterScreen from "../screens/RegisterScreen";
import AbsencesScreenV2 from "../screens/AbsencesScreenV2";
import AddAbsenceScreen from "../screens/AddAbsenceScreen";
import EditAbsenceScreen from "../screens/EditAbsenceScreen";
import ProfileScreenV2 from "../screens/ProfileScreenV2";
import MonProfilScreen from "../screens/MonProfilScreen";
import ParametresScreen from "../screens/ParametresScreen";
import AProposScreen from "../screens/AProposScreen";
import AdminScreen from "../screens/AdminScreen";
import DeclaredAbsencesScreenV2 from "../screens/DeclaredAbsencesScreenV2";
import { useRole } from "../hooks/useRole";

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Tab Navigator pour l'application principale
function HomeTabs() {
  const { isAdmin, canManageAbsences } = useRole();
  
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === "Absences") {
            iconName = focused ? "list" : "list";
          } else if (route.name === "Déclarées") {
            iconName = focused ? "assignment" : "assignment";
          } else if (route.name === "Ajouter") {
            iconName = focused ? "add-circle" : "add-circle-outline";
          } else if (route.name === "Admin") {
            iconName = focused ? "admin-panel-settings" : "admin-panel-settings";
          } else if (route.name === "Profil") {
            iconName = focused ? "person" : "person-outline";
          }

          return <MaterialIcons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: "#007AFF",
        tabBarInactiveTintColor: "gray",
        headerShown: true,
        headerStyle: {
          backgroundColor: "#007AFF"
        },
        headerTintColor: "white",
        headerTitleStyle: {
          fontWeight: "bold"
        }
      })}
    >
      <Tab.Screen
        name="Absences"
        component={AbsencesScreenV2}
        options={{ title: "Mes absences" }}
      />
      {canManageAbsences && (
        <>
          <Tab.Screen
            name="Déclarées"
            component={DeclaredAbsencesScreenV2}
            options={{ title: "Absences déclarées" }}
          />
          <Tab.Screen
            name="Ajouter"
            component={AddAbsenceScreen}
            options={{ title: "Déclarer" }}
          />
        </>
      )}
      {isAdmin && (
        <Tab.Screen
          name="Admin"
          component={AdminScreen}
          options={{ title: "Administration" }}
        />
      )}
      <Tab.Screen
        name="Profil"
        component={ProfileScreenV2}
        options={{ title: "Profil" }}
      />
    </Tab.Navigator>
  );
}

// Stack Navigator principal (authentification + app)
export default function AppNavigator() {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setIsLoading(false);
    });

    return unsub;
  }, []);

  if (isLoading) {
    return null; // Écran de chargement
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: {
            backgroundColor: "#007AFF"
          },
          headerTintColor: "white",
          headerTitleStyle: {
            fontWeight: "bold"
          }
        }}
      >
        {user ? (
          <>
            {/* App principale avec Tabs */}
            <Stack.Screen
              name="MainApp"
              component={HomeTabs}
              options={{ headerShown: false }}
            />
            {/* Écrans empilés par-dessus les Tabs */}
            <Stack.Screen
              name="EditAbsence"
              component={EditAbsenceScreen}
              options={{ title: "Modifier l'absence" }}
            />
            <Stack.Screen
              name="MonProfil"
              component={MonProfilScreen}
              options={{ title: "Mon profil", headerShown: false }}
            />
            <Stack.Screen
              name="Parametres"
              component={ParametresScreen}
              options={{ title: "Paramètres", headerShown: false }}
            />
            <Stack.Screen
              name="APropos"
              component={AProposScreen}
              options={{ title: "À propos", headerShown: false }}
            />
          </>
        ) : (
          <>
            {/* Écrans d'authentification */}
            <Stack.Screen
              name="Login"
              component={LoginScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="Register"
              component={RegisterScreen}
              options={{ title: "Inscription" }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}