import React, { useState, useEffect } from 'react';
import {
  View,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  Alert,
  RefreshControl,
  Text,
  TextInput,
} from 'react-native';
import {
  collection,
  query,
  where,
  onSnapshot,
  deleteDoc,
  doc,
  orderBy,
} from 'firebase/firestore';
import { db } from '../services/firebase';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import Header from '../components/Header';
import Card from '../components/Card';
import EmptyState from '../components/EmptyState';
import { COLORS, SPACING, TYPOGRAPHY, BORDER_RADIUS } from '../utils/theme';

export default function DeclaredAbsencesScreenV2({ navigation }) {
  const { user } = useAuth();
  const [absences, setAbsences] = useState([]);
  const [filteredAbsences, setFilteredAbsences] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (!user) return;

    const absencesQuery = query(
      collection(db, 'absences'),
      where('createdBy', '==', user.email),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(
      absencesQuery,
      (snapshot) => {
        const absencesList = [];
        snapshot.forEach((doc) => {
          absencesList.push({ id: doc.id, ...doc.data() });
        });
        setAbsences(absencesList);
        setFilteredAbsences(absencesList);
        setLoading(false);
        setRefreshing(false);
      },
      (error) => {
        console.error('Erreur:', error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user]);

  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredAbsences(absences);
    } else {
      const filtered = absences.filter(
        (absence) =>
          absence.studentName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          absence.course?.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredAbsences(filtered);
    }
  }, [searchQuery, absences]);

  const handleDeleteAbsence = (absenceId) => {
    Alert.alert(
      'Supprimer',
      'Êtes-vous sûr ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteDoc(doc(db, 'absences', absenceId));
            } catch (error) {
              Alert.alert('Erreur', 'Impossible de supprimer');
            }
          }
        }
      ]
    );
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'justifié': return COLORS.success;
      case 'en attente': return COLORS.warning;
      case 'non justifié': return COLORS.error;
      default: return COLORS.textTertiary;
    }
  };

  const renderAbsence = ({ item }) => {
    // Déterminer le type de personne absente
    const personType = item.absencePersonType || item.absenceType || 'etudiant';
    const isProf = personType === 'prof' || personType === 'teacher';
    
    return (
    <Card
      onPress={() => navigation.navigate('EditAbsence', { absence: item })}
      style={styles.card}
    >
      <View style={styles.cardTop}>
        <View style={styles.titleSection}>
          <View style={[styles.statusIndicator, { backgroundColor: getStatusColor(item.status) }]} />
          <View style={{ flex: 1 }}>
            <Text style={styles.label}>
              {isProf ? 'Professeur:' : 'Étudiant:'}
            </Text>
            <Text style={styles.title}>{item.studentName}</Text>
            <Text style={styles.subtitle}>{item.course}</Text>
          </View>
        </View>
        
        <TouchableOpacity
          onPress={() => handleDeleteAbsence(item.id)}
          style={styles.iconButton}
        >
          <Ionicons name="trash-outline" size={18} color={COLORS.error} />
        </TouchableOpacity>
      </View>

      <View style={styles.details}>
        <View style={styles.detailRow}>
          <Ionicons name="calendar-outline" size={14} color={COLORS.textSecondary} />
          <Text style={styles.detailText}>{item.date}</Text>
        </View>

        {item.startTime && item.endTime && (
          <View style={styles.detailRow}>
            <Ionicons name="time-outline" size={14} color={COLORS.textSecondary} />
            <Text style={styles.detailText}>{item.startTime} - {item.endTime}</Text>
          </View>
        )}

        {item.reason && (
          <View style={styles.detailRow}>
            <Ionicons name="document-text-outline" size={14} color={COLORS.textSecondary} />
            <Text style={styles.detailText}>{item.reason}</Text>
          </View>
        )}
      </View>

      <View style={styles.footer}>
        <View style={[styles.badge, { backgroundColor: getStatusColor(item.status) + '20' }]}>
          <Text style={[styles.badgeText, { color: getStatusColor(item.status) }]}>
            {item.status.toUpperCase()}
          </Text>
        </View>
      </View>
    </Card>
    );
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <Header title="Absences déclarées" showBackButton={false} />
        <View style={styles.centerContent}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Header 
        title="Absences déclarées" 
        subtitle={`${absences.length} total`}
        showBackButton={false}
      />

      <View style={styles.searchBar}>
        <Ionicons name="search" size={16} color={COLORS.textSecondary} />
        <TextInput
          style={styles.searchInput}
          placeholder="Rechercher..."
          placeholderTextColor={COLORS.textTertiary}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery !== '' && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={16} color={COLORS.textSecondary} />
          </TouchableOpacity>
        )}
      </View>

      {filteredAbsences.length === 0 ? (
        <EmptyState
          icon="assignment-turned-in"
          title={searchQuery ? "Aucun résultat" : "Aucune absence déclarée"}
          description={searchQuery ? "Aucun résultat trouvé" : "Vous n'avez pas déclaré d'absences"}
        />
      ) : (
        <FlatList
          data={filteredAbsences}
          renderItem={renderAbsence}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => setRefreshing(true)}
              colors={[COLORS.primary]}
            />
          }
        />
      )}
    </View>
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
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: SPACING.md,
    marginVertical: SPACING.md,
    paddingHorizontal: SPACING.md,
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    height: 44,
  },
  searchInput: {
    flex: 1,
    marginHorizontal: SPACING.sm,
    ...TYPOGRAPHY.body,
    color: COLORS.text,
  },
  listContent: {
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.lg,
  },
  card: {
    marginBottom: SPACING.md,
    paddingVertical: SPACING.md,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  titleSection: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  statusIndicator: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: SPACING.md,
  },
  label: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textTertiary,
    marginBottom: SPACING.xs,
    fontWeight: '500',
  },
  title: {
    ...TYPOGRAPHY.bodyMedium,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  subtitle: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.textSecondary,
  },
  iconButton: {
    padding: SPACING.sm,
  },
  details: {
    gap: SPACING.sm,
    marginBottom: SPACING.md,
    paddingBottom: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  detailText: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.textSecondary,
  },
  footer: {
    flexDirection: 'row',
  },
  badge: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.sm,
  },
  badgeText: {
    ...TYPOGRAPHY.caption,
    fontWeight: '600',
  },
});
