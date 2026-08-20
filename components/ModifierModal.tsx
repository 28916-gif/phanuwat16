'use client';

import React, { useState, useEffect } from 'react';
import { Product, DrinkType, SweetnessLevel, Topping, CartItem } from '@/lib/types';
import { TOPPINGS } from '@/lib/defaultData';
import { X, Plus, Minus, Check, Flame, Snowflake, Sparkles } from 'lucide-react';

interface ModifierModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
  onAddToCart: (item: CartItem) => void;
}

export const ModifierModal: React.FC<ModifierModalProps> = ({
  product,
  isOpen,
  onClose,
  onAddToCart,
}) => {
  const [drinkType, setDrinkType] = useState<DrinkType>('เย็น');
  const [sweetness, setSweetness] = useState<SweetnessLevel>('100%');
  const [selectedToppings, setSelectedToppings] = useState<Topping[]>([]);
  const [quantity, setQuantity] = useState<number>(1);
  const [note, setNote] = useState<string>('');

  useEffect(() => {
    if (product) {
      setDrinkType('เย็น');
      setSweetness('100%');
      setSelectedToppings([]);
      setQuantity(1);
      setNote('');
    }
  }, [product]);

  if (!isOpen || !product) return null;

  // Calculate Extra Costs
  const typeExtraPrice = drinkType === 'ปั่น' ? 5 : 0;
  const toppingsExtraPrice = selectedToppings.reduce((sum, t) => sum + t.price, 0);
  const unitPrice = product.price + typeExtraPrice + toppingsExtraPrice;
  const subtotal = unitPrice * quantity;

  const toggleTopping = (topping: Topping) => {
    if (selectedToppings.some((t) => t.id === topping.id)) {
      setSelectedToppings(selectedToppings.filter((t) => t.id !== topping.id));
    } else {
      setSelectedToppings([...selectedToppings, topping]);
    }
  };

  const handleAdd = () => {
    const cartItem: CartItem = {
      cartItemId: `${product.id}-${Date.now()}`,
      product,
      quantity,
      drinkType,
      sweetness,
      toppings: selectedToppings,
      note: note.trim(),
      unitPrice,
      subtotal,
    };
    onAddToCart(cartItem);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-lg bg-slate-900 border border-slate-700/80 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header with Drink Image Banner */}
        <div className="relative h-40 bg-gradient-to-r from-slate-900 to-slate-950 flex items-end p-6 border-b border-slate-800">
          <img
            src={product.image_url}
            alt={product.name}
            className="absolute inset-0 w-full h-full object-cover opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/60 to-transparent" />
          
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center border border-slate-600/50"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="relative z-10">
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-orange-500/20 text-orange-400 border border-orange-500/30">
              {product.category}
            </span>
            <h2 className="text-2xl font-extrabold text-white mt-1">{product.name}</h2>
            <p className="text-sm text-slate-300">ราคาเริ่มต้น ฿{product.price}</p>
          </div>
        </div>

        {/* Modal Body - Scrollable */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-slate-200">
          
          {/* Section 1: Drink Type (ร้อน / เย็น / ปั่น) */}
          <div>
            <label className="block text-sm font-semibold text-slate-300 mb-2">
              1. เลือกประเภทเครื่องดื่ม <span className="text-rose-400">*</span>
            </label>
            <div className="grid grid-cols-3 gap-3">
              {(['เย็น', 'ร้อน', 'ปั่น'] as DrinkType[]).map((type) => {
                const isSelected = drinkType === type;
                const isFrappe = type === 'ปั่น';
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setDrinkType(type)}
                    className={`flex flex-col items-center justify-center p-3 rounded-2xl border text-sm font-medium transition-all ${
                      isSelected
                        ? 'bg-orange-500/20 border-orange-500 text-orange-400 font-bold shadow-md shadow-orange-500/10'
                        : 'bg-slate-800/60 border-slate-700/80 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <div className="flex items-center space-x-1">
                      {type === 'เย็น' && <Snowflake className="w-4 h-4 text-sky-400" />}
                      {type === 'ร้อน' && <Flame className="w-4 h-4 text-amber-500" />}
                      {type === 'ปั่น' && <Sparkles className="w-4 h-4 text-purple-400" />}
                      <span>{type}</span>
                    </div>
                    {isFrappe && <span className="text-[11px] text-orange-400 font-semibold mt-0.5">+5 ฿</span>}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section 2: Sweetness Level */}
          <div>
            <label className="block text-sm font-semibold text-slate-300 mb-2">
              2. ระดับความหวาน (Sweetness Level)
            </label>
            <div className="grid grid-cols-5 gap-2">
              {(['100%', '70%', '50%', '25%', '0%'] as SweetnessLevel[]).map((level) => {
                const isSelected = sweetness === level;
                let subLabel = 'ปกติ';
                if (level === '70%') subLabel = 'น้อย';
                if (level === '50%') subLabel = 'ครึ่ง';
                if (level === '25%') subLabel = 'น้อยมาก';
                if (level === '0%') subLabel = 'ไม่หวาน';

                return (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setSweetness(level)}
                    className={`py-2 px-1 rounded-xl border text-xs font-semibold flex flex-col items-center justify-center transition-all ${
                      isSelected
                        ? 'bg-orange-500 border-orange-400 text-slate-950 font-extrabold shadow-md shadow-orange-500/20'
                        : 'bg-slate-800/60 border-slate-700/80 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <span>{level}</span>
                    <span className={`text-[10px] ${isSelected ? 'text-slate-900' : 'text-slate-400'}`}>{subLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section 3: Toppings */}
          <div>
            <label className="block text-sm font-semibold text-slate-300 mb-2">
              3. เลือกท็อปปิ้งเพิ่มเติม (Toppings)
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {TOPPINGS.map((topping) => {
                const isSelected = selectedToppings.some((t) => t.id === topping.id);
                return (
                  <button
                    key={topping.id}
                    type="button"
                    onClick={() => toggleTopping(topping)}
                    className={`flex items-center justify-between p-3 rounded-xl border text-xs transition-all ${
                      isSelected
                        ? 'bg-orange-500/20 border-orange-500 text-orange-300 font-semibold'
                        : 'bg-slate-800/60 border-slate-700/80 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <div
                        className={`w-4 h-4 rounded border flex items-center justify-center ${
                          isSelected
                            ? 'bg-orange-500 border-orange-400 text-slate-950'
                            : 'border-slate-600 bg-slate-900'
                        }`}
                      >
                        {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                      </div>
                      <span>{topping.name}</span>
                    </div>
                    <span className="text-amber-400 font-bold">+{topping.price} ฿</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section 4: Note */}
          <div>
            <label className="block text-sm font-semibold text-slate-300 mb-1">
              หมายเหตุเพิ่มเติม (Note)
            </label>
            <input
              type="text"
              placeholder="เช่น แยกน้ำแข็ง, ใส่แก้วใหญ่..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-orange-500"
            />
          </div>

          {/* Section 5: Quantity Selector */}
          <div className="flex items-center justify-between pt-2">
            <span className="text-sm font-semibold text-slate-300">จำนวนแก้ว</span>
            <div className="flex items-center space-x-3 bg-slate-950 p-1.5 rounded-xl border border-slate-700">
              <button
                type="button"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-white flex items-center justify-center"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-8 text-center text-lg font-bold text-orange-400">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity(quantity + 1)}
                className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-white flex items-center justify-center"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-slate-950 border-t border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400 block">ราคารวมรายการนี้</span>
            <span className="text-2xl font-extrabold text-orange-400">
              ฿{subtotal.toLocaleString()}
            </span>
          </div>

          <button
            onClick={handleAdd}
            className="flex items-center space-x-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-400 hover:to-amber-400 text-slate-950 font-bold px-6 py-3 rounded-2xl shadow-lg shadow-orange-500/20 transition-all transform active:scale-95"
          >
            <Plus className="w-5 h-5" />
            <span>ใส่ตระกร้า (฿{subtotal})</span>
          </button>
        </div>

      </div>
    </div>
  );
};
