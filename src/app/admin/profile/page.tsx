'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  User,
  Envelope,
  Key,
  CaretRight,
} from '@phosphor-icons/react';
import { useSession } from 'next-auth/react';
import { HeaderSkeleton } from '@/components/ui/Skeleton';
import { useToast, ToastContainer } from '@/components/ui/Toast';

export default function ProfilePage() {
  const { update } = useSession();
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [profile, setProfile] = useState<{
    name?: string;
    email?: string;
    role?: string;
    createdAt?: string;
    region?: { name: string };
    church?: { name: string; region?: { name: string } };
  } | null>(null);

  const [name, setName] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const toast = useToast();

  const fetchProfile = useCallback(async () => {
    try {
      const res = await fetch('/api/profile');
      const data = await res.json();
      if (res.ok) {
        setProfile(data);
        setName(data.name || '');
      }
    } catch {
      console.error('Could not load profile');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/profile')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data) return;
        setProfile(data);
        setName(data.name || '');
      })
      .catch(() => console.error('Could not load profile'))
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, []);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      if (password) {
        if (password !== confirmPassword) {
          toast.error('Passwords do not match');
          setIsSubmitting(false);
          return;
        }
        if (!currentPassword) {
          toast.error('Current password is required');
          setIsSubmitting(false);
          return;
        }

        const passRes = await fetch('/api/profile/password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ currentPassword, newPassword: password })
        });

        if (!passRes.ok) {
          const err = await passRes.json();
          throw new Error(err.error || 'Password change failed');
        }
      }

      const res = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name })
      });

      if (res.ok) {
        setCurrentPassword('');
        setPassword('');
        setConfirmPassword('');
        await update({ name });
        fetchProfile();
        toast.success('Profile updated successfully!');
      }
    } catch (err) {
      toast.error((err as Error).message || 'Something went wrong');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getInitials = (userName?: string) => {
    if (!userName) return '??';
    return userName.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
  };

  if (loading && !profile) {
    return (
      <div className="space-y-8 w-full max-w-[1400px] mx-auto stagger-fade-in">
        <HeaderSkeleton />
      </div>
    );
  }

  return (
    <div className="space-y-8 w-full max-w-[1400px] mx-auto stagger-fade-in">
      <ToastContainer toasts={toast.toasts} onDismiss={toast.dismiss} />
      <header className="bg-white border border-black/5 rounded-[24px] p-4 sm:p-6 lg:p-10 shadow-premium">
        <div className="flex flex-col md:flex-row items-center gap-4 sm:gap-6 lg:gap-8 w-full">
          <div className="w-20 h-20 sm:w-28 sm:h-28 lg:w-32 lg:h-32 rounded-[20px] sm:rounded-[32px] lg:rounded-[40px] bg-[#1E67FC] text-white flex items-center justify-center text-xl sm:text-3xl lg:text-4xl font-black shadow-lg border-4 border-white">
            {getInitials(profile?.name)}
          </div>

          <div className="text-center md:text-left flex-grow">
            <div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-[#0F172A] tracking-tight leading-none">{profile?.name}</h1>
              <p className="text-xs uppercase font-extrabold text-slate-400 tracking-widest mt-2.5">{profile?.email}</p>
            </div>


          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-12">
          <div className="bg-white border border-black/5 rounded-[32px] p-4 sm:p-6 lg:p-10 shadow-premium">
            <h2 className="text-2xl font-black text-[#0F172A] tracking-tight mb-8 flex items-center gap-3">
              <User size={24} className="text-[#1E67FC]" weight="duotone" />
              <span>Account</span>
            </h2>

            <form onSubmit={handleUpdateProfile} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-black uppercase tracking-widest text-slate-500 ml-1">Full Legal Name</label>
                  <div className="relative group">
                    <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#1E67FC] transition-colors" weight="duotone" />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-black/5 rounded-2xl focus:outline-none focus:border-[#1E67FC] focus:bg-white transition-all font-extrabold text-sm text-[#0F172A] placeholder-slate-400"
                      placeholder="Your full name"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2 opacity-75">
                  <label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">System Email (Locked)</label>
                  <div className="relative">
                    <Envelope size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" weight="duotone" />
                    <input
                      type="email"
                      value={profile?.email || ''}
                      disabled
                      className="w-full pl-12 pr-4 py-4 bg-slate-100 border border-transparent rounded-2xl font-extrabold text-sm text-slate-500 cursor-not-allowed select-all"
                    />
                  </div>
                </div>
              </div>

              <div className="bg-slate-50/50 p-6 lg:p-8 rounded-[24px] border border-black/5 space-y-6 mt-4">
                <h3 className="text-sm font-black text-[#0F172A] uppercase tracking-widest flex items-center gap-2">
                  <Key size={16} className="text-amber-500" weight="duotone" />
                  <span>Change Password</span>
                </h3>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Current Password</label>
                  <input
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="w-full p-4 bg-white border border-black/5 rounded-2xl focus:outline-none focus:border-[#1E67FC] focus:ring-4 focus:ring-amber-500/10 transition-all font-extrabold text-sm text-[#0F172A]"
                    placeholder="Enter current password"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">New Password</label>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full p-4 bg-white border border-black/5 rounded-2xl focus:outline-none focus:border-[#1E67FC] focus:ring-4 focus:ring-blue-500/10 transition-all font-extrabold text-sm text-[#0F172A]"
                      placeholder="Leave blank to keep current"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Confirm Password</label>
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full p-4 bg-white border border-black/5 rounded-2xl focus:outline-none focus:border-[#1E67FC] focus:ring-4 focus:ring-blue-500/10 transition-all font-extrabold text-sm text-[#0F172A]"
                      placeholder="Repeat new password"
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-slate-100">
                <div className="flex flex-col text-center sm:text-left">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Account Created</span>
                  <span className="text-xs font-extrabold text-[#1E67FC]">{profile?.createdAt ? new Date(profile.createdAt).toLocaleDateString(undefined, { dateStyle: 'long' }) : '—'}</span>
                </div>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full sm:w-auto px-8 h-14 bg-[#1E67FC] hover:bg-[#0F53D6] text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg shadow-blue-500/10 hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2.5 disabled:opacity-50 disabled:hover:translate-y-0"
                >
                  {isSubmitting ? 'Synchronizing...' : (
                    <>
                      <span>Save Changes</span>
                      <CaretRight size={16} weight="duotone" />
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>


      </div>
    </div>
  );
}
