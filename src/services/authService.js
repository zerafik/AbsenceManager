import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "./firebase";

/**
 * Récupère le rôle de l'utilisateur connecté
 * @returns {Promise<string|null>} - "admin", "prof", "student" ou null
 */
export const getUserRole = async () => {
  const user = auth.currentUser;
  if (!user) return null;

  try {
    const userDoc = await getDoc(doc(db, "users", user.uid));
    return userDoc.exists() ? userDoc.data().role : null;
  } catch (error) {
    console.error("Erreur lors de la récupération du rôle:", error);
    return null;
  }
};

/**
 * Récupère les données complètes de l'utilisateur
 */
export const getUserData = async () => {
  const user = auth.currentUser;
  if (!user) return null;

  try {
    const userDoc = await getDoc(doc(db, "users", user.uid));
    return userDoc.exists() ? userDoc.data() : null;
  } catch (error) {
    console.error("Erreur lors de la récupération des données:", error);
    return null;
  }
};

/**
 * Vérifie si l'utilisateur a un rôle spécifique
 */
export const hasRole = async (requiredRole) => {
  const role = await getUserRole();
  return role === requiredRole;
};

/**
 * Récupère l'email de l'utilisateur connecté
 */
export const getCurrentUserEmail = () => {
  return auth.currentUser?.email || null;
};

/**
 * Récupère l'UID de l'utilisateur connecté
 */
export const getCurrentUserUID = () => {
  return auth.currentUser?.uid || null;
};
 
