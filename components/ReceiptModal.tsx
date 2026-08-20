'use client';

import React, { useEffect } from 'react';
import { Order } from '@/lib/types';
import { STORE_INFO } from '@/lib/defaultData';
import { Printer, CheckCircle, RefreshCw, X } from 'lucide-react';
import confetti from 'canvas-confetti';

interface ReceiptModalProps {
  order: Order | null;
  isOpen: boolean;
  onClose: () => void;
  onNewOrder: () => void;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({
  order,
  isOpen,
  onClose,
  onNewOrder,
}) => {
  useEffect(() => {
    if (isOpen && order) {
      // Fire celebration confetti when receipt is shown!
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#f97316', '#fb923c', '#059669', '#3b82f6'],
      });
    }
  }, [isOpen, order]);

  if (!isOpen || !order) return null;

  const handlePrint = () => {
    window.print();
  };

  const formattedDate = new Date(order.created_at).toLocaleString('th-TH', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-md bg-slate-900 border border-slate-700/80 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Top Header */}
        <div className="p-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between no-print">
          <div className="flex items-center space-x-2 text-emerald-400 font-bold text-sm">
            <CheckCircle className="w-5 h-5" />
            <span>ชำระเงินสำเร็จแล้ว!</span>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Printable Receipt Paper Container */}
        <div className="p-6 overflow-y-auto flex-1 bg-white text-slate-900" id="printable-receipt">
          <div className="text-center pb-4 border-b border-dashed border-slate-400 space-y-1">
            <h2 className="text-xl font-black tracking-tight">{STORE_INFO.name}</h2>
            <p className="text-[11px] text-slate-600">{STORE_INFO.subtitle}</p>
            <p className="text-[10px] text-slate-500">{STORE_INFO.address}</p>
            <p className="text-[10px] text-slate-500">โทร: {STORE_INFO.phone} | เลขผู้เสียภาษี: {STORE_INFO.taxId}</p>
          </div>

          {/* Receipt Info */}
          <div className="py-3 border-b border-dashed border-slate-400 text-xs space-y-1">
            <div className="flex justify-between font-bold">
              <span>เลขที่ใบสั่งซื้อ:</span>
              <span>#{order.order_number}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>วันที่เวลา:</span>
              <span>{formattedDate}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>ช่องทางชำระเงิน:</span>
              <span className="font-semibold">{order.payment_method === 'CASH' ? 'เงินสด (Cash)' : 'PromptPay QR'}</span>
            </div>
          </div>

          {/* Items Table */}
          <div className="py-3 border-b border-dashed border-slate-400 space-y-2">
            <div className="flex justify-between text-[11px] font-bold text-slate-700 pb-1 border-b border-slate-200">
              <span>รายการสินค้า</span>
              <span>จำนวน x ราคา</span>
              <span className="text-right">รวม (บาท)</span>
            </div>

            {order.items.map((item, idx) => (
              <div key={idx} className="text-xs space-y-0.5">
                <div className="flex justify-between font-bold">
                  <span>{item.product_name} ({item.drink_type})</span>
                  <span>{item.quantity} x ฿{item.price}</span>
                  <span className="text-right">฿{item.subtotal}</span>
                </div>

                <div className="text-[10px] text-slate-600 pl-2">
                  • ความหวาน: {item.sweetness}
                  {item.toppings && item.toppings.length > 0 && (
                    <span> | ท็อปปิ้ง: {item.toppings.map((t) => t.name).join(', ')}</span>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Totals */}
          <div className="py-3 space-y-1.5 text-xs">
            <div className="flex justify-between font-extrabold text-base pt-1">
              <span>ยอดเงินรวมทั้งสิ้น</span>
              <span className="text-slate-950">฿{order.total_amount.toLocaleString()}</span>
            </div>

            {order.payment_method === 'CASH' && (
              <>
                <div className="flex justify-between text-slate-600">
                  <span>รับเงินสดมา:</span>
                  <span>฿{(order.cash_received || order.total_amount).toLocaleString()}</span>
                </div>
                <div className="flex justify-between font-bold text-slate-800">
                  <span>เงินทอน:</span>
                  <span>฿{(order.change_amount || 0).toLocaleString()}</span>
                </div>
              </>
            )}
          </div>

          {/* Footer Thank You */}
          <div className="pt-4 border-t border-dashed border-slate-400 text-center space-y-1">
            <p className="text-xs font-bold">ขอบคุณที่อุดหนุน {STORE_INFO.name} ค่ะ/ครับ</p>
            <p className="text-[10px] text-slate-500">ดื่มสดชื่นแล้วแวะมาใหม่อีกนะคะ!</p>
            <div className="pt-2 text-[9px] text-slate-400 font-mono">
              *** ใบเสร็จรับเงินอย่างย่อ ***
            </div>
          </div>
        </div>

        {/* Action Bar */}
        <div className="p-4 bg-slate-950 border-t border-slate-800 grid grid-cols-2 gap-3 no-print">
          <button
            onClick={handlePrint}
            className="flex items-center justify-center space-x-2 bg-slate-800 hover:bg-slate-700 text-white font-bold py-3 px-4 rounded-xl border border-slate-700 transition-colors text-sm"
          >
            <Printer className="w-4 h-4" />
            <span>พิมพ์ใบเสร็จ</span>
          </button>

          <button
            onClick={onNewOrder}
            className="flex items-center justify-center space-x-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-400 hover:to-amber-400 text-slate-950 font-bold py-3 px-4 rounded-xl shadow-lg shadow-orange-500/20 transition-all text-sm"
          >
            <RefreshCw className="w-4 h-4" />
            <span>ออเดอร์ใหม่</span>
          </button>
        </div>

      </div>
    </div>
  );
};
