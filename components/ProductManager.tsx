'use client';

import React, { useState } from 'react';
import { Product, CategoryType } from '@/lib/types';
import { CATEGORIES } from '@/lib/defaultData';
import { Store, Search, CheckCircle, XCircle, Edit, Save, Plus } from 'lucide-react';

interface ProductManagerProps {
  products: Product[];
  onUpdateProduct: (updatedProduct: Product) => void;
}

export const ProductManager: React.FC<ProductManagerProps> = ({ products, onUpdateProduct }) => {
  const [selectedCategory, setSelectedCategory] = useState<CategoryType>('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editPrice, setEditPrice] = useState<string>('');

  const filteredProducts = products.filter((p) => {
    const matchesCat = selectedCategory === 'ALL' || p.category === selectedCategory;
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const startEditPrice = (product: Product) => {
    setEditingId(product.id);
    setEditPrice(product.price.toString());
  };

  const saveEditPrice = (product: Product) => {
    const newP = parseFloat(editPrice);
    if (!isNaN(newP) && newP >= 0) {
      onUpdateProduct({ ...product, price: newP });
    }
    setEditingId(null);
  };

  const toggleAvailability = (product: Product) => {
    onUpdateProduct({ ...product, is_available: !product.is_available });
  };

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-6 rounded-3xl shadow-lg">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-orange-500/20 text-orange-400 rounded-2xl border border-orange-500/30">
            <Store className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">จัดการคลังสินค้า & ราคาเมนู</h2>
            <p className="text-xs text-slate-400">ร้าน Phanuwat ขายน้ำ ({products.length} รายการ)</p>
          </div>
        </div>

        {/* Filter Controls */}
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
          {/* Search */}
          <div className="relative w-full sm:w-60">
            <Search className="w-4 h-4 absolute left-3 top-3 text-slate-500" />
            <input
              type="text"
              placeholder="ค้นหาเมนู..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-orange-500"
            />
          </div>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-2 scrollbar-none">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
              selectedCategory === cat.id
                ? 'bg-orange-500 text-slate-950 shadow-md shadow-orange-500/20'
                : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-white'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Product List Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredProducts.map((product) => {
          const isEditing = editingId === product.id;

          return (
            <div
              key={product.id}
              className={`bg-slate-900 border rounded-2xl p-4 flex items-center justify-between transition-all ${
                product.is_available
                  ? 'border-slate-800 hover:border-slate-700'
                  : 'border-rose-950/80 bg-slate-900/60 opacity-70'
              }`}
            >
              <div className="flex items-center space-x-3 overflow-hidden">
                <img
                  src={product.image_url}
                  alt={product.name}
                  className="w-14 h-14 rounded-xl object-cover border border-slate-800"
                />
                <div className="min-w-0">
                  <div className="flex items-center space-x-2">
                    <h4 className="font-bold text-sm text-slate-100 truncate">{product.name}</h4>
                    <span className="text-[10px] font-semibold text-slate-400 bg-slate-800 px-1.5 py-0.5 rounded">
                      {product.category}
                    </span>
                  </div>

                  {/* Price */}
                  <div className="mt-1 flex items-center space-x-2 text-xs">
                    {isEditing ? (
                      <div className="flex items-center space-x-1">
                        <input
                          type="number"
                          value={editPrice}
                          onChange={(e) => setEditPrice(e.target.value)}
                          className="w-16 bg-slate-950 border border-orange-500 rounded px-1.5 py-0.5 text-xs text-white font-bold"
                          autoFocus
                        />
                        <button
                          onClick={() => saveEditPrice(product)}
                          className="p-1 text-emerald-400 hover:text-emerald-300"
                        >
                          <Save className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center space-x-1">
                        <span className="font-extrabold text-orange-400">฿{product.price}</span>
                        <button
                          onClick={() => startEditPrice(product)}
                          className="text-slate-500 hover:text-slate-300 p-0.5"
                          title="แก้ไขราคา"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Status Switch */}
              <button
                onClick={() => toggleAvailability(product)}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                  product.is_available
                    ? 'bg-emerald-950/60 text-emerald-400 border-emerald-800 hover:bg-emerald-900/80'
                    : 'bg-rose-950/60 text-rose-400 border-rose-800 hover:bg-rose-900/80'
                }`}
              >
                {product.is_available ? (
                  <>
                    <CheckCircle className="w-3.5 h-3.5" />
                    <span>มีสินค้า</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-3.5 h-3.5" />
                    <span>ของหมด</span>
                  </>
                )}
              </button>

            </div>
          );
        })}
      </div>

    </div>
  );
};
