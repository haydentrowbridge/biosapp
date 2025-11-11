const { PrismaClient } = require('@prisma/client');
const contentService = require('../services/content.service');

const prisma = new PrismaClient();

/**
 * Search scripture by reference or text
 */
exports.searchScripture = async (req, res, next) => {
  try {
    const { query, topic } = req.query;

    const where = {};

    if (query) {
      where.OR = [
        { reference: { contains: query, mode: 'insensitive' } },
        { text: { contains: query, mode: 'insensitive' } }
      ];
    }

    if (topic) {
      where.topics = { has: topic };
    }

    const scriptures = await prisma.scripture.findMany({
      where,
      take: 20
    });

    res.json(scriptures);

  } catch (error) {
    next(error);
  }
};

/**
 * Get contextual scripture based on user's viewing history
 */
exports.getContextualScripture = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const patterns = await contentService.analyzeViewingPatterns(userId);
    const scripture = await contentService.getContextualScripture(patterns.dominantTopics);

    res.json({
      scripture,
      basedOnTopics: patterns.dominantTopics
    });

  } catch (error) {
    next(error);
  }
};

/**
 * Get prayer prompts based on user's viewing history
 */
exports.getPrayerPrompts = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const patterns = await contentService.analyzeViewingPatterns(userId);
    const prayerPrompt = await contentService.getContextualPrayerPrompt(patterns.dominantTopics);

    res.json({
      prayerPrompt,
      basedOnTopics: patterns.dominantTopics
    });

  } catch (error) {
    next(error);
  }
};

/**
 * Add scripture (admin only)
 */
exports.addScripture = async (req, res, next) => {
  try {
    const { reference, text, version, book, chapter, verseStart, verseEnd, topics } = req.body;

    const scripture = await prisma.scripture.create({
      data: {
        reference,
        text,
        version: version || 'ESV',
        book,
        chapter,
        verseStart,
        verseEnd,
        topics: topics || []
      }
    });

    res.status(201).json(scripture);

  } catch (error) {
    next(error);
  }
};

/**
 * Add prayer prompt (admin only)
 */
exports.addPrayerPrompt = async (req, res, next) => {
  try {
    const { title, content, category, topics } = req.body;

    const prayerPrompt = await prisma.prayerPrompt.create({
      data: {
        title,
        content,
        category,
        topics: topics || []
      }
    });

    res.status(201).json(prayerPrompt);

  } catch (error) {
    next(error);
  }
};

/**
 * Add topic keywords for matching (admin only)
 */
exports.addTopicKeywords = async (req, res, next) => {
  try {
    const { topic, keywords } = req.body;

    const topicKeyword = await prisma.topicKeyword.upsert({
      where: { topic },
      update: { keywords },
      create: { topic, keywords }
    });

    res.status(201).json(topicKeyword);

  } catch (error) {
    next(error);
  }
};
