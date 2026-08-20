'use client';

import React, { useState } from 'react';
import { Order } from '@/lib/types';
import { BarChart3, TrendingUp, CupSoda, ShoppingBag, Banknote, QrCode, Printer, Search, Calendar } from 'lucide-react';

interface SalesDashboardProps {
  orders: Order[];
  onReprintReceipt: (order: Order) => void;
}

export const SalesDashboard: React.FC<SalesDashboardProps> = ({ orders, onReprintReceipt }) => {
  const [searchTerm, setSearchTerm] = useState('');

  // Calculations
  const totalRevenue = orders.reduce((sum, o) => sum + o.total_amount, 0);
  const totalOrders = orders.length;
  const totalCups = orders.reduce((sum, o) => {
    return sum + o.items.reduce((itemSum, item) => itemSum + item.quantity, 0);
  }, 0);
  const avgOrderValue = totalOrders > 0 ? Math.round(totalRevenue / totalOrders) : 0;

  const cashOrdersCount = orders.filter((o) => o.payment_method === 'CASH').length;
  const promptPayOrdersCount = orders.filter((o) => o.payment_method === 'PROMPTPAY').length;

  // Drink sales tally for Top selling
  const drinkSalesMap: { [key: string]: { name: string; count: number; revenue: number } } = {};
  orders.forEach((o) => {
    o.items.forEach((item) => {
      if (!drinkSalesMap[item.product_name]) {
        drinkSalesMap[item.product_name] = { name: item.product_name, count: 0, revenue: 0 };
      }
      drinkSalesMap[item.product_name].count += item.quantity;
      drinkSalesMap[item.product_name].revenue += item.subtotal;
    });
  });

  const topSellingDrinks = Object.values(drinkSalesMap)
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  const filteredOrders = orders.filter((o) =>
    o.order_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
    o.items.some((i) => i.product_name.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6">
      
      {/* Top Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-lg flex items-center space-x-4">
          <div className="p-3.5 bg-orange-500/20 text-orange-400 rounded-2xl border border-orange-500/30">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-medium">ยอดขายรวมทั้งหมด</span>
            <h3 className="text-2xl font-black text-white mt-0.5">฿{totalRevenue.toLocaleString()}</h3>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-lg flex items-center space-x-4">
          <div className="p-3.5 bg-emerald-500/20 text-emerald-400 rounded-2xl border border-emerald-500/30">
            <CupSoda className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-medium">จำนวนแก้วที่ขายได้</span>
            <h3 className="text-2xl font-black text-white mt-0.5">{totalCups} แก้ว</h3>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-lg flex items-center space-x-4">
          <div className="p-3.5 bg-blue-500/20 text-blue-400 rounded-2xl border border-blue-500/30">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-medium">จำนวนออเดอร์</span>
            <h3 className="text-2xl font-black text-white mt-0.5">{totalOrders} ออเดอร์</h3>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-lg flex items-center space-x-4">
          <div className="p-3.5 bg-purple-500/20 text-purple-400 rounded-2xl border border-purple-500/30">
            <BarChart3 className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-medium">เฉลี่ยต่อออเดอร์</span>
            <h3 className="text-2xl font-black text-white mt-0.5">฿{avgOrderValue.toLocaleString()}</h3>
          </div>
        </div>

      </div>

      {/* Middle Section: Top Drinks & Payment Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Top 5 Selling Drinks */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-lg space-y-4">
          <h3 className="text-lg font-bold text-white flex items-center space-x-2">
            <CupSoda className="w-5 h-5 text-orange-400" />
            <span>เมนูเครื่องดื่มขายดี Top 5</span>
          </h3>

          {topSellingDrinks.length === 0 ? (
            <p className="text-xs text-slate-500 py-6 text-center">ยังไม่มีข้อมูลการขาย</p>
          ) : (
            <div className="space-y-3">
              {topSellingDrinks.map((item, idx) => {
                const maxCount = topSellingDrinks[0].count || 1;
                const percentage = Math.round((item.count / maxCount) * 100);

                return (
                  <div key={item.name} className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-slate-200">
                        #{idx + 1} {item.name}
                      </span>
                      <span className="text-orange-400 font-bold">
                        {item.count} แก้ว (฿{item.revenue.toLocaleString()})
                      </span>
                    </div>
                    <div className="w-full bg-slate-950 rounded-full h-2.5 overflow-hidden border border-slate-800">
                      <div
                        className="bg-gradient-to-r from-orange-500 to-amber-400 h-full rounded-full transition-all duration-500"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Payment Methods */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-lg space-y-4">
          <h3 className="text-lg font-bold text-white">ช่องทางชำระเงิน</h3>
          
          <div className="space-y-3 pt-2">
            <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="p-2.5 bg-emerald-500/20 text-emerald-400 rounded-xl">
                  <Banknote className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-slate-200">เงินสด (Cash)</h4>
                  <p className="text-xs text-slate-400">{cashOrdersCount} รายการ</p>
                </div>
              </div>
              <span className="text-base font-bold text-emerald-400">
                {totalOrders > 0 ? Math.round((cashOrdersCount / totalOrders) * 100) : 0}%
              </span>
            </div>

            <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="p-2.5 bg-blue-500/20 text-blue-400 rounded-xl">
                  <QrCode className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-slate-200">PromptPay QR</h4>
                  <p className="text-xs text-slate-400">{promptPayOrdersCount} รายการ</p>
                </div>
              </div>
              <span className="text-base font-bold text-blue-400">
                {totalOrders > 0 ? Math.round((promptPayOrdersCount / totalOrders) * 100) : 0}%
              </span>
            </div>
          </div>
        </div>

      </div>

      {/* Order History Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-lg space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <h3 className="text-lg font-bold text-white flex items-center space-x-2">
            <Calendar className="w-5 h-5 text-orange-400" />
            <span>ประวัติการขายย้อนหลัง ({filteredOrders.length} รายการ)</span>
          </h3>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 absolute left-3 top-3 text-slate-500" />
            <input
              type="text"
              placeholder="ค้นหาเลขที่ออเดอร์ / ชื่อเมนู..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-orange-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950 text-slate-400 uppercase tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">เลขที่ออเดอร์</th>
                <th className="py-3 px-4">วันที่ - เวลา</th>
                <th className="py-3 px-4">รายการสินค้า</th>
                <th className="py-3 px-4">ชำระเงินโดย</th>
                <th className="py-3 px-4 text-right">ยอดรวม</th>
                <th className="py-3 px-4 text-center">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-500">
                    ไม่พบรายการประวัติการขาย
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-800/50 transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-orange-400">
                      #{order.order_number}
                    </td>
                    <td className="py-3 px-4 text-slate-400">
                      {new Date(order.created_at).toLocaleString('th-TH', { dateStyle: 'short', timeStyle: 'short' })}
                    </td>
                    <td className="py-3 px-4 max-w-xs truncate">
                      {order.items.map((i) => `${i.product_name} (${i.quantity})`).join(', ')}
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        order.payment_method === 'CASH'
                          ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                          : 'bg-blue-950 text-blue-300 border border-blue-800'
                      }`}>
                        {order.payment_method}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right font-extrabold text-white text-sm">
                      ฿{order.total_amount.toLocaleString()}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <button
                        onClick={() => onReprintReceipt(order)}
                        className="inline-flex items-center space-x-1 text-xs text-orange-400 hover:text-orange-300 bg-orange-950/60 hover:bg-orange-900/80 px-2.5 py-1 rounded-lg border border-orange-800 transition-colors"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>ใบเสร็จ</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

      </div>

    </div>
  );
};
