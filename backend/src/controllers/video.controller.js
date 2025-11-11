const { PrismaClient } = require('@prisma/client');
const { validationResult } = require('express-validator');
const contentService = require('../services/content.service');

const prisma = new PrismaClient();

/**
 * Get personalized video feed with scripture/prayer prompts injected
 */
exports.getFeed = async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const userId = req.user?.id;

    const skip = (page - 1) * limit;

    // Get approved videos
    let videos = await prisma.video.findMany({
      where: { status: 'APPROVED' },
      include: {
        creator: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            profileImage: true,
            denomination: true
          }
        },
        _count: {
          select: {
            likes: true,
            comments: true
          }
        }
      },
      orderBy: [
        { createdAt: 'desc' }
      ],
      skip,
      take: parseInt(limit)
    });

    // If user is authenticated, add like status and personalize feed
    if (userId) {
      const userLikes = await prisma.like.findMany({
        where: {
          userId,
          videoId: { in: videos.map(v => v.id) }
        }
      });

      const likedVideoIds = new Set(userLikes.map(l => l.videoId));

      videos = videos.map(video => ({
        ...video,
        isLiked: likedVideoIds.has(video.id),
        likeCount: video._count.likes,
        commentCount: video._count.comments
      }));

      // Inject scripture and prayer prompts based on viewing history
      videos = await contentService.injectContextualContent(userId, videos);
    }

    res.json({
      videos,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        hasMore: videos.length === parseInt(limit)
      }
    });

  } catch (error) {
    next(error);
  }
};

/**
 * Get video by ID
 */
exports.getVideoById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;

    const video = await prisma.video.findUnique({
      where: { id },
      include: {
        creator: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            profileImage: true,
            denomination: true,
            church: true
          }
        },
        tags: true,
        comments: {
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                profileImage: true
              }
            }
          },
          orderBy: { createdAt: 'desc' },
          take: 50
        },
        _count: {
          select: {
            likes: true,
            comments: true,
            views: true
          }
        }
      }
    });

    if (!video) {
      return res.status(404).json({ error: { message: 'Video not found' } });
    }

    // Check if user has liked the video
    let isLiked = false;
    if (userId) {
      const like = await prisma.like.findUnique({
        where: {
          userId_videoId: {
            userId,
            videoId: id
          }
        }
      });
      isLiked = !!like;
    }

    res.json({
      ...video,
      isLiked,
      likeCount: video._count.likes,
      commentCount: video._count.comments,
      viewCount: video._count.views
    });

  } catch (error) {
    next(error);
  }
};

/**
 * Create new video
 */
exports.createVideo = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { title, description, videoUrl, thumbnailUrl, duration, topics, scriptureRefs, tags } = req.body;
    const creatorId = req.user.id;

    const video = await prisma.video.create({
      data: {
        title,
        description,
        videoUrl,
        thumbnailUrl,
        duration,
        topics: topics || [],
        scriptureRefs: scriptureRefs || [],
        creatorId,
        status: 'PENDING_REVIEW',
        tags: tags ? {
          create: tags.map(tag => ({ name: tag }))
        } : undefined
      },
      include: {
        creator: {
          select: {
            id: true,
            firstName: true,
            lastName: true
          }
        },
        tags: true
      }
    });

    res.status(201).json(video);

  } catch (error) {
    next(error);
  }
};

/**
 * Update video
 */
exports.updateVideo = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const isAdmin = req.user.role === 'ADMIN';

    const video = await prisma.video.findUnique({ where: { id } });

    if (!video) {
      return res.status(404).json({ error: { message: 'Video not found' } });
    }

    if (video.creatorId !== userId && !isAdmin) {
      return res.status(403).json({
        error: { message: 'Not authorized to update this video' }
      });
    }

    const { title, description, thumbnailUrl, topics, scriptureRefs } = req.body;

    const updatedVideo = await prisma.video.update({
      where: { id },
      data: {
        title,
        description,
        thumbnailUrl,
        topics,
        scriptureRefs
      }
    });

    res.json(updatedVideo);

  } catch (error) {
    next(error);
  }
};

/**
 * Delete video
 */
exports.deleteVideo = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const isAdmin = req.user.role === 'ADMIN';

    const video = await prisma.video.findUnique({ where: { id } });

    if (!video) {
      return res.status(404).json({ error: { message: 'Video not found' } });
    }

    if (video.creatorId !== userId && !isAdmin) {
      return res.status(403).json({
        error: { message: 'Not authorized to delete this video' }
      });
    }

    await prisma.video.delete({ where: { id } });

    res.json({ message: 'Video deleted successfully' });

  } catch (error) {
    next(error);
  }
};

/**
 * Track video view
 */
exports.trackView = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const { watchDuration, completed } = req.body;

    await prisma.videoView.create({
      data: {
        userId,
        videoId: id,
        watchDuration: watchDuration || 0,
        completed: completed || false
      }
    });

    // Increment view count
    await prisma.video.update({
      where: { id },
      data: {
        viewCount: { increment: 1 }
      }
    });

    res.json({ message: 'View tracked' });

  } catch (error) {
    next(error);
  }
};

/**
 * Toggle like on video
 */
exports.toggleLike = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const existingLike = await prisma.like.findUnique({
      where: {
        userId_videoId: {
          userId,
          videoId: id
        }
      }
    });

    if (existingLike) {
      // Unlike
      await prisma.like.delete({
        where: { id: existingLike.id }
      });

      await prisma.video.update({
        where: { id },
        data: { likeCount: { decrement: 1 } }
      });

      res.json({ liked: false });
    } else {
      // Like
      await prisma.like.create({
        data: {
          userId,
          videoId: id
        }
      });

      await prisma.video.update({
        where: { id },
        data: { likeCount: { increment: 1 } }
      });

      res.json({ liked: true });
    }

  } catch (error) {
    next(error);
  }
};

/**
 * Add comment to video
 */
exports.addComment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const { content } = req.body;

    if (!content || !content.trim()) {
      return res.status(400).json({
        error: { message: 'Comment content required' }
      });
    }

    const comment = await prisma.comment.create({
      data: {
        content,
        userId,
        videoId: id
      },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            profileImage: true
          }
        }
      }
    });

    await prisma.video.update({
      where: { id },
      data: { commentCount: { increment: 1 } }
    });

    res.status(201).json(comment);

  } catch (error) {
    next(error);
  }
};

/**
 * Get pending videos for admin review
 */
exports.getPendingVideos = async (req, res, next) => {
  try {
    const videos = await prisma.video.findMany({
      where: { status: 'PENDING_REVIEW' },
      include: {
        creator: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            denomination: true
          }
        }
      },
      orderBy: { createdAt: 'asc' }
    });

    res.json(videos);

  } catch (error) {
    next(error);
  }
};

/**
 * Approve video
 */
exports.approveVideo = async (req, res, next) => {
  try {
    const { id } = req.params;

    const video = await prisma.video.update({
      where: { id },
      data: {
        status: 'APPROVED',
        publishedAt: new Date()
      }
    });

    res.json(video);

  } catch (error) {
    next(error);
  }
};

/**
 * Reject video
 */
exports.rejectVideo = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    const video = await prisma.video.update({
      where: { id },
      data: { status: 'REJECTED' }
    });

    // TODO: Send notification to creator with reason

    res.json(video);

  } catch (error) {
    next(error);
  }
};
