import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import {
  FileText,
  AlertTriangle,
  Megaphone,
  CheckCircle2,
  Clock,
  Activity,
  ShieldAlert,
  ArrowRight,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';

const Dashboard = () => {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [compRes, alertRes, noticeRes] = await Promise.all([
          api.get('/complaints'),
          api.get('/alerts'),
          api.get('/notices'),
        ]);

        if (compRes.data.success) setComplaints(compRes.data.data);
        if (alertRes.data.success) setAlerts(alertRes.data.data);
        if (noticeRes.data.success) setNotices(noticeRes.data.data);
      } catch (err) {
        console.error('Error fetching dashboard metrics:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
      </div>
    );
  }

  // Aggregate statistics
  const totalComplaints = complaints.length;
  const pendingComplaints = complaints.filter((c) => c.status === 'pending').length;
  const inProgressComplaints = complaints.filter((c) => c.status === 'in-progress').length;
  const resolvedComplaints = complaints.filter((c) => c.status === 'resolved').length;
  const activeAlerts = alerts.filter((a) => a.status === 'active').length;

  // Chart Data 1: Status Breakdown
  const statusData = [
    { name: 'Pending', count: pendingComplaints, fill: '#ef4444' },
    { name: 'In Progress', count: inProgressComplaints, fill: '#f59e0b' },
    { name: 'Resolved', count: resolvedComplaints, fill: '#10b981' },
  ];

  // Chart Data 2: Category Breakdown
  const categoriesMap = complaints.reduce((acc, curr) => {
    acc[curr.category] = (acc[curr.category] || 0) + 1;
    return acc;
  }, {});

  const categoryColors = {
    plumbing: '#6366f1',
    electrical: '#eab308',
    cleaning: '#10b981',
    security: '#ef4444',
    internet: '#3b82f6',
    other: '#6b7280',
  };

  const categoryData = Object.keys(categoriesMap).map((cat) => ({
    name: cat.charAt(0).toUpperCase() + cat.slice(1),
    value: categoriesMap[cat],
    color: categoryColors[cat] || '#8884d8',
  }));

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-foreground">
              Hello, {user?.name}!
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              Here is what's happening at <span className="font-semibold text-primary">{user?.hostelName}</span> today.
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-xl bg-primary/10 px-4 py-2 text-sm font-semibold text-primary">
            <Activity className="h-4.5 w-4.5" />
            System Live & Monitored
          </div>
        </div>
      </div>

      {/* Emergency Active Alert Flash banner */}
      {activeAlerts > 0 && (
        <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-5 shadow-lg animate-pulse">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-3">
              <ShieldAlert className="h-6 w-6 text-red-500" />
              <div>
                <p className="font-heading font-bold text-red-500">
                  CRITICAL SAFETY ALERT ACTIVE
                </p>
                <p className="text-xs text-red-400 mt-0.5">
                  There {activeAlerts === 1 ? 'is 1 active emergency alert' : `are ${activeAlerts} active emergency alerts`} pending in your hostel.
                </p>
              </div>
            </div>
            <Link
              to="/emergency"
              className="flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white hover:bg-red-700 transition-colors"
            >
              Go to Safety Hub
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      )}

      {/* Statistics Cards Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Total complaints */}
        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm hover:shadow-md transition-all duration-200">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-muted-foreground">Total Complaints</p>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-500">
              <FileText className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-4 font-heading text-3xl font-bold tracking-tight text-foreground">
            {totalComplaints}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Tickets submitted in {user?.hostelName}
          </p>
        </div>

        {/* Pending complaints */}
        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm hover:shadow-md transition-all duration-200">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-muted-foreground">Pending Action</p>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-500/10 text-rose-500">
              <Clock className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-4 font-heading text-3xl font-bold tracking-tight text-foreground">
            {pendingComplaints}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Awaiting warden verification
          </p>
        </div>

        {/* Resolved complaints */}
        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm hover:shadow-md transition-all duration-200">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-muted-foreground">Resolved Issues</p>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-500">
              <CheckCircle2 className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-4 font-heading text-3xl font-bold tracking-tight text-foreground">
            {resolvedComplaints}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Issues successfully closed
          </p>
        </div>

        {/* Safety Incidents */}
        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm hover:shadow-md transition-all duration-200">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-muted-foreground">Safety Alerts</p>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-500/10 text-red-500">
              <AlertTriangle className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-4 font-heading text-3xl font-bold tracking-tight text-foreground">
            {activeAlerts}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Active emergencies registered
          </p>
        </div>
      </div>

      {/* Analytical Charts Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Status Breakdown Bar chart */}
        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm lg:col-span-2">
          <h3 className="font-heading text-lg font-bold tracking-tight text-foreground mb-6">
            Complaints Status Analysis
          </h3>
          <div className="h-64 w-full">
            {totalComplaints > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={statusData} barSize={40}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.15} />
                  <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip cursor={{ fill: 'transparent' }} />
                  <Bar dataKey="count" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-sm font-semibold text-muted-foreground">
                No complaint ticket data registered to chart.
              </div>
            )}
          </div>
        </div>

        {/* Category Breakdown Pie chart */}
        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
          <h3 className="font-heading text-lg font-bold tracking-tight text-foreground mb-6">
            Category Breakdown
          </h3>
          <div className="h-64 w-full flex flex-col items-center justify-center">
            {categoryData.length > 0 ? (
              <>
                <ResponsiveContainer width="100%" height="75%">
                  <PieChart>
                    <Pie
                      data={categoryData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={75}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {categoryData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                {/* Labels legend */}
                <div className="flex flex-wrap gap-x-4 gap-y-1 justify-center mt-2">
                  {categoryData.map((entry, index) => (
                    <div key={entry.name} className="flex items-center gap-1 text-[11px] font-bold">
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: entry.color }}></span>
                      <span className="text-muted-foreground">{entry.name}</span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="text-sm font-semibold text-muted-foreground text-center">
                No category data logged yet.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Notices Board Sidebar summary */}
      <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
        <div className="flex items-center justify-between border-b border-border pb-4 mb-4">
          <div className="flex items-center gap-2">
            <Megaphone className="h-5 w-5 text-primary" />
            <h3 className="font-heading text-lg font-bold tracking-tight text-foreground">
              Recent Announcements
            </h3>
          </div>
          <Link to="/notices" className="text-xs font-bold text-primary hover:underline">
            View Notice Board →
          </Link>
        </div>

        {notices.length > 0 ? (
          <div className="space-y-4">
            {notices.slice(0, 3).map((notice) => (
              <div
                key={notice._id}
                className="group relative rounded-xl border border-border bg-background p-4 hover:border-primary/40 hover:bg-muted/5 transition-all duration-200"
              >
                <div className="flex items-start justify-between">
                  <h4 className="font-heading font-bold text-foreground group-hover:text-primary transition-colors text-sm sm:text-base">
                    {notice.title}
                  </h4>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground bg-secondary px-2.5 py-1 rounded-full">
                    {new Date(notice.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <p className="mt-2 text-xs sm:text-sm text-muted-foreground line-clamp-2">
                  {notice.content}
                </p>
                <div className="mt-3 text-[10px] font-semibold text-muted-foreground">
                  Posted by <span className="text-foreground">{notice.createdBy?.name}</span> ({notice.createdBy?.role})
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-8 text-center text-sm font-semibold text-muted-foreground">
            No active notices or warnings posted yet.
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
