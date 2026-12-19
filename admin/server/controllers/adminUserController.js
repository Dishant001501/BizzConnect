
const mongoose = require("mongoose");

const User = require("../models/User");
const Business = require("../models/Business");
const Problem = require("../models/Problem");

// GET USERS BY ROLE

const getAllUsers = async (req, res) => {
  try {
    const {
      role = "user",
      search = "",
      page = "1",
      limit = "10",
    } = req.query;

    if (!["user", "businessOwner"].includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user role.",
      });
    }

    if (typeof search !== "string" || search.length > 100) {
      return res.status(400).json({
        success: false,
        message: "Invalid search query.",
      });
    }

    const currentPage = Math.min(
      10000,
      Math.max(1, parseInt(page, 10) || 1)
    );

    const pageSize = Math.min(
      50,
      Math.max(1, parseInt(limit, 10) || 10)
    );

    const filter = { role };

    if (search.trim()) {
      const safeSearch = search.trim().replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      const regex = new RegExp(safeSearch, "i");

      filter.$or = [
        { name: regex },
        { email: regex },
        { businessName: regex },
      ];
    }

    const [
      users,
      totalUsers,
      normalUsers,
      businessOwners,
    ] = await Promise.all([
      User.find(filter)
        .select(
          "_id name email role businessName businessType createdAt"
        )
        .sort({ createdAt: -1, _id: -1 })
        .skip((currentPage - 1) * pageSize)
        .limit(pageSize)
        .lean(),

      User.countDocuments(filter),

      User.countDocuments({ role: "user" }),

      User.countDocuments({ role: "businessOwner" }),
    ]);

    return res.status(200).json({
      success: true,
      users,

      stats: {
        totalUsers: normalUsers + businessOwners,
        normalUsers,
        businessOwners,
      },

      pagination: {
        currentPage,
        limit: pageSize,
        totalUsers,
        totalPages: Math.ceil(totalUsers / pageSize),
      },
    });

  } catch (error) {
    console.error("Get users error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch users.",
    });
  }
};

// DELETE USER AND ASSOCIATED DATA

const deleteUser = async (req, res) => {
  const { id } = req.params;

  if (!/^[a-fA-F0-9]{24}$/.test(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid user ID.",
    });
  }

  let session;

  try {
    session = await mongoose.startSession();

    const userId = new mongoose.Types.ObjectId(id);

    const result = await session.withTransaction(async () => {

      const user = await User.findOne({
        _id: userId,
        role: { $in: ["user", "businessOwner"] },
      })
        .select("_id role")
        .session(session)
        .lean();

      if (!user) return null;

      const businesses = await Business.deleteMany(
        { owner: userId },
        { session }
      );

      const problems = await Problem.deleteMany(
        { createdBy: userId },
        { session }
      );

      // Remove user's likes from remaining problems.

      const likes = await Problem.collection.updateMany(
        { likedBy: userId },
        [
          {
            $set: {
              likedBy: {
                $filter: {
                  input: "$likedBy",
                  as: "likedUser",
                  cond: {
                    $ne: ["$$likedUser", userId],
                  },
                },
              },
            },
          },
          {
            $set: {
              likesCount: { $size: "$likedBy" },
              updatedAt: "$$NOW",
            },
          },
        ],
        { session }
      );

      await User.deleteOne(
        { _id: userId },
        { session }
      );

      return {
        deletedBusinesses: businesses.deletedCount,
        deletedProblems: problems.deletedCount,
        updatedProblems: likes.modifiedCount,
      };
    });

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "User deleted successfully.",
      cleanup: result,
    });

  } catch (error) {
    console.error("Delete user error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to delete user.",
    });

  } finally {
    if (session) {
      await session.endSession();
    }
  }
};

module.exports = {
  getAllUsers,
  deleteUser,
};
