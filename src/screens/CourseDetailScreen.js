import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Alert,
  Dimensions,
  SafeAreaView
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import YouTubePlayer from '../components/YouTubePlayer';
import RatingButton from '../components/RatingButton';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width, height } = Dimensions.get('window');

const Colors = {
  primary: '#2C3E50',
  accent: '#3498DB',
  background: '#F8FAFC',
  surface: '#FFFFFF',
  text: '#2C3E50',
  textLight: '#7F8C8D',
  border: '#ECF0F1',
  rating: '#F1C40F',
};

// Helper function to extract YouTube video ID from URL
const getYouTubeId = (url) => {
  if (!url) return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return (match && match[2].length === 11) ? match[2] : null;
};

const CourseDetailScreen = ({ route, navigation }) => {
  const { course } = route.params || {};
  
  const [courseData, setCourseData] = useState(course);
  const [rating, setRating] = useState(course?.rating || 0);
  const [activeTab, setActiveTab] = useState('overview');
  const [isBookmarked, setIsBookmarked] = useState(false);

  useEffect(() => {
    if (course) {
      loadRating();
      loadBookmarkStatus();
    }
  }, [course]);

  if (!course) {
    return (
      <View style={styles.centerContainer}>
        <Text>Course not found</Text>
      </View>
    );
  }

  const loadRating = async () => {
    try {
      const savedRatings = await AsyncStorage.getItem('courseRatings');
      if (savedRatings) {
        const ratings = JSON.parse(savedRatings);
        const savedRating = ratings[course.id] || 0;
        setRating(savedRating);
        setCourseData(prev => ({ ...prev, rating: savedRating }));
      }
    } catch (error) {
      console.error('Error loading rating:', error);
    }
  };

  const loadBookmarkStatus = async () => {
    try {
      const bookmarks = await AsyncStorage.getItem('bookmarkedCourses');
      if (bookmarks) {
        const parsed = JSON.parse(bookmarks);
        setIsBookmarked(parsed.includes(course.id));
      }
    } catch (error) {
      console.error('Error loading bookmark:', error);
    }
  };

  const toggleBookmark = async () => {
    try {
      const bookmarks = await AsyncStorage.getItem('bookmarkedCourses');
      let bookmarkedIds = bookmarks ? JSON.parse(bookmarks) : [];
      
      if (isBookmarked) {
        bookmarkedIds = bookmarkedIds.filter(id => id !== course.id);
        Alert.alert('Success', 'Removed from bookmarks');
      } else {
        bookmarkedIds.push(course.id);
        Alert.alert('Success', 'Added to bookmarks');
      }
      
      await AsyncStorage.setItem('bookmarkedCourses', JSON.stringify(bookmarkedIds));
      setIsBookmarked(!isBookmarked);
    } catch (error) {
      console.error('Error toggling bookmark:', error);
      Alert.alert('Error', 'Failed to update bookmark');
    }
  };

  const handleRate = async (newRating) => {
    if (newRating <= rating) {
      Alert.alert('Info', 'You can only increase the rating');
      return;
    }

    if (newRating > 6) {
      Alert.alert('Info', 'Maximum rating is 6');
      return;
    }

    try {
      const savedRatings = await AsyncStorage.getItem('courseRatings');
      const ratings = savedRatings ? JSON.parse(savedRatings) : {};
      
      ratings[course.id] = newRating;
      
      await AsyncStorage.setItem('courseRatings', JSON.stringify(ratings));
      
      setRating(newRating);
      setCourseData(prev => ({ ...prev, rating: newRating }));
      
      Alert.alert('Success', 'Rating updated successfully!');
    } catch (error) {
      console.error('Error saving rating:', error);
      Alert.alert('Error', 'Failed to save rating');
    }
  };

  const TabButton = ({ title, value }) => (
    <TouchableOpacity
      style={[styles.tabButton, activeTab === value && styles.tabButtonActive]}
      onPress={() => setActiveTab(value)}
    >
      <Text style={[styles.tabButtonText, activeTab === value && styles.tabButtonTextActive]}>
        {title}
      </Text>
    </TouchableOpacity>
  );

  const imageSource = typeof courseData.image === 'string' 
    ? { uri: courseData.image } 
    : courseData.image;

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        
        {/* Header with Image */}
        <View style={styles.headerRow}>
          <View style={styles.imageContainer}>
            <Image
              source={imageSource}
              style={styles.headerImage}
              resizeMode="cover"
            />
            <View style={styles.imageRatingBadge}>
              <Icon name="star" size={14} color={Colors.rating} />
              <Text style={styles.imageRatingText}>{rating}/6</Text>
            </View>
          </View>

          <View style={styles.textContainer}>
            <View style={styles.titleRow}>
              <Text style={styles.courseName} numberOfLines={2}>
                {courseData.name}
              </Text>
              <TouchableOpacity 
                style={styles.bookmarkButton}
                onPress={toggleBookmark}
              >
                <Icon 
                  name={isBookmarked ? 'bookmark' : 'bookmark-border'} 
                  size={24} 
                  color={isBookmarked ? Colors.accent : Colors.textLight} 
                />
              </TouchableOpacity>
            </View>
            
            <View style={styles.badgeContainer}>
              <View style={styles.durationBadge}>
                <Icon name="schedule" size={16} color={Colors.accent} />
                <Text style={styles.badgeText}>{courseData.duration || '3 Years'}</Text>
              </View>
              
              <View style={styles.creditBadge}>
                <Icon name="credit-card" size={16} color={Colors.accent} />
                <Text style={styles.badgeText}>{courseData.credits || 120} Credits</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Tab Navigation */}
        <View style={styles.tabContainer}>
          <TabButton title="Overview" value="overview" />
          <TabButton title="Details" value="details" />
          <TabButton title="Reviews" value="reviews" />
        </View>

        {/* Content */}
        <View style={styles.content}>
          {activeTab === 'overview' && (
            <View>
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>About this Program</Text>
                <Text style={styles.description}>{courseData.description}</Text>
              </View>
              
              {/* YouTube Video Player Section */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Program Video</Text>
                <YouTubePlayer 
                  videoId={getYouTubeId(courseData.videoUrl)} 
                  height={200} 
                />
              </View>
              
              <View style={styles.infoRow}>
                <View style={styles.infoCard}>
                  <Icon name="school" size={24} color={Colors.accent} />
                  <Text style={styles.infoLabel}>Duration</Text>
                  <Text style={styles.infoValue}>{courseData.duration || '3 Years'}</Text>
                </View>
                
                <View style={styles.infoCard}>
                  <Icon name="credit-card" size={24} color={Colors.accent} />
                  <Text style={styles.infoLabel}>Credits</Text>
                  <Text style={styles.infoValue}>{courseData.credits || 120}</Text>
                </View>
                
                <View style={styles.infoCard}>
                  <Icon name="people" size={24} color={Colors.accent} />
                  <Text style={styles.infoLabel}>Class Size</Text>
                  <Text style={styles.infoValue}>25-30</Text>
                </View>
              </View>

              {courseData.entryRequirements && (
                <View style={styles.requirementsBox}>
                  <Icon name="info" size={20} color={Colors.accent} />
                  <Text style={styles.requirementsText}>{courseData.entryRequirements}</Text>
                </View>
              )}
            </View>
          )}

          {activeTab === 'details' && (
            <View>
              <Text style={styles.sectionTitle}>Program Structure</Text>
              
              {[1, 2, 3].map(year => (
                <View key={year} style={styles.yearCard}>
                  <Text style={styles.yearTitle}>Year {year}</Text>
                  <Text style={styles.yearText}>• Foundation courses in core subjects</Text>
                  <Text style={styles.yearText}>• Introduction to major-specific concepts</Text>
                  <Text style={styles.yearText}>• Practical workshops and labs</Text>
                </View>
              ))}

              {courseData.duration === '4 Years' && (
                <View style={styles.yearCard}>
                  <Text style={styles.yearTitle}>Year 4</Text>
                  <Text style={styles.yearText}>• Advanced specialization</Text>
                  <Text style={styles.yearText}>• Research project</Text>
                  <Text style={styles.yearText}>• Industry placement</Text>
                </View>
              )}

              <Text style={styles.sectionTitle}>Career Opportunities</Text>
              <View style={styles.careerContainer}>
                {courseData.careerPaths && courseData.careerPaths.map((career, index) => (
                  <View key={index} style={styles.careerBadge}>
                    <Text style={styles.careerText}>{career}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {activeTab === 'reviews' && (
            <View>
              <RatingButton 
                rating={rating}
                onRate={handleRate}
                disabled={rating >= 6}
              />

              <Text style={styles.sectionTitle}>Student Reviews</Text>
              
              {[1, 2, 3].map((_, i) => (
                <View key={i} style={styles.reviewCard}>
                  <View style={styles.reviewHeader}>
                    <View style={styles.reviewerAvatar}>
                      <Text style={styles.reviewerInitials}>
                        {['JD', 'JS', 'MK'][i]}
                      </Text>
                    </View>
                    <View style={styles.reviewerInfo}>
                      <Text style={styles.reviewerName}>
                        {['Tsepang Mapota ', 'Mamosa Motsie', 'Nthabiseng Chabana'][i]}
                      </Text>
                      <Text style={styles.reviewDate}>Class of 202{i+3}</Text>
                    </View>
                    <View style={styles.reviewRating}>
                      <Icon name="star" size={14} color={Colors.rating} />
                      <Text style={styles.reviewRatingText}>{[5, 6, 4][i]}</Text>
                    </View>
                  </View>
                  <Text style={styles.reviewText}>
                    {[
                      'Excellent program with great faculty support.',
                      'The curriculum is up-to-date with current industry trends.',
                      'Great facilities and industry connections.'
                    ][i]}
                  </Text>
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  container: {
    flex: 1,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerRow: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  imageContainer: {
    width: 100,
    height: 100,
    marginRight: 16,
    position: 'relative',
  },
  headerImage: {
    width: '100%',
    height: '100%',
    borderRadius: 12,
  },
  imageRatingBadge: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  imageRatingText: {
    marginLeft: 4,
    fontSize: 12,
    color: '#FFF',
    fontWeight: '600',
  },
  textContainer: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  courseName: {
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
    marginRight: 8,
    lineHeight: 24,
  },
  bookmarkButton: {
    padding: 4,
  },
  badgeContainer: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  durationBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(52, 152, 219, 0.1)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 16,
  },
  creditBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(52, 152, 219, 0.1)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 16,
  },
  badgeText: {
    marginLeft: 4,
    fontSize: 12,
    color: Colors.accent,
    fontWeight: '500',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 8,
  },
  tabButtonActive: {
    backgroundColor: 'rgba(52, 152, 219, 0.1)',
  },
  tabButtonText: {
    fontSize: 14,
    color: Colors.textLight,
    fontWeight: '400',
  },
  tabButtonTextActive: {
    color: Colors.accent,
    fontWeight: '500',
  },
  content: {
    padding: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 12,
  },
  description: {
    fontSize: 14,
    color: Colors.textLight,
    lineHeight: 22,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  infoCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
    marginHorizontal: 4,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  infoLabel: {
    fontSize: 12,
    color: Colors.textLight,
    marginTop: 8,
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 14,
    color: Colors.text,
    fontWeight: '600',
  },
  requirementsBox: {
    flexDirection: 'row',
    backgroundColor: 'rgba(52, 152, 219, 0.05)',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
  },
  requirementsText: {
    flex: 1,
    fontSize: 14,
    color: Colors.textLight,
    marginLeft: 12,
    lineHeight: 20,
  },
  yearCard: {
    backgroundColor: Colors.surface,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  yearTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.accent,
    marginBottom: 8,
  },
  yearText: {
    fontSize: 14,
    color: Colors.textLight,
    lineHeight: 22,
    marginBottom: 4,
  },
  careerContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  careerBadge: {
    backgroundColor: 'rgba(52, 152, 219, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
    marginBottom: 8,
  },
  careerText: {
    fontSize: 13,
    color: Colors.accent,
    fontWeight: '500',
  },
  reviewCard: {
    backgroundColor: Colors.surface,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  reviewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  reviewerAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(52, 152, 219, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  reviewerInitials: {
    fontSize: 16,
    color: Colors.accent,
    fontWeight: '500',
  },
  reviewerInfo: {
    flex: 1,
  },
  reviewerName: {
    fontSize: 15,
    fontWeight: '500',
    color: Colors.text,
    marginBottom: 2,
  },
  reviewDate: {
    fontSize: 12,
    color: Colors.textLight,
  },
  reviewRating: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(241, 196, 15, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  reviewRatingText: {
    marginLeft: 4,
    fontSize: 12,
    color: Colors.text,
    fontWeight: '500',
  },
  reviewText: {
    fontSize: 14,
    color: Colors.textLight,
    lineHeight: 20,
  },
});

export default CourseDetailScreen;