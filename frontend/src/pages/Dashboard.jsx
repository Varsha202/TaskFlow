import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  ListTodo,
  TrendingUp,
  AlertCircle,
  Flame,
  ArrowUpRight,
} from 'lucide-react';
import StatCard from '../components/dashboard/StatCard';
import TaskCharts from '../components/dashboard/TaskCharts';
import RecentTasks from '../components/dashboard/RecentTasks';
import Loading from '../components/common/Loading';
import taskService from '../services/taskService';

export default function Dashboard({ onNavigate, onEditTask }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchStats = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await taskService.getDashboardStats();
      setStats(data);
    } catch (err) {
      setError(err.message || 'Failed to load dashboard statistics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading && !stats) {
    return <Loading message="Loading dashboard statistics..." />;
  }

  if (error) {
    return (
      <div className="bg-rose-50 border border-rose-200 rounded-xl p-6 text-center">
        <AlertCircle className="w-8 h-8 text-rose-500 mx-auto mb-2" />
        <h3 className="text-sm font-bold text-rose-800 mb-1">Failed to Load Dashboard</h3>
        <p className="text-xs text-rose-600 mb-4">{error}</p>
        <button
          onClick={fetchStats}
          className="px-4 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg transition-colors"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 4 Main Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <StatCard
          title="Total Tasks"
          value={stats?.total_tasks ?? 0}
          subtitle="All recorded tasks"
          icon={ListTodo}
          colorScheme="slate"
        />
        <StatCard
          title="To Do"
          value={stats?.todo_tasks ?? 0}
          subtitle="Awaiting start"
          icon={Clock}
          colorScheme="indigo"
          badgeText="Pending"
          badgeColor="slate"
        />
        <StatCard
          title="In Progress"
          value={stats?.in_progress_tasks ?? 0}
          subtitle="Currently active"
          icon={TrendingUp}
          colorScheme="blue"
          badgeText="Active"
        />
        <StatCard
          title="Completed"
          value={stats?.completed_tasks ?? 0}
          subtitle={`${stats?.completion_percentage ?? 0}% completed`}
          icon={CheckCircle2}
          colorScheme="emerald"
          badgeText={`${stats?.completion_percentage ?? 0}%`}
          badgeColor="emerald"
        />
      </div>

      {/* Highlights Banner: Overdue, High-Priority, Completion */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Overdue */}
        <div
          onClick={() => onNavigate('all-tasks', { overdue: true })}
          className={`rounded-xl border p-4 transition-all cursor-pointer flex items-center justify-between ${
            (stats?.overdue_tasks ?? 0) > 0
              ? 'bg-rose-50/70 border-rose-200 hover:bg-rose-50'
              : 'bg-white border-slate-200 hover:bg-slate-50'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
              (stats?.overdue_tasks ?? 0) > 0 ? 'bg-rose-100 text-rose-600' : 'bg-slate-100 text-slate-500'
            }`}>
              <AlertCircle className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500">Overdue Tasks</p>
              <p className={`text-xl font-bold ${
                (stats?.overdue_tasks ?? 0) > 0 ? 'text-rose-700' : 'text-slate-800'
              }`}>
                {stats?.overdue_tasks ?? 0}
              </p>
            </div>
          </div>
          <ArrowUpRight className="w-4 h-4 text-slate-400" />
        </div>

        {/* High Priority */}
        <div
          onClick={() => onNavigate('all-tasks', { priority: 'High' })}
          className="bg-white rounded-xl border border-slate-200 p-4 hover:bg-slate-50 transition-all cursor-pointer flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <Flame className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500">High Priority</p>
              <p className="text-xl font-bold text-slate-800">
                {stats?.high_priority_tasks ?? 0}
              </p>
            </div>
          </div>
          <ArrowUpRight className="w-4 h-4 text-slate-400" />
        </div>

        {/* Completion Progress */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-center justify-between">
          <div className="flex-1 pr-4">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-600 mb-1.5">
              <span>Overall Progress</span>
              <span>{stats?.completion_percentage ?? 0}%</span>
            </div>
            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
              <div
                className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                style={{ width: `${stats?.completion_percentage ?? 0}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <TaskCharts
        statusDistribution={stats?.status_distribution || []}
        priorityDistribution={stats?.priority_distribution || []}
        completionPercentage={stats?.completion_percentage || 0}
      />

      {/* Recent & Upcoming Lists */}
      <RecentTasks
        recentTasks={stats?.recent_tasks || []}
        upcomingTasks={stats?.upcoming_tasks || []}
        onViewAll={() => onNavigate('all-tasks')}
        onTaskClick={(task) => onEditTask(task)}
      />
    </div>
  );
}
