import { useEffect, useState } from 'react';
import { Chart } from 'react-google-charts';
import {
  Users,
  BookOpen,
  DollarSign,
  ShoppingCart,
  TrendingUp,
  BarChart3,
} from 'lucide-react';
import { toast } from 'sonner';
import { dashboardApi } from '@/services/admin.api';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface DashboardStats {
  overview: {
    total_users: number;
    total_admins: number;
    total_courses: number;
    total_lessons: number;
    total_categories: number;
  };
  revenue: {
    total_revenue: number;
    this_month_revenue: number;
    this_year_revenue: number;
    average_order_value: number;
  };
  orders: {
    total_orders: number;
    paid_orders: number;
    pending_orders: number;
    cancelled_orders: number;
    this_month_orders: number;
  };
  enrollments: {
    total_enrollments: number;
    unique_courses_enrolled: number;
    average_students_per_course: number;
  };
  engagement: {
    this_month_new_users: number;
    this_month_new_orders: number;
  };
}

interface PopularCourse {
  id: number;
  title: string;
  price: number;
  instructor: string;
  enrollments: number;
}

interface RevenueTrendData {
  month: string;
  revenue: string;
  order_count: number;
}

interface UserGrowthData {
  date: string;
  new_users: number;
}

interface CategoryDistribution {
  id: number;
  name: string;
  course_count: number;
}

interface Order {
  id: number;
  status: 'PENDING' | 'PAID' | 'CANCELLED';
  total_amount: number;
  created_at: string;
  user?: {
    id: number;
    name: string;
    email: string;
  };
}

interface TopStudent {
  id: number;
  name: string;
  email: string;
  total_orders: number;
  total_spent: number;
}

interface KPIMetrics {
  total_revenue: number;
  total_users: number;
  total_courses: number;
  total_orders: number;
  average_order_value: number;
  customer_lifetime_value: number;
  growth: {
    revenue_growth_percent: number;
    user_growth_percent: number;
  };
}

export function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [popularCourses, setPopularCourses] = useState<PopularCourse[]>([]);
  const [revenueTrend, setRevenueTrend] = useState<RevenueTrendData[]>([]);
  const [userGrowth, setUserGrowth] = useState<UserGrowthData[]>([]);
  const [categoryDistribution, setCategoryDistribution] = useState<CategoryDistribution[]>([]);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [topStudents, setTopStudents] = useState<TopStudent[]>([]);
  const [kpiMetrics, setKPIMetrics] = useState<KPIMetrics | null>(null);
  const [loading, setLoading] = useState(true);

  const loadDashboardData = async () => {
    try {
      setLoading(true);

      // Load all data in parallel
      const [
        statsRes,
        popularRes,
        revenueRes,
        userGrowthRes,
        categoryRes,
        ordersRes,
        studentsRes,
        kpiRes,
      ] = await Promise.all([
        dashboardApi.getStatistics(),
        dashboardApi.getCoursePopularity({ limit: 10 }),
        dashboardApi.getRevenueTrend({ months: 12 }),
        dashboardApi.getUserGrowth({ days: 30 }),
        dashboardApi.getCategoryDistribution(),
        dashboardApi.getRecentOrders({ limit: 10 }),
        dashboardApi.getTopStudents({ limit: 10 }),
        dashboardApi.getKPIMetrics(),
      ]);

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      if ((statsRes as any).data) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        setStats((statsRes as any).data);
      }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      if ((popularRes as any).data) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        setPopularCourses((popularRes as any).data);
      }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      if ((revenueRes as any).data) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        setRevenueTrend((revenueRes as any).data);
      }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      if ((userGrowthRes as any).data) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        setUserGrowth((userGrowthRes as any).data);
      }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      if ((categoryRes as any).data) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        setCategoryDistribution((categoryRes as any).data);
      }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      if ((ordersRes as any).data) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        setRecentOrders((ordersRes as any).data);
      }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      if ((studentsRes as any).data) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        setTopStudents((studentsRes as any).data);
      }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      if ((kpiRes as any).data) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        setKPIMetrics((kpiRes as any).data);
      }
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const StatCard = ({
    icon: Icon,
    label,
    value,
    subValue,
    trend,
  }: {
    icon: React.ReactNode;
    label: string;
    value: number | string;
    subValue?: string;
    trend?: number;
  }) => (
    <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-gray-600 text-sm font-medium">{label}</p>
          <p className="text-2xl font-bold text-gray-900 mt-2">
            {typeof value === 'number'
              ? value.toLocaleString('en-US', { maximumFractionDigits: 0 })
              : value}
          </p>
          {subValue && <p className="text-xs text-gray-500 mt-1">{subValue}</p>}
          {trend !== undefined && (
            <div className={`flex items-center gap-1 mt-2 text-sm ${trend >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              <TrendingUp className="w-4 h-4" />
              {Math.abs(trend)}%
            </div>
          )}
        </div>
        <div className="text-blue-600">{Icon}</div>
      </div>
    </div>
  );

  // Prepare chart data
  const revenueChartData = [
    ['Month', 'Revenue', 'Orders'],
    ...revenueTrend.map((item) => [
      new Date(item.month).toLocaleDateString('en-US', { month: 'short', year: '2-digit' }),
      parseFloat(item.revenue),
      item.order_count,
    ]),
  ];

  const userGrowthChartData = [
    ['Date', 'New Users'],
    ...userGrowth.map((item) => [
      new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      item.new_users,
    ]),
  ];

  const categoryChartData = [
    ['Category', 'Courses'],
    ...categoryDistribution.map((cat) => [cat.name, cat.course_count]),
  ];

  const coursePopularityChartData = [
    ['Course', 'Enrollments'],
    ...popularCourses.slice(0, 8).map((course) => [course.title, course.enrollments]),
  ];

  const orderStatusChartData = stats
    ? [
      ['Status', 'Orders'],
      ['Paid', stats.orders.paid_orders],
      ['Pending', stats.orders.pending_orders],
      ['Cancelled', stats.orders.cancelled_orders],
    ]
    : [['Status', 'Orders']];

  if (loading) {
    return (
      <div className="space-y-6 p-8">
        <Skeleton className="h-32 w-full rounded-lg" />
        <Skeleton className="h-32 w-full rounded-lg" />
        <Skeleton className="h-96 w-full rounded-lg" />
      </div>
    );
  }

  return (
    <div className="space-y-8 p-8">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-2">Welcome back! Here's your business overview.</p>
      </div>

      {/* KPI Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <StatCard
            icon={<Users className="w-8 h-8" />}
            label="Total Users"
            value={stats.overview.total_users}
            subValue={`${stats.engagement.this_month_new_users} this month`}
            trend={kpiMetrics?.growth.user_growth_percent || 0}
          />
          <StatCard
            icon={<BookOpen className="w-8 h-8" />}
            label="Total Courses"
            value={stats.overview.total_courses}
            subValue={`${stats.overview.total_categories} categories`}
          />
          <StatCard
            icon={<ShoppingCart className="w-8 h-8" />}
            label="Total Orders"
            value={stats.orders.total_orders}
            subValue={`${stats.orders.paid_orders} paid`}
          />
          <StatCard
            icon={<DollarSign className="w-8 h-8" />}
            label="Total Revenue"
            value={`$${stats.revenue.total_revenue.toLocaleString('en-US', { maximumFractionDigits: 0 })}`}
            subValue={`$${stats.revenue.this_month_revenue.toLocaleString('en-US', { maximumFractionDigits: 0 })} this month`}
            trend={kpiMetrics?.growth.revenue_growth_percent || 0}
          />
          <StatCard
            icon={<BarChart3 className="w-8 h-8" />}
            label="Avg Order Value"
            value={`$${stats.revenue.average_order_value.toLocaleString('en-US', { maximumFractionDigits: 0 })}`}
            subValue={`${stats.enrollments.average_students_per_course} students/course`}
          />
        </div>
      )}

      {/* Charts Section */}
      <Tabs defaultValue="revenue" className="space-y-4">
        <TabsList className="bg-white border-b">
          <TabsTrigger value="revenue">Revenue Trend</TabsTrigger>
          <TabsTrigger value="users">User Growth</TabsTrigger>
          <TabsTrigger value="categories">Categories</TabsTrigger>
          <TabsTrigger value="courses">Popular Courses</TabsTrigger>
          <TabsTrigger value="orders">Order Status</TabsTrigger>
        </TabsList>

        {/* Revenue Trend Chart */}
        <TabsContent value="revenue" className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Revenue Trend (Last 12 Months)</h3>
          {revenueTrend.length > 0 ? (
            <Chart
              chartType="LineChart"
              data={revenueChartData}
              options={{
                curveType: 'function',
                legend: { position: 'bottom' },
                hAxis: {
                  title: 'Month',
                },
                vAxis: {
                  title: 'Revenue ($)',
                },
                pointSize: 5,
              }}
              width="100%"
              height={400}
            />
          ) : (
            <p className="text-gray-500 text-center py-12">No data available</p>
          )}
        </TabsContent>

        {/* User Growth Chart */}
        <TabsContent value="users" className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">User Growth (Last 30 Days)</h3>
          {userGrowth.length > 0 ? (
            <Chart
              chartType="AreaChart"
              data={userGrowthChartData}
              options={{
                curveType: 'function',
                legend: { position: 'bottom' },
                hAxis: {
                  title: 'Date',
                },
                vAxis: {
                  title: 'New Users',
                },
              }}
              width="100%"
              height={400}
            />
          ) : (
            <p className="text-gray-500 text-center py-12">No data available</p>
          )}
        </TabsContent>

        {/* Categories Distribution */}
        <TabsContent value="categories" className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Category Distribution</h3>
          {categoryDistribution.length > 0 ? (
            <Chart
              chartType="PieChart"
              data={categoryChartData}
              options={{
                pieHole: 0.4,
                legend: { position: 'bottom' },
              }}
              width="100%"
              height={400}
            />
          ) : (
            <p className="text-gray-500 text-center py-12">No data available</p>
          )}
        </TabsContent>

        {/* Popular Courses */}
        <TabsContent value="courses" className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Top 8 Popular Courses</h3>
          {popularCourses.length > 0 ? (
            <Chart
              chartType="BarChart"
              data={coursePopularityChartData}
              options={{
                legend: { position: 'bottom' },
                hAxis: {
                  title: 'Enrollments',
                },
                vAxis: {
                  title: 'Course',
                },
              }}
              width="100%"
              height={400}
            />
          ) : (
            <p className="text-gray-500 text-center py-12">No data available</p>
          )}
        </TabsContent>

        {/* Order Status */}
        <TabsContent value="orders" className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Order Status Distribution</h3>
          {stats ? (
            <Chart
              chartType="PieChart"
              data={orderStatusChartData}
              options={{
                pieHole: 0.4,
                legend: { position: 'bottom' },
                colors: ['#10b981', '#fbbf24', '#ef4444'],
              }}
              width="100%"
              height={400}
            />
          ) : (
            <p className="text-gray-500 text-center py-12">No data available</p>
          )}
        </TabsContent>
      </Tabs>

      {/* Bottom Section: Recent Orders & Top Students */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Orders */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Orders</h3>
          <div className="space-y-3">
            {recentOrders.length > 0 ? (
              recentOrders.map((order) => (
                <div key={order.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{order.user?.name}</p>
                    <p className="text-xs text-gray-500">{order.user?.email}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-gray-900">
                      ${order.total_amount.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                    </p>
                    <span
                      className={`text-xs font-medium px-2 py-1 rounded-full ${order.status === 'PAID'
                        ? 'bg-green-100 text-green-800'
                        : order.status === 'PENDING'
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-red-100 text-red-800'
                        }`}
                    >
                      {order.status}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-center py-4">No orders yet</p>
            )}
          </div>
        </div>

        {/* Top Students */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Students</h3>
          <div className="space-y-3">
            {topStudents.length > 0 ? (
              topStudents.map((student) => (
                <div key={student.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{student.name}</p>
                    <p className="text-xs text-gray-500">{student.email}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-gray-900">
                      ${student.total_spent.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                    </p>
                    <p className="text-xs text-gray-500">{student.total_orders} courses</p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-center py-4">No students yet</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
