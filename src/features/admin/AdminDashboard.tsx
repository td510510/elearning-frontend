import type { ReactNode } from 'react';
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
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { dashboardApi } from '@/services/admin.api';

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
  const { t } = useTranslation();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [popularCourses, setPopularCourses] = useState<PopularCourse[]>([]);
  const [revenueTrend, setRevenueTrend] = useState<RevenueTrendData[]>([]);
  const [userGrowth, setUserGrowth] = useState<UserGrowthData[]>([]);
  const [categoryDistribution, setCategoryDistribution] = useState<CategoryDistribution[]>([]);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [topStudents, setTopStudents] = useState<TopStudent[]>([]);
  const [kpiMetrics, setKPIMetrics] = useState<KPIMetrics | null>(null);
  const [loading, setLoading] = useState(true);

  const formatNumber = (value: number | string) => Number(value ?? 0).toLocaleString('vi-VN');
  const formatVnd = (amount: number | string) => `${Number(amount ?? 0).toLocaleString('vi-VN')} VND`;

  const orderStatusClasses: Record<Order['status'], string> = {
    PAID: 'bg-emerald-100 text-emerald-800',
    PENDING: 'bg-amber-100 text-amber-800',
    CANCELLED: 'bg-rose-100 text-rose-800',
  };

  const orderStatusLabels: Record<Order['status'], string> = {
    PAID: t('admin.dashboard.status.paid'),
    PENDING: t('admin.dashboard.status.pending'),
    CANCELLED: t('admin.dashboard.status.cancelled'),
  };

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
    icon,
    label,
    value,
    subValue,
    trend,
    accent = 'sky',
  }: {
    icon: ReactNode;
    label: string;
    value: number | string;
    subValue?: string;
    trend?: number;
    accent?: 'sky' | 'emerald' | 'amber' | 'blue' | 'rose';
  }) => (
    <div className="relative overflow-hidden rounded-2xl border border-slate-100 bg-white/85 shadow-sm backdrop-blur transition duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div
        className={`absolute inset-x-6 top-0 h-1 rounded-full bg-gradient-to-r ${{
          sky: 'from-sky-400 via-cyan-400 to-sky-300',
          emerald: 'from-emerald-400 via-green-400 to-emerald-300',
          amber: 'from-amber-400 via-orange-400 to-amber-300',
          blue: 'from-blue-500 via-indigo-500 to-blue-400',
          rose: 'from-rose-400 via-pink-400 to-rose-300',
        }[accent]
          }`}
      />
      <div className="flex items-center justify-between gap-4 p-6">
        <div className="space-y-2">
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="text-2xl font-semibold leading-tight text-slate-900">
            {typeof value === 'number' ? value.toLocaleString('vi-VN') : value}
          </p>
          {subValue && <p className="text-xs font-medium text-slate-500">{subValue}</p>}
          {trend !== undefined && (
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${trend >= 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                }`}
            >
              <TrendingUp className="h-4 w-4" />
              {Math.abs(trend).toFixed(1)}%
            </span>
          )}
        </div>
        <div
          className={`flex h-12 w-12 items-center justify-center rounded-xl text-white ${{
            sky: 'bg-sky-500',
            emerald: 'bg-emerald-500',
            amber: 'bg-amber-500',
            blue: 'bg-blue-600',
            rose: 'bg-rose-500',
          }[accent]
            }`}
        >
          {icon}
        </div>
      </div>
    </div>
  );

  // Prepare chart data
  const revenueChartData = [
    [t('admin.dashboard.charts.month'), t('admin.dashboard.charts.revenue'), t('admin.dashboard.charts.orders')],
    ...revenueTrend.map((item) => [
      new Date(item.month).toLocaleDateString('vi-VN', { month: 'short', year: '2-digit' }),
      parseFloat(item.revenue),
      item.order_count,
    ]),
  ];

  const userGrowthChartData = [
    [t('admin.dashboard.charts.date'), t('admin.dashboard.charts.newUsers')],
    ...userGrowth.map((item) => [
      new Date(item.date).toLocaleDateString('vi-VN', { month: 'short', day: 'numeric' }),
      item.new_users,
    ]),
  ];

  const categoryChartData = [
    [t('admin.dashboard.charts.category'), t('admin.dashboard.charts.courses')],
    ...categoryDistribution.map((cat) => [cat.name, cat.course_count]),
  ];

  const coursePopularityChartData = [
    [t('admin.dashboard.charts.course'), t('admin.dashboard.charts.enrollments')],
    ...popularCourses.slice(0, 8).map((course) => [course.title, course.enrollments]),
  ];

  const orderStatusChartData = stats
    ? [
      [t('admin.dashboard.charts.status'), t('admin.dashboard.charts.orders')],
      [t('admin.dashboard.status.paid'), stats.orders.paid_orders],
      [t('admin.dashboard.status.pending'), stats.orders.pending_orders],
      [t('admin.dashboard.status.cancelled'), stats.orders.cancelled_orders],
    ]
    : [[t('admin.dashboard.charts.status'), t('admin.dashboard.charts.orders')]];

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
    <div className="min-h-screen space-y-10 bg-gradient-to-b from-slate-50 via-white to-slate-50/80 p-6 lg:p-10">
      {/* Page Header */}
      <div className="flex flex-col gap-3">
        <p className="inline-flex w-fit items-center gap-2 rounded-full bg-white/70 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-slate-600 shadow-sm ring-1 ring-slate-100">
          {t('common.adminPanel')}
        </p>
        <div>
          <h1 className="text-3xl font-bold leading-tight text-slate-900 sm:text-4xl">{t('admin.dashboard.pageTitle')}</h1>
          <p className="mt-2 text-base text-slate-600">{t('admin.dashboard.pageSubtitle')}</p>
        </div>
      </div>

      {/* KPI Cards */}
      {stats && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-5">
          <StatCard
            icon={<Users className="h-6 w-6" />}
            label={t('admin.dashboard.kpi.totalUsers')}
            value={stats.overview.total_users}
            subValue={t('admin.dashboard.labels.thisMonth', { count: formatNumber(stats.engagement.this_month_new_users) })}
            trend={kpiMetrics?.growth.user_growth_percent ?? 0}
            accent="sky"
          />
          <StatCard
            icon={<BookOpen className="h-6 w-6" />}
            label={t('admin.dashboard.kpi.totalCourses')}
            value={stats.overview.total_courses}
            subValue={t('admin.dashboard.labels.categoriesCount', { count: formatNumber(stats.overview.total_categories) })}
            accent="emerald"
          />
          <StatCard
            icon={<ShoppingCart className="h-6 w-6" />}
            label={t('admin.dashboard.kpi.totalOrders')}
            value={stats.orders.total_orders}
            subValue={t('admin.dashboard.labels.paidOrders', { count: formatNumber(stats.orders.paid_orders) })}
            accent="amber"
          />
          <StatCard
            icon={<DollarSign className="h-6 w-6" />}
            label={t('admin.dashboard.kpi.totalRevenue')}
            value={formatVnd(stats.revenue.total_revenue)}
            subValue={t('admin.dashboard.labels.thisMonthAmount', {
              value: formatVnd(stats.revenue.this_month_revenue),
            })}
            trend={kpiMetrics?.growth.revenue_growth_percent ?? 0}
            accent="blue"
          />
          <StatCard
            icon={<BarChart3 className="h-6 w-6" />}
            label={t('admin.dashboard.kpi.avgOrderValue')}
            value={formatVnd(stats.revenue.average_order_value)}
            subValue={t('admin.dashboard.labels.studentsPerCourse', {
              count: formatNumber(stats.enrollments.average_students_per_course),
            })}
            accent="rose"
          />
        </div>
      )}

      {/* Charts Section */}
      <Tabs defaultValue="revenue" className="space-y-6">
        <TabsList className="flex flex-wrap gap-2 rounded-2xl border border-slate-200 bg-white/90 p-2 shadow-sm backdrop-blur">
          <TabsTrigger className="rounded-xl px-4 py-2 text-sm font-semibold data-[state=active]:bg-slate-900 data-[state=active]:text-white cursor-pointer" value="revenue">
            {t('admin.dashboard.tabs.revenue')}
          </TabsTrigger>
          <TabsTrigger className="rounded-xl px-4 py-2 text-sm font-semibold data-[state=active]:bg-slate-900 data-[state=active]:text-white cursor-pointer" value="users">
            {t('admin.dashboard.tabs.users')}
          </TabsTrigger>
          <TabsTrigger className="rounded-xl px-4 py-2 text-sm font-semibold data-[state=active]:bg-slate-900 data-[state=active]:text-white cursor-pointer" value="categories">
            {t('admin.dashboard.tabs.categories')}
          </TabsTrigger>
          <TabsTrigger className="rounded-xl px-4 py-2 text-sm font-semibold data-[state=active]:bg-slate-900 data-[state=active]:text-white cursor-pointer" value="courses">
            {t('admin.dashboard.tabs.courses')}
          </TabsTrigger>
          <TabsTrigger className="rounded-xl px-4 py-2 text-sm font-semibold data-[state=active]:bg-slate-900 data-[state=active]:text-white cursor-pointer" value="orders">
            {t('admin.dashboard.tabs.orders')}
          </TabsTrigger>
        </TabsList>

        {/* Revenue Trend Chart */}
        <TabsContent value="revenue" className="rounded-2xl border border-slate-200 bg-white/90 p-6 shadow-sm">
          <h3 className="mb-4 text-lg font-semibold text-slate-900">{t('admin.dashboard.charts.revenueTitle')}</h3>
          {revenueTrend.length > 0 ? (
            <Chart
              chartType="LineChart"
              data={revenueChartData}
              options={{
                curveType: 'function',
                legend: { position: 'bottom' },
                hAxis: {
                  title: t('admin.dashboard.charts.month'),
                },
                vAxis: {
                  title: t('admin.dashboard.charts.revenue'),
                  viewWindow: { min: 0 },
                },
                pointSize: 6,
                colors: ['#2563eb', '#f97316'],
                chartArea: { width: '85%', height: '70%' },
              }}
              width="100%"
              height={420}
            />
          ) : (
            <p className="py-12 text-center text-slate-500">{t('admin.dashboard.empty.noData')}</p>
          )}
        </TabsContent>

        {/* User Growth Chart */}
        <TabsContent value="users" className="rounded-2xl border border-slate-200 bg-white/90 p-6 shadow-sm">
          <h3 className="mb-4 text-lg font-semibold text-slate-900">{t('admin.dashboard.charts.userGrowthTitle')}</h3>
          {userGrowth.length > 0 ? (
            <Chart
              chartType="AreaChart"
              data={userGrowthChartData}
              options={{
                curveType: 'function',
                legend: { position: 'bottom' },
                hAxis: {
                  title: t('admin.dashboard.charts.date'),
                },
                vAxis: {
                  title: t('admin.dashboard.charts.newUsers'),
                  viewWindow: { min: 0 },
                },
                colors: ['#22c55e'],
                chartArea: { width: '85%', height: '70%' },
              }}
              width="100%"
              height={420}
            />
          ) : (
            <p className="py-12 text-center text-slate-500">{t('admin.dashboard.empty.noData')}</p>
          )}
        </TabsContent>

        {/* Categories Distribution */}
        <TabsContent value="categories" className="rounded-2xl border border-slate-200 bg-white/90 p-6 shadow-sm">
          <h3 className="mb-4 text-lg font-semibold text-slate-900">{t('admin.dashboard.charts.categoryTitle')}</h3>
          {categoryDistribution.length > 0 ? (
            <Chart
              chartType="PieChart"
              data={categoryChartData}
              options={{
                pieHole: 0.42,
                legend: { position: 'bottom' },
                chartArea: { width: '90%', height: '75%' },
              }}
              width="100%"
              height={400}
            />
          ) : (
            <p className="py-12 text-center text-slate-500">{t('admin.dashboard.empty.noData')}</p>
          )}
        </TabsContent>

        {/* Popular Courses */}
        <TabsContent value="courses" className="rounded-2xl border border-slate-200 bg-white/90 p-6 shadow-sm">
          <h3 className="mb-4 text-lg font-semibold text-slate-900">{t('admin.dashboard.charts.popularCoursesTitle')}</h3>
          {popularCourses.length > 0 ? (
            <Chart
              chartType="BarChart"
              data={coursePopularityChartData}
              options={{
                legend: { position: 'bottom' },
                hAxis: {
                  title: t('admin.dashboard.charts.enrollments'),
                },
                vAxis: {
                  title: t('admin.dashboard.charts.course'),
                },
                colors: ['#2563eb'],
                chartArea: { width: '80%', height: '70%' },
              }}
              width="100%"
              height={400}
            />
          ) : (
            <p className="py-12 text-center text-slate-500">{t('admin.dashboard.empty.noData')}</p>
          )}
        </TabsContent>

        {/* Order Status */}
        <TabsContent value="orders" className="rounded-2xl border border-slate-200 bg-white/90 p-6 shadow-sm">
          <h3 className="mb-4 text-lg font-semibold text-slate-900">{t('admin.dashboard.charts.orderStatusTitle')}</h3>
          {stats ? (
            <Chart
              chartType="PieChart"
              data={orderStatusChartData}
              options={{
                pieHole: 0.42,
                legend: { position: 'bottom' },
                colors: ['#10b981', '#fbbf24', '#ef4444'],
                chartArea: { width: '90%', height: '75%' },
              }}
              width="100%"
              height={400}
            />
          ) : (
            <p className="py-12 text-center text-slate-500">{t('admin.dashboard.empty.noData')}</p>
          )}
        </TabsContent>
      </Tabs>

      {/* Bottom Section: Recent Orders & Top Students */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Recent Orders */}
        <div className="rounded-2xl border border-slate-200 bg-white/90 p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h3 className="text-lg font-semibold text-slate-900">{t('admin.dashboard.sections.recentOrders')}</h3>
            {stats && (
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                {t('admin.dashboard.labels.thisMonth', { count: formatNumber(stats.orders.this_month_orders) })}
              </span>
            )}
          </div>
          <div className="space-y-3">
            {recentOrders.length > 0 ? (
              recentOrders.map((order) => (
                <div
                  key={order.id}
                  className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/80 p-4"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{order.user?.name || t('common.user')}</p>
                    <p className="text-xs text-slate-500">{order.user?.email}</p>
                  </div>
                  <div className="space-y-1 text-right">
                    <p className="text-sm font-semibold text-slate-900">{formatVnd(order.total_amount)}</p>
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${orderStatusClasses[order.status]}`}
                    >
                      {orderStatusLabels[order.status]}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <p className="py-4 text-center text-slate-500">{t('admin.dashboard.empty.noOrders')}</p>
            )}
          </div>
        </div>

        {/* Top Students */}
        <div className="rounded-2xl border border-slate-200 bg-white/90 p-6 shadow-sm">
          <h3 className="mb-4 text-lg font-semibold text-slate-900">{t('admin.dashboard.sections.topStudents')}</h3>
          <div className="space-y-3">
            {topStudents.length > 0 ? (
              topStudents.map((student) => (
                <div
                  key={student.id}
                  className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/80 p-4"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{student.name}</p>
                    <p className="text-xs text-slate-500">{student.email}</p>
                  </div>
                  <div className="space-y-1 text-right">
                    <p className="text-sm font-semibold text-slate-900">{formatVnd(student.total_spent)}</p>
                    <p className="text-xs font-medium text-slate-500">
                      {t('admin.dashboard.labels.coursesCount', { count: formatNumber(student.total_orders) })}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <p className="py-4 text-center text-slate-500">{t('admin.dashboard.empty.noStudents')}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
