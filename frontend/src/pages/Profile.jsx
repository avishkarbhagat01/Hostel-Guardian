import React from 'react';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Phone, Home, Shield, Award, Calendar } from 'lucide-react';

const Profile = () => {
  const { user } = useAuth();

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Primary Card */}
      <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:gap-6 border-b border-border pb-6">
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-primary/10 text-primary shadow-inner">
            <User className="h-10 w-10" />
          </div>
          <div className="text-center sm:text-left space-y-1">
            <h2 className="text-2xl font-bold tracking-tight text-foreground">{user?.name}</h2>
            <div className="flex items-center justify-center sm:justify-start gap-2">
              <span className="rounded-full bg-primary/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary">
                {user?.role}
              </span>
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-xs font-semibold text-emerald-500 uppercase tracking-widest">Active</span>
            </div>
          </div>
        </div>

        {/* Detailed Stats */}
        <div className="mt-6 space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-4">
            Account Specifications
          </h3>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Email */}
            <div className="flex items-center gap-3 rounded-xl border border-border p-3.5 bg-muted/10">
              <Mail className="h-5 w-5 text-primary shrink-0" />
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Email Address</p>
                <p className="text-sm font-semibold text-foreground truncate">{user?.email}</p>
              </div>
            </div>

            {/* Phone */}
            <div className="flex items-center gap-3 rounded-xl border border-border p-3.5 bg-muted/10">
              <Phone className="h-5 w-5 text-primary shrink-0" />
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Phone Number</p>
                <p className="text-sm font-semibold text-foreground">{user?.phone || 'N/A'}</p>
              </div>
            </div>

            {/* Hostel */}
            <div className="flex items-center gap-3 rounded-xl border border-border p-3.5 bg-muted/10">
              <Home className="h-5 w-5 text-primary shrink-0" />
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Hostel Assignment</p>
                <p className="text-sm font-semibold text-foreground">{user?.hostelName}</p>
              </div>
            </div>

            {/* Room */}
            <div className="flex items-center gap-3 rounded-xl border border-border p-3.5 bg-muted/10">
              <Shield className="h-5 w-5 text-primary shrink-0" />
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Room Assignment</p>
                <p className="text-sm font-semibold text-foreground">
                  {user?.role === 'student' ? user?.roomNumber || 'Awaiting assignment' : 'Hostel Office Staff'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Info Box Footer */}
        <div className="mt-8 border-t border-border pt-6 text-center text-xs text-muted-foreground flex justify-between items-center px-2">
          <p className="flex items-center gap-1">
            <Calendar className="h-4 w-4 text-primary" />
            Registered account
          </p>
          <p className="font-semibold text-foreground">
            Hostel Guardian System v1.0.0
          </p>
        </div>
      </div>
    </div>
  );
};

export default Profile;
