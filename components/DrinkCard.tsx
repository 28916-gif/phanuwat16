'use client';

import React from 'react';
import { Product } from '@/lib/types';
import { Plus, Sparkles, AlertCircle } from 'lucide-react';

interface DrinkCardProps {
  product: Product;
  onSelect: (product: Product) => void;
}

export const DrinkCard: React.FC<DrinkCardProps> = ({ product, onSelect }) => {
  return (
    <div
      onClick={() => product.is_available && onSelect(product)}
      className={`group relative bg-slate-800/70 hover:bg-slate-800 rounded-2xl border border-slate-700/80 hover:border-orange-500/50 transition-all duration-300 overflow-hidden shadow-lg hover:shadow-orange-500/10 flex flex-col justify-between ${
        !product.is_available ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer transform hover:-translate-y-1'
      }`}
    >
      {/* Card Header Image / Gradient */}
      <div className="relative h-44 w-full overflow-hidden bg-slate-900">
        <img
          src={product.image_url}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          onError={(e) => {
            // Fallback if image fails to load
            (e.target as HTMLElement).style.display = 'none';
          }}
        />

        {/* Gradient Overlay for Text legibility */}
        <div className={`absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent ${product.color_gradient || ''} opacity-40`} />

        {/* Badge if present */}
        {product.badge && (
          <span className="absolute top-3 left-3 bg-orange-500/90 text-slate-950 text-xs font-bold px-2.5 py-1 rounded-full shadow-md backdrop-blur-md flex items-center space-x-1">
            <span>{product.badge}</span>
          </span>
        )}

        {/* Category Tag */}
        <span className="absolute top-3 right-3 bg-slate-900/80 text-slate-300 text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded-md border border-slate-700">
          {product.category}
        </span>

        {!product.is_available && (
          <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center">
            <div className="flex items-center space-x-2 text-rose-400 font-bold bg-rose-950/80 px-3 py-1.5 rounded-lg border border-rose-800">
              <AlertCircle className="w-4 h-4" />
              <span>สินค้าหมด</span>
            </div>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <h3 className="text-base font-bold text-slate-100 group-hover:text-orange-400 transition-colors">
            {product.name}
          </h3>
          <p className="text-xs text-slate-400 mt-1 line-clamp-1">
            ร้อน / เย็น / ปั่น • ปรับความหวานได้
          </p>
        </div>

        <div className="mt-4 flex items-center justify-between pt-3 border-t border-slate-700/60">
          <div>
            <span className="text-xs text-slate-400 block">เริ่มต้น</span>
            <span className="text-lg font-extrabold text-orange-400">
              ฿{product.price}
            </span>
          </div>

          <button
            disabled={!product.is_available}
            className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all ${
              product.is_available
                ? 'bg-orange-500 group-hover:bg-orange-400 text-slate-950 shadow-md shadow-orange-500/20'
                : 'bg-slate-700 text-slate-500'
            }`}
          >
            <Plus className="w-5 h-5 font-bold" />
          </button>
        </div>
      </div>
    </div>
  );
};
