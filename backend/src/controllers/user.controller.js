const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

/**
 * Get user profile
 */
exports.getProfile = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        status: true,
        bio: true,
        profileImage: true,
        denomination: true,
        credentials: true,
        church: true,
        createdAt: true,
        _count: {
          select: {
            videos: true,
            likes: true,
            comments: true
          }
        }
      }
    });

    res.json(user);

  } catch (error) {
    next(error);
  }
};

/**
 * Update user profile
 */
exports.updateProfile = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { firstName, lastName, bio, profileImage, denomination, credentials, church } = req.body;

    const user = await prisma.user.update({
      where: { id: userId },
      data: {
        firstName,
        lastName,
        bio,
        profileImage,
        denomination,
        credentials,
        church
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        status: true,
        bio: true,
        profileImage: true,
        denomination: true,
        credentials: true,
        church: true
      }
    });

    res.json(user);

  } catch (error) {
    next(error);
  }
};

/**
 * Get pending users (admin only)
 */
exports.getPendingUsers = async (req, res, next) => {
  try {
    const users = await prisma.user.findMany({
      where: { status: 'PENDING' },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        bio: true,
        denomination: true,
        credentials: true,
        church: true,
        createdAt: true
      },
      orderBy: { createdAt: 'asc' }
    });

    res.json(users);

  } catch (error) {
    next(error);
  }
};

/**
 * Approve user (admin only)
 */
exports.approveUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    const user = await prisma.user.update({
      where: { id },
      data: { status: 'APPROVED' },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        status: true
      }
    });

    // TODO: Send approval email to user

    res.json(user);

  } catch (error) {
    next(error);
  }
};

/**
 * Reject user (admin only)
 */
exports.rejectUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    const user = await prisma.user.update({
      where: { id },
      data: { status: 'REJECTED' },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        status: true
      }
    });

    // TODO: Send rejection email to user with reason

    res.json(user);

  } catch (error) {
    next(error);
  }
};

/**
 * Suspend user (admin only)
 */
exports.suspendUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    const user = await prisma.user.update({
      where: { id },
      data: { status: 'SUSPENDED' },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        status: true
      }
    });

    // TODO: Send suspension notification to user

    res.json(user);

  } catch (error) {
    next(error);
  }
};
