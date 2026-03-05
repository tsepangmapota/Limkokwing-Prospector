import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import CourseCard from '../components/CourseCard';
import AsyncStorage from '@react-native-async-storage/async-storage';

const Colors = {
  primary: '#2C3E50',
  accent: '#3498DB',
  background: '#F8FAFC',
  surface: '#FFFFFF',
  text: '#2C3E50',
  textLight: '#7F8C8D',
  border: '#ECF0F1',
};

const FacultyScreen = ({ route, navigation }) => {
  // Get the faculty from navigation params
  const { faculty } = route.params || {};
  const [courses, setCourses] = useState(faculty?.courses || []);
  const [sortBy, setSortBy] = useState('default');
  const [showSortOptions, setShowSortOptions] = useState(false);

  useEffect(() => {
    if (faculty) {
      loadRatings();
    }
  }, [faculty]);

  useEffect(() => {
    if (courses.length > 0) {
      sortCourses();
    }
  }, [sortBy]);

  const loadRatings = async () => {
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
    }
  };

  const sortCourses = () => {
    let sorted = [...courses];
    
    switch(sortBy) {
      case 'rating':
        sorted.sort((a, b) => b.rating - a.rating);
        break;
      case 'name':
        sorted.sort((a, b) => a.name.localeCompare(b.name));
        break;
      default:
        // Keep original order but with updated ratings
        if (faculty) {
          sorted = faculty.courses.map(course => ({
            ...course,
            rating: courses.find(c => c.id === course.id)?.rating || 0
          }));
        }
    }
    
    setCourses(sorted);
  };

  const handleCoursePress = (course) => {
    navigation.navigate('CourseDetail', { 
      course: { ...course, facultyId: faculty?.id }
    });
  };

  const getAverageRating = () => {
    if (courses.length === 0) return '0.0';
    const total = courses.reduce((sum, course) => sum + course.rating, 0);
    return (total / courses.length).toFixed(1);
  };

  const SortButton = ({ title, value }) => (
    <TouchableOpacity
      style={[styles.sortOption, sortBy === value && styles.sortOptionActive]}
      onPress={() => {
        setSortBy(value);
        setShowSortOptions(false);
      }}
    >
      <Text style={[styles.sortOptionText, sortBy === value && styles.sortOptionTextActive]}>
        {title}
      </Text>
      {sortBy === value && (
        <Icon name="check" size={18} color={Colors.accent} />
      )}
    </TouchableOpacity>
  );

  // If no faculty data, show error
  if (!faculty) {
    return (
      <View style={styles.container}>
        <Text>No faculty data available</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header Section */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View style={styles.facultyIconContainer}>
            <Icon name={faculty.icon || 'school'} size={32} color={Colors.accent} />
          </View>
          <View style={styles.headerTextContainer}>
            <Text style={styles.facultyName}>{faculty.name}</Text>
            <Text style={styles.courseCount}>{courses.length} Programs Available</Text>
          </View>
        </View>
        
        {/* Stats Row */}
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{courses.length}</Text>
            <Text style={styles.statLabel}>Total Programs</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{getAverageRating()}</Text>
            <Text style={styles.statLabel}>Avg Rating</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>
              {courses.filter(c => c.rating > 0).length}
            </Text>
            <Text style={styles.statLabel}>Rated</Text>
          </View>
        </View>
      </View>

      {/* Sort Bar */}
      <View style={styles.sortBar}>
        <TouchableOpacity 
          style={styles.sortButton}
          onPress={() => setShowSortOptions(!showSortOptions)}
        >
          <Icon name="sort" size={20} color={Colors.textLight} />
          <Text style={styles.sortButtonText}>
            Sort by: {sortBy === 'default' ? 'Default' : sortBy === 'rating' ? 'Rating' : 'Name'}
          </Text>
          <Icon 
            name={showSortOptions ? 'expand-less' : 'expand-more'} 
            size={20} 
            color={Colors.textLight} 
          />
        </TouchableOpacity>
      </View>

      {/* Sort Options Dropdown */}
      {showSortOptions && (
        <View style={styles.sortOptionsContainer}>
          <SortButton title="Default" value="default" />
          <SortButton title="Highest Rated" value="rating" />
          <SortButton title="Alphabetical" value="name" />
        </View>
      )}

      {/* Courses List */}
      <FlatList
        data={courses}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <CourseCard course={item} onPress={() => handleCoursePress(item)} />
        )}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Icon name="school" size={60} color={Colors.border} />
            <Text style={styles.emptyText}>No courses available</Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    backgroundColor: Colors.surface,
    padding: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  facultyIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: 'rgba(52, 152, 219, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  headerTextContainer: {
    flex: 1,
  },
  facultyName: {
    fontSize: 20,
    fontWeight: '500',
    color: Colors.text,
    marginBottom: 4,
    lineHeight: 26,
  },
  courseCount: {
    fontSize: 14,
    color: Colors.textLight,
    fontWeight: '300',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statValue: {
    fontSize: 22,
    fontWeight: '300',
    color: Colors.accent,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: Colors.textLight,
    fontWeight: '400',
  },
  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: Colors.border,
  },
  sortBar: {
    backgroundColor: Colors.surface,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  sortButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 8,
    backgroundColor: Colors.background,
    borderRadius: 8,
  },
  sortButtonText: {
    flex: 1,
    fontSize: 14,
    color: Colors.text,
    marginLeft: 8,
    fontWeight: '400',
  },
  sortOptionsContainer: {
    backgroundColor: Colors.surface,
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  sortOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  sortOptionActive: {
    backgroundColor: 'rgba(52, 152, 219, 0.05)',
  },
  sortOptionText: {
    fontSize: 14,
    color: Colors.textLight,
    fontWeight: '400',
  },
  sortOptionTextActive: {
    color: Colors.accent,
    fontWeight: '500',
  },
  listContent: {
    padding: 20,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 16,
    color: Colors.textLight,
    marginTop: 12,
    fontWeight: '300',
  },
});

export default FacultyScreen;