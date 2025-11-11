import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/config';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export default function PrayerCard({ data }) {
  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#2D3748', '#4A5568', '#718096']}
        style={styles.gradient}
      >
        <View style={styles.content}>
          <Ionicons name="hand-right" size={48} color={COLORS.white} style={styles.icon} />

          <Text style={styles.label}>Prayer Prompt</Text>

          <Text style={styles.title}>{data.title}</Text>

          <Text style={styles.content}>{data.content}</Text>

          <View style={styles.categoryBadge}>
            <Text style={styles.categoryText}>{data.category}</Text>
          </View>

          {data.topics && data.topics.length > 0 && (
            <View style={styles.topicsContainer}>
              {data.topics.slice(0, 3).map((topic, index) => (
                <View key={index} style={styles.topicTag}>
                  <Text style={styles.topicText}>{topic}</Text>
                </View>
              ))}
            </View>
          )}

          <Text style={styles.hint}>
            Take a moment to pray
          </Text>
        </View>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
  },
  gradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  content: {
    alignItems: 'center',
    maxWidth: '90%',
  },
  icon: {
    marginBottom: 16,
  },
  label: {
    fontSize: 16,
    color: COLORS.white,
    opacity: 0.9,
    marginBottom: 24,
    fontWeight: '500',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.white,
    marginBottom: 24,
    textAlign: 'center',
  },
  content: {
    fontSize: 18,
    color: COLORS.white,
    textAlign: 'center',
    lineHeight: 28,
    marginBottom: 24,
  },
  categoryBadge: {
    backgroundColor: 'rgba(255,255,255,0.3)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginBottom: 16,
  },
  categoryText: {
    fontSize: 14,
    color: COLORS.white,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  topicsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginBottom: 24,
  },
  topicTag: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    margin: 4,
  },
  topicText: {
    fontSize: 12,
    color: COLORS.white,
    fontWeight: '500',
  },
  hint: {
    fontSize: 12,
    color: COLORS.white,
    opacity: 0.7,
    fontStyle: 'italic',
  },
});
