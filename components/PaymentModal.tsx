'use client';

import React, { useState } from 'react';
import { STORE_INFO } from '@/lib/defaultData';
import { QrCode, CheckCircle2, X, ShieldCheck, Copy, Check } from 'lucide-react';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  totalAmount: number;
  onConfirmPayment: () => void;
}

export const PaymentModal: React.FC<PaymentModalProps> = ({
  isOpen,
  onClose,
  totalAmount,
  onConfirmPayment,
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const copyPromptPay = () => {
    navigator.clipboard.writeText(STORE_INFO.promptPayId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-md bg-slate-900 border border-slate-700/80 rounded-3xl shadow-2xl overflow-hidden p-6 text-center text-slate-100">
        
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-9 h-9 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center border border-slate-700"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex flex-col items-center">
          <div className="w-12 h-12 rounded-2xl bg-blue-600/20 text-blue-400 flex items-center justify-center border border-blue-500/30 mb-3">
            <QrCode className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold">สแกนชำระเงิน (PromptPay)</h3>
          <p className="text-xs text-slate-400 mt-1">{STORE_INFO.name}</p>
        </div>

        {/* Amount Card */}
        <div className="my-5 p-4 rounded-2xl bg-slate-950 border border-slate-800">
          <span className="text-xs text-slate-400 block">ยอดเงินที่ต้องชำระ</span>
          <span className="text-3xl font-black text-orange-400">
            ฿{totalAmount.toLocaleString()}
          </span>
        </div>

        {/* Simulated PromptPay QR Visual */}
        <div className="relative mx-auto w-56 h-56 bg-white p-3 rounded-2xl shadow-inner flex flex-col items-center justify-between border-4 border-blue-900">
          <div className="w-full bg-blue-900 text-white text-[10px] font-bold tracking-widest py-1 uppercase rounded-t">
            PromptPay • พร้อมเพย์
          </div>

          <div className="flex-1 flex flex-col items-center justify-center">
            {/* SVG QR Code Pattern Mockup */}
            <svg className="w-40 h-40" viewBox="0 0 100 100" fill="none">
              <rect width="100" height="100" fill="white" />
              {/* Corner Targets */}
              <rect x="5" y="5" width="25" height="25" fill="#1e3a8a" />
              <rect x="8" y="8" width="19" height="19" fill="white" />
              <rect x="12" y="12" width="11" height="11" fill="#1e3a8a" />

              <rect x="70" y="5" width="25" height="25" fill="#1e3a8a" />
              <rect x="73" y="8" width="19" height="19" fill="white" />
              <rect x="77" y="12" width="11" height="11" fill="#1e3a8a" />

              <rect x="5" y="70" width="25" height="25" fill="#1e3a8a" />
              <rect x="8" y="73" width="19" height="19" fill="white" />
              <rect x="12" y="77" width="11" height="11" fill="#1e3a8a" />

              {/* Data Blocks */}
              <rect x="35" y="10" width="10" height="10" fill="#1e3a8a" />
              <rect x="50" y="15" width="10" height="10" fill="#1e3a8a" />
              <rect x="35" y="35" width="30" height="30" fill="#1e3a8a" />
              <rect x="42" y="42" width="16" height="16" fill="white" />
              <circle cx="50" cy="50" r="5" fill="#f97316" />
              
              <rect x="70" y="40" width="10" height="20" fill="#1e3a8a" />
              <rect x="10" y="40" width="20" height="10" fill="#1e3a8a" />
              <rect x="40" y="75" width="25" height="15" fill="#1e3a8a" />
              <rect x="75" y="75" width="15" height="15" fill="#1e3a8a" />
            </svg>
          </div>

          <div className="text-[10px] text-slate-800 font-bold tracking-tight">
            บัญชี: {STORE_INFO.promptPayName}
          </div>
        </div>

        {/* Account Copy */}
        <div className="mt-4 flex items-center justify-between bg-slate-950/60 p-2.5 rounded-xl border border-slate-800 text-xs">
          <div className="text-left">
            <span className="text-slate-400 block text-[10px]">เบอร์พร้อมเพย์</span>
            <span className="font-bold text-slate-200">{STORE_INFO.promptPayId} ({STORE_INFO.promptPayName})</span>
          </div>
          <button
            onClick={copyPromptPay}
            className="flex items-center space-x-1 text-blue-400 hover:text-blue-300 bg-blue-950/60 px-2.5 py-1 rounded-lg border border-blue-800"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'คัดลอกแล้ว' : 'คัดลอก'}</span>
          </button>
        </div>

        {/* Action Button */}
        <div className="mt-6">
          <button
            onClick={onConfirmPayment}
            className="w-full flex items-center justify-center space-x-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold py-3.5 px-4 rounded-2xl shadow-lg shadow-blue-500/20 transition-all transform active:scale-95 text-sm"
          >
            <CheckCircle2 className="w-5 h-5" />
            <span>ยืนยันรับชำระเงินแล้ว (Confirm Paid)</span>
          </button>
        </div>

        <div className="mt-3 flex items-center justify-center space-x-1 text-[11px] text-slate-400">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span>ระบบตรวจสอบการชำระเงินอัตโนมัติ</span>
        </div>

      </div>
    </div>
  );
};
