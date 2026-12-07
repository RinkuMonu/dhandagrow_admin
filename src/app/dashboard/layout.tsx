'use client';

import React, { useState, useEffect } from 'react';
import { Sidebar } from '@/components/Sidebar';
import { Header } from '@/components/Header';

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
    // Fetch authenticated user profile
    fetch('/api/auth/me', { cache: 'no-store' })
      .then((res) => {
        if (res.ok) return res.json();
        throw new Error('Not authenticated');
      })
      .then((data) => {
        if (data.admin) {
          setAdminUser({
            name: data.admin.name,
            email: data.admin.email,
            phone: data.admin.phone,
            role: data.admin.role,
            avatar: data.admin.avatar
          });
        }
      })
      .catch(() => {
        // Handled by middleware redirect
      });
  }, []);

  return (
    <div className="min-h-screen bg-[#081226] flex">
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

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}