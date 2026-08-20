'use client';

import React, { useState, useEffect } from 'react';
import { Navbar } from '@/components/Navbar';
import { DrinkCard } from '@/components/DrinkCard';
import { ModifierModal } from '@/components/ModifierModal';
import { CartSidebar } from '@/components/CartSidebar';
import { PaymentModal } from '@/components/PaymentModal';
import { ReceiptModal } from '@/components/ReceiptModal';
import { SalesDashboard } from '@/components/SalesDashboard';
import { ProductManager } from '@/components/ProductManager';
import { SupabaseSetupModal } from '@/components/SupabaseSetupModal';

import { Product, CartItem, Order, CategoryType } from '@/lib/types';
import { CATEGORIES, DEFAULT_PRODUCTS } from '@/lib/defaultData';
import { getProducts, saveProducts, getOrders, saveOrder, isSupabaseConfigured } from '@/lib/supabaseClient';
import { Search, ShoppingBag, CupSoda, Sparkles } from 'lucide-react';

export default function Home() {
  const [activeTab, setActiveTab] = useState<'pos' | 'history' | 'products' | 'supabase'>('pos');
  
  // Data State
  const [products, setProducts] = useState<Product[]>(DEFAULT_PRODUCTS);
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<CategoryType>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Cart State
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isMobileCartOpen, setIsMobileCartOpen] = useState<boolean>(false);

  // Modals
  const [productToModify, setProductToModify] = useState<Product | null>(null);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState<boolean>(false);
  const [isReceiptModalOpen, setIsReceiptModalOpen] = useState<boolean>(false);
  const [currentOrder, setCurrentOrder] = useState<Order | null>(null);

  // Initial Load from Supabase / LocalStorage
  useEffect(() => {
    async function loadData() {
      const fetchedProducts = await getProducts();
      if (fetchedProducts.length > 0) {
        setProducts(fetchedProducts);
      }
      const fetchedOrders = await getOrders();
      setOrders(fetchedOrders);
    }
    loadData();
  }, []);

  // Filtered Products
  const filteredProducts = products.filter((product) => {
    const matchesCategory = selectedCategory === 'ALL' || product.category === selectedCategory;
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // Calculate Today Stats
  const todayStr = new Date().toDateString();
  const todayOrders = orders.filter((o) => new Date(o.created_at).toDateString() === todayStr);
  const todaySalesTotal = todayOrders.reduce((sum, o) => sum + o.total_amount, 0);
  const todayCupsCount = todayOrders.reduce((sum, o) => {
    return sum + o.items.reduce((itemSum, item) => itemSum + item.quantity, 0);
  }, 0);

  // Cart Actions
  const handleAddToCart = (item: CartItem) => {
    setCart((prevCart) => {
      // Check if identical item with same modifiers already exists in cart
      const existingIdx = prevCart.findIndex(
        (c) =>
          c.product.id === item.product.id &&
          c.drinkType === item.drinkType &&
          c.sweetness === item.sweetness &&
          JSON.stringify(c.toppings) === JSON.stringify(item.toppings) &&
          c.note === item.note
      );

      if (existingIdx > -1) {
        const updated = [...prevCart];
        const newQty = updated[existingIdx].quantity + item.quantity;
        updated[existingIdx] = {
          ...updated[existingIdx],
          quantity: newQty,
          subtotal: updated[existingIdx].unitPrice * newQty,
        };
        return updated;
      }

      return [...prevCart, item];
    });
  };

  const handleUpdateQuantity = (cartItemId: string, newQty: number) => {
    if (newQty <= 0) {
      handleRemoveItem(cartItemId);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.cartItemId === cartItemId
          ? { ...item, quantity: newQty, subtotal: item.unitPrice * newQty }
          : item
      )
    );
  };

  const handleRemoveItem = (cartItemId: string) => {
    setCart((prev) => prev.filter((item) => item.cartItemId !== cartItemId));
  };

  const handleClearCart = () => {
    setCart([]);
  };

  // Order Creation Process
  const createAndProcessOrder = async (paymentMethod: 'CASH' | 'PROMPTPAY', cashReceived?: number) => {
    if (cart.length === 0) return;

    const totalAmount = cart.reduce((sum, item) => sum + item.subtotal, 0);
    const finalCash = cashReceived || totalAmount;
    const changeAmount = Math.max(0, finalCash - totalAmount);

    const orderNumber = String(orders.length + 1001);

    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      order_number: orderNumber,
      total_amount: totalAmount,
      cash_received: finalCash,
      change_amount: changeAmount,
      payment_method: paymentMethod,
      status: 'COMPLETED',
      created_at: new Date().toISOString(),
      items: cart.map((item) => ({
        product_id: item.product.id,
        product_name: item.product.name,
        price: item.unitPrice,
        quantity: item.quantity,
        drink_type: item.drinkType,
        sweetness: item.sweetness,
        toppings: item.toppings,
        subtotal: item.subtotal,
      })),
    };

    // Save to Database / Local Storage
    await saveOrder(newOrder);

    // Update Local State
    setOrders((prev) => [newOrder, ...prev]);
    setCurrentOrder(newOrder);
    setCart([]);
    setIsPaymentModalOpen(false);
    setIsReceiptModalOpen(true);
  };

  // Handlers for Checkout
  const handleCheckoutCash = (cashReceived: number) => {
    createAndProcessOrder('CASH', cashReceived);
  };

  const handleCheckoutPromptPay = () => {
    setIsPaymentModalOpen(true);
  };

  const handleConfirmPromptPayPayment = () => {
    createAndProcessOrder('PROMPTPAY');
  };

  // Product Manager Updates
  const handleUpdateProduct = async (updatedProduct: Product) => {
    const updatedProducts = products.map((p) => (p.id === updatedProduct.id ? updatedProduct : p));
    setProducts(updatedProducts);
    await saveProducts(updatedProducts);
  };

  const handleReprintReceipt = (order: Order) => {
    setCurrentOrder(order);
    setIsReceiptModalOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-950">
      
      {/* Top Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isSupabaseActive={isSupabaseConfigured}
        todaySalesTotal={todaySalesTotal}
        todayCupsCount={todayCupsCount}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto flex flex-col lg:flex-row">
        
        {/* Tab 1: POS Terminal */}
        {activeTab === 'pos' && (
          <>
            {/* Menu Grid (Left Side) */}
            <div className="flex-1 p-4 sm:p-6 space-y-5 lg:border-r border-slate-800 pb-24 lg:pb-6">
              
              {/* Category Pills & Search */}
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                  
                  {/* Search Bar */}
                  <div className="relative w-full sm:w-80">
                    <Search className="w-4 h-4 absolute left-3 top-3.5 text-slate-500" />
                    <input
                      type="text"
                      placeholder="ค้นหาเมนูเครื่องดื่ม (เช่น ชาไทย, โกโก้)..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-9 pr-4 py-2.5 bg-slate-900 border border-slate-800 rounded-2xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-orange-500 transition-colors"
                    />
                    {searchQuery && (
                      <button
                        onClick={() => setSearchQuery('')}
                        className="absolute right-3 top-3 text-xs text-slate-500 hover:text-slate-300"
                      >
                        ล้าง
                      </button>
                    )}
                  </div>

                  {/* Drink Counter badge */}
                  <div className="text-xs text-slate-400 flex items-center space-x-1.5 self-end sm:self-center">
                    <Sparkles className="w-4 h-4 text-orange-400" />
                    <span>เมนูทั้งหมด {filteredProducts.length} รายการ</span>
                  </div>

                </div>

                {/* Categories Scrollable Pills */}
                <div className="flex items-center space-x-2 overflow-x-auto pb-1 scrollbar-none">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all whitespace-nowrap flex items-center space-x-1.5 ${
                        selectedCategory === cat.id
                          ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-slate-950 shadow-md shadow-orange-500/20'
                          : 'bg-slate-900 text-slate-300 border border-slate-800 hover:bg-slate-800'
                      }`}
                    >
                      <span>{cat.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Product Cards Grid */}
              {filteredProducts.length === 0 ? (
                <div className="h-64 flex flex-col items-center justify-center text-slate-500 space-y-2 border border-dashed border-slate-800 rounded-3xl">
                  <CupSoda className="w-10 h-10 stroke-1" />
                  <p className="text-sm">ไม่พบเมนูเครื่องดื่มที่คุณค้นหา</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
                  {filteredProducts.map((product) => (
                    <DrinkCard
                      key={product.id}
                      product={product}
                      onSelect={(p) => setProductToModify(p)}
                    />
                  ))}
                </div>
              )}

            </div>

            {/* Cart Sidebar (Right Side) */}
            <CartSidebar
              cart={cart}
              onUpdateQuantity={handleUpdateQuantity}
              onRemoveItem={handleRemoveItem}
              onClearCart={handleClearCart}
              onCheckoutCash={handleCheckoutCash}
              onCheckoutPromptPay={handleCheckoutPromptPay}
              isMobileOpen={isMobileCartOpen}
              setIsMobileOpen={setIsMobileCartOpen}
            />

            {/* Mobile Bottom Floating Cart Trigger */}
            <div className="fixed bottom-4 right-4 z-30 lg:hidden">
              <button
                onClick={() => setIsMobileCartOpen(true)}
                className="flex items-center space-x-2 bg-gradient-to-r from-orange-500 to-amber-500 text-slate-950 font-extrabold px-5 py-3.5 rounded-full shadow-2xl shadow-orange-500/40 border border-orange-400/40 transform active:scale-95"
              >
                <ShoppingBag className="w-5 h-5" />
                <span>ตระกร้า ({cart.reduce((sum, i) => sum + i.quantity, 0)})</span>
                <span className="bg-slate-950 text-orange-400 px-2 py-0.5 rounded-full text-xs ml-1">
                  ฿{cart.reduce((sum, i) => sum + i.subtotal, 0)}
                </span>
              </button>
            </div>
          </>
        )}

        {/* Tab 2: Sales Dashboard & History */}
        {activeTab === 'history' && (
          <div className="flex-1">
            <SalesDashboard orders={orders} onReprintReceipt={handleReprintReceipt} />
          </div>
        )}

        {/* Tab 3: Product & Stock Manager */}
        {activeTab === 'products' && (
          <div className="flex-1">
            <ProductManager products={products} onUpdateProduct={handleUpdateProduct} />
          </div>
        )}

        {/* Tab 4: Supabase Setup Wizard */}
        {activeTab === 'supabase' && (
          <div className="flex-1">
            <SupabaseSetupModal />
          </div>
        )}

      </main>

      {/* Drink Customization Modifier Modal */}
      <ModifierModal
        product={productToModify}
        isOpen={Boolean(productToModify)}
        onClose={() => setProductToModify(null)}
        onAddToCart={handleAddToCart}
      />

      {/* PromptPay QR Code Payment Modal */}
      <PaymentModal
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        totalAmount={cart.reduce((sum, i) => sum + i.subtotal, 0)}
        onConfirmPayment={handleConfirmPromptPayPayment}
      />

      {/* Receipt Modal */}
      <ReceiptModal
        order={currentOrder}
        isOpen={isReceiptModalOpen}
        onClose={() => setIsReceiptModalOpen(false)}
        onNewOrder={() => {
          setIsReceiptModalOpen(false);
          setActiveTab('pos');
        }}
      />

    </div>
  );
}
