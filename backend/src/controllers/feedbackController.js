const prisma = require("../config/database");
const { broadcast } = require("../services/sseManager");

const buildAnalytics = async () => {
  const [total, categoryDistribution, recent] = await Promise.all([
    prisma.feedback.count(),
    prisma.feedback.groupBy({
      by: ["category"],
      _count: { category: true },
      orderBy: { category: "asc" },
    }),
    prisma.feedback.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return {
    total,
    distribution: categoryDistribution.map((item) => ({
      category: item.category,
      count: item._count.category,
    })),
    recent,
  };
};

exports.submitFeedback = async (req, res, next) => {
  try {
    const { category, comment } = req.body;
    const feedback = await prisma.feedback.create({
      data: { category, comment },
    });

    const analytics = await buildAnalytics();

    broadcast({
      type: "new_feedback",
      feedback,
      analytics,
    });

    res.status(201).json(feedback);
  } catch (error) {
    next(error);
  }
};

exports.getFeedbacks = async (req, res, next) => {
  try {
    const { category, search, limit = 10, offset = 0 } = req.query;
    const take = Math.min(Math.max(parseInt(limit, 10) || 10, 1), 100);
    const skip = Math.max(parseInt(offset, 10) || 0, 0);

    const where = {};
    if (category) {
      where.category = category;
    }
    if (search) {
      where.comment = {
        contains: search,
      };
    }

    const [count, rows] = await Promise.all([
      prisma.feedback.count({ where }),
      prisma.feedback.findMany({
        where,
        take,
        skip,
        orderBy: { createdAt: "desc" },
      }),
    ]);

    res.json({
      total: count,
      data: rows,
      limit: take,
      offset: skip,
    });
  } catch (error) {
    next(error);
  }
};

exports.getAnalytics = async (req, res, next) => {
  try {
    res.json(await buildAnalytics());
  } catch (error) {
    next(error);
  }
};
