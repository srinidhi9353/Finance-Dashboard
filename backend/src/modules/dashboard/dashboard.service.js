import { Record } from "../record/record.model.js";

class DashboardService {
  async getSummary() {
    const [incomeAgg, expenseAgg] = await Promise.all([
      Record.aggregate([
        { $match: { type: "income" } },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]),
      Record.aggregate([
        { $match: { type: "expense" } },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]),
    ]);

    const income = incomeAgg[0]?.total || 0;
    const expense = expenseAgg[0]?.total || 0;

    return {
      income,
      expense,
      balance: income - expense,
    };
  }

  async getAnalytics() {
    const stats = await Record.aggregate([
      {
        $facet: {
          categoryTotals: [
            {
              $group: {
                _id: { type: "$type", category: "$category" },
                total: { $sum: "$amount" },
              },
            },
            { $sort: { total: -1 } },
          ],
          monthlyTrends: [
            {
              $group: {
                _id: {
                  year: { $year: "$date" },
                  month: { $month: "$date" },
                  type: "$type",
                },
                total: { $sum: "$amount" },
              },
            },
            { $sort: { "_id.year": 1, "_id.month": 1 } },
          ],
          recentTransactions: [
            { $sort: { date: -1 } },
            { $limit: 5 },
            {
              $lookup: {
                from: "users",
                localField: "createdBy",
                foreignField: "_id",
                as: "creator",
              },
            },
            { $unwind: { path: "$creator", preserveNullAndEmptyArrays: true } },
            {
              $project: {
                _id: 1,
                amount: 1,
                type: 1,
                category: 1,
                date: 1,
                note: 1,
                creatorName: { $ifNull: ["$creator.name", "Unknown"] },
              },
            },
          ],
        },
      },
    ]);

    return {
      categoryTotals: stats[0]?.categoryTotals || [],
      monthlyTrends: stats[0]?.monthlyTrends || [],
      recentTransactions: stats[0]?.recentTransactions || [],
    };
  }

  /**
   * @param {{ role: string }} user
   */
  async getDashboard(user) {
    const summary = await this.getSummary();

    if (user.role === "viewer") {
      return {
        summary,
        analytics: null,
      };
    }

    const analytics = await this.getAnalytics();

    return {
      summary,
      analytics,
    };
  }
}

export const dashboardService = new DashboardService();
