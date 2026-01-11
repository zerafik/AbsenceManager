import React, { useState, useEffect } from "react";
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, ScrollView, Alert } from "react-native";
import { auth } from "../services/firebase";
import { getUserData } from "../services/authService";
import { useAuth } from "../context/AuthContext";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import Header from "../components/Header";
import Card from "../components/Card";
import { COLORS, SPACING, TYPOGRAPHY, BORDER_RADIUS, SHADOWS } from "../utils/theme";

export default function ProfileScreenV2({ navigation }) {
  const { logout, user } = useAuth();
  const [userData, setUserData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    try {
      const data = await getUserData();
      setUserData(data);
    } catch (error) {
      console.error("Erreur chargement profil:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      "Déconnexion",
      "Êtes-vous sûr ?",
      [
        { text: "Annuler", style: "cancel" },
        {
          text: "Déconnexion",
          style: "destructive",
          onPress: async () => {
            try {
              await logout();
            } catch (error) {
              Alert.alert("Erreur", "Erreur de déconnexion");
            }
          }
        }
      ]
    );
  };

  const getInitials = (email) => {
    return email ? email.charAt(0).toUpperCase() : "U";
  };

  const getRoleLabel = (role) => {
    const roles = {
      etudiant: "Étudiant",
      student: "Étudiant",
      prof: "Professeur",
      teacher: "Professeur",
      admin: "Administrateur"
    };
    return roles[role] || role;
  };

  if (isLoading) {
    return (
      <View style={styles.container}>
        <Header title="Profil" showBackButton={false} />
        <View style={styles.centerContent}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Header title="Profil" showBackButton={false} />

      {/* Avatar Section */}
      <View style={styles.profileHeader}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{getInitials(user?.email)}</Text>
        </View>
        <Text style={styles.name}>{userData?.name || "Utilisateur"}</Text>
        <Text style={styles.email}>{user?.email}</Text>
      </View>

      {/* Info Cards */}
      <View style={styles.cardsContainer}>
        <Card style={styles.infoCard}>
          <View style={styles.infoHeader}>
            <MaterialIcons name="person" size={20} color={COLORS.primary} />
            <Text style={styles.infoTitle}>Rôle</Text>
          </View>
          <Text style={styles.infoValue}>{getRoleLabel(userData?.role)}</Text>
        </Card>

        <Card style={styles.infoCard}>
          <View style={styles.infoHeader}>
            <MaterialIcons name="phone" size={20} color={COLORS.primary} />
            <Text style={styles.infoTitle}>Téléphone</Text>
          </View>
          <Text style={styles.infoValue}>{userData?.phoneNumber || "Non renseigné"}</Text>
        </Card>

        <Card style={styles.infoCard}>
          <View style={styles.infoHeader}>
            <MaterialIcons name="email" size={20} color={COLORS.primary} />
            <Text style={styles.infoTitle}>Email</Text>
          </View>
          <Text style={styles.infoValue}>{user?.email}</Text>
        </Card>

        <Card style={styles.infoCard}>
          <View style={styles.infoHeader}>
            <MaterialIcons name="verified" size={20} color={COLORS.success} />
            <Text style={styles.infoTitle}>Statut</Text>
          </View>
          <Text style={[styles.infoValue, { color: COLORS.success }]}>Actif</Text>
        </Card>
      </View>

      {/* Menu Section */}
      <View style={styles.menuSection}>
        <Text style={styles.sectionTitle}>Paramètres</Text>
        
        <TouchableOpacity 
          style={styles.menuItem}
          onPress={() => navigation.navigate('MonProfil')}
        >
          <MaterialIcons name="person-outline" size={20} color={COLORS.primary} />
          <Text style={styles.menuText}>Mon profil</Text>
          <MaterialIcons name="chevron-right" size={20} color={COLORS.textTertiary} />
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.menuItem}
          onPress={() => navigation.navigate('Parametres')}
        >
          <MaterialIcons name="settings" size={20} color={COLORS.primary} />
          <Text style={styles.menuText}>Paramètres</Text>
          <MaterialIcons name="chevron-right" size={20} color={COLORS.textTertiary} />
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.menuItem}
          onPress={() => navigation.navigate('APropos')}
        >
          <MaterialIcons name="info-outline" size={20} color={COLORS.primary} />
          <Text style={styles.menuText}>À propos</Text>
          <MaterialIcons name="chevron-right" size={20} color={COLORS.textTertiary} />
        </TouchableOpacity>
      </View>

      {/* Logout Button */}
      <TouchableOpacity 
        style={styles.logoutButton} 
        onPress={handleLogout}
      >
        <MaterialIcons name="logout" size={20} color={COLORS.white} />
        <Text style={styles.logoutText}>Se déconnecter</Text>
      </TouchableOpacity>

      <View style={{ height: SPACING.lg }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileHeader: {
    alignItems: 'center',
    paddingVertical: SPACING.xxl,
    paddingHorizontal: SPACING.md,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.lg,
    ...SHADOWS.md,
  },
  avatarText: {
    fontSize: 40,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  name: {
    ...TYPOGRAPHY.h3,
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  email: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.textSecondary,
  },
  cardsContainer: {
    paddingHorizontal: SPACING.md,
    marginBottom: SPACING.lg,
  },
  infoCard: {
    marginBottom: SPACING.md,
    paddingVertical: SPACING.lg,
  },
  infoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
    gap: SPACING.md,
  },
  infoTitle: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  infoValue: {
    ...TYPOGRAPHY.bodyMedium,
    fontWeight: '600',
    color: COLORS.text,
    marginLeft: 28,
  },
  menuSection: {
    marginHorizontal: SPACING.md,
    marginBottom: SPACING.lg,
  },
  sectionTitle: {
    ...TYPOGRAPHY.label,
    color: COLORS.textTertiary,
    marginBottom: SPACING.md,
    marginLeft: SPACING.md,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.md,
    marginBottom: SPACING.sm,
    gap: SPACING.md,
  },
  menuText: {
    flex: 1,
    ...TYPOGRAPHY.bodyMedium,
    color: COLORS.text,
    fontWeight: '500',
  },
  logoutButton: {
    marginHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.error,
    borderRadius: BORDER_RADIUS.md,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: SPACING.md,
    ...SHADOWS.md,
  },
  logoutText: {
    ...TYPOGRAPHY.bodyMedium,
    fontWeight: '600',
    color: COLORS.white,
  },
});
