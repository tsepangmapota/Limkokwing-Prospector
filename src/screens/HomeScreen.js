import React, { useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ImageBackground,
  Image,
  Animated,
  Dimensions,
  Platform,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { LinearGradient } from 'expo-linear-gradient';
import { universityData } from '../data/universityData';

const { width, height } = Dimensions.get('window');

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
  text: '#0B1E33',
  textSecondary: '#334155',
  textLight: '#64748B',
  textMuted: '#94A3B8',
  border: '#E2E8F0',
  borderLight: '#F1F5F9',
  success: '#10B981',
  warning: '#F59E0B',
  error: '#EF4444',
  overlay: 'rgba(0, 0, 0, 0.6)',
  cardShadow: '#000000',
};

const HomeScreen = ({ navigation }) => {
  const faculties = universityData.faculties;
  
  // Animation values
  const headerScale = useRef(new Animated.Value(1)).current;
  const headerOpacity = useRef(new Animated.Value(0)).current;
  const contentTranslateY = useRef(new Animated.Value(50)).current;
  const quizButtonScale = useRef(new Animated.Value(0.9)).current;
  const softwareImageOpacity = useRef(new Animated.Value(0)).current;
  const softwareImageScale = useRef(new Animated.Value(0.8)).current;
  
  // Array for staggered card animations
  const cardAnimations = faculties.map(() => ({
    opacity: useRef(new Animated.Value(0)).current,
    translateY: useRef(new Animated.Value(30)).current,
  }));

  useEffect(() => {
    // Animate header
    Animated.parallel([
      Animated.timing(headerOpacity, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(headerScale, {
        toValue: 1,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }),
      Animated.spring(contentTranslateY, {
        toValue: 0,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }),
      Animated.spring(quizButtonScale, {
        toValue: 1,
        friction: 6,
        tension: 50,
        useNativeDriver: true,
      }),
      Animated.parallel([
        Animated.timing(softwareImageOpacity, {
          toValue: 1,
          duration: 1000,
          delay: 400,
          useNativeDriver: true,
        }),
        Animated.spring(softwareImageScale, {
          toValue: 1,
          friction: 6,
          tension: 40,
          delay: 400,
          useNativeDriver: true,
        }),
      ]),
    ]).start();

    // Stagger card animations
    Animated.stagger(100, cardAnimations.map((anim, index) => 
      Animated.parallel([
        Animated.timing(anim.opacity, {
          toValue: 1,
          duration: 500,
          delay: index * 100,
          useNativeDriver: true,
        }),
        Animated.spring(anim.translateY, {
          toValue: 0,
          friction: 8,
          tension: 40,
          delay: index * 100,
          useNativeDriver: true,
        }),
      ])
    )).start();
  }, []);

  const StatBadge = ({ icon, value, label }) => (
    <View style={styles.statBadge}>
      <Icon name={icon} size={16} color={Colors.accent} />
      <Text style={styles.statBadgeText}>{value}</Text>
      <Text style={styles.statBadgeLabel}>{label}</Text>
    </View>
  );

  const FacultyCard = ({ faculty, index }) => {
    const getCourseCount = () => {
      return faculty.courses?.length || 0;
    };

    const getProgramTypes = () => {
      const types = new Set();
      faculty.courses?.forEach(course => {
        if (course.name.includes('Degree')) types.add('Degree');
        else if (course.name.includes('Diploma')) types.add('Diploma');
        else types.add('Certificate');
      });
      return Array.from(types).join(' • ');
    };

    return (
      <Animated.View
        style={[
          styles.facultyCardWrapper,
          {
            opacity: cardAnimations[index].opacity,
            transform: [{ translateY: cardAnimations[index].translateY }],
          },
        ]}
      >
        <TouchableOpacity
          style={styles.facultyCard}
          onPress={() => navigation.navigate('Faculty', { faculty })}
          activeOpacity={0.7}
        >
          <LinearGradient
            colors={['rgba(37, 99, 235, 0.05)', 'transparent']}
            style={styles.facultyGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          />
          
          <View style={styles.facultyIconContainer}>
            <LinearGradient
              colors={Colors.accentGradient}
              style={styles.facultyIconGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Icon name={faculty.icon || 'school'} size={24} color={Colors.surface} />
            </LinearGradient>
          </View>
          
          <View style={styles.facultyInfo}>
            <Text style={styles.facultyName}>{faculty.name}</Text>
            <Text style={styles.facultyProgramTypes}>{getProgramTypes()}</Text>
            
            <View style={styles.facultyStats}>
              <View style={styles.facultyStat}>
                <Icon name="menu-book" size={14} color={Colors.textLight} />
                <Text style={styles.facultyStatText}>
                  {getCourseCount()} Programs
                </Text>
              </View>
              <View style={styles.facultyStat}>
                <Icon name="star" size={14} color={Colors.warning} />
                <Text style={styles.facultyStatText}>4.5 Avg</Text>
              </View>
            </View>
          </View>

          <View style={styles.arrowContainer}>
            <Icon name="chevron-right" size={24} color={Colors.textLight} />
          </View>
        </TouchableOpacity>
      </Animated.View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      
      <ScrollView 
        showsVerticalScrollIndicator={false}
        bounces={true}
      >
        {/* Animated Header */}
        <Animated.View style={[
          styles.headerContainer,
          {
            opacity: headerOpacity,
            transform: [{ scale: headerScale }],
          }
        ]}>
          <ImageBackground
            source={{ uri: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=1200' }}
            style={styles.header}
            resizeMode="cover"
          >
            <LinearGradient
              colors={['transparent', Colors.overlay]}
              style={styles.headerGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 0, y: 1 }}
            >
              <View style={styles.headerContent}>
                <View style={styles.headerTop}>
                  <View style={styles.universityBadge}>
                    <Icon name="school" size={20} color={Colors.accent} />
                    <Text style={styles.universityBadgeText}>EST. 1991</Text>
                  </View>
                </View>
                
                <Text style={styles.headerTitle}>Limkokwing</Text>
                <Text style={styles.headerSubtitle}>University of Creative Technology</Text>
                
                {/* SOFTWARE Image Overlay */}
                <Animated.View 
                  style={[
                    styles.softwareImageContainer,
                    {
                      opacity: softwareImageOpacity,
                      transform: [{ scale: softwareImageScale }],
                    }
                  ]}
                >
                  <View style={styles.softwareImageWrapper}>
                    <Image 
                      source={require('../images/IT/SOFTWARE.jpg')} 
                      style={styles.softwareImage}
                      resizeMode="contain"
                    />
                    <LinearGradient
                      colors={['transparent', 'rgba(37, 99, 235, 0.2)']}
                      style={styles.softwareImageGlow}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                    />
                  </View>
                  <View style={styles.softwareTextContainer}>
                    <Text style={styles.softwareText}>SOFTWARE</Text>
                    <Text style={styles.softwareSubtext}>Engineering</Text>
                  </View>
                </Animated.View>

                <View style={styles.headerStats}>
                  <StatBadge icon="people" value="30k+" label="Students" />
                  <StatBadge icon="public" value="150+" label="Countries" />
                  <StatBadge icon="emoji-events" value="500+" label="Awards" />
                </View>
              </View>
            </LinearGradient>
          </ImageBackground>
        </Animated.View>

        {/* Content */}
        <Animated.View 
          style={[
            styles.content,
            {
              transform: [{ translateY: contentTranslateY }],
            }
          ]}
        >
          {/* Quiz Button */}
          <Animated.View style={{ transform: [{ scale: quizButtonScale }] }}>
            <TouchableOpacity
              style={styles.quizButton}
              onPress={() => navigation.navigate('QuizTab')}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={Colors.accentGradient}
                style={styles.quizButtonGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <View style={styles.quizButtonContent}>
                  <View style={styles.quizButtonLeft}>
                    <View style={styles.quizIconContainer}>
                      <Icon name="psychology" size={28} color={Colors.surface} />
                    </View>
                    <View style={styles.quizTextContainer}>
                      <Text style={styles.quizButtonTitle}>Find Your Perfect Course</Text>
                      <Text style={styles.quizButtonSubtitle}>Take the 2-minute quiz</Text>
                    </View>
                  </View>
                  <View style={styles.quizButtonArrow}>
                    <Icon name="arrow-forward" size={24} color={Colors.surface} />
                  </View>
                </View>
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>

          {/* Section Header */}
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>Academic Faculties</Text>
              <Text style={styles.sectionSubtitle}>
                {faculties.length} faculties • {faculties.reduce((acc, f) => acc + (f.courses?.length || 0), 0)} programs
              </Text>
            </View>
            <TouchableOpacity>
              <Text style={styles.viewAllText}>View All</Text>
            </TouchableOpacity>
          </View>

          {/* Faculty Cards */}
          <View style={styles.facultiesGrid}>
            {faculties.map((faculty, index) => (
              <FacultyCard key={faculty.id} faculty={faculty} index={index} />
            ))}
          </View>

          {/* Quick Links */}
          <View style={styles.quickLinksSection}>
            <Text style={styles.quickLinksTitle}>Quick Links</Text>
            <View style={styles.quickLinksGrid}>
              {[
                { icon: 'event', label: 'Open Days', color: '#2563EB' },
                { icon: 'attach-money', label: 'Scholarships', color: '#10B981' },
                { icon: 'tour', label: 'Campus Tour', color: '#8B5CF6' },
                { icon: 'contact-support', label: 'Contact', color: '#F59E0B' },
              ].map((link, index) => (
                <TouchableOpacity key={index} style={styles.quickLink}>
                  <View style={[styles.quickLinkIcon, { backgroundColor: `${link.color}15` }]}>
                    <Icon name={link.icon} size={24} color={link.color} />
                  </View>
                  <Text style={styles.quickLinkLabel}>{link.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  headerContainer: {
    height: 480, // Increased height to accommodate the software image
  },
  header: {
    height: '100%',
    width: '100%',
  },
  headerGradient: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  headerContent: {
    padding: 24,
    paddingBottom: 32,
  },
  headerTop: {
    marginBottom: 16,
  },
  universityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 6,
  },
  universityBadgeText: {
    color: Colors.surface,
    fontSize: 12,
    fontWeight: '500',
    letterSpacing: 0.5,
  },
  headerTitle: {
    fontSize: 42,
    fontWeight: '700',
    color: Colors.surface,
    letterSpacing: -0.5,
    lineHeight: 48,
  },
  headerSubtitle: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.9)',
    marginTop: 4,
    fontWeight: '400',
    letterSpacing: 0.3,
    marginBottom: 16,
  },
  // Software Image Styles
  softwareImageContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(37, 99, 235, 0.15)',
    borderRadius: 16,
    padding: 12,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    backdropFilter: 'blur(10px)',
  },
  softwareImageWrapper: {
    position: 'relative',
    width: 60,
    height: 60,
    marginRight: 16,
  },
  softwareImage: {
    width: 60,
    height: 60,
    borderRadius: 12,
  },
  softwareImageGlow: {
    position: 'absolute',
    top: -5,
    left: -5,
    right: -5,
    bottom: -5,
    borderRadius: 17,
  },
  softwareTextContainer: {
    flex: 1,
  },
  softwareText: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.surface,
    letterSpacing: 1,
    marginBottom: 2,
  },
  softwareSubtext: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    fontWeight: '400',
  },
  headerStats: {
    flexDirection: 'row',
    gap: 24,
  },
  statBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 4,
  },
  statBadgeText: {
    color: Colors.surface,
    fontSize: 13,
    fontWeight: '600',
    marginLeft: 2,
  },
  statBadgeLabel: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 11,
    marginLeft: 2,
  },
  content: {
    flex: 1,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    backgroundColor: Colors.background,
    marginTop: -30,
    paddingTop: 24,
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
  quizButton: {
    marginBottom: 28,
    borderRadius: 16,
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: Colors.accent,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
      },
      android: {
        elevation: 5,
      },
    }),
  },
  quizButtonGradient: {
    borderRadius: 16,
  },
  quizButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  quizButtonLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  quizIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  quizTextContainer: {
    flex: 1,
  },
  quizButtonTitle: {
    color: Colors.surface,
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  quizButtonSubtitle: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 13,
  },
  quizButtonArrow: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '600',
    color: Colors.text,
    letterSpacing: -0.3,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: Colors.textLight,
    marginTop: 2,
  },
  viewAllText: {
    fontSize: 14,
    color: Colors.accent,
    fontWeight: '500',
  },
  facultiesGrid: {
    gap: 12,
    marginBottom: 32,
  },
  facultyCardWrapper: {
    borderRadius: 16,
  },
  facultyCard: {
    backgroundColor: Colors.surface,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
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
  facultyGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  facultyIconContainer: {
    marginRight: 16,
  },
  facultyIconGradient: {
    width: 52,
    height: 52,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  facultyInfo: {
    flex: 1,
  },
  facultyName: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 4,
  },
  facultyProgramTypes: {
    fontSize: 12,
    color: Colors.accent,
    marginBottom: 8,
    fontWeight: '500',
  },
  facultyStats: {
    flexDirection: 'row',
    gap: 12,
  },
  facultyStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  facultyStatText: {
    fontSize: 12,
    color: Colors.textLight,
  },
  arrowContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.surfaceVariant,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quickLinksSection: {
    marginTop: 8,
  },
  quickLinksTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 16,
  },
  quickLinksGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },
  quickLink: {
    width: (width - 52) / 4,
    alignItems: 'center',
  },
  quickLinkIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  quickLinkLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
});

export default HomeScreen;