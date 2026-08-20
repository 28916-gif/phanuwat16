'use client';

import React from 'react';
import { CupSoda, ShoppingBag, BarChart3, Settings, Database, Store } from 'lucide-react';
import { STORE_INFO } from '@/lib/defaultData';

interface NavbarProps {
  activeTab: 'pos' | 'history' | 'products' | 'supabase';
  setActiveTab: (tab: 'pos' | 'history' | 'products' | 'supabase') => void;
  isSupabaseActive: boolean;
  todaySalesTotal: number;
  todayCupsCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  isSupabaseActive,
  todaySalesTotal,
  todayCupsCount,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Brand Logo & Name */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setActiveTab('pos')}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-orange-500 to-amber-400 flex items-center justify-center shadow-lg shadow-orange-500/30 ring-2 ring-orange-400/20">
              <CupSoda className="w-6 h-6 text-slate-950 font-bold" />
            </div>
            <div>
              <h1 className="text-lg font-bold bg-gradient-to-r from-white via-orange-100 to-amber-200 bg-clip-text text-transparent">
                {STORE_INFO.name}
              </h1>
              <p className="text-xs text-slate-400 hidden sm:block">
                ระบบ POS ร้านน้ำ ดื่มสดชื่นทุกแก้ว
              </p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="flex items-center space-x-1 sm:space-x-2">
            <button
              onClick={() => setActiveTab('pos')}
              className={`flex items-center space-x-2 px-3 sm:px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                activeTab === 'pos'
                  ? 'bg-orange-500/20 text-orange-400 border border-orange-500/40 shadow-sm shadow-orange-500/10'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <ShoppingBag className="w-4 h-4" />
              <span>หน้าขาย POS</span>
            </button>

            <button
              onClick={() => setActiveTab('history')}
              className={`flex items-center space-x-2 px-3 sm:px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                activeTab === 'history'
                  ? 'bg-orange-500/20 text-orange-400 border border-orange-500/40 shadow-sm shadow-orange-500/10'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              <span className="hidden sm:inline">รายงานยอดขาย</span>
              <span className="sm:hidden">รายงาน</span>
            </button>

            <button
              onClick={() => setActiveTab('products')}
              className={`flex items-center space-x-2 px-3 sm:px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                activeTab === 'products'
                  ? 'bg-orange-500/20 text-orange-400 border border-orange-500/40 shadow-sm shadow-orange-500/10'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Store className="w-4 h-4" />
              <span className="hidden sm:inline">คลังสินค้า</span>
              <span className="sm:hidden">สินค้า</span>
            </button>

            <button
              onClick={() => setActiveTab('supabase')}
              className={`flex items-center space-x-2 px-3 sm:px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                activeTab === 'supabase'
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Database className="w-4 h-4" />
              <span className="hidden md:inline">Supabase DB</span>
            </button>
          </nav>

          {/* Today Stats & Supabase Status Badge */}
          <div className="hidden lg:flex items-center space-x-4">
            <div className="flex items-center space-x-3 bg-slate-800/80 px-3 py-1.5 rounded-lg border border-slate-700/60">
              <div className="text-right text-xs">
                <div className="text-slate-400">ยอดขายวันนี้</div>
                <div className="font-semibold text-orange-400">฿{todaySalesTotal.toLocaleString()} ({todayCupsCount} แก้ว)</div>
              </div>
            </div>

            <button
              onClick={() => setActiveTab('supabase')}
              className={`flex items-center space-x-2 px-2.5 py-1 rounded-full text-xs font-semibold border ${
                isSupabaseActive
                  ? 'bg-emerald-950/80 text-emerald-300 border-emerald-500/40'
                  : 'bg-amber-950/80 text-amber-300 border-amber-500/40'
              }`}
              title={isSupabaseActive ? 'เชื่อมต่อ Supabase แล้ว' : 'ใช้ Local Storage (คลิกเพื่อตั้งค่า Supabase)'}
            >
              <span className={`w-2 h-2 rounded-full ${isSupabaseActive ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
              <span>{isSupabaseActive ? 'Supabase Live' : 'Offline / Demo DB'}</span>
            </button>
          </div>

        </div>
      </div>
    </header>
  );
};
