import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { Megaphone, Plus, Trash2, Calendar, Users, Eye, X } from 'lucide-react';

const Notices = () => {
  const { user } = useAuth();
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Drawer / Form state
  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [targetHostel, setTargetHostel] = useState('All');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchNotices = async () => {
    try {
      const response = await api.get('/notices');
      if (response.data.success) {
        setNotices(response.data.data);
      }
    } catch (err) {
      setError('Could not load announcements board.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotices();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !content) {
      setError('Please provide title and content body.');
      return;
    }

    setIsSubmitting(true);
    setError('');
    try {
      const response = await api.post('/notices', { title, content, targetHostel });
      if (response.data.success) {
        setSuccess('Announcement published.');
        setTitle('');
        setContent('');
        setTargetHostel('All');
        setIsOpen(false);
        fetchNotices();
        setTimeout(() => setSuccess(''), 4000);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to post announcement.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (noticeId) => {
    if (!window.confirm('Delete this announcement forever?')) return;
    try {
      const response = await api.delete(`/notices/${noticeId}`);
      if (response.data.success) {
        setNotices(notices.filter((n) => n._id !== noticeId));
        setSuccess('Notice deleted.');
        setTimeout(() => setSuccess(''), 4000);
      }
    } catch (err) {
      setError('Could not delete notice.');
    }
  };

  const hostels = ['All', 'Ramanujan Hall', 'Newton Block', 'C.V. Raman Hall', 'Curie Block', 'Aryabhata Block'];

  return (
    <div className="space-y-6">
      {/* Alert panels */}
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

      {/* Header action */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-muted-foreground">
            Official announcements, warnings, and general directives
          </p>
        </div>
        {user?.role === 'warden' && (
          <button
            onClick={() => setIsOpen(true)}
            className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-white hover:bg-primary/95 transition-all shadow-md shadow-primary/10"
          >
            <Plus className="h-4.5 w-4.5" />
            Create Announcement
          </button>
        )}
      </div>

      {/* Grid bulletin board */}
      {loading ? (
        <div className="flex h-48 items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
        </div>
      ) : notices.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {notices.map((notice) => {
            const isCreator = notice.createdBy?._id === user?._id || user?.role === 'admin';
            return (
              <div
                key={notice._id}
                className="flex flex-col justify-between rounded-2xl border border-border bg-card p-6 shadow-sm hover:border-primary/40 hover:shadow-md transition-all duration-200"
              >
                <div>
                  <div className="flex items-start justify-between">
                    <span className="rounded-full bg-primary/10 px-2.5 py-1 text-[10px] font-bold text-primary uppercase tracking-wider">
                      Target: {notice.targetHostel}
                    </span>
                    {isCreator && (
                      <button
                        onClick={() => handleDelete(notice._id)}
                        className="text-muted-foreground hover:text-red-500 transition-colors"
                        title="Delete Announcement"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  <h3 className="mt-4 font-heading font-bold text-base text-foreground line-clamp-1">
                    {notice.title}
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm text-muted-foreground leading-relaxed whitespace-pre-line line-clamp-4">
                    {notice.content}
                  </p>
                </div>

                <div className="mt-6 border-t border-border pt-4 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    {new Date(notice.createdAt).toLocaleDateString()}
                  </div>
                  <div>
                    By: <span className="text-foreground">{notice.createdBy?.name}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-border p-16 text-center text-muted-foreground font-semibold">
          No official announcements on your bulletin board.
        </div>
      )}

      {/* MODAL Creator Drawer */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-2xl fade-in">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <h2 className="font-heading text-lg font-bold text-foreground flex items-center gap-2">
                <Megaphone className="h-5 w-5 text-primary" />
                Publish Announcement
              </h2>
              <button onClick={() => setIsOpen(false)} className="text-muted-foreground hover:text-foreground">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Notice Title</label>
                <input
                  type="text"
                  placeholder="e.g. Electricity Shutdown Alert"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Content Body</label>
                <textarea
                  rows="5"
                  placeholder="Draft your announcement message here..."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm focus:border-primary focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Target Hostel Block</label>
                <select
                  value={targetHostel}
                  onChange={(e) => setTargetHostel(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none"
                >
                  {hostels.map((h) => (
                    <option key={h} value={h}>
                      {h}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="mt-6 w-full rounded-xl bg-primary py-3 text-sm font-bold text-white shadow-lg shadow-primary/20 hover:bg-primary/95 transition-all disabled:opacity-50"
              >
                {isSubmitting ? 'Publishing...' : 'Publish Announcement'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Notices;
