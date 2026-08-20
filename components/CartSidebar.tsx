'use client';

import React, { useState } from 'react';
import { CartItem } from '@/lib/types';
import { Trash2, Plus, Minus, CreditCard, Banknote, QrCode, ShoppingBag, X } from 'lucide-react';

interface CartSidebarProps {
  cart: CartItem[];
  onUpdateQuantity: (cartItemId: string, newQty: number) => void;
  onRemoveItem: (cartItemId: string) => void;
  onClearCart: () => void;
  onCheckoutCash: (cashReceived: number) => void;
  onCheckoutPromptPay: () => void;
  isMobileOpen?: boolean;
  setIsMobileOpen?: (open: boolean) => void;
}

export const CartSidebar: React.FC<CartSidebarProps> = ({
  cart,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onCheckoutCash,
  onCheckoutPromptPay,
  isMobileOpen = false,
  setIsMobileOpen,
}) => {
  const totalAmount = cart.reduce((sum, item) => sum + item.subtotal, 0);
  const totalCups = cart.reduce((sum, item) => sum + item.quantity, 0);
  const [cashReceivedInput, setCashReceivedInput] = useState<string>('');

  const cashVal = parseFloat(cashReceivedInput) || 0;
  const changeVal = Math.max(0, cashVal - totalAmount);

  const setExactCash = () => setCashReceivedInput(totalAmount.toString());
  const setPresetCash = (amount: number) => setCashReceivedInput(amount.toString());

  const handleCashPay = () => {
    if (totalAmount <= 0) return;
    const finalCash = cashVal >= totalAmount ? cashVal : totalAmount;
    onCheckoutCash(finalCash);
    setCashReceivedInput('');
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isMobileOpen && (
        <div
          onClick={() => setIsMobileOpen?.(false)}
          className="fixed inset-0 z-40 bg-slate-950/80 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`fixed lg:sticky top-0 lg:top-16 right-0 z-40 h-[100vh] lg:h-[calc(100vh-4rem)] w-full max-w-md bg-slate-900 border-l border-slate-800 flex flex-col transition-transform duration-300 ${
          isMobileOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Header */}
        <div className="p-4 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <ShoppingBag className="w-5 h-5 text-orange-400" />
            <h2 className="text-lg font-bold text-white">ตระกร้าสินค้า</h2>
            <span className="bg-orange-500/20 text-orange-400 text-xs font-bold px-2 py-0.5 rounded-full border border-orange-500/30">
              {totalCups} แก้ว
            </span>
          </div>

          <div className="flex items-center space-x-2">
            {cart.length > 0 && (
              <button
                onClick={onClearCart}
                className="text-xs text-rose-400 hover:text-rose-300 hover:bg-rose-950/50 px-2 py-1 rounded-lg transition-colors flex items-center space-x-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>ล้างตระกร้า</span>
              </button>
            )}
            {setIsMobileOpen && (
              <button
                onClick={() => setIsMobileOpen(false)}
                className="lg:hidden text-slate-400 hover:text-white p-1"
              >
                <X className="w-6 h-6" />
              </button>
            )}
          </div>
        </div>

        {/* Cart Item List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 text-slate-500 space-y-3">
              <div className="w-16 h-16 rounded-full bg-slate-800/60 flex items-center justify-center text-slate-600">
                <ShoppingBag className="w-8 h-8" />
              </div>
              <p className="text-sm font-medium text-slate-400">ยังไม่มีรายการเครื่องดื่มในตระกร้า</p>
              <p className="text-xs text-slate-500">คลิกเลือกเมนูเครื่องดื่มจากฝั่งซ้ายเพื่อสั่งซื้อ</p>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.cartItemId}
                className="bg-slate-800/80 border border-slate-700/70 rounded-2xl p-3 flex flex-col justify-between space-y-2 relative group hover:border-slate-600 transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div className="pr-6">
                    <div className="flex items-center space-x-2">
                      <h4 className="font-bold text-sm text-slate-100">{item.product.name}</h4>
                      <span className="text-[11px] font-semibold text-orange-400 bg-orange-950/60 px-1.5 py-0.5 rounded border border-orange-800">
                        {item.drinkType}
                      </span>
                    </div>

                    {/* Modifiers summary */}
                    <div className="text-xs text-slate-400 mt-1 space-y-0.5">
                      <div>ความหวาน: <span className="text-slate-200 font-medium">{item.sweetness}</span></div>
                      {item.toppings.length > 0 && (
                        <div>
                          ท็อปปิ้ง:{' '}
                          <span className="text-amber-300 font-medium">
                            {item.toppings.map((t) => t.name).join(', ')}
                          </span>
                        </div>
                      )}
                      {item.note && (
                        <div className="italic text-slate-400 text-[11px]">"{item.note}"</div>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={() => onRemoveItem(item.cartItemId)}
                    className="text-slate-500 hover:text-rose-400 p-1 transition-colors"
                    title="ลบรายการ"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Price and Quantity Controller */}
                <div className="flex items-center justify-between pt-2 border-t border-slate-700/50 text-xs">
                  <span className="font-extrabold text-orange-400 text-sm">
                    ฿{item.subtotal.toLocaleString()}
                  </span>

                  <div className="flex items-center space-x-2 bg-slate-950 p-1 rounded-lg border border-slate-700">
                    <button
                      onClick={() => onUpdateQuantity(item.cartItemId, item.quantity - 1)}
                      className="w-6 h-6 rounded bg-slate-800 hover:bg-slate-700 text-white flex items-center justify-center"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="w-5 text-center font-bold text-white text-xs">{item.quantity}</span>
                    <button
                      onClick={() => onUpdateQuantity(item.cartItemId, item.quantity + 1)}
                      className="w-6 h-6 rounded bg-slate-800 hover:bg-slate-700 text-white flex items-center justify-center"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Payment Section */}
        {cart.length > 0 && (
          <div className="p-4 bg-slate-950 border-t border-slate-800 space-y-4">
            
            {/* Total Summary */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs text-slate-400">
                <span>จำนวนรวม ({totalCups} แก้ว)</span>
                <span>฿{totalAmount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-baseline pt-1">
                <span className="text-sm font-bold text-slate-200">ยอดเงินสุทธิที่ต้องชำระ</span>
                <span className="text-2xl font-black text-orange-400">
                  ฿{totalAmount.toLocaleString()}
                </span>
              </div>
            </div>

            {/* Quick Cash Buttons */}
            <div className="space-y-2 pt-2 border-t border-slate-800">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-300">เงินสดที่รับมา (Cash Received)</label>
                <button
                  type="button"
                  onClick={setExactCash}
                  className="text-[11px] text-orange-400 hover:underline font-semibold"
                >
                  พอดี (฿{totalAmount})
                </button>
              </div>

              <div className="grid grid-cols-4 gap-1.5">
                {[50, 100, 500, 1000].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setPresetCash(amt)}
                    className="py-1 px-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold border border-slate-700"
                  >
                    ฿{amt}
                  </button>
                ))}
              </div>

              <div className="relative">
                <input
                  type="number"
                  placeholder="กรอกจำนวนเงิน..."
                  value={cashReceivedInput}
                  onChange={(e) => setCashReceivedInput(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white font-bold placeholder-slate-500 focus:outline-none focus:border-orange-500"
                />
                <span className="absolute right-3 top-2.5 text-xs text-slate-400">บาท</span>
              </div>

              {cashVal > 0 && (
                <div className="flex justify-between items-center bg-slate-900 p-2.5 rounded-xl border border-slate-800">
                  <span className="text-xs text-slate-300">เงินทอน (Change):</span>
                  <span className={`text-base font-extrabold ${cashVal >= totalAmount ? 'text-emerald-400' : 'text-rose-400'}`}>
                    ฿{changeVal.toLocaleString()} {cashVal < totalAmount && '(เงินไม่พอ)'}
                  </span>
                </div>
              )}
            </div>

            {/* Action Payment Buttons */}
            <div className="grid grid-cols-2 gap-3 pt-1">
              <button
                onClick={handleCashPay}
                className="flex items-center justify-center space-x-2 bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-slate-950 font-bold py-3 px-4 rounded-xl shadow-lg shadow-emerald-500/10 transition-all transform active:scale-95 text-sm"
              >
                <Banknote className="w-4 h-4" />
                <span>ชำระเงินสด</span>
              </button>

              <button
                onClick={onCheckoutPromptPay}
                className="flex items-center justify-center space-x-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold py-3 px-4 rounded-xl shadow-lg shadow-blue-500/10 transition-all transform active:scale-95 text-sm"
              >
                <QrCode className="w-4 h-4" />
                <span>PromptPay QR</span>
              </button>
            </div>

          </div>
        )}
      </aside>
    </>
  );
};
