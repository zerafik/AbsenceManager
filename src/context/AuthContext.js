import React, { createContext, useState, useContext, useEffect } from "react";
import { onAuthStateChanged, signOut as firebaseSignOut } from "firebase/auth";
import { doc, onSnapshot } from "firebase/firestore";
import { auth, db } from "../services/firebase";

// Création du contexte
const AuthContext = createContext();

// Hook personnalisé pour utiliser le contexte
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth doit être utilisé à l'intérieur d'AuthProvider");
  }
  return context;
};

// Provider du contexte
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [userData, setUserData] = useState(null); // Données Firestore (rôle, etc.)
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Écouter les changements d'état d'authentification
    const authUnsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);

        // Écouter les changements du document user dans Firestore
        const userDocRef = doc(db, "users", firebaseUser.uid);
        const firestoreUnsubscribe = onSnapshot(
          userDocRef,
          (docSnapshot) => {
            if (docSnapshot.exists()) {
              setUserData(docSnapshot.data());
            } else {
              // Document user non trouvé, définir rôle par défaut
              setUserData({ role: "etudiant", email: firebaseUser.email });
            }
            setLoading(false);
          },
          (error) => {
            // Ignorer l'erreur de permissions pendant la déconnexion
            if (error.code !== "permission-denied") {
              console.error("Erreur Firestore:", error);
            }
            setUserData({ role: "etudiant", email: firebaseUser.email });
            setLoading(false);
          }
        );

        return () => firestoreUnsubscribe();
      } else {
        setUser(null);
        setUserData(null);
        setLoading(false);
      }
    });

    return authUnsubscribe;
  }, []);

  const logout = async () => {
    try {
      await firebaseSignOut(auth);
      setUser(null);
      setUserData(null);
    } catch (error) {
      console.error("Erreur de déconnexion:", error);
      throw error;
    }
  };

  // Valeurs exposées par le contexte
  const value = {
    user,
    userData,
    loading,
    logout,
    isAuthenticated: !!user,
    isStudent: userData?.role === "etudiant",
    isProfessor: userData?.role === "prof",
    isAdmin: userData?.role === "admin",
    canManageAbsences: userData?.role && ["prof", "admin"].includes(userData.role),
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};