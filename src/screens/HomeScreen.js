import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ImageBackground,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { universityData } from '../data/universityData';

const Colors = {
  primary: '#2C3E50',
  accent: '#3498DB',
  background: '#F8FAFC',
  surface: '#FFFFFF',
  text: '#2C3E50',
  textLight: '#7F8C8D',
  border: '#ECF0F1',
};

const HomeScreen = ({ navigation }) => {
  const faculties = universityData.faculties;

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <ImageBackground
        source={{ uri: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=1200' }}
        style={styles.header}
        resizeMode="cover"
      >
        <View style={styles.overlay}>
          <Text style={styles.headerTitle}>Limkokwing University</Text>
          <Text style={styles.headerSubtitle}>Prospectus 2026</Text>
        </View>
      </ImageBackground>

      <View style={styles.content}>
        <TouchableOpacity
          style={styles.quizButton}
          onPress={() => navigation.navigate('QuizTab')}
          activeOpacity={0.8}
        >
          <Icon name="school" size={24} color={Colors.surface} />
          <Text style={styles.quizButtonText}>Find Your Perfect Course</Text>
          <Icon name="arrow-forward" size={20} color={Colors.surface} />
        </TouchableOpacity>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Faculties & Programs</Text>
          <Text style={styles.sectionSubtitle}>Explore our academic offerings</Text>
        </View>

        {faculties.map((faculty) => (
          <TouchableOpacity
            key={faculty.id}
            style={styles.facultyCard}
            onPress={() => navigation.navigate('Faculty', { faculty })}
            activeOpacity={0.7}
          >
            <View style={styles.facultyIconContainer}>
              <Icon name={faculty.icon} size={28} color={Colors.accent} />
            </View>
            <View style={styles.facultyInfo}>
              <Text style={styles.facultyName}>{faculty.name}</Text>
              <Text style={styles.facultyCount}>{faculty.courses.length} Programs</Text>
            </View>
            <Icon name="chevron-right" size={24} color={Colors.textLight} />
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    height: 240,
    justifyContent: 'flex-end',
  },
  overlay: {
    backgroundColor: 'rgba(44, 62, 80, 0.85)',
    padding: 24,
    paddingBottom: 32,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: '300',
    color: Colors.surface,
    letterSpacing: 1,
  },
  headerSubtitle: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 4,
    fontWeight: '300',
    letterSpacing: 0.5,
  },
  content: {
    padding: 20,
  },
  quizButton: {
    backgroundColor: Colors.accent,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 18,
    borderRadius: 12,
    marginBottom: 28,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  quizButtonText: {
    color: Colors.surface,
    fontSize: 16,
    fontWeight: '500',
    flex: 1,
    marginLeft: 12,
  },
  sectionHeader: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: '400',
    color: Colors.text,
    letterSpacing: 0.5,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: Colors.textLight,
    marginTop: 4,
    fontWeight: '300',
  },
  facultyCard: {
    backgroundColor: Colors.surface,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  facultyIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: 'rgba(52, 152, 219, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  facultyInfo: {
    flex: 1,
  },
  facultyName: {
    fontSize: 16,
    fontWeight: '500',
    color: Colors.text,
    marginBottom: 4,
  },
  facultyCount: {
    fontSize: 13,
    color: Colors.textLight,
    fontWeight: '300',
  },
});

export default HomeScreen;