import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Shield, User, Mail, Phone, Lock, Home, Award, AlertCircle } from 'lucide-react';

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    role: 'student',
    roomNumber: '',
    hostelName: 'Ramanujan Hall',
  });

  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.password || !formData.phone || !formData.hostelName) {
      setError('Please fill in all mandatory fields.');
      return;
    }
    if (formData.role === 'student' && !formData.roomNumber) {
      setError('Students must specify a room number.');
      return;
    }

    setIsSubmitting(true);
    setError('');

    const payload = { ...formData };
    if (payload.role !== 'student') {
      delete payload.roomNumber;
    }

    const result = await register(payload);
    if (result.success) {
      navigate('/dashboard');
    } else {
      setError(result.message || 'Registration failed.');
      setIsSubmitting(false);
    }
  };

  const hostels = ['Ramanujan Hall', 'Newton Block', 'C.V. Raman Hall', 'Curie Block', 'Aryabhata Block'];

  return (
    <div className="flex min-h-screen w-screen items-center justify-center bg-slate-950 p-6 relative overflow-hidden">
      {/* Decorative Orbs */}
      <div className="absolute top-1/4 right-1/4 h-96 w-96 rounded-full bg-primary/20 blur-3xl animate-pulse"></div>
      <div className="absolute bottom-1/4 left-1/4 h-96 w-96 rounded-full bg-indigo-600/10 blur-3xl"></div>

      <div className="w-full max-w-lg rounded-2xl border border-white/10 bg-slate-900/40 p-8 shadow-2xl backdrop-blur-md fade-in relative z-10">
        {/* Header */}
        <div className="flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-lg shadow-primary/25">
            <Shield className="h-6 w-6" />
          </div>
          <h2 className="mt-4 font-heading text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Create Account
          </h2>
          <p className="mt-1.5 text-sm text-slate-400">
            Join the Hostel Guardian campus safety network
          </p>
        </div>

        {/* Error Dialog */}
        {error && (
          <div className="mt-6 flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-3.5 text-xs font-semibold text-red-400">
            <AlertCircle className="h-4.5 w-4.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Full Name
              </label>
              <div className="relative mt-1">
                <User className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  name="name"
                  placeholder="John Doe"
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-white/10 bg-white/5 py-2.5 pl-11 pr-4 text-sm text-white placeholder-slate-500 focus:border-primary focus:outline-none transition-all duration-200"
                  required
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Email Address
              </label>
              <div className="relative mt-1">
                <Mail className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  name="email"
                  placeholder="john@uni.edu"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-white/10 bg-white/5 py-2.5 pl-11 pr-4 text-sm text-white placeholder-slate-500 focus:border-primary focus:outline-none transition-all duration-200"
                  required
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Password
              </label>
              <div className="relative mt-1">
                <Lock className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                <input
                  type="password"
                  name="password"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-white/10 bg-white/5 py-2.5 pl-11 pr-4 text-sm text-white placeholder-slate-500 focus:border-primary focus:outline-none transition-all duration-200"
                  required
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Phone Number
              </label>
              <div className="relative mt-1">
                <Phone className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                <input
                  type="tel"
                  name="phone"
                  placeholder="+1 555-0199"
                  value={formData.phone}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-white/10 bg-white/5 py-2.5 pl-11 pr-4 text-sm text-white placeholder-slate-500 focus:border-primary focus:outline-none transition-all duration-200"
                  required
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
                System Role
              </label>
              <div className="relative mt-1">
                <Award className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                <select
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-white/10 bg-slate-900 py-2.5 pl-11 pr-4 text-sm text-white focus:border-primary focus:outline-none transition-all duration-200"
                >
                  <option value="student">Student</option>
                  <option value="warden">Warden</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Hostel Assignment
              </label>
              <div className="relative mt-1">
                <Home className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                <select
                  name="hostelName"
                  value={formData.hostelName}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-white/10 bg-slate-900 py-2.5 pl-11 pr-4 text-sm text-white focus:border-primary focus:outline-none transition-all duration-200"
                >
                  {hostels.map((hostel) => (
                    <option key={hostel} value={hostel}>
                      {hostel}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Conditional Student Room input */}
          {formData.role === 'student' && (
            <div className="fade-in">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Room Number
              </label>
              <div className="relative mt-1">
                <Home className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  name="roomNumber"
                  placeholder="e.g. 204-B"
                  value={formData.roomNumber}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-white/10 bg-white/5 py-2.5 pl-11 pr-4 text-sm text-white placeholder-slate-500 focus:border-primary focus:outline-none transition-all duration-200"
                  required
                />
              </div>
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-xl bg-primary py-3.5 text-sm font-bold text-white shadow-lg shadow-primary/20 hover:bg-primary/95 transition-all duration-200 disabled:opacity-50 mt-4"
          >
            {isSubmitting ? 'Registering Account...' : 'Sign Up'}
          </button>
        </form>

        {/* Footer info */}
        <p className="mt-6 text-center text-xs font-semibold text-slate-400">
          Already registered?{' '}
          <Link to="/login" className="text-primary hover:underline font-bold">
            Sign In Here
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
