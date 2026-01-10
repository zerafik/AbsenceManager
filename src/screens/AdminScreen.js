import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Alert,
  StyleSheet,
  ActivityIndicator
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRole } from '../hooks/useRole';
import { getAllUsers, updateUserRole } from '../services/roleService';

export default function AdminScreen({ navigation }) {
  const { isAdmin } = useRole();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (isAdmin) {
      loadUsers();
    }
  }, [isAdmin]);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const allUsers = await getAllUsers();
      setUsers(allUsers);
    } catch (error) {
      Alert.alert('Erreur', 'Impossible de charger les utilisateurs');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      const allUsers = await getAllUsers();
      setUsers(allUsers);
    } finally {
      setRefreshing(false);
    }
  };

  const handleChangeRole = async (userId, currentRole, userName) => {
    Alert.alert(
      'Changer le rôle',
      `Sélectionner le nouveau rôle pour ${userName}:`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Étudiant',
          onPress: () => updateRole(userId, 'etudiant', currentRole)
        },
        {
          text: 'Professeur',
          onPress: () => updateRole(userId, 'prof', currentRole)
        },
        {
          text: 'Administrateur',
          onPress: () => updateRole(userId, 'admin', currentRole)
        },
      ]
    );
  };

  const updateRole = async (userId, newRole, currentRole) => {
    if (newRole === currentRole) return;

    try {
      await updateUserRole(userId, newRole);
      Alert.alert('Succès', `Rôle changé en ${newRole}`);
      loadUsers(); // Recharger la liste
    } catch (error) {
      Alert.alert('Erreur', error.message);
    }
  };

  if (!isAdmin) {
    return (
      <View style={styles.container}>
        <View style={styles.center}>
          <Ionicons name="lock-closed" size={64} color="#FF3B30" />
          <Text style={styles.errorText}>Accès réservé aux administrateurs</Text>
        </View>
      </View>
    );
  }

  if (loading) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  const getRoleColor = (role) => {
    switch (role) {
      case 'admin':
        return '#FF3B30';
      case 'prof':
        return '#007AFF';
      case 'etudiant':
        return '#34C759';
      default:
        return '#999';
    }
  };

  const renderUser = ({ item }) => (
    <View style={styles.userCard}>
      <View style={styles.userInfo}>
        <Text style={styles.userName}>{item.fullName || item.email}</Text>
        <Text style={styles.userEmail}>{item.email}</Text>
        {item.matricule && (
          <Text style={styles.userMatricule}>Matricule: {item.matricule}</Text>
        )}
      </View>
      <TouchableOpacity
        style={[styles.roleBadge, { backgroundColor: getRoleColor(item.role) }]}
        onPress={() => handleChangeRole(item.id, item.role, item.fullName || item.email)}
      >
        <Text style={styles.roleText}>{item.role}</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Gestion des utilisateurs</Text>
      <Text style={styles.subtitle}>Appuyez sur un rôle pour le modifier</Text>
      <FlatList
        data={users}
        renderItem={renderUser}
        keyExtractor={(item) => item.id}
        refreshing={refreshing}
        onRefresh={onRefresh}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="people" size={64} color="#ccc" />
            <Text style={styles.emptyText}>Aucun utilisateur</Text>
          </View>
        }
        contentContainerStyle={users.length === 0 && styles.emptyFlatList}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  center: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 5,
    paddingHorizontal: 20,
    paddingTop: 20,
    color: '#333',
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    paddingHorizontal: 20,
    paddingBottom: 15,
  },
  userCard: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 8,
    marginHorizontal: 20,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  userInfo: {
    flex: 1,
    marginRight: 10,
  },
  userName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  userMatricule: {
    fontSize: 12,
    color: '#999',
  },
  roleBadge: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  roleText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  errorText: {
    fontSize: 18,
    color: '#FF3B30',
    textAlign: 'center',
    marginTop: 20,
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: 100,
  },
  emptyFlatList: {
    flexGrow: 1,
  },
  emptyText: {
    textAlign: 'center',
    color: '#999',
    marginTop: 20,
    fontSize: 16,
  },
});
