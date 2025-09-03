import React, { useEffect, useState, useMemo, useCallback } from 'react';
import {
  BarChart3,
  TrendingUp,
  DollarSign,
  Activity,
  Loader2,
  ArrowUp,
  ArrowDown,
  FileText,
  Wallet,
  RefreshCw,
  PieChart,
  TrendingDown,
  CheckCircle,
  XCircle,
  Pause
} from 'lucide-react';
import {
  AreaChart,
  Area,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  XAxis,
  YAxis,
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

interface ApiResponse {
  userPerformance: UserPerformanceRecord[];
  withdrawals: Withdrawal[];
  profile: Profile;
}

interface StatCardProps {
  title: string;
  value: string;
  change?: number;
  icon: React.ComponentType<{ size?: number }>;
  color: string;
}

const STATUS_COLORS: Record<string, { bg: string; text: string; icon: React.ComponentType<{ size?: number }> }> = {
  approved: { bg: 'bg-green-100', text: 'text-green-800', icon: CheckCircle },
  pending: { bg: 'bg-yellow-100', text: 'text-yellow-800', icon: Pause },
  rejected: { bg: 'bg-red-100', text: 'text-red-800', icon: XCircle },
};

export default function UserAnalyticsPage() {
  const [data, setData] = useState<ApiResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState('');

  const fetchData = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true); else setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/user/analytics', {
        credentials: 'include',
        headers: { 'Cache-Control': 'no-cache' },
      });

      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      const result = await response.json();
      if (result.error) throw new Error(result.error);

      setData(result);
      setLastUpdated(new Date().toLocaleTimeString());
    } catch (error) {
      console.error('Failed to fetch performance data:', error);
      setError(error instanceof Error ? error.message : 'Failed to load data');
      setData(null);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const formatCurrency = useCallback((amount: number): string =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2 }).format(amount), []);

  const formatDate = useCallback((dateString: string): string =>
    new Date(dateString).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }), []);

  const computedPerformance = useMemo(() => {
    if (!data?.userPerformance) return [];

    const sorted = [...data.userPerformance].sort((a, b) => {
      const d = new Date(a.recordedAt).getTime() - new Date(b.recordedAt).getTime();
      return d !== 0 ? d : a.sequence - b.sequence;
    });

    const approvedWithdrawals = data.withdrawals.filter(w => w.status === 'approved');
    const totalWithdrawals = approvedWithdrawals.reduce((sum, w) => sum + w.amount, 0);

    let runningBalance = 0;

    return sorted.map((rec, idx) => {
      let adjustedIncome = 0;

      if (rec.totalWork > 0) {
        adjustedIncome = rec.income;
        runningBalance += adjustedIncome;
      } else if (rec.totalWork < 0) {
        adjustedIncome = 0;
        runningBalance += rec.totalWork;
      }

      const withdrawalAmount = idx === sorted.length - 1 ? totalWithdrawals : 0;
      runningBalance -= withdrawalAmount;

      return {
        ...rec,
        income: adjustedIncome,
        withdrawal: withdrawalAmount,
        endBalance: runningBalance,
      };
    });
  }, [data]);

  const mergedTimeline = useMemo(() => {
    if (!data) return [];

    const perfRecords = computedPerformance.map(r => ({
      id: r.id,
      type: "performance" as const,
      recordedAt: new Date(r.recordedAt),
      sequence: r.sequence,
      totalWork: r.totalWork,
      income: r.income,
      withdrawal: 0,
      endBalance: r.endBalance,
    }));

    const withdrawalRecords = data.withdrawals
      .filter(w => w.status === "approved")
      .map(w => ({
        id: w.id,
        type: "withdrawal" as const,
        recordedAt: new Date(w.createdAt),
        sequence: 0,
        totalWork: 0,
        income: 0,
        withdrawal: w.amount,
        endBalance: 0, // will be recalculated
      }));

    // merge + sort
    const merged = [...perfRecords, ...withdrawalRecords].sort(
      (a, b) => a.recordedAt.getTime() - b.recordedAt.getTime()
    );

    // recalc running balance properly
    let balance = 0;
    return merged.map(rec => {
      if (rec.type === "performance") {
        balance += rec.totalWork > 0 ? rec.income : rec.totalWork;
      } else if (rec.type === "withdrawal") {
        balance -= rec.withdrawal; // ✅ subtract withdrawal directly
      }

      return {
        ...rec,
        endBalance: balance, // ✅ always show balance (can be negative)
      };
    });
  }, [computedPerformance, data]);


  const stats = useMemo(() => {
    if (!computedPerformance.length || !data) return null;

    const latest = computedPerformance[computedPerformance.length - 1];
    const currentBalance = latest.endBalance;

    const totalIncome = computedPerformance.reduce((sum, item) => sum + item.income, 0);
    const totalWork = computedPerformance.reduce((sum, item) => sum + item.totalWork, 0);
    const totalWithdrawals = data.withdrawals
      .filter(w => w.status === 'approved')
      .reduce((sum, item) => sum + item.amount, 0);

    const avgShare = computedPerformance.reduce((sum, item) => sum + item.share, 0) / computedPerformance.length;

    let growthRate = 0;
    if (computedPerformance.length >= 2) {
      const latestIncome = computedPerformance[computedPerformance.length - 1].income;
      const prevIncome = computedPerformance[computedPerformance.length - 2].income;
      growthRate = prevIncome !== 0 ? ((latestIncome - prevIncome) / prevIncome) * 100 : 0;
    }

    return { totalIncome, totalWork, totalWithdrawals, currentBalance, avgShare, growthRate, recordCount: computedPerformance.length };
  }, [computedPerformance, data]);

  const chartData = useMemo(() => computedPerformance.map(item => ({
    date: new Date(item.recordedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    income: item.income,
    endBalance: item.endBalance,
    totalWork: item.totalWork,
    sequence: item.sequence,
  })), [computedPerformance]);

  const StatCard: React.FC<StatCardProps> = ({ title, value, change, icon: Icon, color }) => (
    <div className={`p-4 sm:p-6 rounded-xl ${color} border-2 hover:shadow-lg transition-all duration-300`}>
      <div className="flex items-center justify-between mb-3">
        <div className="p-2 rounded-lg bg-blue-600 text-white"><Icon size={20} /></div>
        {change !== undefined && (
          <div className={`flex items-center space-x-1 ${change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {change >= 0 ? <ArrowUp size={14} /> : <ArrowDown size={14} />}
            <span className="text-xs font-medium">{Math.abs(change).toFixed(1)}%</span>
          </div>
        )}
      </div>
      <h3 className="text-sm font-semibold text-blue-600 mb-1">{title}</h3>
      <p className="text-lg font-bold text-gray-800">{value}</p>
    </div>
  );

  if (loading) return <div className="flex justify-center items-center h-64"><Loader2 className="animate-spin h-12 w-12 text-blue-500" /></div>;
  if (error) return <div className="p-6 text-red-600">Error: {error}</div>;
  if (!data) return <div className="p-6">No data available</div>;

  return (
    <div className="w-full min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      <div className="max-w-7xl mx-auto p-6">
        <div className="mb-6 bg-white rounded-2xl p-6 shadow-sm">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold">Performance Analytics</h1>
              <p className="text-gray-600">Account: {data.profile.accountNumber} | Share: {data.profile.share}%</p>
              {lastUpdated && <p className="text-sm text-gray-400">Last updated: {lastUpdated}</p>}
            </div>
            <button onClick={() => fetchData(true)} disabled={refreshing} className="px-4 py-2 bg-blue-600 text-white rounded-lg">
              <RefreshCw className={`w-4 h-4 inline ${refreshing ? 'animate-spin' : ''}`} /> Refresh
            </button>
          </div>
        </div>

        {stats && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <StatCard title="Total Income" value={formatCurrency(stats.totalIncome)} change={stats.growthRate} icon={DollarSign} color="bg-blue-50 border-blue-200" />
            <StatCard title="Current Balance" value={formatCurrency(stats.currentBalance)} icon={Wallet} color="bg-green-50 border-green-200" />
            <StatCard title="Total Work" value={stats.totalWork.toLocaleString()} icon={Activity} color="bg-purple-50 border-purple-200" />
            <StatCard title="Total Withdrawals" value={formatCurrency(stats.totalWithdrawals)} icon={TrendingDown} color="bg-red-50 border-red-200" />
            <StatCard title="Data Count" value={stats.recordCount.toString()} icon={BarChart3} color="bg-pink-50 border-pink-200" />
            <StatCard title="Average Share" value={`${stats.avgShare.toFixed(1)}%`} icon={PieChart} color="bg-teal-50 border-teal-200" />
          </div>
        )}

        {chartData.length > 0 && (
          <div className="bg-white rounded-2xl p-6 mb-6">
            <h3 className="text-xl font-semibold mb-4 flex items-center"><TrendingUp className="w-6 h-6 mr-2 text-blue-600" />Performance Timeline</h3>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip formatter={(value, name) => [formatCurrency(value as number), name === 'income' ? 'Income' : 'Balance']} />
                  <Area type="monotone" dataKey="income" stroke="#10b981" fill="#10b98133" />
                  <Area type="monotone" dataKey="endBalance" stroke="#3b82f6" fill="#3b82f633" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {mergedTimeline.length > 0 && (
          <div className="bg-white rounded-2xl p-6 mb-6">
            <h3 className="text-xl font-semibold mb-4 flex items-center"><FileText className="w-6 h-6 mr-2 text-purple-600" />Merged Timeline</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="py-2 px-4 text-left">Date</th>
                    <th className="py-2 px-4 text-left">Type</th>
                    <th className="py-2 px-4 text-left">Sequence</th>
                    <th className="py-2 px-4 text-left">Work</th>
                    <th className="py-2 px-4 text-left">Income</th>
                    <th className="py-2 px-4 text-left">Withdrawal</th>
                    <th className="py-2 px-4 text-left">Balance</th>
                  </tr>
                </thead>
                <tbody>
                  {mergedTimeline.slice().reverse().map(record => (
                    <tr key={record.id} className="border-b hover:bg-gray-50">
                      <td className="py-2 px-4">{formatDate(record.recordedAt.toISOString())}</td>
                      <td className="py-2 px-4 capitalize">{record.type}</td>
                      <td className="py-2 px-4">{record.sequence > 0 ? `#${record.sequence}` : '-'}</td>
                      <td className="py-2 px-4">{record.totalWork ? record.totalWork.toLocaleString() : formatCurrency(0)}</td>
                      <td className="py-2 px-4 text-green-600">
                        {record.totalWork < 0 ? formatCurrency(0) : formatCurrency(record.income)}
                      </td>
                      <td className="py-2 px-4 text-red-600">
                        {record.withdrawal ? formatCurrency(record.withdrawal) : formatCurrency(0)}
                      </td>
                      <td className="py-2 px-4 text-blue-600">
                        {formatCurrency(record.endBalance)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
