"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  Package, ShoppingBag, Users, TrendingUp, Plus, Edit2, Trash2,
  Upload, X, Star, Loader2, Eye, Check, ImageIcon, ArrowUp, ArrowDown
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/context/AuthContext";
import { formatPrice, slugify, PRODUCT_CATEGORIES } from "@/lib/utils";
import type { Product, Order, BlogPost } from "@/types";
import toast from "react-hot-toast";

type AdminTab = "overview" | "products" | "orders" | "blog" | "customers";

// ── Blank product form ─────────────────────────────────────────────────
const BLANK_PRODUCT = {
  name: "", description: "", price: "", original_price: "",
  category: "office-chairs", material: "", dimensions: "",
  in_stock: true, is_featured: false, is_new: false,
};

export default function AdminPage() {
  const router = useRouter();
  const { isAdmin, isLoading } = useAuth();
  const [tab, setTab] = useState<AdminTab>("overview");

  // ── Data ─────────────────────────────────────────────────────────────
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [stats, setStats] = useState({ products: 0, orders: 0, revenue: 0, customers: 0 });
  const [dataLoading, setDataLoading] = useState(true);

  // ── Product form state ────────────────────────────────────────────────
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productForm, setProductForm] = useState({ ...BLANK_PRODUCT });
  const [productImages, setProductImages] = useState<string[]>([]);
  const [imageInput, setImageInput] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Redirect non-admins
  useEffect(() => {
    if (!isLoading && !isAdmin) router.replace("/");
  }, [isAdmin, isLoading, router]);

  useEffect(() => {
    if (isAdmin) fetchAll();
  }, [isAdmin]);

  async function fetchAll() {
    setDataLoading(true);
    const db = supabase();
    const [
      { data: prods, count: prodCount },
      { data: ords },
      { data: blgs },
      { count: custCount },
    ] = await Promise.all([
      db.from("products").select("*", { count: "exact" }).order("created_at", { ascending: false }),
      db.from("orders").select("*").order("created_at", { ascending: false }),
      db.from("blog_posts").select("*").order("created_at", { ascending: false }),
      db.from("profiles").select("id", { count: "exact" }),
    ]);

    if (prods) setProducts(prods as Product[]);
    if (ords) setOrders(ords as Order[]);
    if (blgs) setBlogs(blgs as BlogPost[]);

    const revenue = (ords ?? []).filter((o: Order) => o.payment_status === "paid")
      .reduce((sum: number, o: Order) => sum + o.total, 0);

    setStats({
      products: prodCount ?? 0,
      orders: (ords ?? []).length,
      revenue,
      customers: custCount ?? 0,
    });
    setDataLoading(false);
  }

  // ── Image upload via Supabase Storage ─────────────────────────────────
  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const db = supabase();
      const ext = file.name.split(".").pop();
      const path = `products/${Date.now()}.${ext}`;
      const { error } = await db.storage.from("products").upload(path, file);
      if (error) throw error;
      const { data: { publicUrl } } = db.storage.from("products").getPublicUrl(path);
      setProductImages((prev) => [...prev, publicUrl].slice(0, 5));
      toast.success("Image uploaded!");
    } catch {
      toast.error("Upload failed. Check your Supabase storage bucket.");
    } finally {
      setUploading(false);
    }
  }

  function addImageFromUrl() {
    const url = imageInput.trim();
    if (!url) return;
    if (productImages.length >= 5) { toast.error("Max 5 images per product"); return; }
    setProductImages((prev) => [...prev, url]);
    setImageInput("");
  }

  function reorderImage(from: number, to: number) {
    const imgs = [...productImages];
    const [moved] = imgs.splice(from, 1);
    imgs.splice(to, 0, moved);
    setProductImages(imgs);
  }

  // ── Open product form ──────────────────────────────────────────────────
  function openProductForm(product?: Product) {
    if (product) {
      setEditingProduct(product);
      setProductForm({
        name: product.name,
        description: product.description ?? "",
        price: String(product.price),
        original_price: product.original_price ? String(product.original_price) : "",
        category: product.category,
        material: product.material ?? "",
        dimensions: product.dimensions ?? "",
        in_stock: product.in_stock,
        is_featured: product.is_featured,
        is_new: product.is_new,
      });
      setProductImages(product.images ?? []);
    } else {
      setEditingProduct(null);
      setProductForm({ ...BLANK_PRODUCT });
      setProductImages([]);
    }
    setShowProductForm(true);
  }

  // ── Save product ──────────────────────────────────────────────────────
  async function saveProduct() {
    if (!productForm.name.trim()) { toast.error("Product name is required"); return; }
    if (!productForm.price) { toast.error("Price is required"); return; }
    if (productImages.length === 0) { toast.error("Add at least one image"); return; }

    setSaving(true);
    const db = supabase();
    const payload = {
      name: productForm.name.trim(),
      slug: editingProduct?.slug ?? slugify(productForm.name),
      description: productForm.description.trim() || null,
      price: parseInt(productForm.price),
      original_price: productForm.original_price ? parseInt(productForm.original_price) : null,
      images: productImages,
      category: productForm.category,
      material: productForm.material.trim() || null,
      dimensions: productForm.dimensions.trim() || null,
      in_stock: productForm.in_stock,
      is_featured: productForm.is_featured,
      is_new: productForm.is_new,
    };

    let error;
    if (editingProduct) {
      ({ error } = await db.from("products").update(payload).eq("id", editingProduct.id));
    } else {
      ({ error } = await db.from("products").insert(payload));
    }

    if (error) {
      toast.error(error.message);
    } else {
      toast.success(editingProduct ? "Product updated!" : "Product created!");
      setShowProductForm(false);
      fetchAll();
    }
    setSaving(false);
  }

  // ── Delete product ────────────────────────────────────────────────────
  async function deleteProduct(id: string) {
    if (!confirm("Delete this product? This cannot be undone.")) return;
    const db = supabase();
    const { error } = await db.from("products").delete().eq("id", id);
    if (error) toast.error(error.message);
    else { toast.success("Product deleted"); fetchAll(); }
  }

  // ── Update order status ────────────────────────────────────────────────
  async function updateOrderStatus(id: string, status: string) {
    const db = supabase();
    await db.from("orders").update({ status }).eq("id", id);
    fetchAll();
    toast.success("Order status updated");
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-brand-white flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-brand-wood" />
      </div>
    );
  }

  if (!isAdmin) return null;

  return (
    <div className="min-h-screen bg-brand-white">
      {/* ── Header ──────────────────────────────────────────────────── */}
      <div className="bg-brand-charcoal text-white">
        <div className="container-site py-6 flex items-center justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold">Admin Dashboard</h1>
            <p className="text-brand-muted text-sm mt-0.5">Lumat Furniture Kenya</p>
          </div>
          {/* Always-visible Add Product button */}
          <button
            onClick={() => { setTab("products"); openProductForm(); }}
            className="btn-primary flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> Add Product
          </button>
        </div>

        {/* Tabs */}
        <div className="container-site">
          <div className="flex gap-1 border-b border-white/10 overflow-x-auto">
            {(["overview", "products", "orders", "blog", "customers"] as AdminTab[]).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`px-5 py-3 text-sm font-medium capitalize whitespace-nowrap transition-colors border-b-2 ${
                  tab === t
                    ? "text-brand-gold border-brand-gold"
                    : "text-brand-muted border-transparent hover:text-white"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="container-site py-8">
        {/* ── Overview ────────────────────────────────────────────── */}
        {tab === "overview" && (
          <div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              {[
                { label: "Total Products", value: stats.products, icon: Package, color: "text-brand-wood" },
                { label: "Total Orders", value: stats.orders, icon: ShoppingBag, color: "text-blue-500" },
                { label: "Revenue (Paid)", value: formatPrice(stats.revenue), icon: TrendingUp, color: "text-green-500" },
                { label: "Customers", value: stats.customers, icon: Users, color: "text-purple-500" },
              ].map(({ label, value, icon: Icon, color }) => (
                <div key={label} className="card p-5">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-xs text-brand-muted uppercase tracking-wider">{label}</p>
                    <Icon className={`w-5 h-5 ${color}`} />
                  </div>
                  <p className="font-display text-2xl font-bold text-brand-dark">{value}</p>
                </div>
              ))}
            </div>
            <p className="text-brand-muted text-sm">
              Use the tabs above to manage products, orders, and blog posts.
            </p>
          </div>
        )}

        {/* ── Products tab ─────────────────────────────────────────── */}
        {tab === "products" && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-display text-xl font-bold text-brand-dark">
                Products ({stats.products})
              </h2>
              {/* Add Product always visible here too */}
              <button onClick={() => openProductForm()} className="btn-primary flex items-center gap-2">
                <Plus className="w-4 h-4" /> Add Product
              </button>
            </div>

            {dataLoading ? (
              <div className="text-center py-12"><Loader2 className="w-6 h-6 animate-spin mx-auto text-brand-wood" /></div>
            ) : (
              <div className="card overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-brand-light border-b border-brand-beige">
                      <tr>
                        {["Image", "Name", "Category", "Price", "Stock", "Featured", "Actions"].map((h) => (
                          <th key={h} className="text-left px-4 py-3 text-xs font-medium text-brand-muted uppercase tracking-wider whitespace-nowrap">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-brand-beige">
                      {products.map((p) => (
                        <tr key={p.id} className="hover:bg-brand-light/50 transition-colors">
                          <td className="px-4 py-3">
                            <div className="w-12 h-12 rounded-lg overflow-hidden bg-brand-beige">
                              {p.images?.[0] && (
                                <Image src={p.images[0]} alt={p.name} width={48} height={48} className="w-full h-full object-cover" />
                              )}
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <p className="font-medium text-brand-dark line-clamp-1 max-w-[200px]">{p.name}</p>
                            <p className="text-xs text-brand-muted">{p.slug}</p>
                          </td>
                          <td className="px-4 py-3">
                            <span className="capitalize text-brand-muted">{p.category.replace("-", " ")}</span>
                          </td>
                          <td className="px-4 py-3 font-medium text-brand-dark whitespace-nowrap">
                            {formatPrice(p.price)}
                          </td>
                          <td className="px-4 py-3">
                            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${p.in_stock ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                              {p.in_stock ? "In Stock" : "Out"}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            {p.is_featured && <Star className="w-4 h-4 text-brand-gold fill-brand-gold" />}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => openProductForm(p)}
                                className="p-1.5 rounded-lg text-brand-muted hover:text-brand-wood hover:bg-brand-light transition-all"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => deleteProduct(p.id)}
                                className="p-1.5 rounded-lg text-brand-muted hover:text-red-500 hover:bg-red-50 transition-all"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── Orders tab ───────────────────────────────────────────── */}
        {tab === "orders" && (
          <div>
            <h2 className="font-display text-xl font-bold text-brand-dark mb-6">
              Orders ({stats.orders})
            </h2>
            <div className="card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-brand-light border-b border-brand-beige">
                    <tr>
                      {["Order ID", "Customer", "Items", "Total", "Status", "Payment", "Date", "Actions"].map((h) => (
                        <th key={h} className="text-left px-4 py-3 text-xs font-medium text-brand-muted uppercase tracking-wider whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-brand-beige">
                    {orders.map((order) => (
                      <tr key={order.id} className="hover:bg-brand-light/50">
                        <td className="px-4 py-3 font-mono text-xs text-brand-muted">
                          #{order.id.slice(0, 8)}
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-medium text-brand-dark">{order.shipping_address?.full_name}</p>
                          <p className="text-xs text-brand-muted">{order.shipping_address?.phone}</p>
                        </td>
                        <td className="px-4 py-3 text-brand-muted">
                          {(order.items as unknown[]).length} item{(order.items as unknown[]).length !== 1 ? "s" : ""}
                        </td>
                        <td className="px-4 py-3 font-semibold text-brand-dark whitespace-nowrap">
                          {formatPrice(order.total)}
                        </td>
                        <td className="px-4 py-3">
                          <select
                            value={order.status}
                            onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                            className="text-xs border border-brand-beige rounded-lg px-2 py-1 bg-white focus:outline-none focus:ring-1 focus:ring-brand-wood"
                          >
                            {["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"].map((s) => (
                              <option key={s} value={s}>{s}</option>
                            ))}
                          </select>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                            order.payment_status === "paid"
                              ? "bg-green-100 text-green-700"
                              : order.payment_status === "failed"
                              ? "bg-red-100 text-red-700"
                              : "bg-yellow-100 text-yellow-700"
                          }`}>
                            {order.payment_status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-xs text-brand-muted whitespace-nowrap">
                          {new Date(order.created_at).toLocaleDateString("en-KE")}
                        </td>
                        <td className="px-4 py-3">
                          <button className="p-1.5 rounded-lg text-brand-muted hover:text-brand-wood hover:bg-brand-light transition-all">
                            <Eye className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ── Blog tab ─────────────────────────────────────────────── */}
        {tab === "blog" && (
          <div>
            <h2 className="font-display text-xl font-bold text-brand-dark mb-6">Blog Posts</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {blogs.map((post) => (
                <div key={post.id} className="card p-4">
                  <div className="relative aspect-video rounded-lg overflow-hidden mb-3">
                    <Image src={post.cover_image} alt={post.title} fill sizes="33vw" className="object-cover" />
                  </div>
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${post.published ? "bg-green-100 text-green-700" : "bg-brand-beige text-brand-muted"}`}>
                    {post.published ? "Published" : "Draft"}
                  </span>
                  <h3 className="font-semibold text-brand-dark text-sm mt-2 line-clamp-2">{post.title}</h3>
                  <p className="text-xs text-brand-muted mt-1">{post.read_time} min · {post.author_name}</p>
                  <div className="flex gap-2 mt-3">
                    <button className="btn-ghost text-xs py-1.5 px-3 border border-brand-beige">
                      <Edit2 className="w-3.5 h-3.5 mr-1" /> Edit
                    </button>
                    <button className="btn-ghost text-xs py-1.5 px-3 text-brand-wood">
                      <Eye className="w-3.5 h-3.5 mr-1" /> View
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Customers tab ────────────────────────────────────────── */}
        {tab === "customers" && (
          <div>
            <h2 className="font-display text-xl font-bold text-brand-dark mb-6">
              Customers ({stats.customers})
            </h2>
            <p className="text-brand-muted">Customer management coming soon. Use Supabase dashboard for now.</p>
          </div>
        )}
      </div>

      {/* ── Product Form Modal ───────────────────────────────────────── */}
      {showProductForm && (
        <>
          <div className="fixed inset-0 z-50 bg-brand-dark/60 backdrop-blur-sm" onClick={() => setShowProductForm(false)} />
          <div className="fixed inset-0 z-50 flex items-start justify-center p-4 overflow-y-auto">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl my-8 pointer-events-auto">
              {/* Modal header */}
              <div className="flex items-center justify-between p-6 border-b border-brand-beige">
                <h3 className="font-display text-xl font-bold text-brand-dark">
                  {editingProduct ? "Edit Product" : "Add New Product"}
                </h3>
                <button onClick={() => setShowProductForm(false)} className="p-1.5 rounded-lg text-brand-muted hover:text-brand-dark hover:bg-brand-light">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
                {/* Basic info */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="label">Product Name *</label>
                    <input className="input" value={productForm.name} onChange={(e) => setProductForm({ ...productForm, name: e.target.value })} placeholder="Executive High-Back Chair" />
                  </div>
                  <div>
                    <label className="label">Price (KES) *</label>
                    <input type="number" className="input" value={productForm.price} onChange={(e) => setProductForm({ ...productForm, price: e.target.value })} placeholder="25000" />
                  </div>
                  <div>
                    <label className="label">Original Price (KES)</label>
                    <input type="number" className="input" value={productForm.original_price} onChange={(e) => setProductForm({ ...productForm, original_price: e.target.value })} placeholder="30000 (leave blank if no discount)" />
                  </div>
                  <div>
                    <label className="label">Category *</label>
                    <select className="input" value={productForm.category} onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}>
                      {PRODUCT_CATEGORIES.map((c) => (
                        <option key={c.slug} value={c.slug}>{c.label}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="label">Material</label>
                    <input className="input" value={productForm.material} onChange={(e) => setProductForm({ ...productForm, material: e.target.value })} placeholder="Leather, Mesh, Wood…" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="label">Dimensions</label>
                    <input className="input" value={productForm.dimensions} onChange={(e) => setProductForm({ ...productForm, dimensions: e.target.value })} placeholder="W: 65cm × D: 70cm × H: 120-130cm" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="label">Description</label>
                    <textarea className="input min-h-[100px] resize-y" value={productForm.description} onChange={(e) => setProductForm({ ...productForm, description: e.target.value })} placeholder="Product description…" />
                  </div>
                </div>

                {/* Toggles */}
                <div className="flex flex-wrap gap-4">
                  {[
                    { key: "in_stock", label: "In Stock" },
                    { key: "is_featured", label: "Featured" },
                    { key: "is_new", label: "New Arrival" },
                  ].map(({ key, label }) => (
                    <label key={key} className="flex items-center gap-2 cursor-pointer">
                      <div className="relative">
                        <input
                          type="checkbox"
                          checked={productForm[key as keyof typeof productForm] as boolean}
                          onChange={(e) => setProductForm({ ...productForm, [key]: e.target.checked })}
                          className="sr-only peer"
                        />
                        <div className="w-9 h-5 bg-brand-beige rounded-full peer-checked:bg-brand-wood transition-colors" />
                        <div className="absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full transition-transform peer-checked:translate-x-4 shadow" />
                      </div>
                      <span className="text-sm font-medium text-brand-dark">{label}</span>
                    </label>
                  ))}
                </div>

                {/* Images */}
                <div>
                  <label className="label flex items-center gap-2">
                    <ImageIcon className="w-3.5 h-3.5" />
                    Images (up to 5) — First image is MAIN
                  </label>

                  {/* Uploaded images with reorder */}
                  {productImages.length > 0 && (
                    <div className="flex flex-wrap gap-3 mb-3">
                      {productImages.map((img, i) => (
                        <div key={`img-${i}`} className="relative group">
                          <div className={`w-20 h-20 rounded-xl overflow-hidden border-2 ${i === 0 ? "border-brand-wood" : "border-brand-beige"}`}>
                            <Image src={img} alt={`Image ${i + 1}`} width={80} height={80} className="w-full h-full object-cover" />
                          </div>
                          {i === 0 && (
                            <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 bg-brand-wood text-white text-[9px] px-1.5 py-0.5 rounded-full whitespace-nowrap">
                              MAIN
                            </span>
                          )}
                          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 rounded-xl transition-opacity flex items-center justify-center gap-1">
                            {i > 0 && (
                              <button onClick={() => reorderImage(i, i - 1)} className="w-6 h-6 bg-white/90 rounded flex items-center justify-center">
                                <ArrowUp className="w-3 h-3" />
                              </button>
                            )}
                            {i < productImages.length - 1 && (
                              <button onClick={() => reorderImage(i, i + 1)} className="w-6 h-6 bg-white/90 rounded flex items-center justify-center">
                                <ArrowDown className="w-3 h-3" />
                              </button>
                            )}
                            <button
                              onClick={() => setProductImages((prev) => prev.filter((_, idx) => idx !== i))}
                              className="w-6 h-6 bg-red-500 rounded flex items-center justify-center"
                            >
                              <X className="w-3 h-3 text-white" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {productImages.length < 5 && (
                    <>
                      {/* Upload file */}
                      <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleFileUpload} />
                      <div className="flex gap-2 mb-2">
                        <button
                          onClick={() => fileInputRef.current?.click()}
                          disabled={uploading}
                          className="btn-outline text-sm py-2 px-4 flex items-center gap-2"
                        >
                          {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                          Upload File
                        </button>
                      </div>
                      {/* Paste URL */}
                      <div className="flex gap-2">
                        <input
                          className="input flex-1 text-sm"
                          value={imageInput}
                          onChange={(e) => setImageInput(e.target.value)}
                          placeholder="Or paste image URL…"
                          onKeyDown={(e) => e.key === "Enter" && addImageFromUrl()}
                        />
                        <button onClick={addImageFromUrl} className="btn-primary px-4 py-2 text-sm">
                          <Check className="w-4 h-4" />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Modal footer */}
              <div className="p-6 border-t border-brand-beige flex gap-3 justify-end">
                <button onClick={() => setShowProductForm(false)} className="btn-ghost border border-brand-beige">
                  Cancel
                </button>
                <button onClick={saveProduct} disabled={saving} className="btn-primary">
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : editingProduct ? "Save Changes" : "Create Product"}
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
