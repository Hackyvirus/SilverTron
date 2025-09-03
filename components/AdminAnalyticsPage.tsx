import React, { useEffect, useState, useMemo, useCallback } from 'react';
import {
  BarChart3,
  TrendingUp,
  DollarSign,
  Users,
  Calendar,
  Activity,
  Loader2,
  ArrowUp,
  ArrowDown,
  FileText,
  Clock,
  Target,
  Wallet,
  RefreshCw,
  AlertCircle,
  PieChart,
  TrendingDown,
  CheckCircle,
  XCircle,
  Pause,
  Search,
  Filter,
  Download,
  Eye,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import {
  AreaChart,
  Area,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  XAxis,
  YAxis,
  LineChart,
  Line,
  PieChart as RechartsPieChart,
  Cell,
  BarChart,
  Bar,
  Pie
} from 'recharts';

interface Profile {
  id: string;
  share: number;
  accountNumber: string;
  fullName: string;
  email: string;
}

interface UserPerformanceRecord {
  id: string;
  profileId: string;
  recordedAt: string;
  sequence: number;
  accountNumber: number;
  totalWork: number;
  share: number;
  income: number;
  withdrawal: number;
  endBalance: number;
}

interface Withdrawal {
  id: string;
  profileId: string;
  amount: number;
  reason: string;
  status: string;
  reviewedAt: string | null;
  createdAt: string;
}

interface UserData {
  profile: Profile;
  userPerformance: UserPerformanceRecord[];
  withdrawals: Withdrawal[];
}

interface AdminApiResponse {
  users: UserData[];
  totalUsers: number;
  totalActiveUsers: number;
}

interface UserStats {
  profileId: string;
  profile: Profile;
  totalIncome: number;
  totalWork: number;
  totalWithdrawals: number;
  currentBalance: number;
  yourEarnings: number;
  netAmount: number;
  recordCount: number;
  lastActivity: string;
  growthRate: number;
  status: 'active' | 'inactive';
}

interface StatCardProps {
  title: string;
  value: string;
  change?: number;
  icon: React.ComponentType<{ size?: number }>;
  color: string;
  trend?: 'up' | 'down' | 'neutral';
  description?: string;
}

const COLORS = ['#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#f97316', '#84cc16', '#ec4899'];

const STATUS_COLORS: Record<string, { bg: string; text: string; icon: React.ComponentType<{ size?: number }> }> = {
  'approved': { bg: 'bg-green-100', text: 'text-green-800', icon: CheckCircle },
  'pending': { bg: 'bg-yellow-100', text: 'text-yellow-800', icon: Pause },
  'rejected': { bg: 'bg-red-100', text: 'text-red-800', icon: XCircle },
};

export default function AdminAnalyticsDashboard() {
  const [data, setData] = useState<AdminApiResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [sortBy, setSortBy] = useState<'income' | 'work' | 'balance' | 'activity'>('income');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [selectedUser, setSelectedUser] = useState<UserStats | null>(null);
  const [showUserModal, setShowUserModal] = useState<boolean>(false);

  const fetchData = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);
    
    try {
      // Simulated admin API call - replace with your actual admin endpoint
      const response = await fetch('/api/admin/analytics', {
        credentials: 'include',
        headers: {
          'Cache-Control': 'no-cache',
        },
      });

      if (!response.ok) {
        // For demo purposes, using mock data if API fails
        const mockData: AdminApiResponse = {
          users: generateMockUsers(25),
          totalUsers: 25,
          totalActiveUsers: 18
        };
        setData(mockData);
        setLastUpdated(new Date().toLocaleTimeString());
        return;
      }

      const result = await response.json();
      
      if (result.error) {
        throw new Error(result.error);
      }

      setData(result);
      setLastUpdated(new Date().toLocaleTimeString());
        
    } catch (error) {
      console.error('Failed to fetch admin data:', error);
      // Fallback to mock data for demo
      const mockData: AdminApiResponse = {
        users: generateMockUsers(25),
        totalUsers: 25,
        totalActiveUsers: 18
      };
      setData(mockData);
      setLastUpdated(new Date().toLocaleTimeString());
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // Generate mock data for demonstration
  const generateMockUsers = useCallback((count: number): UserData[] => {
    const users: UserData[] = [];
    const names = ['John Doe', 'Jane Smith', 'Mike Johnson', 'Sarah Wilson', 'David Brown', 'Lisa Davis', 'Chris Miller', 'Amy Garcia', 'Tom Anderson', 'Maria Rodriguez'];
    
    for (let i = 0; i < count; i++) {
      const profile: Profile = {
        id: `profile-${i + 1}`,
        accountNumber: `ACC${1000 + i}`,
        fullName: names[i % names.length] + ` ${i + 1}`,
        email: `user${i + 1}@example.com`,
        share: Math.floor(Math.random() * 20) + 5
      };

      const performanceRecords: UserPerformanceRecord[] = [];
      const withdrawals: Withdrawal[] = [];
      
      // Generate 5-15 performance records per user
      const recordCount = Math.floor(Math.random() * 10) + 5;
      let balance = Math.floor(Math.random() * 10000) + 5000;
      
      for (let j = 0; j < recordCount; j++) {
        const income = Math.floor(Math.random() * 2000) + 500;
        const work = Math.floor(Math.random() * 500) + 100;
        const withdrawal = Math.random() > 0.7 ? Math.floor(Math.random() * 500) : 0;
        
        balance += income - withdrawal;
        
        performanceRecords.push({
          id: `perf-${i}-${j}`,
          profileId: profile.id,
          recordedAt: new Date(Date.now() - (recordCount - j) * 24 * 60 * 60 * 1000).toISOString(),
          sequence: j + 1,
          accountNumber: parseInt(profile.accountNumber.replace('ACC', '')),
          totalWork: work,
          share: profile.share,
          income,
          withdrawal,
          endBalance: balance
        });
      }

      // Generate 0-5 withdrawals per user
      const withdrawalCount = Math.floor(Math.random() * 6);
      for (let k = 0; k < withdrawalCount; k++) {
        const statuses = ['approved', 'pending', 'rejected'];
        withdrawals.push({
          id: `withdrawal-${i}-${k}`,
          profileId: profile.id,
          amount: Math.floor(Math.random() * 1000) + 100,
          reason: 'Monthly withdrawal',
          status: statuses[Math.floor(Math.random() * statuses.length)],
          reviewedAt: Math.random() > 0.3 ? new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString() : null,
          createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString()
        });
      }

      users.push({
        profile,
        userPerformance: performanceRecords,
        withdrawals
      });
    }
    
    return users;
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const formatCurrency = useCallback((amount: number): string =>
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount), []);

  const formatDate = useCallback((dateString: string): string =>
    new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }), []);

  const userStats = useMemo((): UserStats[] => {
    if (!data?.users) return [];

    return data.users.map(userData => {
      const { profile, userPerformance, withdrawals } = userData;
      
      const totalIncome = userPerformance.reduce((sum, item) => sum + item.income, 0);
      const totalWork = userPerformance.reduce((sum, item) => sum + item.totalWork, 0);
      const totalWithdrawals = withdrawals.reduce((sum, item) => sum + item.amount, 0);
      const currentBalance = userPerformance.length > 0 ? userPerformance[userPerformance.length - 1].endBalance : 0;
      const yourEarnings = totalIncome * (profile.share / 100);
      const netAmount = Math.max(0, yourEarnings - totalWithdrawals);
      const lastActivity = userPerformance.length > 0 ? userPerformance[userPerformance.length - 1].recordedAt : '';
      
      // Calculate growth rate
      let growthRate = 0;
      if (userPerformance.length >= 2) {
        const latest = userPerformance[userPerformance.length - 1].income;
        const previous = userPerformance[userPerformance.length - 2].income;
        growthRate = previous !== 0 ? ((latest - previous) / previous) * 100 : 0;
      }

      // Determine if user is active (activity in last 7 days)
      const lastActivityDate = new Date(lastActivity);
      const daysSinceLastActivity = (Date.now() - lastActivityDate.getTime()) / (1000 * 60 * 60 * 24);
      const status = daysSinceLastActivity <= 7 ? 'active' : 'inactive';

      return {
        profileId: profile.id,
        profile,
        totalIncome,
        totalWork,
        totalWithdrawals,
        currentBalance,
        yourEarnings,
        netAmount,
        recordCount: userPerformance.length,
        lastActivity,
        growthRate,
        status
      };
    });
  }, [data]);

  const overallStats = useMemo(() => {
    if (!userStats.length) return null;

    const totalIncome = userStats.reduce((sum, user) => sum + user.totalIncome, 0);
    const totalWork = userStats.reduce((sum, user) => sum + user.totalWork, 0);
    const totalWithdrawals = userStats.reduce((sum, user) => sum + user.totalWithdrawals, 0);
    const totalBalance = userStats.reduce((sum, user) => sum + user.currentBalance, 0);
    // const totalEarnings = userStats.reduce((sum, user) => sum + user.yourEarnings, 0);
    const totalNet = userStats.reduce((sum, user) => sum + user.netAmount, 0);
    const activeUsers = userStats.filter(user => user.status === 'active').length;
    const avgGrowthRate = userStats.reduce((sum, user) => sum + user.growthRate, 0) / userStats.length;

    return {
      totalUsers: userStats.length,
      activeUsers,
      totalIncome,
      totalWork,
      totalWithdrawals,
      totalBalance,
      // totalEarnings,
      totalNet,
      avgGrowthRate
    };
  }, [userStats]);

// Replace the filteredAndSortedUsers useMemo with this fixed version:

const filteredAndSortedUsers = useMemo(() => {
  let filtered = userStats.filter(user => {
    const searchLower = searchTerm.toLowerCase();
    const fullName = user.profile.fullName?.toLowerCase() || '';
    const email = user.profile.email?.toLowerCase() || '';
    const accountNumber = user.profile.accountNumber?.toLowerCase() || '';
    
    return fullName.includes(searchLower) ||
           email.includes(searchLower) ||
           accountNumber.includes(searchLower);
  });

  return filtered.sort((a, b) => {
    let aValue, bValue;
    switch (sortBy) {
      case 'income':
        aValue = a.totalIncome;
        bValue = b.totalIncome;
        break;
      case 'work':
        aValue = a.totalWork;
        bValue = b.totalWork;
        break;
      case 'balance':
        aValue = a.currentBalance;
        bValue = b.currentBalance;
        break;
      case 'activity':
        aValue = new Date(a.lastActivity).getTime();
        bValue = new Date(b.lastActivity).getTime();
        break;
      default:
        return 0;
    }
    
    if (sortOrder === 'desc') {
      return bValue - aValue;
    }
    return aValue - bValue;
  });
}, [userStats, searchTerm, sortBy, sortOrder]);

  const topPerformersData = useMemo(() => {
    return userStats
      .sort((a, b) => b.totalIncome - a.totalIncome)
      .slice(0, 10)
      .map(user => ({
        name: user.profile.fullName,
        income: user.totalIncome,
        work: user.totalWork,
        earnings: user.yourEarnings
      }));
  }, [userStats]);

  const activityData = useMemo(() => {
    if (!data?.users) return [];

    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - i));
      return {
        date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        users: 0,
        income: 0,
        work: 0
      };
    });

    data.users.forEach(userData => {
      userData.userPerformance.forEach(record => {
        const recordDate = new Date(record.recordedAt);
        const dayIndex = last7Days.findIndex(day => {
          const dayDate = new Date(day.date + ', ' + new Date().getFullYear());
          return dayDate.toDateString() === recordDate.toDateString();
        });
        
        if (dayIndex !== -1) {
          last7Days[dayIndex].users += 1;
          last7Days[dayIndex].income += record.income;
          last7Days[dayIndex].work += record.totalWork;
        }
      });
    });

    return last7Days;
  }, [data]);

  const withdrawalStatusData = useMemo(() => {
    if (!data?.users) return [];

    const statusCounts = data.users.reduce((acc, userData) => {
      userData.withdrawals.forEach(withdrawal => {
        acc[withdrawal.status] = (acc[withdrawal.status] || 0) + 1;
      });
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(statusCounts).map(([name, value]) => ({ name, value }));
  }, [data]);

  const StatCard: React.FC<StatCardProps> = ({ title, value, change, icon: Icon, color, description }) => (
    <div className={`p-4 sm:p-6 rounded-xl sm:rounded-2xl ${color} border hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1 group`}>
      <div className="flex items-center justify-between mb-3 sm:mb-4">
        <div className="p-2 sm:p-3 rounded-lg sm:rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 text-white group-hover:scale-110 transition-transform duration-300">
          <Icon size={20} />
        </div>
        {change !== undefined && (
          <div className={`flex items-center space-x-1 ${change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {change >= 0 ? <ArrowUp size={14} /> : <ArrowDown size={14} />}
            <span className="text-xs sm:text-sm font-medium">{Math.abs(change).toFixed(1)}%</span>
          </div>
        )}
      </div>
      <h3 className="text-sm sm:text-lg font-semibold text-blue-600 mb-1">{title}</h3>
      <p className="text-lg sm:text-2xl font-bold text-gray-800 break-words">{value}</p>
      {description && <p className="text-xs text-gray-500 mt-1">{description}</p>}
    </div>
  );

  const UserModal = ({ user, onClose }: { user: UserStats; onClose: () => void }) => {
    const userData = data?.users.find(u => u.profile.id === user.profileId);
    if (!userData) return null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl p-6 max-w-4xl w-full max-h-[90vh] overflow-y-auto">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-800">{user.profile.fullName}</h2>
              <p className="text-gray-600">{user.profile.email} • Account: {user.profile.accountNumber}</p>
            </div>
            <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
              <XCircle size={24} />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-blue-50 p-4 rounded-lg">
              <h3 className="font-semibold text-blue-800 mb-2">Total Income</h3>
              <p className="text-2xl font-bold text-blue-700">{formatCurrency(user.totalIncome)}</p>
            </div>
            <div className="bg-green-50 p-4 rounded-lg">
              <h3 className="font-semibold text-green-800 mb-2">Current Balance</h3>
              <p className="text-2xl font-bold text-green-700">{formatCurrency(user.currentBalance)}</p>
            </div>
            <div className="bg-purple-50 p-4 rounded-lg">
              <h3 className="font-semibold text-purple-800 mb-2">Total Work</h3>
              <p className="text-2xl font-bold text-purple-700">{user.totalWork.toLocaleString()}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Performance Records */}
            <div>
              <h3 className="text-lg font-semibold mb-4">Recent Performance</h3>
              <div className="bg-gray-50 rounded-lg p-4 max-h-64 overflow-y-auto">
                {userData.userPerformance.slice(-5).reverse().map(record => (
                  <div key={record.id} className="flex justify-between items-center py-2 border-b border-gray-200 last:border-b-0">
                    <div>
                      <p className="text-sm font-medium">{formatDate(record.recordedAt)}</p>
                      <p className="text-xs text-gray-500">Seq #{record.sequence}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-green-600">{formatCurrency(record.income)}</p>
                      <p className="text-xs text-gray-500">{record.totalWork} work</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Withdrawals */}
            <div>
              <h3 className="text-lg font-semibold mb-4">Recent Withdrawals</h3>
              <div className="bg-gray-50 rounded-lg p-4 max-h-64 overflow-y-auto">
                {userData.withdrawals.slice(-5).reverse().map(withdrawal => {
                  const statusConfig = STATUS_COLORS[withdrawal.status.toLowerCase()] || STATUS_COLORS.pending;
                  const StatusIcon = statusConfig.icon;
                  
                  return (
                    <div key={withdrawal.id} className="flex justify-between items-center py-2 border-b border-gray-200 last:border-b-0">
                      <div>
                        <p className="text-sm font-medium">{formatDate(withdrawal.createdAt)}</p>
                        <p className="text-xs text-gray-500">{withdrawal.reason}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium text-red-600">{formatCurrency(withdrawal.amount)}</p>
                        <div className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs ${statusConfig.bg} ${statusConfig.text}`}>
                          <StatusIcon size={10} />
                          {withdrawal.status}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-center">
          <Loader2 className="animate-spin h-12 w-12 text-blue-500 mx-auto mb-4" />
          <p className="text-gray-600 text-lg">Loading admin dashboard...</p>
          <p className="text-gray-400 text-sm mt-2">Aggregating user data</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-center p-8 bg-red-50 rounded-xl border border-red-200 max-w-md">
          <div className="w-16 h-16 mx-auto mb-4 bg-red-100 rounded-full flex items-center justify-center">
            <AlertCircle className="w-8 h-8 text-red-600" />
          </div>
          <h3 className="text-lg font-semibold text-red-800 mb-2">Error Loading Data</h3>
          <p className="text-red-600 mb-4">{error}</p>
          <button 
            onClick={() => fetchData(false)}
            className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      <div className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-8 py-4 sm:py-8">
        {/* Header */}
        <div className="mb-6 bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-2">Admin Dashboard</h1>
              <p className="text-gray-600">Monitor all user performance, earnings, and system analytics</p>
              {lastUpdated && (
                <p className="text-sm text-gray-400 mt-1">Last updated: {lastUpdated}</p>
              )}
            </div>
            <div className="flex gap-2">
              <button className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
                <Download className="w-4 h-4" />
                <span>Export</span>
              </button>
              <button
                onClick={() => fetchData(true)}
                disabled={refreshing}
                className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
              >
                <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
            </div>
          </div>
        </div>

        {/* Overall Stats */}
        {overallStats && (
          <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 mb-8">
            <StatCard
              title="Total Users"
              value={overallStats.totalUsers.toString()}
              icon={Users}
              color="bg-blue-50 border-blue-200"
              description={`${overallStats.activeUsers} active users`}
            />
            <StatCard
              title="Total Income"
              value={formatCurrency(overallStats.totalIncome)}
              change={overallStats.avgGrowthRate}
              icon={DollarSign}
              color="bg-green-50 border-green-200"
            />
            <StatCard
              title="Total Work"
              value={overallStats.totalWork.toLocaleString()}
              icon={Activity}
              color="bg-purple-50 border-purple-200"
            />
            <StatCard
              title="Total Balance"
              value={formatCurrency(overallStats.totalBalance)}
              icon={Wallet}
              color="bg-orange-50 border-orange-200"
            />
            {/* <StatCard
              title="User Earnings"
              value={formatCurrency(overallStats.totalEarnings)}
              icon={Target}
              color="bg-indigo-50 border-indigo-200"
            /> */}
            <StatCard
              title="Total Withdrawals"
              value={formatCurrency(overallStats.totalWithdrawals)}
              icon={TrendingDown}
              color="bg-red-50 border-red-200"
            />
            <StatCard
              title="Net Amount"
              value={formatCurrency(overallStats.totalNet)}
              icon={FileText}
              color="bg-pink-50 border-pink-200"
            />
            <StatCard
              title="Active Rate"
              value={`${((overallStats.activeUsers / overallStats.totalUsers) * 100).toFixed(1)}%`}
              icon={TrendingUp}
              color="bg-teal-50 border-teal-200"
            />
          </div>
        )}

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Activity Chart */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
            <h3 className="text-xl font-semibold mb-6 flex items-center">
              <Activity className="w-6 h-6 mr-2 text-blue-600" />
              7-Day Activity
            </h3>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={activityData}>
                  <defs>
                    <linearGradient id="colorActivity" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.1}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="date" tick={{ fontSize: 12 }} stroke="#6b7280" />
                  <YAxis tick={{ fontSize: 12 }} stroke="#6b7280" />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="income"
                    stroke="#3b82f6"
                    strokeWidth={3}
                    fill="url(#colorActivity)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Top Performers */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
            <h3 className="text-xl font-semibold mb-6 flex items-center">
              <TrendingUp className="w-6 h-6 mr-2 text-green-600" />
              Top Performers
            </h3>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topPerformersData}>
                  <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis 
                    dataKey="name" 
                    tick={{ fontSize: 10 }} 
                    angle={-45} 
                    textAnchor="end" 
                    interval={0} 
                  />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="income" fill="#10b981" />
                  <Bar dataKey="earnings" fill="#6366f1" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Withdrawals Pie Chart */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200 mb-8">
          <h3 className="text-xl font-semibold mb-6 flex items-center">
            <PieChart className="w-6 h-6 mr-2 text-purple-600" />
            Withdrawals Status
          </h3>
          <div className="h-80">
            <ResponsiveContainer>
              <RechartsPieChart>
                <Tooltip />
                <Pie
                  data={withdrawalStatusData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  label
                >
                  {withdrawalStatusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
              </RechartsPieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Users Table */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
          <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
            <h3 className="text-xl font-semibold text-gray-800">Users Overview</h3>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:flex-none">
                <Search className="w-4 h-4 absolute left-2 top-2.5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search users..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8 pr-3 py-2 border rounded-lg w-full sm:w-64 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="relative">
                <button
                  className="flex items-center px-3 py-2 border rounded-lg text-sm bg-gray-50 hover:bg-gray-100"
                  onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                >
                  <Filter className="w-4 h-4 mr-1" />
                  Sort by {sortBy} 
                  {sortOrder === 'asc' ? <ChevronUp className="w-4 h-4 ml-1" /> : <ChevronDown className="w-4 h-4 ml-1" />}
                </button>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-gray-600">
              <thead className="bg-gray-50 text-gray-700 text-xs uppercase">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Account</th>
                  <th className="px-4 py-3">Income</th>
                  <th className="px-4 py-3">Work</th>
                  <th className="px-4 py-3">Balance</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {filteredAndSortedUsers.map(user => (
                  <tr key={user.profileId} className="border-b hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-gray-900">{user.profile.fullName}</td>
                    <td className="px-4 py-3">{user.profile.accountNumber}</td>
                    <td className="px-4 py-3 text-green-600">{formatCurrency(user.totalIncome)}</td>
                    <td className="px-4 py-3">{user.totalWork.toLocaleString()}</td>
                    <td className="px-4 py-3">{formatCurrency(user.currentBalance)}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${user.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'}`}>
                        {user.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => {
                          setSelectedUser(user);
                          setShowUserModal(true);
                        }}
                        className="flex items-center gap-1 text-blue-600 hover:underline"
                      >
                        <Eye size={14} /> View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {showUserModal && selectedUser && (
          <UserModal user={selectedUser} onClose={() => setShowUserModal(false)} />
        )}
      </div>
    </div>
  );
}
