import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import {
  AlertTriangle,
  ArrowLeft,
  Edit3,
  LayoutDashboard,
  Package,
  Plus,
  Settings,
  Shield,
  ShoppingBag,
  Tag,
  Trash2,
  Users,
} from 'lucide-react';
import { LuxuryImage } from '../../components/LuxuryImage';
import { useAuth } from '../../contexts/AuthContext';
import { useStore } from '../../contexts/StoreContext';
import { db } from '../../lib/firebase';
import { handleFirestoreError, OperationType } from '../../lib/firestoreError';
import { formatCurrency, formatDate } from '../../lib/formatters';
import type { Coupon, Order, Product, UserProfile } from '../../types/ecommerce';
import {
  AdminCategoriesPanel,
  AdminCouponsPanel,
  AdminCustomersPanel,
  AdminSettingsPanel,
} from './AdminCatalogPanels';
import { AdminOrdersSection } from './AdminOrdersSection';
import { AdminProductEditorModal } from './AdminProductEditorModal';

type AdminTab =
  | 'overview'
  | 'products'
  | 'categories'
  | 'orders'
  | 'customers'
  | 'coupons'
  | 'settings';

export function AdminDashboardPage() {
  const { user, isAdmin, authReady, signInWithGoogle } = useAuth();
  const { products, categories, settings, seedFirestoreCatalog } = useStore();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<UserProfile[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [editingProduct, setEditingProduct] = useState<Product | null | undefined>(
    undefined
  );

  useEffect(() => {
    if (!isAdmin) return;

    const unsubOrders = onSnapshot(
      query(collection(db, 'orders')),
      (snap) => {
        const list = snap.docs
          .map((d) => ({ ...(d.data() as Order), id: d.id }))
          .sort((a, b) => {
            const ta =
              a.createdAt &&
              typeof (a.createdAt as { toMillis?: () => number }).toMillis === 'function'
                ? (a.createdAt as { toMillis: () => number }).toMillis()
                : 0;
            const tb =
              b.createdAt &&
              typeof (b.createdAt as { toMillis?: () => number }).toMillis === 'function'
                ? (b.createdAt as { toMillis: () => number }).toMillis()
                : 0;
            return tb - ta;
          });
        setOrders(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'orders')
    );

    const unsubUsers = onSnapshot(
      query(collection(db, 'users')),
      (snap) => {
        setCustomers(snap.docs.map((d) => ({ ...(d.data() as UserProfile), uid: d.id })));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'users')
    );

    const unsubCoupons = onSnapshot(
      query(collection(db, 'coupons')),
      (snap) => {
        setCoupons(snap.docs.map((d) => ({ ...(d.data() as Coupon), id: d.id })));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'coupons')
    );

    return () => {
      unsubOrders();
      unsubUsers();
      unsubCoupons();
    };
  }, [isAdmin]);

  const metrics = useMemo(() => {
    const validOrders = orders.filter((o) => o.orderStatus !== 'Cancelled');
    const totalRevenue = validOrders.reduce((s, o) => s + o.totalAmount, 0);
    const pendingOrders = orders.filter((o) => o.orderStatus === 'Pending').length;
    const lowStockItems: { product: Product; colorName: string; stock: number }[] = [];
    for (const p of products) {
      for (const v of p.variations) {
        if (v.stock <= 5) {
          lowStockItems.push({ product: p, colorName: v.colorName, stock: v.stock });
        }
      }
    }
    return {
      totalRevenue,
      totalOrders: orders.length,
      totalProducts: products.length,
      totalCustomers: customers.length,
      pendingOrders,
      lowStockItems,
    };
  }, [orders, products, customers]);

  const handleDeleteProduct = async (productId: string) => {
    try {
      await deleteDoc(doc(db, 'products', productId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `products/${productId}`);
    }
  };

  const handleTogglePublish = async (product: Product) => {
    try {
      await updateDoc(doc(db, 'products', product.id), {
        isPublished: !product.isPublished,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `products/${product.id}`);
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center text-sm text-[#555555]">
        Verifying Hadiyara Console Session...
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <div className="min-h-screen bg-[#FDF6F0] flex items-center justify-center p-6">
        <div className="max-w-md w-full border border-[#ECC8AE] bg-white p-8 text-center space-y-5">
          <Shield className="w-10 h-10 text-[#C7765E] mx-auto stroke-[1.5]" />
          <h1 className="font-serif text-3xl text-[#0A0A0A]">
            Hadiyara Admin Access
          </h1>
          {!user ? (
            <>
              <p className="text-sm text-[#4A4A4A]">
                Sign in with your verified administrator Google account to manage gift boxes, handbags, colour variations, and orders.
              </p>
              <button
                type="button"
                onClick={() => void signInWithGoogle()}
                className="w-full py-3.5 bg-[#C7765E] text-white text-xs uppercase tracking-widest cursor-pointer hover:bg-[#0A0A0A]"
              >
                Sign In with Google
              </button>
            </>
          ) : (
            <>
              <p className="text-sm text-[#4A4A4A]">
                Signed in as <strong>{user.email}</strong>. This account does not have administrator privileges.
              </p>
              <Link
                to="/"
                className="inline-block px-6 py-3 bg-[#0A0A0A] text-white text-xs uppercase tracking-widest hover:bg-[#C7765E]"
              >
                Return to Storefront
              </Link>
            </>
          )}
        </div>
      </div>
    );
  }

  const navItems: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'products', label: 'Gifts & Shades', icon: ShoppingBag },
    { id: 'categories', label: 'Categories', icon: Package },
    { id: 'orders', label: 'Orders', icon: Package },
    { id: 'customers', label: 'Customers', icon: Users },
    { id: 'coupons', label: 'Coupons', icon: Tag },
    { id: 'settings', label: 'Storefront Settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-white flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full lg:w-64 bg-[#0A0A0A] text-white shrink-0 flex flex-col justify-between">
        <div>
          <div className="px-6 py-6 border-b border-white/15">
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#ECC8AE]">
              Gifting Console
            </p>
            <h1 className="font-serif text-2xl text-white mt-1">
              {settings.brandName}
            </h1>
          </div>

          <nav className="p-3 flex lg:flex-col gap-1 overflow-x-auto">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-3 px-4 py-2.5 text-xs tracking-wide whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#C7765E] text-white font-medium'
                      : 'text-[#ECC8AE] hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 stroke-[1.6]" />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-5 border-t border-white/15 hidden lg:block space-y-3">
          <p className="text-xs text-[#ECC8AE]/80 truncate">{user.email}</p>
          <Link
            to="/"
            className="flex items-center gap-2 text-xs uppercase tracking-wider text-white hover:text-[#ECC8AE]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Live Storefront
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 sm:p-10 max-w-7xl w-full mx-auto bg-[#FDF6F0]/40">
        {activeTab === 'overview' && (
          <div className="space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-[#A65B45] font-medium">
                  Hadiyara Analytics
                </p>
                <h2 className="font-serif text-3xl text-[#0A0A0A]">
                  Dashboard Overview
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="px-5 py-2.5 bg-[#C7765E] text-white text-xs uppercase tracking-widest inline-flex items-center gap-2 hover:bg-[#0A0A0A] cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Add Gift / Handbag
              </button>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
              {[
                { label: 'Total Revenue', value: formatCurrency(metrics.totalRevenue) },
                { label: 'Total Orders', value: String(metrics.totalOrders) },
                { label: 'Products', value: String(metrics.totalProducts) },
                { label: 'Customers', value: String(metrics.totalCustomers) },
                { label: 'Pending Orders', value: String(metrics.pendingOrders) },
                { label: 'Low Stock Shades', value: String(metrics.lowStockItems.length) },
              ].map((kpi) => (
                <div
                  key={kpi.label}
                  className="border border-[#ECC8AE] bg-white p-4"
                >
                  <p className="text-[11px] uppercase tracking-wider text-[#555555]">
                    {kpi.label}
                  </p>
                  <p className="font-serif text-2xl font-medium text-[#0A0A0A] mt-2 tabular-nums">
                    {kpi.value}
                  </p>
                </div>
              ))}
            </div>

            {/* Recent Orders & Low Stock */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-8 border border-[#ECC8AE] bg-white p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-serif text-2xl text-[#0A0A0A]">Recent Orders</h3>
                  <button
                    type="button"
                    onClick={() => setActiveTab('orders')}
                    className="text-xs uppercase tracking-wider underline text-[#A65B45] cursor-pointer"
                  >
                    Manage All
                  </button>
                </div>
                {orders.length === 0 ? (
                  <p className="text-sm text-[#555555]">No orders placed yet.</p>
                ) : (
                  <div className="divide-y divide-[#ECC8AE]/50">
                    {orders.slice(0, 5).map((o) => (
                      <div key={o.id} className="py-3 flex items-center justify-between text-sm">
                        <div>
                          <p className="font-mono text-xs font-medium text-[#0A0A0A]">
                            #{o.orderNumber} · {o.customerName}
                          </p>
                          <p className="text-xs text-[#555555]">
                            {formatDate(o.createdAt)} · {o.orderStatus}
                            {o.isGiftWrapped ? ' · Gift Box' : ''}
                          </p>
                        </div>
                        <span className="font-semibold tabular-nums">
                          {formatCurrency(o.totalAmount)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="lg:col-span-4 border border-[#ECC8AE] bg-[#FDF6F0] p-6 space-y-4">
                <h3 className="font-serif text-2xl text-[#0A0A0A] flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-[#C7765E]" />
                  Low Stock Alerts
                </h3>
                {metrics.lowStockItems.length === 0 ? (
                  <p className="text-sm text-[#4A4A4A]">
                    All colour variations have healthy inventory (&gt; 5 units).
                  </p>
                ) : (
                  <div className="space-y-3">
                    {metrics.lowStockItems.map((entry, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between text-xs border-b border-[#ECC8AE] pb-2"
                      >
                        <div>
                          <p className="font-medium text-[#0A0A0A]">
                            {entry.product.name}
                          </p>
                          <p className="text-[#555555]">Shade: {entry.colorName}</p>
                        </div>
                        <span className="font-mono font-semibold text-[#B42318] tabular-nums">
                          {entry.stock} left
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'products' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="font-serif text-3xl text-[#0A0A0A]">
                Gift Items & Colour Variations
              </h2>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="px-5 py-2.5 bg-[#C7765E] text-white text-xs uppercase tracking-widest inline-flex items-center gap-2 hover:bg-[#0A0A0A] cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Add Gift / Handbag
              </button>
            </div>

            <div className="border border-[#ECC8AE] bg-white overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#FDF6F0] border-b border-[#ECC8AE] text-xs uppercase tracking-wider text-[#4A4A4A]">
                  <tr>
                    <th className="py-3.5 px-4">Product</th>
                    <th className="py-3.5 px-4">Category & Occasion</th>
                    <th className="py-3.5 px-4">Price</th>
                    <th className="py-3.5 px-4">Colour Variations</th>
                    <th className="py-3.5 px-4">Total Stock</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ECC8AE]/50">
                  {products.map((product) => (
                    <tr key={product.id} className="hover:bg-[#FDF6F0]/60">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-10 bg-[#FDF6F0] border border-[#ECC8AE] shrink-0 overflow-hidden">
                            <LuxuryImage
                              src={product.variations?.[0]?.images?.[0] || ''}
                              alt={product.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div>
                            <div className="font-medium text-[#0A0A0A]">{product.name}</div>
                            <div className="text-[11px] text-[#555555]">
                              {product.isBestseller ? 'Bestseller · ' : ''}
                              {product.isNewArrival ? 'New Arrival' : ''}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#4A4A4A]">
                        <div>{product.categoryName}</div>
                        {product.occasion && (
                          <div className="text-[#A65B45]">{product.occasion}</div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 tabular-nums">
                        <div className="font-medium">
                          {formatCurrency(product.discountPrice || product.price)}
                        </div>
                        {product.discountPrice && (
                          <div className="text-xs text-[#777777] line-through">
                            {formatCurrency(product.price)}
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex flex-wrap gap-2">
                          {product.variations.map((v) => (
                            <span
                              key={v.variationId}
                              className="inline-flex items-center gap-1.5 text-xs text-[#333333]"
                            >
                              <span
                                className="w-3 h-3 rounded-full border border-[#0A0A0A]/25"
                                style={{ backgroundColor: v.colorCode }}
                              />
                              {v.colorName} ({v.stock})
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 tabular-nums font-medium">
                        {product.totalStock}
                      </td>
                      <td className="py-3.5 px-4">
                        <button
                          type="button"
                          onClick={() => void handleTogglePublish(product)}
                          className={`text-xs underline cursor-pointer ${
                            product.isPublished ? 'text-[#A65B45] font-medium' : 'text-[#777777]'
                          }`}
                        >
                          {product.isPublished ? 'Published' : 'Draft'}
                        </button>
                      </td>
                      <td className="py-3.5 px-4 text-right space-x-2 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setEditingProduct(product)}
                          aria-label={`Edit ${product.name}`}
                          className="p-1.5 text-[#0A0A0A] hover:text-[#C7765E] cursor-pointer"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeleteProduct(product.id)}
                          aria-label={`Delete ${product.name}`}
                          className="p-1.5 text-[#B42318] cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'categories' && (
          <AdminCategoriesPanel categories={categories} />
        )}

        {activeTab === 'orders' && <AdminOrdersSection orders={orders} />}

        {activeTab === 'customers' && (
          <AdminCustomersPanel customers={customers} orders={orders} />
        )}

        {activeTab === 'coupons' && <AdminCouponsPanel coupons={coupons} />}

        {activeTab === 'settings' && (
          <AdminSettingsPanel
            settings={settings}
            onReseed={() => seedFirestoreCatalog(true)}
          />
        )}
      </main>

      {editingProduct !== undefined && (
        <AdminProductEditorModal
          product={editingProduct}
          categories={categories}
          onClose={() => setEditingProduct(undefined)}
        />
      )}
    </div>
  );
}
