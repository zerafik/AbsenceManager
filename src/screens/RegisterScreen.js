import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  ScrollView
} from "react-native";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { auth, db } from "../services/firebase";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";

export default function RegisterScreen({ navigation }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [matricule, setMatricule] = useState("");
  const [role, setRole] = useState("etudiant"); // Rôle par défaut
  const [isLoading, setIsLoading] = useState(false);

  const handleRegister = async () => {
    // Validation
    if (!email.trim() || !password.trim() || !fullName.trim()) {
      Alert.alert("Erreur", "Veuillez remplir tous les champs obligatoires");
      return;
    }

    if (password.length < 6) {
      Alert.alert("Erreur", "Le mot de passe doit contenir au moins 6 caractères");
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert("Erreur", "Les mots de passe ne correspondent pas");
      return;
    }

    setIsLoading(true);

    try {
      // 1. Créer l'utilisateur dans Firebase Auth
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // 2. Créer le document user dans Firestore
      await setDoc(doc(db, "users", user.uid), {
        email: email,
        fullName: fullName.trim(),
        matricule: matricule.trim(),
        role: role, // 'etudiant', 'prof', ou 'admin'
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      Alert.alert(
        "Succès",
        `Compte ${role} créé avec succès !`,
        [{ text: "OK", onPress: () => navigation.goBack() }]
      );
    } catch (error) {
      if (error.code === "auth/email-already-in-use") {
        Alert.alert("Erreur", "Cet email est déjà utilisé");
      } else {
        Alert.alert("Erreur", error.message);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Créer un compte</Text>

        {/* Rôle (pour les tests) */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Rôle (pour test)</Text>
          <View style={styles.roleContainer}>
            {["etudiant", "prof", "admin"].map((roleOption) => (
              <TouchableOpacity
                key={roleOption}
                style={[
                  styles.roleButton,
                  role === roleOption && styles.roleButtonSelected
                ]}
                onPress={() => setRole(roleOption)}
                disabled={isLoading}
              >
                <Text
                  style={[
                    styles.roleText,
                    role === roleOption && styles.roleTextSelected
                  ]}
                >
                  {roleOption}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Nom complet */}
        <TextInput
          style={styles.input}
          placeholder="Nom complet *"
          value={fullName}
          onChangeText={setFullName}
          editable={!isLoading}
        />

        {/* Email */}
        <TextInput
          style={styles.input}
          placeholder="Email *"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          editable={!isLoading}
        />

        {/* Matricule (optionnel) */}
        <TextInput
          style={styles.input}
          placeholder="Matricule (optionnel)"
          value={matricule}
          onChangeText={setMatricule}
          editable={!isLoading}
        />

        {/* Mot de passe */}
        <TextInput
          style={styles.input}
          placeholder="Mot de passe (min. 6 caractères) *"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          editable={!isLoading}
        />

        {/* Confirmation mot de passe */}
        <TextInput
          style={styles.input}
          placeholder="Confirmer le mot de passe *"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          secureTextEntry
          editable={!isLoading}
        />

        {/* Bouton d'inscription */}
        <TouchableOpacity
          style={[styles.registerButton, isLoading && styles.buttonDisabled]}
          onPress={handleRegister}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text style={styles.registerButtonText}>
              S'inscrire en tant que {role}
            </Text>
          )}
        </TouchableOpacity>

        {/* Bouton retour */}
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
          disabled={isLoading}
        >
          <Text style={styles.backButtonText}>← Retour à la connexion</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  content: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 20,
    paddingTop: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 30,
    color: "#333",
  },
  formGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 8,
    color: "#333",
  },
  roleContainer: {
    flexDirection: "row",
    gap: 10,
  },
  roleButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    backgroundColor: "#f0f0f0",
    alignItems: "center",
  },
  roleButtonSelected: {
    backgroundColor: "#007AFF",
  },
  roleText: {
    fontSize: 14,
    color: "#666",
    fontWeight: "500",
  },
  roleTextSelected: {
    color: "white",
    fontWeight: "bold",
  },
  input: {
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 15,
    fontSize: 16,
    marginBottom: 15,
  },
  registerButton: {
    backgroundColor: "#34C759",
    padding: 16,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 10,
    marginBottom: 15,
  },
  buttonDisabled: {
    backgroundColor: "#ccc",
  },
  registerButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
  backButton: {
    padding: 16,
    alignItems: "center",
  },
  backButtonText: {
    color: "#007AFF",
    fontSize: 16,
  },
});
