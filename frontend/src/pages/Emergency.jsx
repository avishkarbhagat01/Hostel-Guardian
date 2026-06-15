import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import {
  ShieldAlert,
  AlertTriangle,
  Flame,
  UserCheck,
  CheckCircle,
  Clock,
  Phone,
  MapPin,
  FileText,
  Navigation,
} from 'lucide-react';

const Emergency = () => {
  const { user } = useAuth();
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Panic Form Trigger state
  const [type, setType] = useState('medical');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchAlerts = async () => {
    try {
      const response = await api.get('/alerts');
      if (response.data.success) {
        setAlerts(response.data.data);
      }
    } catch (err) {
      setError('Failed to fetch emergency dispatch alerts.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlerts();
  }, []);

  const handlePanicSubmit = async (e) => {
    e.preventDefault();
    if (!description || !location) {
      setError('Please specify description and location.');
      return;
    }

    setIsSubmitting(true);
    setError('');
    try {
      const response = await api.post('/alerts', {
        type,
        description,
        location,
      });

      if (response.data.success) {
        setSuccess('Emergency alert dispatched to wardens immediately.');
        setDescription('');
        setLocation('');
        fetchAlerts();
        setTimeout(() => setSuccess(''), 6000);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Panic dispatch failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAcknowledge = async (alertId, nextStatus) => {
    try {
      const response = await api.put(`/alerts/${alertId}/acknowledge`, { status: nextStatus });
      if (response.data.success) {
        setAlerts(alerts.map((a) => (a._id === alertId ? response.data.data : a)));
        setSuccess(`Alert marked as ${nextStatus}.`);
        setTimeout(() => setSuccess(''), 4000);
      }
    } catch (err) {
      setError('Failed to modify emergency status.');
    }
  };

  const getAlertIcon = (alertType) => {
    switch (alertType) {
      case 'medical':
        return <ShieldAlert className="h-6 w-6 text-red-500" />;
      case 'fire':
        return <Flame className="h-6 w-6 text-amber-500 animate-bounce" />;
      case 'intruder':
        return <AlertTriangle className="h-6 w-6 text-red-500 animate-pulse" />;
      default:
        return <Navigation className="h-6 w-6 text-indigo-500" />;
    }
  };

  return (
    <div className="space-y-8">
      {/* Alert Feedbacks */}
      {success && (
        <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm font-semibold text-emerald-500 fade-in">
          {success}
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-rose-500/20 bg-rose-500/10 p-4 text-sm font-semibold text-rose-500 fade-in">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* LEFT COLUMN: Emergency panic trigger form */}
        <div className="lg:col-span-1 rounded-2xl border border-red-500/20 bg-red-500/5 p-6 shadow-sm">
          <div className="flex items-center gap-2 text-red-500 mb-6">
            <ShieldAlert className="h-6 w-6 animate-pulse" />
            <h2 className="font-heading text-lg font-bold">Trigger Emergency</h2>
          </div>

          <p className="text-xs text-muted-foreground leading-relaxed mb-6">
            Double-check details before dispatch. Triggering alerts immediately notifies the campus Warden and Security Desk.
          </p>

          <form onSubmit={handlePanicSubmit} className="space-y-4">
            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Emergency Category</label>
              <div className="mt-1.5 grid grid-cols-2 gap-2">
                {['medical', 'fire', 'intruder', 'other'].map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setType(item)}
                    className={`rounded-xl border px-3 py-2 text-xs font-bold uppercase transition-all duration-150 ${
                      type === item
                        ? 'bg-red-600 border-red-700 text-white shadow-md'
                        : 'bg-card border-border hover:bg-secondary text-foreground'
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Detailed Description</label>
              <textarea
                rows="3"
                placeholder="e.g. Chest pain, smoke near electrical room..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-border bg-background px-3 py-2.5 text-xs sm:text-sm focus:border-red-500 focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Specific Room / Location</label>
              <input
                type="text"
                placeholder="e.g. Room 302, Block A"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-border bg-background px-3 py-2.5 text-xs sm:text-sm focus:border-red-500 focus:outline-none"
                required
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-4 w-full rounded-xl bg-red-600 py-3 text-xs sm:text-sm font-bold text-white shadow-lg shadow-red-600/30 hover:bg-red-700 hover:shadow-red-700/40 transition-all disabled:opacity-50"
            >
              {isSubmitting ? 'Dispatching...' : '🚨 Dispatch Panic Alert'}
            </button>
          </form>
        </div>

        {/* RIGHT COLUMN: Active / Logged Alerts Feed */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center gap-2 border-b border-border pb-4">
            <h2 className="font-heading text-lg font-bold text-foreground">Active Hostel Safety Dispatches</h2>
            <span className="rounded-full bg-red-600/10 px-2.5 py-0.5 text-xs font-bold text-red-500 animate-pulse">
              Live Monitor
            </span>
          </div>

          {loading ? (
            <div className="flex h-36 items-center justify-center">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
            </div>
          ) : alerts.length > 0 ? (
            <div className="space-y-4">
              {alerts.map((alert) => (
                <div
                  key={alert._id}
                  className={`rounded-2xl border p-5 shadow-sm transition-all duration-200 ${
                    alert.status === 'active'
                      ? 'border-red-500/30 bg-red-500/[0.02]'
                      : alert.status === 'acknowledged'
                      ? 'border-amber-500/20 bg-amber-500/[0.01]'
                      : 'border-border bg-card'
                  }`}
                >
                  <div className="flex items-start justify-between flex-wrap gap-4">
                    <div className="flex gap-4">
                      <div className="mt-1 flex h-12 w-12 items-center justify-center rounded-xl border border-border bg-card">
                        {getAlertIcon(alert.type)}
                      </div>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-heading font-bold text-sm uppercase text-foreground">
                            {alert.type} Incident
                          </h3>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                              alert.status === 'active'
                                ? 'bg-red-500/10 text-red-500 border border-red-500/20'
                                : alert.status === 'acknowledged'
                                ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                                : 'bg-emerald-500/10 text-emerald-500'
                            }`}
                          >
                            {alert.status}
                          </span>
                        </div>
                        <p className="mt-2 text-xs sm:text-sm font-medium text-foreground">
                          {alert.description}
                        </p>
                        {/* Student / Location details */}
                        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 text-xs text-muted-foreground">
                          <p className="flex items-center gap-1.5">
                            <MapPin className="h-3.5 w-3.5" />
                            {alert.location}
                          </p>
                          <p className="flex items-center gap-1.5">
                            <Phone className="h-3.5 w-3.5" />
                            {alert.sender?.name} ({alert.sender?.phone})
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Warden Action Console */}
                    {user?.role === 'warden' && alert.status !== 'resolved' && (
                      <div className="flex gap-2">
                        {alert.status === 'active' && (
                          <button
                            onClick={() => handleAcknowledge(alert._id, 'acknowledged')}
                            className="rounded-xl border border-amber-500/20 bg-amber-500/10 px-3 py-1.5 text-xs font-bold text-amber-500 hover:bg-amber-500/20 transition-all"
                          >
                            Acknowledge
                          </button>
                        )}
                        <button
                          onClick={() => handleAcknowledge(alert._id, 'resolved')}
                          className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-3 py-1.5 text-xs font-bold text-emerald-500 hover:bg-emerald-500/20 transition-all"
                        >
                          Resolve Alert
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-border p-12 text-center text-muted-foreground font-semibold">
              All clear. No safety emergency dispatches logged.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Emergency;
