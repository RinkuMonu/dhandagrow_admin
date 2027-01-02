'use client';

import React, { useState, useEffect } from 'react';
import { Sidebar } from '@/components/Sidebar';
import { Header } from '@/components/Header';
import { cachedAdminFetch } from '@/lib/adminFetch';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [adminUser, setAdminUser] = useState<{
    name: string;
    email?: string;
    phone?: string;
    role: string;
    avatar?: string;
  }>({
    name: 'Super Admin',
    email: '',
    phone: '',
    role: 'SUPER_ADMIN',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
  });

  useEffect(() => {
    // Fetch authenticated user profile (deduped across StrictMode double-mount)
    cachedAdminFetch<{ admin?: { name: string; email?: string; phone?: string; role: string; avatar?: string } }>(
      '/api/auth/me',
      15000
    ).then((data) => {
      if (data?.admin) {
        setAdminUser({
          name: data.admin.name,
          email: data.admin.email,
          phone: data.admin.phone,
          role: data.admin.role,
          avatar: data.admin.avatar,
        });
      }
    });

    // Warm dashboard overview cache in background so clicking Dashboard renders instantaneously
    void cachedAdminFetch('/api/admin/overview', 15000);
  }, []);

  return (
    <div className="min-h-screen bg-[#f4f7fb] dark:bg-[#081226] text-slate-900 dark:text-[#f8fafc] flex transition-colors duration-200">
      {/* Sidebar */}
      <Sidebar
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        adminName={adminUser.name}
        adminRole={adminUser.role}
        adminAvatar={adminUser.avatar}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <Header
          onToggleMobileMenu={() => setMobileMenuOpen(!mobileMenuOpen)}
          adminName={adminUser.name}
          adminEmail={adminUser.email}
          adminPhone={adminUser.phone}
          adminRole={adminUser.role}
          onProfileUpdate={(updated) =>
            setAdminUser((prev) => ({ ...prev, ...updated }))
          }
        />

        <main className="flex-1 p-3 sm:p-5 lg:p-6 xl:p-7 2xl:p-8 max-w-[1920px] w-full mx-auto min-w-0">
          {children}
        </main>
      </div>
    </div>
  );
}