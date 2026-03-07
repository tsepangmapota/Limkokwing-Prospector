import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Dimensions,
  StatusBar,
  Animated,
  Platform,
  ScrollView,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { LinearGradient } from 'expo-linear-gradient';
import CourseCard from '../components/CourseCard';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width, height } = Dimensions.get('window');

// Enhanced color palette with gradients
const Colors = {
  primary: '#0A1929',
  primaryLight: '#1E2F4A',
  accent: '#2563EB',
  accentLight: '#3B82F6',
  accentGradient: ['#2563EB', '#1E40AF'],
  secondary: '#7C3AED',
  secondaryLight: '#8B5CF6',
  background: '#F8FAFC',
  surface: '#FFFFFF',
  surfaceVariant: '#F1F5F9',
  surfaceElevated: '#FFFFFF',
  text: '#0B1E33',
  textSecondary: '#334155',
  textLight: '#64748B',
  textMuted: '#94A3B8',
  border: '#E2E8F0',
  borderLight: '#F1F5F9',
  success: '#10B981',
  warning: '#F59E0B',
  error: '#EF4444',
  rating: '#FBBF24',
  cardShadow: '#000000',
  overlay: 'rgba(0, 0, 0, 0.4)',
  shimmer: ['#E2E8F0', '#F1F5F9', '#E2E8F0'],
};

const FacultyScreen = ({ route, navigation }) => {
  
  const { faculty } = route.params || {};
  const [courses, setCourses] = useState(faculty?.courses || []);
  const [sortBy, setSortBy] = useState('default');
  const [showSortOptions, setShowSortOptions] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [showFilterModal, setShowFilterModal] = useState(false);
  
  // Animation values
  const headerOpacity = useRef(new Animated.Value(0)).current;
  const headerTranslateY = useRef(new Animated.Value(-50)).current;
  const statsScale = useRef(new Animated.Value(0.9)).current;
  const sortOptionsHeight = useRef(new Animated.Value(0)).current;
  const fabScale = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Hide the default header
    navigation.setOptions({
      headerShown: false,
    });
    
    if (faculty) {
      loadRatings();
      animateHeader();
    }
  }, [faculty, navigation]);

  useEffect(() => {
    if (courses.length > 0) {
      sortCourses();
    }
  }, [sortBy, selectedFilter]);

  const animateHeader = () => {
    Animated.parallel([
      Animated.timing(headerOpacity, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(headerTranslateY, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.spring(statsScale, {
        toValue: 1,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();

    Animated.spring(fabScale, {
      toValue: 1,
      friction: 6,
      tension: 50,
      delay: 500,
      useNativeDriver: true,
    }).start();
  };

  const toggleSortOptions = () => {
    setShowSortOptions(!showSortOptions);
    Animated.timing(sortOptionsHeight, {
      toValue: showSortOptions ? 0 : 140,
      duration: 300,
      useNativeDriver: false,
    }).start();
  };

  const loadRatings = async () => {
    setIsLoading(true);
    try {
      const savedRatings = await AsyncStorage.getItem('courseRatings');
      if (savedRatings && faculty) {
        const ratings = JSON.parse(savedRatings);
        const updatedCourses = faculty.courses.map(course => ({
          ...course,
          rating: ratings[course.id] || 0
        }));
        setCourses(updatedCourses);
      }
    } catch (error) {
      console.error('Error loading ratings:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const sortCourses = () => {
    let filtered = [...courses];
    
    // Apply filter
    if (selectedFilter !== 'all') {
      if (selectedFilter === 'rated') {
        filtered = filtered.filter(c => c.rating > 0);
      } else if (selectedFilter === 'degree') {
        filtered = filtered.filter(c => c.name.includes('Degree'));
      } else if (selectedFilter === 'diploma') {
        filtered = filtered.filter(c => c.name.includes('Diploma'));
      }
    }
    
    // Apply sort
    switch(sortBy) {
      case 'rating':
        filtered.sort((a, b) => b.rating - a.rating);
        break;
      case 'name':
        filtered.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'duration':
        filtered.sort((a, b) => {
          const durationA = parseInt(a.duration) || 0;
          const durationB = parseInt(b.duration) || 0;
          return durationB - durationA;
        });
        break;
      default:
        if (faculty) {
          filtered = filtered.map(course => ({
            ...course,
            rating: courses.find(c => c.id === course.id)?.rating || 0
          }));
        }
    }
    
    setCourses(filtered);
  };

  const handleCoursePress = (course) => {
    navigation.navigate('CourseDetail', { 
      course: { ...course, facultyId: faculty?.id }
    });
  };

  const getAverageRating = () => {
    if (courses.length === 0) return '0.0';
    const total = courses.reduce((sum, course) => sum + (course.rating || 0), 0);
    return (total / courses.length).toFixed(1);
  };

  const getTopRatedCount = () => {
    return courses.filter(c => (c.rating || 0) >= 4).length;
  };

  const FilterChip = ({ label, value, icon }) => (
    <TouchableOpacity
      style={[
        styles.filterChip,
        selectedFilter === value && styles.filterChipActive
      ]}
      onPress={() => setSelectedFilter(value)}
      activeOpacity={0.7}
    >
      <Icon 
        name={icon} 
        size={16} 
        color={selectedFilter === value ? Colors.surface : Colors.textLight} 
      />
      <Text style={[
        styles.filterChipText,
        selectedFilter === value && styles.filterChipTextActive
      ]}>
        {label}
      </Text>
    </TouchableOpacity>
  );

  const SortButton = ({ title, value, icon }) => (
    <TouchableOpacity
      style={[
        styles.sortOption,
        sortBy === value && styles.sortOptionActive
      ]}
      onPress={() => {
        setSortBy(value);
        setShowSortOptions(false);
      }}
      activeOpacity={0.7}
    >
      <View style={styles.sortOptionLeft}>
        <Icon 
          name={icon} 
          size={20} 
          color={sortBy === value ? Colors.accent : Colors.textLight} 
        />
        <Text style={[
          styles.sortOptionText,
          sortBy === value && styles.sortOptionTextActive
        ]}>
          {title}
        </Text>
      </View>
      {sortBy === value && (
        <View style={styles.sortOptionCheck}>
          <Icon name="check" size={18} color={Colors.surface} />
        </View>
      )}
    </TouchableOpacity>
  );

  const StatCard = ({ value, label, icon, gradient }) => (
    <LinearGradient
      colors={gradient || ['transparent', 'transparent']}
      style={styles.statCard}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
    >
      <View style={styles.statIconContainer}>
        <Icon name={icon} size={20} color={Colors.accent} />
      </View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </LinearGradient>
  );

  const HeaderShimmer = () => (
    <View style={styles.shimmerContainer}>
      <View style={styles.shimmerCircle} />
      <View style={styles.shimmerTextContainer}>
        <View style={styles.shimmerTitle} />
        <View style={styles.shimmerSubtitle} />
      </View>
    </View>
  );

  if (!faculty) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Icon name="error-outline" size={60} color={Colors.textLight} />
          <Text style={styles.errorText}>Faculty data not available</Text>
          <TouchableOpacity 
            style={styles.errorButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.errorButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.primary} />
      
      {/* Custom Header */}
      <LinearGradient
        colors={[Colors.primary, Colors.primaryLight]}
        style={styles.headerGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.headerContent}>
          <TouchableOpacity 
            onPress={() => navigation.goBack()}
            style={styles.backButton}
            activeOpacity={0.7}
          >
            <Icon name="arrow-back" size={24} color={Colors.surface} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Faculty Programs</Text>
          <TouchableOpacity 
            style={styles.headerRightButton}
            onPress={() => setShowFilterModal(true)}
            activeOpacity={0.7}
          >
            <Icon name="filter-list" size={24} color={Colors.surface} />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <ScrollView 
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        {/* Faculty Info Card */}
        <Animated.View 
          style={[
            styles.facultyCard,
            {
              opacity: headerOpacity,
              transform: [{ translateY: headerTranslateY }]
            }
          ]}
        >
          <View style={styles.facultyIconWrapper}>
            <LinearGradient
              colors={Colors.accentGradient}
              style={styles.facultyIconGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Icon name={faculty.icon || 'school'} size={32} color={Colors.surface} />
            </LinearGradient>
          </View>
          
          <View style={styles.facultyInfo}>
            <Text style={styles.facultyName}>{faculty.name}</Text>
            <View style={styles.facultyMetaRow}>
              <Icon name="menu-book" size={16} color={Colors.textLight} />
              <Text style={styles.facultyMetaText}>
                {courses.length} Programs • {getTopRatedCount()} Top Rated
              </Text>
            </View>
          </View>
        </Animated.View>

        {/* Stats Grid */}
        <Animated.View 
          style={[
            styles.statsGrid,
            { transform: [{ scale: statsScale }] }
          ]}
        >
          <StatCard 
            value={courses.length}
            label="Programs"
            icon="school"
            gradient={['rgba(37, 99, 235, 0.1)', 'transparent']}
          />
          <StatCard 
            value={getAverageRating()}
            label="Avg Rating"
            icon="star"
            gradient={['rgba(245, 158, 11, 0.1)', 'transparent']}
          />
          <StatCard 
            value={getTopRatedCount()}
            label="Top Rated"
            icon="emoji-events"
            gradient={['rgba(16, 185, 129, 0.1)', 'transparent']}
          />
          <StatCard 
            value={courses.filter(c => c.duration).length}
            label="With Duration"
            icon="schedule"
            gradient={['rgba(139, 92, 246, 0.1)', 'transparent']}
          />
        </Animated.View>

        {/* Filter Chips */}
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          style={styles.filterChipsContainer}
          contentContainerStyle={styles.filterChipsContent}
        >
          <FilterChip label="All" value="all" icon="apps" />
          <FilterChip label="Rated" value="rated" icon="star" />
          <FilterChip label="Degree" value="degree" icon="school" />
          <FilterChip label="Diploma" value="diploma" icon="card-travel" />
          <FilterChip label="4+ Years" value="long" icon="schedule" />
        </ScrollView>

        {/* Sort Bar */}
        <View style={styles.sortBarContainer}>
          <TouchableOpacity 
            style={styles.sortBar}
            onPress={toggleSortOptions}
            activeOpacity={0.7}
          >
            <View style={styles.sortBarLeft}>
              <Icon name="sort" size={20} color={Colors.textSecondary} />
              <Text style={styles.sortBarText}>
                Sort by: <Text style={styles.sortBarValue}>
                  {sortBy === 'default' ? 'Default' : 
                   sortBy === 'rating' ? 'Highest Rated' :
                   sortBy === 'name' ? 'Alphabetical' : 'Duration'}
                </Text>
              </Text>
            </View>
            <Animated.View style={{
              transform: [{
                rotate: sortOptionsHeight.interpolate({
                  inputRange: [0, 140],
                  outputRange: ['0deg', '180deg']
                })
              }]
            }}>
              <Icon name="expand-more" size={20} color={Colors.textLight} />
            </Animated.View>
          </TouchableOpacity>

          {/* Sort Options Dropdown */}
          <Animated.View style={[
            styles.sortOptionsContainer,
            { height: sortOptionsHeight, opacity: sortOptionsHeight.interpolate({
              inputRange: [0, 140],
              outputRange: [0, 1]
            })}
          ]}>
            <SortButton title="Default" value="default" icon="sort" />
            <SortButton title="Highest Rated" value="rating" icon="star" />
            <SortButton title="Alphabetical" value="name" icon="sort-by-alpha" />
            <SortButton title="Duration" value="duration" icon="schedule" />
          </Animated.View>
        </View>

        {/* Courses List */}
        <View style={styles.coursesSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              {courses.length} Programs Available
            </Text>
            <TouchableOpacity>
              <Text style={styles.sectionAction}>View All</Text>
            </TouchableOpacity>
          </View>

          {isLoading ? (
            <View style={styles.loadingContainer}>
              <HeaderShimmer />
              <HeaderShimmer />
              <HeaderShimmer />
            </View>
          ) : (
            courses.map((item, index) => (
              <Animated.View
                key={item.id}
                style={{
                  opacity: headerOpacity,
                  transform: [{
                    translateY: headerTranslateY.interpolate({
                      inputRange: [-50, 0],
                      outputRange: [50, 0]
                    })
                  }]
                }}
              >
                <CourseCard 
                  course={item} 
                  onPress={() => handleCoursePress(item)}
                  index={index}
                />
              </Animated.View>
            ))
          )}
        </View>
      </ScrollView>

      {/* Filter Modal */}
      <Modal
        visible={showFilterModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowFilterModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Filter Programs</Text>
              <TouchableOpacity 
                onPress={() => setShowFilterModal(false)}
                style={styles.modalCloseButton}
              >
                <Icon name="close" size={24} color={Colors.text} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              <Text style={styles.modalSectionTitle}>Program Type</Text>
              <View style={styles.modalOptions}>
                {['All Programs', 'Degree Only', 'Diploma Only', 'Certificate'].map((option) => (
                  <TouchableOpacity key={option} style={styles.modalOption}>
                    <Text style={styles.modalOptionText}>{option}</Text>
                    <Icon name="radio-button-unchecked" size={20} color={Colors.textLight} />
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.modalSectionTitle}>Duration</Text>
              <View style={styles.modalOptions}>
                {['Any', '3 Years', '4 Years', '5+ Years'].map((option) => (
                  <TouchableOpacity key={option} style={styles.modalOption}>
                    <Text style={styles.modalOptionText}>{option}</Text>
                    <Icon name="check-box-outline-blank" size={20} color={Colors.textLight} />
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.modalSectionTitle}>Rating</Text>
              <View style={styles.modalOptions}>
                {['Any Rating', '4+ Stars', '3+ Stars', '2+ Stars'].map((option) => (
                  <TouchableOpacity key={option} style={styles.modalOption}>
                    <Text style={styles.modalOptionText}>{option}</Text>
                    <Icon name="star-border" size={20} color={Colors.textLight} />
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>

            <View style={styles.modalFooter}>
              <TouchableOpacity 
                style={styles.modalResetButton}
                onPress={() => setShowFilterModal(false)}
              >
                <Text style={styles.modalResetText}>Reset</Text>
              </TouchableOpacity>
              <LinearGradient
                colors={Colors.accentGradient}
                style={styles.modalApplyButton}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <TouchableOpacity 
                  onPress={() => setShowFilterModal(false)}
                  activeOpacity={0.8}
                >
                  <Text style={styles.modalApplyText}>Apply Filters</Text>
                </TouchableOpacity>
              </LinearGradient>
            </View>
          </View>
        </View>
      </Modal>

      {/* FAB for quick actions */}
      <Animated.View style={[styles.fab, { transform: [{ scale: fabScale }] }]}>
        <LinearGradient
          colors={Colors.accentGradient}
          style={styles.fabGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <TouchableOpacity 
            activeOpacity={0.8}
            onPress={() => {
              setSortBy('rating');
              setSelectedFilter('rated');
            }}
          >
            <Icon name="auto-awesome" size={24} color={Colors.surface} />
          </TouchableOpacity>
        </LinearGradient>
      </Animated.View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  headerGradient: {
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
    paddingBottom: 16,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    ...Platform.select({
      ios: {
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.surface,
    letterSpacing: 0.5,
  },
  headerRightButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  facultyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    marginHorizontal: 20,
    marginTop: -30,
    padding: 16,
    borderRadius: 20,
    ...Platform.select({
      ios: {
        shadowColor: Colors.cardShadow,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
      },
      android: {
        elevation: 5,
      },
    }),
  },
  facultyIconWrapper: {
    marginRight: 16,
  },
  facultyIconGradient: {
    width: 56,
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  facultyInfo: {
    flex: 1,
  },
  facultyName: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 6,
    lineHeight: 24,
  },
  facultyMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  facultyMetaText: {
    fontSize: 13,
    color: Colors.textLight,
    marginLeft: 6,
    fontWeight: '400',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginTop: 20,
  },
  statCard: {
    width: (width - 48) / 4,
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.borderLight,
    ...Platform.select({
      ios: {
        shadowColor: Colors.cardShadow,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  statIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: 'rgba(37, 99, 235, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  statValue: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 10,
    color: Colors.textLight,
    textAlign: 'center',
    fontWeight: '400',
  },
  filterChipsContainer: {
    marginTop: 20,
  },
  filterChipsContent: {
    paddingHorizontal: 20,
    gap: 10,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceVariant,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    gap: 6,
  },
  filterChipActive: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accent,
  },
  filterChipText: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  filterChipTextActive: {
    color: Colors.surface,
  },
  sortBarContainer: {
    marginHorizontal: 20,
    marginTop: 20,
    marginBottom: 8,
    backgroundColor: Colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: Colors.cardShadow,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  sortBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  sortBarLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  sortBarText: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  sortBarValue: {
    color: Colors.accent,
    fontWeight: '600',
  },
  sortOptionsContainer: {
    overflow: 'hidden',
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  sortOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  sortOptionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  sortOptionActive: {
    backgroundColor: 'rgba(37, 99, 235, 0.05)',
  },
  sortOptionText: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  sortOptionTextActive: {
    color: Colors.accent,
    fontWeight: '500',
  },
  sortOptionCheck: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: Colors.accent,
    justifyContent: 'center',
    alignItems: 'center',
  },
  coursesSection: {
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
  },
  sectionAction: {
    fontSize: 14,
    color: Colors.accent,
    fontWeight: '500',
  },
  loadingContainer: {
    gap: 16,
  },
  shimmerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    gap: 16,
  },
  shimmerCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.border,
  },
  shimmerTextContainer: {
    flex: 1,
    gap: 8,
  },
  shimmerTitle: {
    height: 16,
    backgroundColor: Colors.border,
    borderRadius: 4,
    width: '70%',
  },
  shimmerSubtitle: {
    height: 12,
    backgroundColor: Colors.borderLight,
    borderRadius: 4,
    width: '50%',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    color: Colors.textLight,
    marginTop: 12,
    marginBottom: 20,
  },
  errorButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: Colors.accent,
    borderRadius: 12,
  },
  errorButtonText: {
    color: Colors.surface,
    fontSize: 16,
    fontWeight: '600',
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 20,
    ...Platform.select({
      ios: {
        shadowColor: Colors.accent,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  fabGradient: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: height * 0.8,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
  },
  modalCloseButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.surfaceVariant,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalBody: {
    padding: 20,
  },
  modalSectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 12,
    marginTop: 8,
  },
  modalOptions: {
    backgroundColor: Colors.surfaceVariant,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 20,
  },
  modalOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  modalOptionText: {
    fontSize: 15,
    color: Colors.text,
  },
  modalFooter: {
    flexDirection: 'row',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    gap: 12,
  },
  modalResetButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
  },
  modalResetText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  modalApplyButton: {
    flex: 2,
    borderRadius: 12,
    overflow: 'hidden',
  },
  modalApplyText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.surface,
    textAlign: 'center',
    paddingVertical: 14,
  },
});

export default FacultyScreen;