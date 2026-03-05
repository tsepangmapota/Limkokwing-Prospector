import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert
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

const CareerQuizScreen = ({ navigation }) => {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [showResult, setShowResult] = useState(false);
  const [recommendedFaculty, setRecommendedFaculty] = useState(null);

  const questions = universityData.quizQuestions;

  const handleAnswer = (option) => {
    const newAnswers = [...answers, option.faculty];
    setAnswers(newAnswers);

    if (currentQuestion === questions.length - 1) {
      // Calculate result
      const counts = {};
      newAnswers.forEach(f => counts[f] = (counts[f] || 0) + 1);
      
      let maxCount = 0;
      let topFaculty = 'Business';
      
      Object.keys(counts).forEach(f => {
        if (counts[f] > maxCount) {
          maxCount = counts[f];
          topFaculty = f;
        }
      });

      // Find matching faculty
      let matched = universityData.faculties.find(f => 
        f.name.includes(topFaculty)
      );
      
      if (!matched && topFaculty === 'ICT') {
        matched = universityData.faculties.find(f => 
          f.name.includes('Information and Communication')
        );
      }
      
      setRecommendedFaculty(matched || universityData.faculties[0]);
      setShowResult(true);
    } else {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const resetQuiz = () => {
    setCurrentQuestion(0);
    setAnswers([]);
    setShowResult(false);
    setRecommendedFaculty(null);
  };

  // Result Screen
  if (showResult && recommendedFaculty) {
    return (
      <View style={styles.container}>
        <View style={styles.resultContainer}>
          <Icon name="school" size={60} color={Colors.accent} />
          <Text style={styles.resultTitle}>Your Perfect Match!</Text>
          <Text style={styles.facultyName}>{recommendedFaculty.name}</Text>
          
          <TouchableOpacity 
            style={[styles.button, { backgroundColor: Colors.accent }]}
            onPress={() => {
              Alert.alert('Navigating', `Going to ${recommendedFaculty.name}`);
              navigation.navigate('Faculty', { faculty: recommendedFaculty });
            }}
          >
            <Text style={styles.buttonText}>Explore Programs</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.retakeButton}
            onPress={() => {
              resetQuiz();
            }}
          >
            <Text style={styles.retakeText}>Retake Quiz</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // Questions Screen
  const question = questions[currentQuestion];
  
  return (
    <View style={styles.container}>
      <View style={styles.progressContainer}>
        <Text style={styles.progressText}>
          Question {currentQuestion + 1} of {questions.length}
        </Text>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { 
            width: `${((currentQuestion + 1) / questions.length) * 100}%` 
          }]} />
        </View>
      </View>

      <ScrollView style={styles.content}>
        <Text style={styles.question}>{question.question}</Text>
        
        <View style={styles.optionsContainer}>
          {question.options.map((option, index) => (
            <TouchableOpacity
              key={index}
              style={styles.optionButton}
              onPress={() => handleAnswer(option)}
            >
              <Text style={styles.optionText}>{option.text}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  progressContainer: {
    padding: 20,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  progressText: {
    fontSize: 14,
    color: Colors.textLight,
    marginBottom: 8,
  },
  progressBar: {
    height: 4,
    backgroundColor: Colors.border,
    borderRadius: 2,
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.accent,
    borderRadius: 2,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  question: {
    fontSize: 22,
    fontWeight: '400',
    color: Colors.text,
    marginBottom: 24,
    lineHeight: 32,
  },
  optionsContainer: {
    gap: 12,
  },
  optionButton: {
    backgroundColor: Colors.surface,
    padding: 18,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  optionText: {
    fontSize: 16,
    color: Colors.text,
  },
  resultContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  resultTitle: {
    fontSize: 28,
    fontWeight: '300',
    color: Colors.text,
    marginTop: 20,
    marginBottom: 10,
  },
  facultyName: {
    fontSize: 20,
    fontWeight: '500',
    color: Colors.text,
    textAlign: 'center',
    marginBottom: 30,
  },
  button: {
    padding: 16,
    borderRadius: 12,
    width: '100%',
    alignItems: 'center',
    marginBottom: 12,
  },
  buttonText: {
    color: Colors.surface,
    fontSize: 16,
    fontWeight: '500',
  },
  retakeButton: {
    padding: 12,
  },
  retakeText: {
    color: Colors.textLight,
    fontSize: 14,
  },
});

export default CareerQuizScreen;