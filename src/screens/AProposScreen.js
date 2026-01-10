import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from "react-native";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";

export default function AProposScreen({ navigation }) {
  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <MaterialIcons name="arrow-back" size={24} color="#007AFF" />
        </TouchableOpacity>
        <Text style={styles.title}>À propos</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.logoSection}>
        <View style={styles.logo}>
          <MaterialIcons name="assignment" size={48} color="white" />
        </View>
        <Text style={styles.appName}>Absence Manager</Text>
        <Text style={styles.version}>Version 1.0.0</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>À propos de l'application</Text>
        <Text style={styles.description}>
          Absence Manager est une application de gestion des absences conçue pour faciliter le suivi des absences en milieu scolaire. Elle permet aux étudiants, professeurs et administrateurs de gérer efficacement les absences.
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Fonctionnalités</Text>
        <View style={styles.featureItem}>
          <MaterialIcons name="check-circle" size={20} color="#4CAF50" />
          <Text style={styles.featureText}>Déclaration d'absences</Text>
        </View>
        <View style={styles.featureItem}>
          <MaterialIcons name="check-circle" size={20} color="#4CAF50" />
          <Text style={styles.featureText}>Gestion des profils</Text>
        </View>
        <View style={styles.featureItem}>
          <MaterialIcons name="check-circle" size={20} color="#4CAF50" />
          <Text style={styles.featureText}>Contrôle d'accès basé sur les rôles</Text>
        </View>
        <View style={styles.featureItem}>
          <MaterialIcons name="check-circle" size={20} color="#4CAF50" />
          <Text style={styles.featureText}>Suivi et rapports</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Informations légales</Text>
        <View style={styles.legalItem}>
          <Text style={styles.legalLabel}>© 2026 Absence Manager</Text>
          <Text style={styles.legalText}>Tous droits réservés</Text>
        </View>
        <View style={styles.legalItem}>
          <Text style={styles.legalLabel}>Développé par</Text>
          <Text style={styles.legalText}>École Supérieure de Management Informatique</Text>
        </View>
      </View>

      <View style={styles.footerSection}>
        <Text style={styles.footerText}>Merci d'utiliser Absence Manager</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5"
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
  logoSection: {
    alignItems: "center",
    paddingVertical: 32,
    backgroundColor: "white",
    marginTop: 12,
    marginHorizontal: 12,
    borderRadius: 12
  },
  logo: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#007AFF",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16
  },
  appName: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 8
  },
  version: {
    fontSize: 14,
    color: "#999"
  },
  section: {
    marginTop: 12,
    marginHorizontal: 12,
    backgroundColor: "white",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#007AFF",
    marginBottom: 12
  },
  description: {
    fontSize: 14,
    color: "#666",
    lineHeight: 22
  },
  featureItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    paddingVertical: 8
  },
  featureText: {
    fontSize: 14,
    color: "#333",
    marginLeft: 12,
    fontWeight: "500"
  },
  legalItem: {
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0"
  },
  legalLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#999",
    marginBottom: 4
  },
  legalText: {
    fontSize: 14,
    color: "#333"
  },
  footerSection: {
    alignItems: "center",
    paddingVertical: 24,
    marginBottom: 20
  },
  footerText: {
    fontSize: 12,
    color: "#999",
    fontStyle: "italic"
  }
});
