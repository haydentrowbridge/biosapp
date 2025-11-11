import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  Pressable,
} from 'react-native';
import { Video } from 'expo-av';
import { Ionicons } from '@expo/vector-icons';
import { useDispatch } from 'react-redux';
import { toggleLike, trackView } from '../store/slices/videoSlice';
import { COLORS } from '../constants/config';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export default function VideoCard({ video, isActive }) {
  const dispatch = useDispatch();
  const videoRef = useRef(null);
  const [status, setStatus] = useState({});
  const [liked, setLiked] = useState(video.isLiked || false);
  const viewStartTime = useRef(null);

  useEffect(() => {
    if (isActive) {
      videoRef.current?.playAsync();
      viewStartTime.current = Date.now();
    } else {
      videoRef.current?.pauseAsync();
      // Track view when leaving video
      if (viewStartTime.current) {
        const watchDuration = Math.floor((Date.now() - viewStartTime.current) / 1000);
        dispatch(trackView({
          videoId: video.id,
          watchDuration,
          completed: status.didJustFinish || false
        }));
        viewStartTime.current = null;
      }
    }
  }, [isActive]);

  const handleLike = async () => {
    setLiked(!liked);
    dispatch(toggleLike(video.id));
  };

  return (
    <View style={styles.container}>
      <Video
        ref={videoRef}
        source={{ uri: video.videoUrl }}
        style={styles.video}
        resizeMode="cover"
        isLooping
        shouldPlay={isActive}
        onPlaybackStatusUpdate={setStatus}
      />

      {/* Gradient overlay */}
      <View style={styles.gradient}>
        {/* Video info */}
        <View style={styles.infoContainer}>
          <View style={styles.creatorInfo}>
            <Text style={styles.creatorName}>
              {video.creator.firstName} {video.creator.lastName}
            </Text>
            {video.creator.denomination && (
              <Text style={styles.denomination}>{video.creator.denomination}</Text>
            )}
          </View>

          <Text style={styles.title}>{video.title}</Text>
          <Text style={styles.description} numberOfLines={2}>
            {video.description}
          </Text>

          {video.topics && video.topics.length > 0 && (
            <View style={styles.topicsContainer}>
              {video.topics.slice(0, 3).map((topic, index) => (
                <View key={index} style={styles.topicTag}>
                  <Text style={styles.topicText}>{topic}</Text>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Action buttons */}
        <View style={styles.actionsContainer}>
          <TouchableOpacity style={styles.actionButton} onPress={handleLike}>
            <Ionicons
              name={liked ? 'heart' : 'heart-outline'}
              size={32}
              color={liked ? COLORS.like : COLORS.white}
            />
            <Text style={styles.actionText}>
              {(video.likeCount || 0) + (liked && !video.isLiked ? 1 : 0)}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="chatbubble-outline" size={32} color={COLORS.white} />
            <Text style={styles.actionText}>{video.commentCount || 0}</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="share-outline" size={32} color={COLORS.white} />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
    backgroundColor: COLORS.black,
  },
  video: {
    width: '100%',
    height: '100%',
  },
  gradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '50%',
    justifyContent: 'flex-end',
    paddingBottom: 80,
    paddingHorizontal: 16,
    backgroundColor: 'linear-gradient(transparent, rgba(0,0,0,0.8))',
  },
  infoContainer: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  creatorInfo: {
    marginBottom: 8,
  },
  creatorName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.white,
  },
  denomination: {
    fontSize: 14,
    color: COLORS.white,
    opacity: 0.8,
    marginTop: 2,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.white,
    marginBottom: 4,
  },
  description: {
    fontSize: 14,
    color: COLORS.white,
    opacity: 0.9,
  },
  topicsContainer: {
    flexDirection: 'row',
    marginTop: 8,
    flexWrap: 'wrap',
  },
  topicTag: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 8,
    marginBottom: 4,
  },
  topicText: {
    fontSize: 12,
    color: COLORS.white,
    fontWeight: '500',
  },
  actionsContainer: {
    position: 'absolute',
    right: 16,
    bottom: 120,
    alignItems: 'center',
  },
  actionButton: {
    alignItems: 'center',
    marginVertical: 12,
  },
  actionText: {
    fontSize: 12,
    color: COLORS.white,
    marginTop: 4,
    fontWeight: '600',
  },
});
