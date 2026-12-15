import { lazy, Suspense, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  BellRing,
  Minus,
  Plus,
  RefreshCw,
  Trash2
} from "lucide-react";
import { Layout } from "../components/layout/Layout";
import { AdminSidebar, ADMIN_NAVIGATION } from "../components/admin/AdminSidebar";
import { AdminTopbar } from "../components/admin/AdminTopbar";
import { AdminCategoriesPanel } from "../components/admin/AdminCategoriesPanel";
import { AdminCustomersPanel } from "../components/admin/AdminCustomersPanel";
import { AdminDealsPanel } from "../components/admin/AdminDealsPanel";
import { AdminSettingsPanel } from "../components/admin/AdminSettingsPanel";
import { adminApi, inventoryApi, ordersApi, parseApiError, pizzasApi } from "../lib/api";
import { formatINR, formatTimestamp } from "../lib/format";
import { useAuthStore } from "../store/useAuthStore";
const ORDER_STATUSES = [
  "Order Received",
  "In Kitchen",
  "Sent to Delivery",
  "Delivered",
  "Cancelled"
];
const AdminDashboardOverview = lazy(() =>
  import("../components/admin/AdminDashboardOverview").then((module) => ({
    default: module.AdminDashboardOverview
  }))
);
function AdminDashboardPage() {
  const user = useAuthStore((s) => s.user);
  const token = useAuthStore((s) => s.token);
  const logout = useAuthStore((s) => s.logout);
  const setAuth = useAuthStore((s) => s.setAuth);
  const [tab, setTab] = useState("dashboard");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [notice, setNotice] = useState(null);
  const [error, setError] = useState(null);
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState("");
  const [totalOrderCount, setTotalOrderCount] = useState(0);
  const [totalCustomerCount, setTotalCustomerCount] = useState(null);
  const [customersLoading, setCustomersLoading] = useState(false);
  const [customersError, setCustomersError] = useState("");
  const [orderFilter, setOrderFilter] = useState("");
  const [orderSearch, setOrderSearch] = useState("");
  const [inventory, setInventory] = useState([]);
  const [inventoryError, setInventoryError] = useState("");
  const [newIngName, setNewIngName] = useState("");
  const [newIngCat, setNewIngCat] = useState("vegetable");
  const [newIngPrice, setNewIngPrice] = useState("35");
  const [newIngStock, setNewIngStock] = useState("40");
  const [newIngUnit, setNewIngUnit] = useState("pcs");
  const [pizzas, setPizzas] = useState([]);
  const [pizzasLoading, setPizzasLoading] = useState(false);
  const [newPizzaName, setNewPizzaName] = useState("");
  const [newPizzaDesc, setNewPizzaDesc] = useState("");
  const [newPizzaCat, setNewPizzaCat] = useState("classic");
  const [newPizzaSmall, setNewPizzaSmall] = useState("229");
  const [newPizzaMed, setNewPizzaMed] = useState("349");
  const [newPizzaLarge, setNewPizzaLarge] = useState("499");
  const [pizzaCategoryFilter, setPizzaCategoryFilter] = useState("all");
  const isAdmin = Boolean(token && user?.role === "admin");
  const loadOrders = async () => {
    setOrdersLoading(true);
    try {
      const res = await ordersApi.listAdmin({
        ...(tab === "orders" ? { status: orderFilter || void 0 } : {}),
        search: orderSearch.trim() || void 0
      });
      setOrders(res.data.orders);
      setTotalOrderCount(res.total || 0);
      setOrdersError("");
      setError(null);
    } catch (err) {
      const message = parseApiError(err).message;
      setOrdersError(message);
      setError(message);
    } finally {
      setOrdersLoading(false);
    }
  };
  const loadInventory = async () => {
    try {
      const res = await inventoryApi.list();
      setInventory(res.data.items);
      setInventoryError("");
      setError(null);
    } catch (err) {
      const message = parseApiError(err).message;
      setInventoryError(message);
      setError(message);
    }
  };
  const loadPizzas = async () => {
    setPizzasLoading(true);
    try {
      const list = await pizzasApi.list({ includeUnavailable: true });
      setPizzas(list);
      setError(null);
    } catch (err) {
      setError(parseApiError(err).message);
    } finally {
      setPizzasLoading(false);
    }
  };
  const loadCustomerCount = async () => {
    setCustomersLoading(true);
    try {
      const response = await adminApi.customers({ page: 1, limit: 1 });
      setTotalCustomerCount(response.total);
      setCustomersError("");
    } catch (err) {
      setTotalCustomerCount(null);
      setCustomersError(parseApiError(err).message);
    } finally {
      setCustomersLoading(false);
    }
  };
  useEffect(() => {
    if (!isAdmin) return;
    let orderTimer;
    if (tab === "dashboard" || tab === "orders") {
      orderTimer = window.setTimeout(loadOrders, 250);
    }
    return () => window.clearTimeout(orderTimer);
  }, [isAdmin, tab, orderFilter, orderSearch]);
  useEffect(() => {
    if (!isAdmin) return;
    if (tab === "dashboard" || tab === "inventory") loadInventory();
    if (tab === "dashboard" || tab === "pizzas" || tab === "categories") loadPizzas();
    if (tab === "dashboard") loadCustomerCount();
  }, [isAdmin, tab]);
  useEffect(() => {
    if (!isAdmin || tab !== "dashboard") return undefined;
    const intervalId = window.setInterval(() => {
      loadOrders();
      loadInventory();
    }, 60_000);
    return () => window.clearInterval(intervalId);
  }, [isAdmin, tab, orderSearch]);
  if (!isAdmin) {
    return <Layout>
        <section className="mx-auto max-w-lg px-4 py-20 text-center space-y-4">
          <h1 className="font-display text-3xl font-extrabold">Admin Access Required</h1>
          <p className="text-sm text-stone-600 dark:text-stone-400">
            Sign in with an administrator account to manage kitchen orders, inventory thresholds, and menu items.
          </p>
          <Link
      to="/admin/login"
      className="inline-flex rounded-xl bg-tomato-600 px-6 py-3 text-sm font-semibold text-white"
    >
            Go to Admin Portal
          </Link>
        </section>
      </Layout>;
  }
  const handleOrderStatusChange = async (orderId, status) => {
    try {
      const res = await ordersApi.updateStatus(orderId, { status });
      setNotice(res.message);
      setOrders((prev) => prev.map((o) => o._id === orderId ? res.data.order : o));
    } catch (err) {
      setError(parseApiError(err).message);
    }
  };
  const handleStockAdjust = async (itemId, adjustment) => {
    try {
      const res = await inventoryApi.updateStock(itemId, { adjustment });
      setNotice(res.message);
      loadInventory();
    } catch (err) {
      setError(parseApiError(err).message);
    }
  };
  const handleCreateIngredient = async (e) => {
    e.preventDefault();
    try {
      const fd = new FormData();
      fd.append("name", newIngName.trim());
      fd.append("category", newIngCat);
      fd.append("price", newIngPrice);
      fd.append("stock", newIngStock);
      fd.append("unit", newIngUnit.trim() || "units");
      const res = await inventoryApi.create(fd);
      setNotice(res.message);
      setNewIngName("");
      loadInventory();
    } catch (err) {
      setError(parseApiError(err).message);
    }
  };
  const handleDeleteIngredient = async (id) => {
    try {
      const res = await inventoryApi.remove(id);
      setNotice(res.message);
      loadInventory();
    } catch (err) {
      setError(parseApiError(err).message);
    }
  };
  const handleLowStockCheck = async () => {
    try {
      const res = await inventoryApi.checkLowStock();
      setNotice(res.message);
    } catch (err) {
      setError(parseApiError(err).message);
    }
  };
  const handleCreatePizza = async (e) => {
    e.preventDefault();
    try {
      const fd = new FormData();
      fd.append("name", newPizzaName.trim());
      fd.append("description", newPizzaDesc.trim());
      fd.append("category", newPizzaCat);
      fd.append(
        "prices",
        JSON.stringify({
          small: Number(newPizzaSmall),
          medium: Number(newPizzaMed),
          large: Number(newPizzaLarge)
        })
      );
      const res = await pizzasApi.create(fd);
      setNotice(res.message);
      setNewPizzaName("");
      setNewPizzaDesc("");
      loadPizzas();
    } catch (err) {
      setError(parseApiError(err).message);
    }
  };
  const handleDeletePizza = async (id) => {
    try {
      const res = await pizzasApi.remove(id);
      setNotice(res.message);
      loadPizzas();
    } catch (err) {
      setError(parseApiError(err).message);
    }
  };
  const handleNavigation = (itemId) => {
    setTab(itemId === 'menu' ? 'pizzas' : itemId);
    setMobileNavOpen(false);
    setNotice(null);
    setError(null);
  };
  const navigationItems = ADMIN_NAVIGATION;
  const activeNavigationItem = tab === 'pizzas' ? 'menu' : tab;
  const pageTitle = {
    dashboard: 'Dashboard',
    orders: 'Orders',
    inventory: 'Inventory',
    pizzas: 'Menu',
    categories: 'Categories',
    deals: 'Deals',
    customers: 'Customers',
    settings: 'Profile settings',
  }[tab];
  const handleOpenCategory = (category) => {
    setPizzaCategoryFilter(category);
    handleNavigation("pizzas");
  };
  const handlePasswordChanged = (updatedUser, updatedToken) => {
    setAuth(updatedUser, updatedToken);
    setNotice("Password updated. Your current session has been refreshed.");
  };
  const visiblePizzas = pizzas.filter(
    (pizza) => pizzaCategoryFilter === "all" || pizza.category === pizzaCategoryFilter
  );
  const adminNotifications = [
    ...orders
      .filter((order) => order.status === "Order Received" && order.payment?.status === "paid")
      .map((order) => ({
        id: `order-${order._id}`,
        section: "orders",
        type: "order",
        title: `New order ${order.orderNumber}`,
        description: `${order.items.length} item${order.items.length === 1 ? "" : "s"} · ${formatINR(order.pricing.totalAmount)}`
      })),
    ...inventory
      .filter((item) => item.isLowStock)
      .map((item) => ({
        id: `stock-${item._id}`,
        section: "inventory",
        type: "stock",
        title: `Low stock: ${item.name}`,
        description: `${item.stock} ${item.unit} remaining · threshold ${item.effectiveThreshold}`
      }))
  ];
  const retryDashboard = () => {
    loadOrders();
    loadCustomerCount();
    loadInventory();
  };
  return <div className="min-h-screen bg-[#F2EEE8] text-stone-900 dark:bg-[#11100F] dark:text-stone-100">
      <div className="flex min-h-screen">
        <AdminSidebar
          activeItem={activeNavigationItem}
          items={navigationItems}
          mobileOpen={mobileNavOpen}
          onMobileClose={() => setMobileNavOpen(false)}
          onNavigate={handleNavigation}
        />
        <div className="min-w-0 flex-1">
          <AdminTopbar
            title={pageTitle}
            searchValue={orderSearch}
            onSearchChange={setOrderSearch}
            unreadCount={adminNotifications.length}
            notifications={adminNotifications}
            onNotificationSelect={handleNavigation}
            adminName={user?.name || "Store Admin"}
            adminEmail={user?.email || ""}
            onProfileClick={() => handleNavigation("settings")}
            onLogout={logout}
            onMenuClick={() => setMobileNavOpen(true)}
          />
          <main className="mx-auto w-full max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            {notice && <div className="mb-5 rounded-xl border border-basil-600/40 bg-basil-500/10 p-3.5 text-sm text-basil-700 dark:text-basil-400">
                {notice}
              </div>}
            {error && tab !== "dashboard" && <div className="mb-5 rounded-xl border border-red-300 dark:border-red-900 bg-red-50 dark:bg-red-950/30 p-3.5 text-sm text-red-700 dark:text-red-300">
                {error}
              </div>}
            {tab === "dashboard" && <Suspense
              fallback={<div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Loading dashboard">
                {Array.from({ length: 4 }, (_, index) => <div
                  key={index}
                  className="h-36 animate-pulse rounded-3xl border border-stone-200 bg-white motion-reduce:animate-none dark:border-stone-800 dark:bg-[#191715]"
                />)}
              </div>}
            >
              <AdminDashboardOverview
                orders={orders}
                totalOrderCount={totalOrderCount}
                totalCustomers={totalCustomerCount}
                pizzas={pizzas}
                loading={ordersLoading}
                customerLoading={customersLoading}
                pizzaLoading={pizzasLoading}
                error={ordersError || customersError || inventoryError}
                onRetry={retryDashboard}
                searchQuery={orderSearch}
                adminName={user?.name || ""}
                onViewOrders={() => handleNavigation("orders")}
                onViewMenu={() => handleNavigation("pizzas")}
              />
            </Suspense>}

        {tab === "categories" && (
          <AdminCategoriesPanel
            pizzas={pizzas}
            loading={pizzasLoading}
            onOpenCategory={handleOpenCategory}
          />
        )}
        {tab === "customers" && <AdminCustomersPanel />}
        {tab === "deals" && <AdminDealsPanel />}
        {tab === "settings" && (
          <AdminSettingsPanel admin={user} onPasswordChanged={handlePasswordChanged} />
        )}

        {
    /* ORDERS TAB */
  }
        {tab === "orders" && <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                <select
    value={orderFilter}
    onChange={(e) => setOrderFilter(e.target.value)}
    aria-label="Filter by order status"
    className="rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-[#191715] px-3.5 py-2 text-xs font-medium"
  >
                  <option value="">All Paid Orders</option>
                  {ORDER_STATUSES.map((st) => <option key={st} value={st}>
                      {st}
                    </option>)}
                </select>
                <input
    type="search"
    placeholder="Search order #..."
    value={orderSearch}
    onChange={(e) => setOrderSearch(e.target.value)}
    className="rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-[#191715] px-3.5 py-2 text-xs"
  />
                <button
    type="button"
    onClick={loadOrders}
    className="inline-flex items-center gap-1.5 rounded-xl bg-stone-900 dark:bg-stone-100 px-3.5 py-2 text-xs font-semibold text-white dark:text-stone-950"
  >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Refresh</span>
                </button>
              </div>
            </div>

            {orders.length === 0 ? <div className="rounded-3xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#191715] p-10 text-center text-sm text-stone-500">
                No orders matching current filter.
              </div> : <div className="space-y-3">
                {orders.map((order) => <div
    key={order._id}
    className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#191715] p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-stone-500">
                        <span className="font-bold text-stone-900 dark:text-stone-100">
                          #{order.orderNumber}
                        </span>
                        <span>·</span>
                        <span>{formatTimestamp(order.createdAt)}</span>
                        <span>·</span>
                        <span>{formatINR(order.pricing.totalAmount)}</span>
                      </div>
                      <p className="font-display text-base font-bold">
                        {order.items.map((i) => `${i.quantity}x ${i.name}`).join(", ")}
                      </p>
                      <p className="text-xs text-stone-500">
                        {order.deliveryAddress.street}, {order.deliveryAddress.city} ·{" "}
                        {order.deliveryAddress.phone}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {ORDER_STATUSES.map((st) => <button
    key={st}
    type="button"
    onClick={() => handleOrderStatusChange(order._id, st)}
    className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${order.status === st ? "bg-tomato-600 text-white" : "border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800"}`}
  >
                          {st}
                        </button>)}
                    </div>
                  </div>)}
              </div>}
          </div>}

        {
    /* INVENTORY TAB */
  }
        {tab === "inventory" && <div className="space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <p className="text-sm text-stone-600 dark:text-stone-400">
                Real-time ingredient stock with automatic deduction and low-stock email alerts.
              </p>
              <button
    type="button"
    onClick={handleLowStockCheck}
    className="inline-flex items-center gap-2 rounded-xl bg-amber-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-amber-700"
  >
                <BellRing className="h-4 w-4" aria-hidden="true" />
                <span>Send Low-Stock Check Email</span>
              </button>
            </div>

            <form
    onSubmit={handleCreateIngredient}
    className="grid grid-cols-1 sm:grid-cols-6 gap-3 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#191715] p-4"
  >
              <input
    type="text"
    required
    placeholder="Ingredient name"
    value={newIngName}
    onChange={(e) => setNewIngName(e.target.value)}
    className="sm:col-span-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 px-3 py-2 text-xs"
  />
              <select
    value={newIngCat}
    onChange={(e) => setNewIngCat(e.target.value)}
    className="rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 px-3 py-2 text-xs"
  >
                <option value="base">Base</option>
                <option value="sauce">Sauce</option>
                <option value="cheese">Cheese</option>
                <option value="vegetable">Vegetable</option>
              </select>
              <input
    type="number"
    required
    min={0}
    placeholder="Price ₹"
    value={newIngPrice}
    onChange={(e) => setNewIngPrice(e.target.value)}
    className="rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 px-3 py-2 text-xs"
  />
              <div className="flex gap-2">
                <input
    type="number"
    required
    min={0}
    placeholder="Stock"
    value={newIngStock}
    onChange={(e) => setNewIngStock(e.target.value)}
    className="w-full rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 px-3 py-2 text-xs"
  />
                <input
    type="text"
    placeholder="Unit"
    value={newIngUnit}
    onChange={(e) => setNewIngUnit(e.target.value)}
    className="w-16 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 px-2 py-2 text-xs"
  />
              </div>
              <button
    type="submit"
    className="rounded-xl bg-tomato-600 px-4 py-2 text-xs font-semibold text-white hover:bg-tomato-700"
  >
                Add Item
              </button>
            </form>

            <div className="overflow-x-auto rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#191715]">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-stone-200 dark:border-stone-800 text-xs uppercase text-stone-500">
                  <tr>
                    <th className="px-4 py-3">Ingredient</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Price</th>
                    <th className="px-4 py-3">Stock</th>
                    <th className="px-4 py-3 text-right">Adjust</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-200 dark:divide-stone-800">
                  {inventory.map((item) => <tr key={item._id}>
                      <td className="px-4 py-3 font-medium">
                        <div className="flex items-center gap-2">
                          <span>{item.name}</span>
                          {item.isLowStock && <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600">
                              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                              Low ({`<${item.effectiveThreshold}`})
                            </span>}
                        </div>
                      </td>
                      <td className="px-4 py-3 capitalize text-xs font-mono text-stone-500">
                        {item.category}
                      </td>
                      <td className="px-4 py-3 font-mono tabular-nums">
                        {formatINR(item.price)}
                      </td>
                      <td className="px-4 py-3 font-mono tabular-nums font-semibold">
                        {item.stock} {item.unit}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
    type="button"
    onClick={() => handleStockAdjust(item._id, -5)}
    className="rounded-lg border border-stone-200 dark:border-stone-700 px-2 py-1 text-xs font-mono hover:bg-stone-100 dark:hover:bg-stone-800"
  >
                            -5
                          </button>
                          <button
    type="button"
    onClick={() => handleStockAdjust(item._id, -1)}
    aria-label="Decrease stock by 1"
    className="rounded-lg border border-stone-200 dark:border-stone-700 p-1.5 hover:bg-stone-100 dark:hover:bg-stone-800"
  >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <button
    type="button"
    onClick={() => handleStockAdjust(item._id, 1)}
    aria-label="Increase stock by 1"
    className="rounded-lg border border-stone-200 dark:border-stone-700 p-1.5 hover:bg-stone-100 dark:hover:bg-stone-800"
  >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                          <button
    type="button"
    onClick={() => handleStockAdjust(item._id, 10)}
    className="rounded-lg border border-stone-200 dark:border-stone-700 px-2 py-1 text-xs font-mono hover:bg-stone-100 dark:hover:bg-stone-800"
  >
                            +10
                          </button>
                          <button
    type="button"
    onClick={() => handleDeleteIngredient(item._id)}
    aria-label={`Delete ${item.name}`}
    className="ml-2 rounded-lg p-1.5 text-stone-400 hover:text-tomato-600"
  >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>)}
                </tbody>
              </table>
            </div>
          </div>}

        {
    /* PIZZAS TAB */
  }
        {tab === "pizzas" && <div className="space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-stone-600 dark:text-stone-400">
            Manage the pizzas currently available on the customer menu.
          </p>
          <label className="flex items-center gap-2 text-xs font-semibold text-stone-600 dark:text-stone-300">
            Category
            <select
              value={pizzaCategoryFilter}
              onChange={(event) => setPizzaCategoryFilter(event.target.value)}
              className="rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs dark:border-stone-700 dark:bg-[#191715]"
            >
              <option value="all">All categories</option>
              <option value="classic">Classic</option>
              <option value="specialty">Specialty</option>
              <option value="veg">Vegetarian</option>
              <option value="non-veg">Non-vegetarian</option>
            </select>
          </label>
        </div>
            <form
    onSubmit={handleCreatePizza}
    className="grid grid-cols-1 sm:grid-cols-6 gap-3 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#191715] p-5"
  >
              <input
    type="text"
    required
    placeholder="Pizza name"
    value={newPizzaName}
    onChange={(e) => setNewPizzaName(e.target.value)}
    className="sm:col-span-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 px-3 py-2 text-xs"
  />
              <select
    value={newPizzaCat}
    onChange={(e) => setNewPizzaCat(e.target.value)}
    className="rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 px-3 py-2 text-xs"
  >
                <option value="classic">Classic</option>
                <option value="specialty">Specialty</option>
                <option value="veg">Veg</option>
                <option value="non-veg">Non-Veg</option>
              </select>
              <input
    type="number"
    required
    placeholder="Small ₹"
    value={newPizzaSmall}
    onChange={(e) => setNewPizzaSmall(e.target.value)}
    className="rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 px-3 py-2 text-xs"
  />
              <input
    type="number"
    required
    placeholder="Medium ₹"
    value={newPizzaMed}
    onChange={(e) => setNewPizzaMed(e.target.value)}
    className="rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 px-3 py-2 text-xs"
  />
              <input
    type="number"
    required
    placeholder="Large ₹"
    value={newPizzaLarge}
    onChange={(e) => setNewPizzaLarge(e.target.value)}
    className="rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 px-3 py-2 text-xs"
  />
              <input
    type="text"
    required
    minLength={5}
    placeholder="Description (ingredients & craft notes)"
    value={newPizzaDesc}
    onChange={(e) => setNewPizzaDesc(e.target.value)}
    className="sm:col-span-5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 px-3 py-2 text-xs"
  />
              <button
    type="submit"
    className="rounded-xl bg-tomato-600 px-4 py-2 text-xs font-semibold text-white hover:bg-tomato-700"
  >
                Create Pizza
              </button>
            </form>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {visiblePizzas.map((pizza) => <div
    key={pizza._id}
    className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#191715] p-5 flex flex-col justify-between gap-4"
  >
                  <div>
                    <div className="flex items-center justify-between text-xs font-mono text-stone-500">
                      <span className="capitalize">{pizza.category}</span>
                      <span>{pizza.isAvailable ? "Available" : "Hidden"}</span>
                    </div>
                    <h3 className="mt-1.5 font-display text-lg font-bold">{pizza.name}</h3>
                    <p className="mt-1 text-xs text-stone-500 line-clamp-2">{pizza.description}</p>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-stone-200 dark:border-stone-800">
                    <span className="font-mono text-xs tabular-nums">
                      {formatINR(pizza.prices.small)} / {formatINR(pizza.prices.medium)} /{" "}
                      {formatINR(pizza.prices.large)}
                    </span>
                    <button
    type="button"
    onClick={() => handleDeletePizza(pizza._id)}
    aria-label={`Delete ${pizza.name}`}
    className="text-stone-400 hover:text-tomato-600 p-1"
  >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>)}
              {!pizzasLoading && visiblePizzas.length === 0 && (
                <div className="rounded-2xl border border-dashed border-stone-300 p-10 text-center text-sm text-stone-500 dark:border-stone-700">
                  No pizzas in this category yet.
                </div>
              )}
            </div>
          </div>}
          </main>
        </div>
      </div>
    </div>;
}
export {
  AdminDashboardPage
};
