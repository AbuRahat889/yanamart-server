import prisma from "../../lib/prisma";

const getOverview = async (filters: any) => {
  // Get today's date range (start and end of today)
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  // Today's orders count
  const todaysOrders = await prisma.order.count({
    where: {
      createdAt: {
        gte: today,
        lt: tomorrow,
      },
    },
  });

  // Total earnings (sum of all completed orders)
  const totalEarningResult = await prisma.order.aggregate({
    _sum: {
      totalAmount: true,
    },
    where: {
      status: "COMPLETE",
    },
  });

  const totalEarning = totalEarningResult._sum.totalAmount || 0;

  // Total orders count
  const totalOrders = await prisma.order.count();

  // Total products count
  const totalProducts = await prisma.product.count();

  return {
    todaysOrders,
    totalEarning,
    totalOrders,
    totalProducts,
  };
};

const getTotalEarning = async (filters: any) => {
  // Get year from filters or default to current year
  const year = filters?.year
    ? parseInt(filters.year)
    : new Date().getFullYear();

  // Define start and end of the year
  const startOfYear = new Date(year, 0, 1); // January 1st
  const endOfYear = new Date(year + 1, 0, 1); // January 1st of next year

  // Get all completed orders for the specified year
  const orders = await prisma.order.findMany({
    where: {
      status: "COMPLETE",
      createdAt: {
        gte: startOfYear,
        lt: endOfYear,
      },
    },
    select: {
      totalAmount: true,
      createdAt: true,
    },
  });

  // Initialize chart data for all 12 months
  const monthNames = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];

  const chartData = monthNames.map((month, index) => ({
    month,
    revenue: 0,
    orders: 0,
  }));

  // Aggregate data by month
  orders.forEach((order) => {
    const monthIndex = order.createdAt.getMonth();
    chartData[monthIndex].revenue += order.totalAmount;
    chartData[monthIndex].orders += 1;
  });

  return {
    year,
    chartData,
  };
};

export const OverviewServices = {
  getOverview,
  getTotalEarning,
};
