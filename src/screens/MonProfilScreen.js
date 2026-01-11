import React, { useState, useEffect } from "react";
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, ScrollView } from "react-native";
import { useAuth } from "../context/AuthContext";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";

export default function MonProfilScreen({ navigation }) {
  const { user, userData } = useAuth();
  const [isLoading, setIsLoading] = useState(false);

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

  const formatDate = (dateValue) => {
    if (!dateValue) return "Non spécifié";
    
    try {
      // Si c'est un timestamp Firestore (objet avec toDate)
      if (dateValue?.toDate && typeof dateValue.toDate === 'function') {
        return dateValue.toDate().toLocaleDateString("fr-FR");
      }
      // Si c'est une string
      if (typeof dateValue === 'string') {
        return new Date(dateValue).toLocaleDateString("fr-FR");
      }
      // Si c'est un nombre (milliseconds)
      if (typeof dateValue === 'number') {
        return new Date(dateValue).toLocaleDateString("fr-FR");
      }
      return "Non spécifié";
    } catch (error) {
      console.log('Erreur formatage date:', error);
      return "Non spécifié";
    }
  };

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <MaterialIcons name="arrow-back" size={24} color="#007AFF" />
        </TouchableOpacity>
        <Text style={styles.title}>Mon profil</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.profileSection}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{getInitials(user?.email)}</Text>
        </View>
        <Text style={styles.name}>{userData?.name || "Utilisateur"}</Text>
        <Text style={styles.email}>{user?.email}</Text>
      </View>

      <View style={styles.infoSection}>
        <View style={styles.infoItem}>
          <Text style={styles.infoLabel}>Nom complet</Text>
          <Text style={styles.infoValue}>{userData?.name || "Non spécifié"}</Text>
        </View>

        <View style={styles.infoItem}>
          <Text style={styles.infoLabel}>Rôle</Text>
          <Text style={styles.infoValue}>{getRoleLabel(userData?.role)}</Text>
        </View>

        <View style={styles.infoItem}>
          <Text style={styles.infoLabel}>Email</Text>
          <Text style={styles.infoValue}>{user?.email}</Text>
        </View>

        <View style={styles.infoItem}>
          <Text style={styles.infoLabel}>Téléphone</Text>
          <Text style={styles.infoValue}>{userData?.phoneNumber || "Non renseigné"}</Text>
        </View>

        <View style={styles.infoItem}>
          <Text style={styles.infoLabel}>Connexion active</Text>
          <Text style={[styles.infoValue, { color: "#4CAF50" }]}>Oui</Text>
        </View>

        {userData?.createdAt && (
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Compte créé</Text>
            <Text style={styles.infoValue}>
              {formatDate(userData.createdAt)}
            </Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5"
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center"
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "white",
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0"
  },
  backButton: {
    padding: 8
  },
  title: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333"
  },
  profileSection: {
    alignItems: "center",
    paddingVertical: 24,
    backgroundColor: "white",
    marginTop: 12,
    marginHorizontal: 12,
    borderRadius: 12
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#007AFF",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12
  },
  avatarText: {
    fontSize: 32,
    fontWeight: "bold",
    color: "white"
  },
  name: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
    marginBottom: 4
  },
  email: {
    fontSize: 14,
    color: "#666"
  },
  infoSection: {
    marginTop: 12,
    marginHorizontal: 12,
    backgroundColor: "white",
    borderRadius: 12,
    padding: 16
  },
  infoItem: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0"
  },
  infoLabel: {
    fontSize: 12,
    color: "#999",
    marginBottom: 4,
    fontWeight: "500"
  },
  infoValue: {
    fontSize: 16,
    color: "#333",
    fontWeight: "500"
  }
});
