'use client';

import React, { useState } from 'react';
import { Database, Copy, Check, ExternalLink, Code2, ShieldAlert } from 'lucide-react';
import { isSupabaseConfigured } from '@/lib/supabaseClient';

export const SupabaseSetupModal: React.FC = () => {
  const [copied, setCopied] = useState(false);

  const sqlSchema = `-- ==========================================
-- 1. Create Products Table
-- ==========================================
CREATE TABLE IF NOT EXISTS products (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  image_url TEXT,
  is_available BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ==========================================
-- 2. Create Orders Table
-- ==========================================
CREATE TABLE IF NOT EXISTS orders (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  order_number TEXT NOT NULL,
  total_amount DECIMAL(10,2) NOT NULL,
  cash_received DECIMAL(10,2),
  change_amount DECIMAL(10,2),
  payment_method TEXT NOT NULL,
  status TEXT DEFAULT 'COMPLETED',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ==========================================
-- 3. Create Order Items Table
-- ==========================================
CREATE TABLE IF NOT EXISTS order_items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
  product_id TEXT,
  product_name TEXT NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  quantity INTEGER NOT NULL,
  drink_type TEXT,
  sweetness TEXT,
  toppings JSONB,
  subtotal DECIMAL(10,2) NOT NULL
);

-- Enable RLS (Row Level Security) or Public Access Policies if needed
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read/write products" ON products FOR ALL USING (true);
CREATE POLICY "Allow public read/write orders" ON orders FOR ALL USING (true);
CREATE POLICY "Allow public read/write order_items" ON order_items FOR ALL USING (true);
`;

  const copySql = () => {
    navigator.clipboard.writeText(sqlSchema);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 border border-slate-700/80 rounded-3xl p-6 shadow-xl relative overflow-hidden">
        <div className="flex items-start justify-between relative z-10">
          <div className="space-y-2">
            <div className="flex items-center space-x-3">
              <div className="p-3 bg-emerald-500/20 text-emerald-400 rounded-2xl border border-emerald-500/30">
                <Database className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white">ตั้งค่า Supabase Database</h2>
                <p className="text-xs text-slate-400">สำหรับเชื่อมต่อฐานข้อมูลระบบ POS ร้าน Phanuwat ขายน้ำ</p>
              </div>
            </div>

            <div className="mt-4 flex items-center space-x-2">
              <span className={`px-3 py-1 rounded-full text-xs font-bold border ${
                isSupabaseConfigured
                  ? 'bg-emerald-950 text-emerald-300 border-emerald-600/50'
                  : 'bg-amber-950 text-amber-300 border-amber-600/50'
              }`}>
                {isSupabaseConfigured ? '🟢 เชื่อมต่อ Supabase Live แล้ว' : '🟠 โหมด Demo / Offline Storage'}
              </span>
            </div>
          </div>

          <a
            href="https://supabase.com"
            target="_blank"
            rel="noreferrer"
            className="flex items-center space-x-1.5 bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold px-4 py-2 rounded-xl text-xs shadow-md transition-colors"
          >
            <span>ไปที่ Supabase.com</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* Guide Steps */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl space-y-2">
          <div className="w-8 h-8 rounded-xl bg-orange-500/20 text-orange-400 font-bold flex items-center justify-center text-sm">1</div>
          <h4 className="font-bold text-sm text-slate-100">สร้าง Project บน Supabase</h4>
          <p className="text-xs text-slate-400">สมัครใช้งานที่ supabase.com ฟรี และกด New Project ตั้งชื่อ project เช่น <code>phanuwat-pos</code></p>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl space-y-2">
          <div className="w-8 h-8 rounded-xl bg-orange-500/20 text-orange-400 font-bold flex items-center justify-center text-sm">2</div>
          <h4 className="font-bold text-sm text-slate-100">รัน SQL Script ด้านล่าง</h4>
          <p className="text-xs text-slate-400">ไปที่เมนู <strong>SQL Editor</strong> ใน Supabase วางโค้ด SQL ด้านล่าง แล้วกดปุ่ม <strong>Run</strong></p>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl space-y-2">
          <div className="w-8 h-8 rounded-xl bg-orange-500/20 text-orange-400 font-bold flex items-center justify-center text-sm">3</div>
          <h4 className="font-bold text-sm text-slate-100">ใส่ Environment Variables</h4>
          <p className="text-xs text-slate-400">คัดลอก API URL และ Anon Key จาก Project Settings ใส่ใน <code>.env.local</code> บน Vercel หรือเครื่องของคุณ</p>
        </div>
      </div>

      {/* SQL Script Box */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2 text-sm font-bold text-slate-200">
            <Code2 className="w-5 h-5 text-orange-400" />
            <span>SQL Schema Script (คัดลอกไปรันใน Supabase SQL Editor)</span>
          </div>

          <button
            onClick={copySql}
            className="flex items-center space-x-1.5 bg-orange-500 hover:bg-orange-400 text-slate-950 font-bold px-3 py-1.5 rounded-xl text-xs shadow-md transition-colors"
          >
            {copied ? <Check className="w-4 h-4 text-slate-950 stroke-[3]" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'คัดลอกโค้ด SQL แล้ว!' : 'คัดลอก SQL Code'}</span>
          </button>
        </div>

        <pre className="bg-slate-950 p-4 rounded-xl text-xs text-emerald-400 font-mono overflow-x-auto border border-slate-800 max-h-72 leading-relaxed">
          {sqlSchema}
        </pre>
      </div>

      {/* .env.local Code Template */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
        <h4 className="text-sm font-bold text-slate-200">ตัวอย่างไฟล์ <code>.env.local</code> (สำหรับ Vercel Deployment)</h4>
        <pre className="bg-slate-950 p-4 rounded-xl text-xs text-amber-300 font-mono border border-slate-800">
{`NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-actual-supabase-anon-key`}
        </pre>
      </div>

    </div>
  );
};
