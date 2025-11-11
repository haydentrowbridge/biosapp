const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

/**
 * Analyze user's viewing history and extract dominant topics
 */
async function analyzeViewingPatterns(userId, limit = 10) {
  // Get recent video views
  const recentViews = await prisma.videoView.findMany({
    where: { userId },
    include: {
      video: {
        select: {
          topics: true,
          scriptureRefs: true,
          tags: {
            select: { name: true }
          }
        }
      }
    },
    orderBy: { timestamp: 'desc' },
    take: limit
  });

  // Extract and count topics
  const topicCount = {};
  const scriptureRefs = new Set();
  const tags = new Set();

  recentViews.forEach(view => {
    // Count topics
    view.video.topics?.forEach(topic => {
      topicCount[topic] = (topicCount[topic] || 0) + 1;
    });

    // Collect scripture references
    view.video.scriptureRefs?.forEach(ref => scriptureRefs.add(ref));

    // Collect tags
    view.video.tags?.forEach(tag => tags.add(tag.name));
  });

  // Sort topics by frequency
  const dominantTopics = Object.entries(topicCount)
    .sort((a, b) => b[1] - a[1])
    .map(([topic]) => topic)
    .slice(0, 3);

  return {
    dominantTopics,
    allTopics: Object.keys(topicCount),
    scriptureRefs: Array.from(scriptureRefs),
    tags: Array.from(tags),
    viewCount: recentViews.length
  };
}

/**
 * Get contextual scripture based on topics
 */
async function getContextualScripture(topics) {
  if (!topics || topics.length === 0) {
    // Return a default encouraging scripture
    return {
      type: 'scripture',
      reference: 'Philippians 4:13',
      text: 'I can do all things through Christ who strengthens me.',
      version: 'ESV',
      topics: ['strength', 'faith']
    };
  }

  // Find scripture that matches the topics
  const scripture = await prisma.scripture.findFirst({
    where: {
      topics: {
        hasSome: topics
      }
    },
    orderBy: {
      createdAt: 'desc'
    }
  });

  if (scripture) {
    return {
      type: 'scripture',
      ...scripture
    };
  }

  // If no match found, try to find by individual topic
  for (const topic of topics) {
    const scripture = await prisma.scripture.findFirst({
      where: {
        topics: {
          has: topic
        }
      }
    });

    if (scripture) {
      return {
        type: 'scripture',
        ...scripture
      };
    }
  }

  // Fallback to a general scripture
  return {
    type: 'scripture',
    reference: 'Romans 8:28',
    text: 'And we know that in all things God works for the good of those who love him, who have been called according to his purpose.',
    version: 'ESV',
    topics: ['faith', 'hope']
  };
}

/**
 * Get contextual prayer prompt based on topics
 */
async function getContextualPrayerPrompt(topics) {
  if (!topics || topics.length === 0) {
    return {
      type: 'prayer',
      title: 'Prayer of Thanksgiving',
      content: 'Take a moment to thank God for His presence in your life today. What blessings, big or small, can you acknowledge?',
      category: 'thanksgiving',
      topics: ['gratitude']
    };
  }

  // Find prayer prompt that matches the topics
  const prayerPrompt = await prisma.prayerPrompt.findFirst({
    where: {
      topics: {
        hasSome: topics
      }
    },
    orderBy: {
      createdAt: 'desc'
    }
  });

  if (prayerPrompt) {
    return {
      type: 'prayer',
      ...prayerPrompt
    };
  }

  // Fallback prayer prompt
  return {
    type: 'prayer',
    title: 'Prayer for Understanding',
    content: 'Ask God to deepen your understanding of what you\'ve been learning. Pray for wisdom to apply these truths to your daily life.',
    category: 'petition',
    topics: topics
  };
}

/**
 * Inject scripture and prayer prompts into video feed
 * Injects contextual content every ~5 videos
 */
async function injectContextualContent(userId, videos) {
  if (!userId || videos.length === 0) {
    return videos;
  }

  // Analyze user's viewing patterns
  const patterns = await analyzeViewingPatterns(userId);

  const result = [];
  const injectInterval = 5; // Inject content every 5 videos

  for (let i = 0; i < videos.length; i++) {
    result.push(videos[i]);

    // Inject contextual content after every 5th video
    if ((i + 1) % injectInterval === 0 && i < videos.length - 1) {
      // Alternate between scripture and prayer prompts
      const shouldInjectScripture = Math.floor((i + 1) / injectInterval) % 2 === 1;

      let contextualContent;
      if (shouldInjectScripture) {
        contextualContent = await getContextualScripture(patterns.dominantTopics);
      } else {
        contextualContent = await getContextualPrayerPrompt(patterns.dominantTopics);
      }

      result.push({
        id: `content-${i}-${Date.now()}`,
        isContextualContent: true,
        ...contextualContent
      });
    }
  }

  return result;
}

/**
 * Get topic keywords for matching
 */
async function getTopicKeywords(topic) {
  const topicKeyword = await prisma.topicKeyword.findUnique({
    where: { topic }
  });

  return topicKeyword?.keywords || [];
}

/**
 * Extract topics from video metadata
 */
function extractTopicsFromVideo(video) {
  const topics = new Set();

  // Add explicit topics
  video.topics?.forEach(topic => topics.add(topic.toLowerCase()));

  // Add topics from tags
  video.tags?.forEach(tag => topics.add(tag.name.toLowerCase()));

  return Array.from(topics);
}

module.exports = {
  analyzeViewingPatterns,
  getContextualScripture,
  getContextualPrayerPrompt,
  injectContextualContent,
  getTopicKeywords,
  extractTopicsFromVideo
};
