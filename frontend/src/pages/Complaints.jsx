import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import {
  FileText,
  Plus,
  Trash2,
  Edit3,
  CheckCircle,
  AlertTriangle,
  Clock,
  MessageSquare,
  User,
  Home,
  MessageCircle,
  Send,
  X,
  MapPin,
  Calendar,
  Image,
  Video,
  Eye,
  Lock,
} from 'lucide-react';

const Complaints = () => {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Filtering State
  const [statusFilter, setStatusFilter] = useState('all');
  const [severityFilter, setSeverityFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');

  // Modals & Panels Control State
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [newComment, setNewComment] = useState('');
  const [commentSubmitting, setCommentSubmitting] = useState(false);

  // Evidence files state
  const [photoFile, setPhotoFile] = useState(null);
  const [videoFile, setVideoFile] = useState(null);

  // New & Edit Complaint Form State
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: 'electrical',
    severity: 'low',
    isAnonymous: false,
  });

  const [editForm, setEditForm] = useState({
    _id: '',
    title: '',
    description: '',
    category: 'electrical',
    severity: 'low',
    isAnonymous: false,
  });

  const fetchComplaints = async () => {
    try {
      const response = await api.get('/complaints');
      if (response.data.success) {
        setComplaints(response.data.data);
      }
    } catch (err) {
      setError('Could not load complaint logs. Try refreshing.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  const handleFormChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm({ ...form, [e.target.name]: value });
  };

  const handleEditFormChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setEditForm({ ...editForm, [e.target.name]: value });
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.description) {
      setError('Please fill in title and description.');
      return;
    }

    try {
      // Build FormData for multi-part media upload
      const formData = new FormData();
      formData.append('title', form.title);
      formData.append('description', form.description);
      formData.append('category', form.category);
      formData.append('severity', form.severity);
      formData.append('isAnonymous', form.isAnonymous);

      if (photoFile) {
        formData.append('photo', photoFile);
      }
      if (videoFile) {
        formData.append('video', videoFile);
      }

      const response = await api.post('/complaints', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (response.data.success) {
        setSuccess('Complaint filed successfully.');
        setIsCreateOpen(false);
        setForm({ title: '', description: '', category: 'electrical', severity: 'low', isAnonymous: false });
        setPhotoFile(null);
        setVideoFile(null);
        fetchComplaints();
        setTimeout(() => setSuccess(''), 4000);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to file complaint.');
    }
  };

  const handleEditOpenTrigger = (comp, e) => {
    e.stopPropagation(); // Avoid triggering details modal
    setEditForm({
      _id: comp._id,
      title: comp.title,
      description: comp.description,
      category: comp.category,
      severity: comp.severity,
      isAnonymous: comp.isAnonymous,
    });
    setPhotoFile(null);
    setVideoFile(null);
    setIsEditOpen(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      formData.append('title', editForm.title);
      formData.append('description', editForm.description);
      formData.append('category', editForm.category);
      formData.append('severity', editForm.severity);
      formData.append('isAnonymous', editForm.isAnonymous);

      if (photoFile) {
        formData.append('photo', photoFile);
      }
      if (videoFile) {
        formData.append('video', videoFile);
      }

      const response = await api.put(`/complaints/${editForm._id}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (response.data.success) {
        setSuccess('Complaint updated successfully.');
        setIsEditOpen(false);
        setPhotoFile(null);
        setVideoFile(null);
        fetchComplaints();
        setTimeout(() => setSuccess(''), 4000);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to edit complaint.');
    }
  };

  const handleDeleteTrigger = async (complaintId, e) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this complaint ticket permanently?')) return;

    try {
      const response = await api.delete(`/complaints/${complaintId}`);
      if (response.data.success) {
        setSuccess('Complaint ticket deleted.');
        fetchComplaints();
        setTimeout(() => setSuccess(''), 4000);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete complaint.');
    }
  };

  const handleStatusChange = async (complaintId, newStatus) => {
    try {
      const response = await api.put(`/complaints/${complaintId}/status`, { status: newStatus });
      if (response.data.success) {
        // Sync lists
        setComplaints(complaints.map((c) => (c._id === complaintId ? response.data.data : c)));
        setSelectedComplaint(response.data.data);
        setSuccess('Complaint status updated.');
        setTimeout(() => setSuccess(''), 4000);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update status.');
    }
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!newComment.trim() || !selectedComplaint) return;

    setCommentSubmitting(true);
    try {
      const response = await api.post(`/complaints/${selectedComplaint._id}/comments`, {
        message: newComment,
      });
      if (response.data.success) {
        const detailsRes = await api.get(`/complaints/${selectedComplaint._id}`);
        if (detailsRes.data.success) {
          setSelectedComplaint(detailsRes.data.data);
          setComplaints(complaints.map((c) => (c._id === selectedComplaint._id ? detailsRes.data.data : c)));
        }
        setNewComment('');
      }
    } catch (err) {
      setError('Failed to submit comment.');
    } finally {
      setCommentSubmitting(false);
    }
  };

  const filteredComplaints = complaints.filter((comp) => {
    const statusMatch = statusFilter === 'all' || comp.status === statusFilter;
    const severityMatch = severityFilter === 'all' || comp.severity === severityFilter;
    const categoryMatch = categoryFilter === 'all' || comp.category === categoryFilter;
    return statusMatch && severityMatch && categoryMatch;
  });

  const getStatusColor = (status) => {
    switch (status) {
      case 'submitted':
        return 'bg-blue-500/10 text-blue-500 border border-blue-500/20';
      case 'under-review':
        return 'bg-amber-500/10 text-amber-500 border border-amber-500/20';
      case 'assigned':
        return 'bg-purple-500/10 text-purple-500 border border-purple-500/20';
      case 'action-taken':
        return 'bg-indigo-500/10 text-indigo-500 border border-indigo-500/20';
      case 'closed':
        return 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20';
      default:
        return 'bg-secondary text-muted-foreground';
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'low':
        return 'bg-emerald-500/10 text-emerald-500';
      case 'medium':
        return 'bg-amber-500/10 text-amber-500';
      case 'high':
        return 'bg-rose-500/10 text-rose-500';
      default:
        return 'bg-secondary text-muted-foreground';
    }
  };

  // Beautiful category string mapping
  const formatCategory = (cat) => {
    switch (cat) {
      case 'ragging': return 'Ragging ⚠️';
      case 'bullying': return 'Bullying 📢';
      case 'smoking': return 'Smoking 🚭';
      case 'alcohol': return 'Alcohol Usage 🍺';
      case 'drugs': return 'Drug Usage 💊';
      case 'noise': return 'Noise Disturbance 🔊';
      case 'mess': return 'Mess Complaint 🍲';
      case 'electrical': return 'Electrical Issue ⚡';
      case 'water': return 'Water Issue 🚰';
      case 'security': return 'Security Concern 🛡️';
      case 'damage': return 'Property Damage 🔨';
      default: return cat;
    }
  };

  const categories = [
    'electrical',
    'water',
    'mess',
    'ragging',
    'bullying',
    'smoking',
    'alcohol',
    'drugs',
    'noise',
    'security',
    'damage',
  ];

  return (
    <div className="space-y-6">
      {/* Feedbacks */}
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
          <p className="text-sm text-muted-foreground font-medium">
            Manage service tickets, file anonymous reports, and upload media evidence
          </p>
        </div>
        {user?.role === 'student' && (
          <button
            onClick={() => setIsCreateOpen(true)}
            className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-white hover:bg-primary/95 transition-all shadow-md shadow-primary/10"
          >
            <Plus className="h-4.5 w-4.5" />
            File Complaint
          </button>
        )}
      </div>

      {/* Filter panel */}
      <div className="grid grid-cols-1 gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm sm:grid-cols-3">
        <div>
          <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Ticket Status</label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm font-semibold focus:border-primary focus:outline-none"
          >
            <option value="all">All Statuses</option>
            <option value="submitted">Submitted</option>
            <option value="under-review">Under Review</option>
            <option value="assigned">Assigned</option>
            <option value="action-taken">Action Taken</option>
            <option value="closed">Closed</option>
          </select>
        </div>

        <div>
          <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Severity</label>
          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm font-semibold focus:border-primary focus:outline-none"
          >
            <option value="all">All Severities</option>
            <option value="low">Low Severity</option>
            <option value="medium">Medium Severity</option>
            <option value="high">High Severity</option>
          </select>
        </div>

        <div>
          <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Category</label>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm font-semibold focus:border-primary focus:outline-none"
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {formatCategory(c)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Complaints Grid */}
      {loading ? (
        <div className="flex h-48 items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
        </div>
      ) : filteredComplaints.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredComplaints.map((comp) => {
            const isStudentOwner = user?.role === 'student' && comp.student?._id === user?._id;
            return (
              <div
                key={comp._id}
                onClick={() => setSelectedComplaint(comp)}
                className="flex flex-col justify-between rounded-2xl border border-border bg-card p-6 shadow-sm hover:border-primary/40 hover:shadow-md hover:scale-[1.01] cursor-pointer transition-all duration-200"
              >
                <div>
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                        {formatCategory(comp.category)}
                      </span>
                      {comp.isAnonymous && (
                        <span className="rounded-full bg-slate-500/10 px-2 py-0.5 text-[9px] font-bold uppercase text-slate-500 border border-slate-500/20 flex items-center gap-1">
                          <Lock className="h-2.5 w-2.5" /> Anon
                        </span>
                      )}
                    </div>
                    <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${getSeverityColor(comp.severity)}`}>
                      {comp.severity}
                    </span>
                  </div>

                  <h3 className="mt-3 font-heading font-bold text-foreground line-clamp-1">
                    {comp.title}
                  </h3>
                  <p className="mt-1.5 text-xs sm:text-sm text-muted-foreground line-clamp-2">
                    {comp.description}
                  </p>

                  {/* Evidence indicator tags */}
                  <div className="mt-3.5 flex items-center gap-2">
                    {comp.photoEvidence && (
                      <span className="flex items-center gap-1 rounded bg-secondary px-2 py-0.5 text-[10px] font-semibold text-muted-foreground">
                        <Image className="h-3.5 w-3.5" /> Photo Evidence
                      </span>
                    )}
                    {comp.videoEvidence && (
                      <span className="flex items-center gap-1 rounded bg-secondary px-2 py-0.5 text-[10px] font-semibold text-muted-foreground">
                        <Video className="h-3.5 w-3.5" /> Video Evidence
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-border pt-4">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-muted-foreground">
                    <Calendar className="h-3.5 w-3.5" />
                    {new Date(comp.createdAt).toLocaleDateString()}
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Students Edit/Delete Actions */}
                    {isStudentOwner && comp.status === 'submitted' && (
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={(e) => handleEditOpenTrigger(comp, e)}
                          className="flex h-7.5 w-7.5 items-center justify-center rounded-lg hover:bg-muted border border-border text-muted-foreground hover:text-foreground transition-all"
                          title="Edit ticket details"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={(e) => handleDeleteTrigger(comp._id, e)}
                          className="flex h-7.5 w-7.5 items-center justify-center rounded-lg hover:bg-destructive/10 border border-border text-muted-foreground hover:text-destructive transition-all"
                          title="Delete ticket"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}

                    <span className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider ${getStatusColor(comp.status)}`}>
                      {comp.status}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-border p-16 text-center text-muted-foreground font-semibold">
          No complaints registered.
        </div>
      )}

      {/* Drawer 1: Create Complaint Drawer */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-xl rounded-2xl border border-border bg-card p-6 shadow-2xl fade-in max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <h2 className="font-heading text-lg font-bold text-foreground">File Maintenance Ticket</h2>
              <button onClick={() => setIsCreateOpen(false)} className="text-muted-foreground hover:text-foreground">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="mt-4 space-y-4">
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Ticket Title</label>
                <input
                  type="text"
                  name="title"
                  placeholder="e.g. Broken wall socket in lobby"
                  value={form.title}
                  onChange={handleFormChange}
                  className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm focus:border-primary focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Detailed Description</label>
                <textarea
                  name="description"
                  rows="4"
                  placeholder="Provide precise location, room, and issues..."
                  value={form.description}
                  onChange={handleFormChange}
                  className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm focus:border-primary focus:outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Category</label>
                  <select
                    name="category"
                    value={form.category}
                    onChange={handleFormChange}
                    className="mt-1.5 w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm focus:border-primary focus:outline-none"
                  >
                    {categories.map((c) => (
                      <option key={c} value={c}>
                        {formatCategory(c)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Severity Level</label>
                  <select
                    name="severity"
                    value={form.severity}
                    onChange={handleFormChange}
                    className="mt-1.5 w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm focus:border-primary focus:outline-none"
                  >
                    <option value="low">Low Severity</option>
                    <option value="medium">Medium Severity</option>
                    <option value="high">High Severity</option>
                  </select>
                </div>
              </div>

              {/* Upload evidence components */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                    <Image className="h-4 w-4 text-primary" /> Image Evidence
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setPhotoFile(e.target.files[0])}
                    className="mt-1.5 w-full text-xs text-muted-foreground file:mr-3 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                    <Video className="h-4 w-4 text-primary" /> Video Evidence
                  </label>
                  <input
                    type="file"
                    accept="video/*"
                    onChange={(e) => setVideoFile(e.target.files[0])}
                    className="mt-1.5 w-full text-xs text-muted-foreground file:mr-3 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20"
                  />
                </div>
              </div>

              {/* Anonymous Checkbox */}
              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="isAnonymous"
                  name="isAnonymous"
                  checked={form.isAnonymous}
                  onChange={handleFormChange}
                  className="h-4 w-4 rounded border-border text-primary focus:ring-primary bg-background"
                />
                <label htmlFor="isAnonymous" className="text-xs font-bold text-foreground cursor-pointer flex items-center gap-1 select-none">
                  File Anonymously (Hide details from Wardens/Admins)
                </label>
              </div>

              <button
                type="submit"
                className="mt-6 w-full rounded-xl bg-primary py-3.5 text-sm font-bold text-white shadow-lg shadow-primary/20 hover:bg-primary/95 transition-all"
              >
                Submit Ticket
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Drawer 2: EDIT Complaint Drawer */}
      {isEditOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-xl rounded-2xl border border-border bg-card p-6 shadow-2xl fade-in max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <h2 className="font-heading text-lg font-bold text-foreground">Edit Ticket Details</h2>
              <button onClick={() => setIsEditOpen(false)} className="text-muted-foreground hover:text-foreground">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="mt-4 space-y-4">
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Ticket Title</label>
                <input
                  type="text"
                  name="title"
                  value={editForm.title}
                  onChange={handleEditFormChange}
                  className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm focus:border-primary focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Detailed Description</label>
                <textarea
                  name="description"
                  rows="4"
                  value={editForm.description}
                  onChange={handleEditFormChange}
                  className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm focus:border-primary focus:outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Category</label>
                  <select
                    name="category"
                    value={editForm.category}
                    onChange={handleEditFormChange}
                    className="mt-1.5 w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm focus:border-primary focus:outline-none"
                  >
                    {categories.map((c) => (
                      <option key={c} value={c}>
                        {formatCategory(c)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Severity Level</label>
                  <select
                    name="severity"
                    value={editForm.severity}
                    onChange={handleEditFormChange}
                    className="mt-1.5 w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm focus:border-primary focus:outline-none"
                  >
                    <option value="low">Low Severity</option>
                    <option value="medium">Medium Severity</option>
                    <option value="high">High Severity</option>
                  </select>
                </div>
              </div>

              {/* Upload evidence components */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                    <Image className="h-4 w-4 text-primary" /> Replace Image Evidence
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setPhotoFile(e.target.files[0])}
                    className="mt-1.5 w-full text-xs text-muted-foreground file:mr-3 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                    <Video className="h-4 w-4 text-primary" /> Replace Video Evidence
                  </label>
                  <input
                    type="file"
                    accept="video/*"
                    onChange={(e) => setVideoFile(e.target.files[0])}
                    className="mt-1.5 w-full text-xs text-muted-foreground file:mr-3 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20"
                  />
                </div>
              </div>

              {/* Anonymous Checkbox */}
              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="editIsAnonymous"
                  name="isAnonymous"
                  checked={editForm.isAnonymous}
                  onChange={handleEditFormChange}
                  className="h-4 w-4 rounded border-border text-primary focus:ring-primary bg-background"
                />
                <label htmlFor="editIsAnonymous" className="text-xs font-bold text-foreground cursor-pointer flex items-center gap-1 select-none">
                  File Anonymously (Hide details from Wardens/Admins)
                </label>
              </div>

              <button
                type="submit"
                className="mt-6 w-full rounded-xl bg-primary py-3.5 text-sm font-bold text-white shadow-lg shadow-primary/20 hover:bg-primary/95 transition-all"
              >
                Save Updates
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal 3: Complaint Detail Modal */}
      {selectedComplaint && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-2xl rounded-2xl border border-border bg-card p-6 shadow-2xl fade-in flex flex-col max-h-[85vh]">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-border pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${getSeverityColor(selectedComplaint.severity)}`}>
                    {selectedComplaint.severity} Severity
                  </span>
                  {selectedComplaint.isAnonymous && (
                    <span className="rounded-full bg-slate-500/10 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-500 border border-slate-500/20 flex items-center gap-1">
                      <Lock className="h-3 w-3" /> Anonymous Report
                    </span>
                  )}
                </div>
                <h2 className="mt-1.5 font-heading text-lg font-bold text-foreground">
                  {selectedComplaint.title}
                </h2>
              </div>
              <button
                onClick={() => setSelectedComplaint(null)}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Content Body */}
            <div className="flex-1 overflow-y-auto py-6 pr-1 space-y-6">
              {/* Description box */}
              <div className="rounded-xl bg-muted/20 border border-border p-4 space-y-3">
                <p className="text-sm leading-relaxed text-foreground">
                  {selectedComplaint.description}
                </p>

                {/* Sub specifications details */}
                <div className="grid grid-cols-2 gap-4 text-xs pt-2.5 border-t border-border/60 text-muted-foreground">
                  <div className="space-y-1.5">
                    <p className="flex items-center gap-1.5">
                      <User className="h-3.5 w-3.5" />
                      Student: <span className="text-foreground font-semibold">{selectedComplaint.student?.name}</span>
                    </p>
                    <p className="flex items-center gap-1.5">
                      <Home className="h-3.5 w-3.5" />
                      Location: <span className="text-foreground font-semibold">
                        {selectedComplaint.student?.hostelName} {selectedComplaint.student?.roomNumber && `(Room ${selectedComplaint.student.roomNumber})`}
                      </span>
                    </p>
                  </div>
                  <div className="space-y-1.5">
                    <p>Category: <span className="text-foreground font-semibold uppercase">{selectedComplaint.category}</span></p>
                    <p>Status: <span className="text-foreground font-semibold uppercase">{selectedComplaint.status}</span></p>
                  </div>
                </div>
              </div>

              {/* Evidence showcasing player cards */}
              {(selectedComplaint.photoEvidence || selectedComplaint.videoEvidence) && (
                <div className="space-y-4">
                  <h3 className="font-heading text-sm font-bold text-foreground">Uploaded Media Evidence</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {selectedComplaint.photoEvidence && (
                      <div className="rounded-xl border border-border overflow-hidden bg-muted/10 p-2">
                        <img
                          src={selectedComplaint.photoEvidence}
                          alt="Evidence Capture"
                          className="w-full h-auto rounded-lg object-contain max-h-48"
                        />
                        <p className="text-[10px] text-center text-muted-foreground mt-2 font-bold uppercase">Image Capture</p>
                      </div>
                    )}
                    {selectedComplaint.videoEvidence && (
                      <div className="rounded-xl border border-border overflow-hidden bg-muted/10 p-2">
                        <video
                          src={selectedComplaint.videoEvidence}
                          controls
                          className="w-full rounded-lg max-h-48 bg-slate-950"
                        />
                        <p className="text-[10px] text-center text-muted-foreground mt-2 font-bold uppercase">Video Footage</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Warden Console controls */}
              {user?.role === 'warden' && selectedComplaint.status !== 'closed' && (
                <div className="rounded-xl border border-primary/20 bg-primary/5 p-4">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-primary">Warden Action Console</label>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <button
                      onClick={() => handleStatusChange(selectedComplaint._id, 'under-review')}
                      className={`rounded-xl px-4 py-2 text-xs font-bold border transition-colors ${
                        selectedComplaint.status === 'under-review'
                          ? 'bg-amber-500 text-white border-amber-600'
                          : 'bg-background hover:bg-secondary border-border text-foreground'
                      }`}
                    >
                      Set Under Review
                    </button>
                    <button
                      onClick={() => handleStatusChange(selectedComplaint._id, 'assigned')}
                      className={`rounded-xl px-4 py-2 text-xs font-bold border transition-colors ${
                        selectedComplaint.status === 'assigned'
                          ? 'bg-purple-500 text-white border-purple-600'
                          : 'bg-background hover:bg-secondary border-border text-foreground'
                      }`}
                    >
                      Assign Ticket
                    </button>
                    <button
                      onClick={() => handleStatusChange(selectedComplaint._id, 'action-taken')}
                      className={`rounded-xl px-4 py-2 text-xs font-bold border transition-colors ${
                        selectedComplaint.status === 'action-taken'
                          ? 'bg-indigo-500 text-white border-indigo-600'
                          : 'bg-background hover:bg-secondary border-border text-foreground'
                      }`}
                    >
                      Action Taken
                    </button>
                    <button
                      onClick={() => handleStatusChange(selectedComplaint._id, 'closed')}
                      className={`rounded-xl px-4 py-2 text-xs font-bold border transition-colors ${
                        selectedComplaint.status === 'closed'
                          ? 'bg-emerald-500 text-white border-emerald-600'
                          : 'bg-background hover:bg-secondary border-border text-foreground'
                      }`}
                    >
                      Close Ticket
                    </button>
                  </div>
                </div>
              )}

              {/* Discussions */}
              <div className="space-y-4">
                <h3 className="font-heading text-sm font-bold text-foreground flex items-center gap-1.5">
                  <MessageSquare className="h-4.5 w-4.5 text-primary" />
                  Timeline Discussions
                </h3>

                {selectedComplaint.comments?.length > 0 ? (
                  <div className="space-y-3.5 pl-2 border-l-2 border-border">
                    {selectedComplaint.comments.map((comment) => (
                      <div key={comment._id} className="relative pl-4">
                        <div className="absolute -left-[14.5px] top-1.5 h-3 w-3 rounded-full bg-border border-2 border-card"></div>
                        <div className="rounded-xl border border-border bg-background p-3 text-xs sm:text-sm">
                          <div className="flex items-center justify-between border-b border-border pb-1.5 mb-1.5">
                            <span className="font-bold text-foreground">
                              {comment.sender?.name}
                              <span className="text-[10px] text-muted-foreground font-medium ml-1.5 uppercase bg-secondary px-2 py-0.5 rounded-full">
                                {comment.sender?.role}
                              </span>
                            </span>
                            <span className="text-[10px] text-muted-foreground font-semibold">
                              {new Date(comment.createdAt).toLocaleString()}
                            </span>
                          </div>
                          <p className="text-muted-foreground leading-relaxed">
                            {comment.message}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground italic pl-2">No comments have been posted yet.</p>
                )}
              </div>
            </div>

            {/* Comment Form Submit Footer */}
            <form onSubmit={handleCommentSubmit} className="border-t border-border pt-4 flex gap-2">
              <input
                type="text"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Post comment to thread..."
                className="flex-1 rounded-xl border border-border bg-background px-3 py-2 text-xs sm:text-sm focus:border-primary focus:outline-none"
                disabled={commentSubmitting}
                required
              />
              <button
                type="submit"
                disabled={commentSubmitting}
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground hover:bg-primary/95 transition-all disabled:opacity-50"
              >
                <Send className="h-4.5 w-4.5" />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Complaints;
