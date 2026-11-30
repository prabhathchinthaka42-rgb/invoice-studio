"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import CompanySettings, { type CompanyInfo } from "@/components/CompanySettings";
import { Crown, LogIn, Wrench, Settings, Plus, ArrowRight, Save, Check, Lock, Sparkles, Zap, Trash2, X, Copy, Download, FolderOpen, CheckCircle2, Circle, AlertTriangle, Eye } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  canCreateInvoice,
  countInvoicesThisMonth,
  getLimitMessage,
  getRemainingInvoices,
} from "@/lib/plan-limits";
import type { User } from "@supabase/supabase-js";
import { saveClient, getClients, deleteClient } from "@/lib/actions/clients";
import { getServices, saveService, deleteService } from "@/lib/actions/services";
import { track } from "@vercel/analytics";

// ============================================
// Types
// ============================================
type LineItem = {
  id: string;
  description: string;
  quantity: number;
  rate: number;
};

type SavedInvoice = {
  id: string;
  clientName: string;
  clientAddress: string;
  clientCity: string;
  invoiceNumber: string;
  invoiceDate: string;
  dueDate: string;
  items: LineItem[];
  status: "pending" | "paid";
  createdAt: number;
  deletedAt: number | null;
  currency: string;
  templateStyle: string;
};

type DBInvoiceRow = {
  id: string;
  user_id: string;
  client_name: string;
  client_address: string;
  client_city: string;
  invoice_number: string;
  invoice_date: string | null;
  due_date: string | null;
  items: LineItem[];
  status: "pending" | "paid";
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  currency: string;
  template_style: string;
};

type SavedClient = {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
};

type DBCompanyRow = {
  id: string;
  user_id: string;
  name: string;
  address: string;
  email: string;
  phone: string;
  brand_color: string;
  bank_name: string;
  bank_account: string;
  payment_terms: string;
  logo: string;
  plan: "free" | "pro";
  pro_since: string | null;
};

type InvoiceDocProps = {
  company: CompanyInfo;
  isPro: boolean;
  clientName: string;
  clientAddress: string;
  clientCity: string;
  invoiceNumber: string;
  invoiceDate: string;
  dueDate: string;
  currency: string;
  templateStyle: string;
  items: LineItem[];
  total: number;
};

// ============================================
// Constants
// ============================================
const DEFAULT_ITEMS: LineItem[] = [
  { id: "item-1", description: "", quantity: 1, rate: 0 },
];

const DEFAULT_COMPANY: CompanyInfo = {
  name: "Your Company",
  address: "123 Business Street\nColombo, Sri Lanka",
  email: "",
  phone: "",
  brandColor: "#2563eb",
  bankName: "",
  bankAccount: "",
  paymentTerms: "Payment due within 14 days",
  logo: "",
  plan: "free",
};

const DODO_PRODUCT_ID = "pdt_0NqqsbOKEVdi49C2pzwvy"; 

const CURRENCIES = [
  { code: "USD", label: "USD ($)" },
  { code: "EUR", label: "EUR (€)" },
  { code: "GBP", label: "GBP (£)" },
  { code: "LKR", label: "LKR (Rs)" },
  { code: "INR", label: "INR (₹)" },
  { code: "AUD", label: "AUD ($)" },
  { code: "CAD", label: "CAD ($)" },
];

// ============================================
// Design System
// ============================================
const INPUT_CLASS =
  "w-full px-3.5 py-2.5 bg-slate-800/50 border border-slate-700 text-white placeholder-slate-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/70 focus:border-blue-500/60 transition-all duration-200 text-sm";

const SELECT_CLASS = INPUT_CLASS + " [color-scheme:dark] [&>option]:bg-slate-800 [&>option]:text-white";
const DATE_CLASS = INPUT_CLASS + " [color-scheme:dark]";
const LABEL_CLASS = "block text-sm font-medium text-slate-400 mb-1.5";

const PRIMARY_BTN =
  "inline-flex items-center justify-center gap-2 text-sm px-5 py-2.5 font-semibold bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl shadow-lg shadow-blue-600/25 hover:shadow-blue-600/40 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:hover:shadow-blue-600/25";

const SECONDARY_BTN =
  "inline-flex items-center justify-center gap-2 text-sm px-4 py-2.5 font-medium bg-white/5 text-slate-200 border border-white/10 backdrop-blur-md hover:bg-white/10 hover:border-white/20 rounded-xl transition-all duration-200";

const CARD_CLASS =
  "rounded-2xl border border-slate-800 bg-slate-900/50 backdrop-blur-xl shadow-2xl shadow-black/30";

// ============================================
// Helper Functions
// ============================================
function formatDate(dateStr: string) {
  if (!dateStr) return "—";
  const [year, month, day] = dateStr.split("-");
  const monthNames = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ];
  return `${parseInt(day)} ${monthNames[parseInt(month) - 1]} ${year}`;
}

function formatMoney(amount: number, currency: string) {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency || "USD",
    }).format(amount);
  } catch (e) {
    return `${currency || "USD"} ${amount.toLocaleString()}`;
  }
}

function dbToSavedInvoice(row: DBInvoiceRow): SavedInvoice {
  return {
    id: row.id,
    clientName: row.client_name,
    clientAddress: row.client_address ?? "",
    clientCity: row.client_city ?? "",
    invoiceNumber: row.invoice_number,
    invoiceDate: row.invoice_date ?? "",
    dueDate: row.due_date ?? "",
    items: row.items ?? [],
    status: row.status,
    createdAt: new Date(row.created_at).getTime(),
    deletedAt: row.deleted_at ? new Date(row.deleted_at).getTime() : null,
    currency: row.currency || "USD",
    templateStyle: row.template_style || "classic",
  };
}

function dbToCompany(row: DBCompanyRow): CompanyInfo {
  return {
    name: row.name,
    address: row.address,
    email: row.email,
    phone: row.phone,
    brandColor: row.brand_color,
    bankName: row.bank_name,
    bankAccount: row.bank_account,
    paymentTerms: row.payment_terms,
    logo: row.logo,
    plan: row.plan,
  };
}

function companyToDb(company: CompanyInfo, userId: string) {
  return {
    user_id: userId,
    name: company.name,
    address: company.address,
    email: company.email,
    phone: company.phone,
    brand_color: company.brandColor,
    bank_name: company.bankName,
    bank_account: company.bankAccount,
    payment_terms: company.paymentTerms,
    logo: company.logo,
  };
}

// ============================================
// Main Component
// ============================================
export default function Home() {
  const invoiceRef = useRef<HTMLDivElement>(null);
  const previewContainerRef = useRef<HTMLDivElement>(null);
  const [previewScale, setPreviewScale] = useState(0.7);
  const highlightTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [user, setUser] = useState<User | null>(null);
  const [company, setCompany] = useState<CompanyInfo>(DEFAULT_COMPANY);
  const [showSettings, setShowSettings] = useState(false);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);

  const [clientName, setClientName] = useState("");
  const [clientAddress, setClientAddress] = useState("");
  const [clientCity, setClientCity] = useState("");
  const [invoiceNumber, setInvoiceNumber] = useState("INV-001");
  const [invoiceDate, setInvoiceDate] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [templateStyle, setTemplateStyle] = useState("classic");
  const [items, setItems] = useState<LineItem[]>(DEFAULT_ITEMS);
  const [currentInvoiceId, setCurrentInvoiceId] = useState<string | null>(null);
  const [savedInvoices, setSavedInvoices] = useState<SavedInvoice[]>([]);
  const [clients, setClients] = useState<SavedClient[]>([]);
  const [savingClient, setSavingClient] = useState(false);
  const [services, setServices] = useState<any[]>([]);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [clientToDelete, setClientToDelete] = useState<{id: string, name: string} | null>(null);

  const [copied, setCopied] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [isLoaded, setIsLoaded] = useState(false);
  const [referenceTime, setReferenceTime] = useState(0);
  const [generatingPDF, setGeneratingPDF] = useState(false);
  const [highlightId, setHighlightId] = useState<string | null>(null);
  const [confirmDialog, setConfirmDialog] = useState<{ title: string; desc: string; onConfirm: () => void } | null>(null);
  const [showDownloadSuccess, setShowDownloadSuccess] = useState(false);
  const [showWelcome, setShowWelcome] = useState(false);

  // Derived Values
  const isPro = company.plan === "pro";
  const monthlyCount = countInvoicesThisMonth(savedInvoices, referenceTime);
  const remaining = getRemainingInvoices(company.plan, monthlyCount);
  const canSave = canCreateInvoice(company.plan, monthlyCount);
  const limitMessage = getLimitMessage(company.plan, monthlyCount);
  const visibleInvoices = savedInvoices.filter((inv) => inv.deletedAt === null);

  // Effects
  useEffect(() => {
    setReferenceTime(Date.now());
    const interval = setInterval(() => setReferenceTime(Date.now()), 60000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const updateScale = () => {
      if (previewContainerRef.current) {
        const containerWidth = previewContainerRef.current.clientWidth;
        const padding = 48; // p-6 (24px left + 24px right)
        const availableWidth = containerWidth - padding;
        const newScale = Math.min(availableWidth / 794, 1); // A4 width is 794px
        if (newScale > 0) setPreviewScale(newScale);
      }
    };

    updateScale();
    window.addEventListener("resize", updateScale);
    return () => window.removeEventListener("resize", updateScale);
  }, [isLoaded]);

  useEffect(() => {
    const load = async () => {
      const supabase = createClient();
      const {
        data: { user: currentUser },
      } = await supabase.auth.getUser();
      setUser(currentUser);

      if (currentUser) {
        const { data: invData, error: invError } = await supabase
          .from("invoices")
          .select("*")
          .order("created_at", { ascending: false });

        if (invError) {
          console.error("Load invoices failed:", invError);
          setError("Failed to load invoices");
        } else if (invData) {
          setSavedInvoices(invData.map((row) => dbToSavedInvoice(row)));
        }

        const { data: compData } = await supabase
          .from("companies")
          .select("*")
          .eq("user_id", currentUser.id)
          .maybeSingle();

        if (compData) {
          setCompany(dbToCompany(compData));
        } else {
          const { data: newComp } = await supabase
            .from("companies")
            .insert({
              ...companyToDb(DEFAULT_COMPANY, currentUser.id),
              email: currentUser.email ?? "",
            })
            .select()
            .single();

          if (newComp) {
            setCompany(dbToCompany(newComp));
          }
        }

        const { success, clients: fetchedClients } = await getClients();
        if (success && fetchedClients) {
          setClients(fetchedClients);
        }

        const { success: sSuccess, services: fetchedServices } = await getServices();
        if (sSuccess && fetchedServices) {
          setServices(fetchedServices);
        }
      }
      setIsLoaded(true);
    };
    load();
  }, []);

  // අලුත් යූසර් කෙනෙක් නම් (Invoices 0 නම් සහ Load වෙලා නම්) Welcome එක පෙන්නන්න
  useEffect(() => {
    if (isLoaded && savedInvoices.length === 0) {
      const hasSeenWelcome = localStorage.getItem("hasSeenWelcome");
      if (!hasSeenWelcome) {
        setShowWelcome(true);
        localStorage.setItem("hasSeenWelcome", "true");
      }
    }
  }, [isLoaded, savedInvoices]);

  useEffect(() => {
    if (user) {
      setShowAuthModal(false);
    }
  }, [user]);

  useEffect(() => {
    if (!isLoaded) return;
    setClientName("");
    setClientAddress("");
    setClientCity("");
    setInvoiceNumber("INV-001");
    setInvoiceDate("");
    setDueDate("");
    setCurrency("USD");
    setTemplateStyle("classic");
    setItems(DEFAULT_ITEMS);
    setCurrentInvoiceId(null);
    setError("");
  }, [user?.id, isLoaded]);

  const updateItem = (
    index: number,
    field: keyof LineItem,
    value: string | number
  ) => {
    const newItems = items.map((item, i) =>
      i === index ? { ...item, [field]: value } : item
    );
    setItems(newItems);
  };

  const addItem = () => {
    setItems([
      ...items,
      { id: crypto.randomUUID(), description: "", quantity: 1, rate: 0 },
    ]);
  };

  const removeItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const total = items.reduce(
    (sum, item) => sum + item.quantity * item.rate,
    0
  );

  const handleUpgrade = async () => {
    if (!user?.email) {
      alert("Please sign in first");
      return;
    }

    // Vercel Analytics සඳහා Event එක (Checkout Start)
    track("Pro_Checkout_Started");

    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          product_cart: [{ product_id: DODO_PRODUCT_ID, quantity: 1 }],
          customer: { email: user.email },
        }),
      });

      const data = await response.json();
      const checkoutUrl = data.checkout_url || data.url;
      if (checkoutUrl) {
        window.location.href = checkoutUrl;
      } else {
        alert("Failed to create checkout session. Check console for details.");
      }
    } catch (err) {
      console.error("Checkout error:", err);
      alert("Something went wrong. Please try again.");
    }
  };

  const handleSaveCurrentClient = async () => {
    if (!user) {
      setShowAuthModal(true);
      return;
    }
    if (!clientName.trim()) {
      alert("Please enter a Client Name first.");
      return;
    }
    setSavingClient(true);
    
    const res = await saveClient({
      name: clientName,
      email: "",
      phone: "",
      address: clientAddress,
      city: clientCity
    });

    if (res.error) {
      alert(res.error);
    } else {
      const { success, clients: updatedClients } = await getClients();
      if (success && updatedClients) setClients(updatedClients);
    }
    setSavingClient(false);
  };

  const handleDeleteClient = async () => {
    if (!clientToDelete) return;
    const res = await deleteClient(clientToDelete.id);
    if (res.success) {
      setClients(clients.filter(c => c.id !== clientToDelete.id));
      if (clientName === clientToDelete.name) {
        setClientName("");
        setClientAddress("");
        setClientCity("");
      }
      setClientToDelete(null);
    } else {
      alert(res.error);
    }
  };

  const handleAddService = async (name: string, rate: number) => {
    if (!user) {
      setShowSettings(false);
      setShowAuthModal(true);
      return;
    }
    const res = await saveService({ name, rate });
    if (res.success) {
      const { success, services: fetched } = await getServices();
      if (success && fetched) setServices(fetched);
    } else {
      alert(res.error);
    }
  };

  const handleDeleteService = async (id: string) => {
    if (!user) {
      setShowSettings(false);
      setShowAuthModal(true);
      return;
    }
    
    setConfirmDialog({
      title: "Delete Service?",
      desc: "Are you sure you want to delete this service? This action cannot be undone.",
      onConfirm: async () => {
        const res = await deleteService(id);
        if (res.success) {
          setServices(services.filter(s => s.id !== id));
        }
      }
    });
  };

  const saveCompany = async (newCompany: CompanyInfo) => {
    if (!user) {
      setShowSettings(false);
      setShowAuthModal(true);
      return;
    }
    setCompany(newCompany);

    const supabase = createClient();
    const { error: saveError } = await supabase
      .from("companies")
      .upsert(companyToDb(newCompany, user.id), {
        onConflict: "user_id",
      });

    if (saveError) {
      console.error("Save company failed:", saveError);
      setError("Failed to save company settings");
    }
  };

  const saveInvoice = async () => {
    if (!user) {
      setShowAuthModal(true);
      return;
    }

    if (!currentInvoiceId && !canSave) {
      setShowUpgradeModal(true);
      return;
    }

    setSaving(true);
    setError("");

    const supabase = createClient();

    const invoiceData = {
      client_name: clientName,
      client_address: clientAddress,
      client_city: clientCity,
      invoice_number: invoiceNumber,
      invoice_date: invoiceDate || null,
      due_date: dueDate || null,
      currency: currency,
      template_style: templateStyle,
      items,
      user_id: user.id,
    };

    try {
      if (currentInvoiceId) {
        const { data, error: updateError } = await supabase
          .from("invoices")
          .update(invoiceData)
          .eq("id", currentInvoiceId)
          .select()
          .single();

        if (updateError) throw updateError;

        if (data) {
          const updated = dbToSavedInvoice(data);
          setSavedInvoices(
            savedInvoices.map((inv) =>
              inv.id === currentInvoiceId ? updated : inv
            )
          );
        }
      } else {
        const { data, error: insertError } = await supabase
          .from("invoices")
          .insert(invoiceData)
          .select()
          .single();

        if (insertError) throw insertError;

        if (data) {
          const newInv = dbToSavedInvoice(data);
          setSavedInvoices([newInv, ...savedInvoices]);
          setCurrentInvoiceId(newInv.id);
        }
      }

      setJustSaved(true);
      setTimeout(() => setJustSaved(false), 2000);
    } catch (err: any) {
      console.error("Save failed:", err);
      const errorMessage = err?.message || err?.details || JSON.stringify(err) || "Failed to save invoice.";
      setError(errorMessage);
    } finally {
      setSaving(false);
    }
  };

    const newInvoice = () => { 
    setConfirmDialog({
      title: "Start a new invoice?",
      desc: "Any unsaved changes will be lost. Are you sure you want to continue?",
      onConfirm: () => {
        setClientName("");
        setClientAddress("");
        setClientCity("");
        setInvoiceNumber("INV-001");
        setInvoiceDate("");
        setDueDate("");
        setCurrency("USD");
        setTemplateStyle("classic");
        setItems(DEFAULT_ITEMS);
        setCurrentInvoiceId(null);
        setError("");
      }
    });
  };

  const loadInvoice = (invoice: SavedInvoice) => {
    setClientName(invoice.clientName);
    setClientAddress(invoice.clientAddress);
    setClientCity(invoice.clientCity);
    setInvoiceNumber(invoice.invoiceNumber);
    setInvoiceDate(invoice.invoiceDate);
    setDueDate(invoice.dueDate);
    setCurrency(invoice.currency);
    setTemplateStyle(invoice.templateStyle || "classic");
    setItems(invoice.items);
    setCurrentInvoiceId(invoice.id);

    if (highlightTimer.current) clearTimeout(highlightTimer.current);
    setHighlightId(null);
    setTimeout(() => {
      setHighlightId(invoice.id);
      highlightTimer.current = setTimeout(() => setHighlightId(null), 1000);
    }, 0);

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deleteInvoice = (id: string) => {
    setConfirmDialog({
      title: "Delete Invoice?",
      desc: "Are you sure you want to delete this invoice? This action cannot be undone.",
      onConfirm: async () => {
        const supabase = createClient();
        const { data, error: deleteError } = await supabase
          .from("invoices")
          .update({ deleted_at: new Date().toISOString() })
          .eq("id", id)
          .select()
          .single();

        if (deleteError) {
          console.error("Delete failed:", deleteError);
          setError("Failed to delete invoice");
          return;
        }

        if (data) {
          setSavedInvoices(
            savedInvoices.map((inv) =>
              inv.id === id ? dbToSavedInvoice(data) : inv
            )
          );
          if (currentInvoiceId === id) {
            setCurrentInvoiceId(null);
          }
        }
      }
    });
  };

  const toggleStatus = async (id: string) => {
    const target = savedInvoices.find((inv) => inv.id === id);
    if (!target) return;

    const newStatus = target.status === "paid" ? "pending" : "paid";

    setSavedInvoices(
      savedInvoices.map((inv) =>
        inv.id === id ? { ...inv, status: newStatus } : inv
      )
    );

    const supabase = createClient();
    const { error: updateError } = await supabase
      .from("invoices")
      .update({ status: newStatus })
      .eq("id", id);

    if (updateError) {
      console.error("Toggle failed:", updateError);
      setSavedInvoices(
        savedInvoices.map((inv) =>
          inv.id === id ? { ...inv, status: target.status } : inv
        )
      );
      setError("Failed to update status");
    }
  };

  const downloadPDF = async () => {
    if (!invoiceRef.current) return;

    if (!user) {
      setShowAuthModal(true);
      return;
    }

    if (!currentInvoiceId && !canSave) {
      setShowUpgradeModal(true);
      return;
    }

    setGeneratingPDF(true);
    try {
      const html2canvas = (await import("html2canvas-pro")).default;
      const { jsPDF } = await import("jspdf");

      const canvas = await html2canvas(invoiceRef.current!, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#ffffff",
        logging: false,
      });

      const imgData = canvas.toDataURL("image/jpeg", 0.98);
      const pdf = new jsPDF("p", "mm", "a4");
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      
      pdf.addImage(imgData, "JPEG", 0, 0, pdfWidth, pdfHeight);
      pdf.save(`${invoiceNumber || "invoice"}.pdf`);
      
      // Vercel Analytics සඳහා Event එක
      track("Invoice_Downloaded", { 
        template: templateStyle, 
        is_pro: isPro 
      });

      // PDF එක බාගත්තට පස්සේ Success Message එක පෙන්නන්න
      setShowDownloadSuccess(true);
      setTimeout(() => setShowDownloadSuccess(false), 6000);
      
    } catch (err: any) {
      console.error("PDF generation failed:", err);
      setError(err?.message || "Failed to generate PDF. Please try again.");
    } finally {
      setGeneratingPDF(false);
    }
  };

  const copyInvoiceText = async () => {
    const itemLines = items
      .filter((item) => item.description.trim() !== "")
      .map(
        (item) =>
          `${item.description}\n  ${item.quantity} × ${formatMoney(item.rate, currency)} = ${formatMoney(
            item.quantity * item.rate, currency
          )}`
      )
      .join("\n\n");

    const text = `🧾 INVOICE #${invoiceNumber || "INV-001"}

From: ${company.name}

Bill To: ${clientName || "(no client)"}

──────────────────
${itemLines || "(no items)"}
──────────────────

TOTAL: ${formatMoney(total, currency)}

Issue Date: ${formatDate(invoiceDate)}
Due Date: ${formatDate(dueDate)}

${company.paymentTerms}`;

    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="h-8 w-8 border-2 border-slate-700 border-t-blue-500 rounded-full animate-spin" />
          <p className="text-slate-400 text-sm">Loading your workspace…</p>
        </div>
      </div>
    );
  }

  const saveBtnClass = saving
    ? PRIMARY_BTN + " opacity-70"
    : justSaved
    ? "inline-flex items-center justify-center gap-2 text-sm px-5 py-2.5 font-semibold bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl shadow-lg shadow-green-600/25 transition-all duration-200"
    : !currentInvoiceId && !canSave
    ? "inline-flex items-center justify-center gap-2 text-sm px-5 py-2.5 font-semibold bg-slate-800 text-slate-500 border border-slate-700 rounded-xl transition-all duration-200 cursor-not-allowed"
    : PRIMARY_BTN;

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 relative overflow-x-clip">
      <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-purple-600 rounded-full blur-[140px] opacity-10 animate-pulse pointer-events-none" />
      <div className="absolute top-1/3 right-1/4 w-[500px] h-[500px] bg-blue-600 rounded-full blur-[120px] opacity-10 pointer-events-none" />
      <div className="absolute bottom-0 left-1/2 w-[500px] h-[500px] bg-indigo-600 rounded-full blur-[130px] opacity-10 pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <header className="mb-8 flex flex-col lg:flex-row lg:items-start justify-between gap-6">
          <div>
            <div className="flex items-center gap-3">
              <img 
                src="/logo.png" 
                alt="Invoice Studio" 
                className="h-14 w-auto object-contain" 
              />
              {isPro ? (
                <span className="flex items-center text-xs px-2.5 py-1 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-full font-semibold shadow-lg shadow-purple-500/25">
                  <Crown className="w-3 h-3 mr-1" /> PRO
                </span>
              ) : (
                <span className="text-xs px-2.5 py-1 bg-white/5 text-slate-300 border border-white/10 rounded-full font-medium">
                  Free
                </span>
              )}
            </div>
            <p className="text-slate-400 text-sm mt-2">
              {user?.email
                ? `Signed in as ${user.email}`
                : "Create invoices in seconds"}
            </p>
          </div>
          <div className="flex gap-2 items-center flex-wrap">
            {!isPro && (
              <div className="flex items-center gap-3 px-4 py-2.5 bg-white/5 backdrop-blur-md border border-white/10 rounded-xl shadow-sm">
                <div className="text-xs text-slate-300">{limitMessage}</div>
                <div
                  className={`text-xs font-bold ${
                    remaining === 0
                      ? "text-red-400"
                      : remaining <= 2
                      ? "text-yellow-400"
                      : "text-green-400"
                  }`}
                >
                  {remaining === 0 ? "Limit reached" : `${remaining} left`}
                </div>
                {remaining === 0 && (
                  <button
                    onClick={() => setShowUpgradeModal(true)}
                    className="text-xs px-2.5 py-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-semibold hover:scale-[1.02] transition-all"
                  >
                    Upgrade
                  </button>
                )}
              </div>
            )}
            {isPro && (
              <div className="flex items-center px-3 py-2.5 bg-gradient-to-r from-blue-500/15 to-purple-500/15 border border-blue-500/20 rounded-xl text-xs text-slate-200 font-medium backdrop-blur-md">
                <Sparkles className="w-3.5 h-3.5 mr-1.5" />
                Unlimited invoices
              </div>
            )}
            {!user && (
              <Link
                href="/login?redirect=/app"
                className={PRIMARY_BTN}
              >
                <LogIn className="w-4 h-4" />
                Sign In
              </Link>
            )}
            <Link
              href="/tools"
              className={SECONDARY_BTN}
            >
              <Wrench className="w-4 h-4" />
              Tools
            </Link>
            <button
              onClick={() => setShowSettings(true)}
              className={SECONDARY_BTN}
            >
              <Settings className="w-4 h-4" />
              Settings
            </button>
            <button
              onClick={newInvoice}
              className={SECONDARY_BTN}
            >
              <Plus className="w-4 h-4" />
              New
            </button>
            <button
              onClick={saveInvoice}
              disabled={saving || (!currentInvoiceId && !canSave)}
              className={saveBtnClass}
            >
              {saving ? (
                <>
                  <Spinner />
                  Saving...
                </>
              ) : justSaved ? (
                <>
                  <Check className="w-4 h-4" /> Saved!
                </>
              ) : !currentInvoiceId && !canSave ? (
                <>
                  <Lock className="w-4 h-4" /> Upgrade to Save
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" /> Save Invoice
                </>
              )}
            </button>
          </div>
        </header>

        {/* Welcome Banner for New Users */}
        {showWelcome && (
          <div className="mb-6 p-5 bg-gradient-to-r from-blue-600/20 to-purple-600/20 border border-blue-500/30 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 backdrop-blur-md relative overflow-hidden animate-in fade-in slide-in-from-top-4 duration-500">
            <div className="absolute top-0 left-0 w-1 h-full bg-blue-500"></div>
            <div className="flex items-start gap-4">
              <div className="bg-blue-500/20 p-2 rounded-full shrink-0 mt-1 md:mt-0">
                <Sparkles className="w-5 h-5 text-blue-400" />
              </div>
              <div>
                <h3 className="text-white font-semibold">Welcome to Invoice Studio! 🎉</h3>
                <p className="text-sm text-slate-300 mt-1">
                  Creating your first invoice is simple. Just fill in your client details, add your items, and click "Download PDF". 
                  Your company details are already saved from Settings.
                </p>
              </div>
            </div>
            <button 
              onClick={() => setShowWelcome(false)}
              className="text-sm font-medium bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg transition-colors whitespace-nowrap"
            >
              Got it, let's go!
            </button>
          </div>
        )}

        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-xl flex justify-between items-center backdrop-blur-md animate-fade-in-up">
            <p className="text-sm text-red-300">{error}</p>
            <button
              onClick={() => setError("")}
              className="text-red-300 hover:text-red-100 text-lg leading-none transition-colors"
            >
              ✕
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          {/* LEFT: Form */}
          <div className={`${CARD_CLASS} p-6`}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-white">
                Invoice Details
              </h2>
            </div>

            {/* Saved Clients Dropdown */}
            <div className="mb-5 p-4 bg-slate-800/30 border border-slate-800 rounded-xl">
              <label className={LABEL_CLASS}>
                Load Saved Client (Optional)
              </label>
              <details className="relative group">
                <summary className={`${SELECT_CLASS} cursor-pointer list-none flex justify-between items-center`}>
                  <span className="text-slate-300">-- Choose a client --</span>
                  <span className="text-xs text-slate-500">▼</span>
                </summary>
                <div className="absolute z-20 w-full mt-1 bg-slate-800 border border-slate-700 rounded-xl shadow-xl shadow-black/40 max-h-60 overflow-y-auto">
                  {clients.length === 0 ? (
                    <div className="p-3 text-sm text-slate-500 text-center">No saved clients yet.</div>
                  ) : (
                    clients.map(c => (
                      <div key={c.id} className="flex justify-between items-center p-2 hover:bg-slate-700/50 border-b border-slate-800 last:border-0">
                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            setClientName(c.name);
                            setClientAddress(c.address);
                            setClientCity(c.city || "");
                            (e.currentTarget.closest('details') as HTMLDetailsElement).removeAttribute('open');
                          }}
                          className="flex-1 text-left text-sm text-slate-200 font-medium px-2 py-1"
                        >
                          {c.name}
                        </button>
                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            setClientToDelete({ id: c.id, name: c.name });
                          }}
                          className="p-1 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded transition-colors"
                          title="Delete Client"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </details>
            </div>

            {/* Client Details */}
            <div className="border-t border-slate-800 pt-5">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400 mb-4">
                Client Details
              </h3>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="clientName" className="text-slate-400">Client Name</Label>
                  <Input
                    id="clientName"
                    type="text"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Enter client name"
                    className="bg-slate-800/50 border-slate-700 focus-visible:ring-blue-500"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="clientAddress" className="text-slate-400">Client Address</Label>
                  <Input
                    id="clientAddress"
                    type="text"
                    value={clientAddress}
                    onChange={(e) => setClientAddress(e.target.value)}
                    placeholder="e.g. 123 Main Street"
                    className="bg-slate-800/50 border-slate-700 focus-visible:ring-blue-500"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="clientCity" className="text-slate-400">Client City</Label>
                  <Input
                    id="clientCity"
                    type="text"
                    value={clientCity}
                    onChange={(e) => setClientCity(e.target.value)}
                    placeholder="e.g. Colombo"
                    className="bg-slate-800/50 border-slate-700 focus-visible:ring-blue-500"
                  />
                  <div className="mt-3 flex justify-end">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={handleSaveCurrentClient}
                      disabled={savingClient || !clientName}
                      className="bg-slate-800 text-slate-200 hover:bg-slate-700"
                    >
                      {savingClient ? "Saving..." : (
                        <>
                          <Save className="w-4 h-4 mr-2" /> Save this Client
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            {/* Invoice Details */}
            <div className="border-t border-slate-800 pt-5 mt-6">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400 mb-4">
                Invoice Details
              </h3>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="invoiceNumber" className="text-slate-400">Invoice Number</Label>
                    <Input
                      id="invoiceNumber"
                      type="text"
                      value={invoiceNumber}
                      onChange={(e) => setInvoiceNumber(e.target.value)}
                      className="bg-slate-800/50 border-slate-700 focus-visible:ring-blue-500"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-slate-400">Currency</Label>
                    <Select value={currency} onValueChange={setCurrency}>
                      <SelectTrigger className="bg-slate-800/50 border-slate-700 text-white">
                        <SelectValue placeholder="Select currency" />
                      </SelectTrigger>
                      <SelectContent className="bg-slate-800 border-slate-700 text-white">
                        {CURRENCIES.map((c) => (
                          <SelectItem key={c.code} value={c.code}>
                            {c.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-slate-400">Template Style</Label>
                  <Select value={templateStyle} onValueChange={setTemplateStyle}>
                    <SelectTrigger className="bg-slate-800/50 border-slate-700 text-white">
                      <SelectValue placeholder="Select template" />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-800 border-slate-700 text-white">
                      <SelectItem value="classic">Classic</SelectItem>
                      <SelectItem value="modern">Modern Blue</SelectItem>
                      <SelectItem value="minimal">Minimal Clean</SelectItem>
                      <SelectItem value="corporate">Corporate (Premium)</SelectItem>
                      <SelectItem value="creative">Creative (Premium)</SelectItem>
                      <SelectItem value="elegant">Elegant (Premium)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="invoiceDate" className="text-slate-400">Invoice Date</Label>
                    <Input
                      id="invoiceDate"
                      type="date"
                      value={invoiceDate}
                      onChange={(e) => setInvoiceDate(e.target.value)}
                      className="bg-slate-800/50 border-slate-700 focus-visible:ring-blue-500 [color-scheme:dark]"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="dueDate" className="text-slate-400">Due Date</Label>
                    <Input
                      id="dueDate"
                      type="date"
                      value={dueDate}
                      onChange={(e) => setDueDate(e.target.value)}
                      className="bg-slate-800/50 border-slate-700 focus-visible:ring-blue-500 [color-scheme:dark]"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Line Items */}
            <div className="border-t border-slate-800 pt-5 mt-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400">
                  Line Items
                </h3>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={addItem}
                  className="bg-slate-800 text-slate-200 hover:bg-slate-700"
                >
                  <Plus className="w-4 h-4 mr-1" /> Add Item
                </Button>
              </div>

              <div className="space-y-3">
                {items.map((item, index) => (
                  <div key={item.id} className="p-4 bg-slate-800/30 border border-slate-800 rounded-xl">
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Item #{index + 1}
                      </p>
                      {items.length > 1 && (
                        <button
                          onClick={() => removeItem(index)}
                          className="flex items-center text-xs text-red-400 hover:text-red-300 font-medium transition-colors"
                        >
                          <X className="w-3.5 h-3.5 mr-1" /> Remove
                        </button>
                      )}
                    </div>

                    <div className="relative mb-3">
                      <Input
                        type="text"
                        value={item.description}
                        onChange={(e) => updateItem(index, "description", e.target.value)}
                        placeholder="Description (e.g. Web Design)"
                        className="bg-slate-800/50 border-slate-700 focus-visible:ring-blue-500 pr-10"
                      />
                      {services.length > 0 && (
                        <select
                          onChange={(e) => {
                            const selected = services.find(s => s.id === e.target.value);
                            if (selected) {
                              setItems(prev => prev.map((it, i) => 
                                i === index ? { ...it, description: selected.name, rate: selected.rate } : it
                              ));
                            }
                          }}
                          className="absolute right-1 top-1/2 -translate-y-1/2 w-8 h-8 opacity-0 cursor-pointer [&>option]:bg-slate-800 [&>option]:text-white"
                          defaultValue=""
                          title="Auto-fill from saved services"
                        >
                          <option value="" disabled>Select</option>
                          {services.map(s => (
                            <option key={s.id} value={s.id}>{s.name} (${s.rate})</option>
                          ))}
                        </select>
                      )}
                      {services.length > 0 && (
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500">
                          <Zap className="w-4 h-4" />
                        </div>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-2 mb-3">
                      <Input
                        type="number"
                        value={item.quantity}
                        onChange={(e) =>
                          updateItem(index, "quantity", Number(e.target.value))
                        }
                        placeholder="Qty"
                        className="bg-slate-800/50 border-slate-700 focus-visible:ring-blue-500"
                      />
                      <Input
                        type="number"
                        value={item.rate}
                        onChange={(e) =>
                          updateItem(index, "rate", Number(e.target.value))
                        }
                        placeholder="Rate"
                        className="bg-slate-800/50 border-slate-700 focus-visible:ring-blue-500"
                      />
                    </div>

                    <div className="text-right text-xs text-slate-500">
                      Line total:{" "}
                      <span className="font-semibold text-slate-200">
                        {formatMoney(item.quantity * item.rate, currency)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-5 pt-4 border-t border-slate-800 flex justify-between items-center">
                <span className="text-base font-semibold text-white">
                  Total
                </span>
                <span className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent tabular-nums">
                  {formatMoney(total, currency)}
                </span>
              </div>
            </div>
          </div>

          {/* RIGHT: Invoice Document Preview */}
          <div className="sticky top-6 self-start w-full">
            <Card className="bg-slate-900/50 backdrop-blur-xl border-slate-800 shadow-2xl p-4 sm:p-6">
            <div className="flex items-center justify-between gap-3 mb-4 flex-wrap">
              <h2 className="flex items-center text-sm font-semibold uppercase tracking-wider text-slate-400">
                <Eye className="w-4 h-4 mr-2" />
                Live Preview
              </h2>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={copyInvoiceText}
                  className={copied ? "text-green-400 border-green-500/30 bg-green-500/10" : "bg-white/5 border-white/10 text-slate-200"}
                >
                  {copied ? (
                    <><Check className="w-4 h-4 mr-2" /> Copied</>
                  ) : (
                    <><Copy className="w-4 h-4 mr-2" /> Copy</>
                  )}
                </Button>
                <Button
                  size="sm"
                  onClick={downloadPDF}
                  disabled={generatingPDF}
                  className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg shadow-blue-600/25"
                >
                  {generatingPDF ? (
                    <>
                      <Spinner />
                      <span className="ml-2">Generating...</span>
                    </>
                  ) : (
                    <><Download className="w-4 h-4 mr-2" /> Download PDF</>
                  )}
                </Button>
              </div>
            </div>

            {/* Auto-Scaling Invoice Preview Container */}
            <div 
              ref={previewContainerRef}
              className="relative w-full overflow-hidden bg-slate-800/50 rounded-xl border border-slate-700/50 flex justify-center p-4 sm:p-6 h-[600px] md:h-[800px] shadow-inner"
            >
              <div style={{
                width: `${794 * previewScale}px`,
                height: `${1123 * previewScale}px`,
                position: 'relative',
                flexShrink: 0,
              }}>
                <div 
                  className="pdf-invoice bg-white text-gray-900 shadow-2xl rounded-sm"
                  style={{ 
                    transform: `scale(${previewScale})`, 
                    transformOrigin: "top left",
                    width: "794px",
                    minHeight: "1123px",
                    position: 'absolute',
                    top: 0,
                    left: 0
                  }}
                >
                  <InvoiceDocument
                    company={company}
                    isPro={isPro}
                    clientName={clientName}
                    clientAddress={clientAddress}
                    clientCity={clientCity}
                    invoiceNumber={invoiceNumber}
                    invoiceDate={invoiceDate}
                    dueDate={dueDate}
                    currency={currency}
                    templateStyle={templateStyle}
                    items={items}
                    total={total}
                  />
                </div>
              </div>
            </div>
          </Card>
          </div>
        </div>

        {/* Invoice History */}
        <div className="mt-12">
          <div className="flex items-center justify-between mb-5">
            <h2 className="flex items-center text-2xl font-bold text-white">
              <FolderOpen className="w-6 h-6 mr-2 text-slate-400" />
              Saved Invoices
              {visibleInvoices.length > 0 && (
                <span className="ml-2 text-base font-normal text-slate-500">
                  ({visibleInvoices.length})
                </span>
              )}
            </h2>
          </div>

          {visibleInvoices.length === 0 ? (
            <div className={`${CARD_CLASS} p-8 text-center text-slate-500`}>
              No saved invoices yet. Click the "Save Invoice" button above!
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {visibleInvoices.map((inv) => {
                const invTotal = inv.items.reduce(
                  (sum, item) => sum + item.quantity * item.rate,
                  0
                );
                const isActive = currentInvoiceId === inv.id;

                return (
                  <Card
                    key={inv.id}
                    className={`p-5 transition-all duration-200 cursor-pointer backdrop-blur-md ${
                      isActive
                        ? "border-blue-500/50 bg-blue-500/10 shadow-lg shadow-blue-500/10"
                        : "border-slate-800 bg-slate-900/50 hover:bg-slate-800/40 hover:border-slate-700 shadow-sm"
                    } ${highlightId === inv.id ? "invoice-highlight" : ""}`}
                    onClick={() => loadInvoice(inv)}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <p className="font-mono text-sm font-semibold text-slate-200">
                        #{inv.invoiceNumber}
                      </p>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteInvoice(inv.id);
                        }}
                        className="text-slate-600 hover:text-red-400 transition-colors"
                        title="Delete"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-base font-medium text-white truncate">
                      {inv.clientName || "(no client)"}
                    </p>

                    <p className="text-xs text-slate-500 mt-1">
                      Created: {new Date(inv.createdAt).toLocaleDateString()}
                    </p>

                    <div className="mt-3 flex justify-between items-center">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleStatus(inv.id);
                        }}
                        className={`flex items-center text-xs px-2.5 py-1 rounded-full font-medium transition-colors ${
                          inv.status === "paid"
                            ? "bg-green-500/15 text-green-400 hover:bg-green-500/25"
                            : "bg-yellow-500/15 text-yellow-400 hover:bg-yellow-500/25"
                        }`}
                      >
                        {inv.status === "paid" ? (
                          <><CheckCircle2 className="w-3.5 h-3.5 mr-1" /> Paid</>
                        ) : (
                          <><Circle className="w-3.5 h-3.5 mr-1" /> Pending</>
                        )}
                      </button>
                      <p className="text-lg font-bold text-white tabular-nums">
                        {formatMoney(invTotal, inv.currency)}
                      </p>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div className="relative z-10 text-center mt-12 pb-4">
        <p className="text-xs text-slate-500">
          Powered by <span className="font-semibold text-slate-400 hover:text-slate-300 transition-colors">ApexAI Company</span>
        </p>
      </div>

      {/* Hidden Div for PDF Generation */}
      <div style={{ position: "absolute", top: "-10000px", left: "-10000px", pointerEvents: "none", zIndex: -1 }}>
        <div
          ref={invoiceRef}
          className="pdf-invoice bg-white"
          style={{ width: "794px" }}
        >
          <InvoiceDocument
            company={company}
            isPro={isPro}
            clientName={clientName}
            clientAddress={clientAddress}
            clientCity={clientCity}
            invoiceNumber={invoiceNumber}
            invoiceDate={invoiceDate}
            dueDate={dueDate}
            currency={currency}
            templateStyle={templateStyle}
            items={items}
            total={total}
          />
        </div>
      </div>

      {/* Download Success Toast */}
      {showDownloadSuccess && (
        <div className="fixed bottom-6 right-6 z-50 animate-in slide-in-from-bottom-5 fade-in duration-300">
          <div className="bg-slate-900 border border-emerald-500/30 rounded-xl shadow-2xl p-4 flex items-start gap-4 max-w-sm">
            <div className="bg-emerald-500/20 p-2 rounded-full shrink-0">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <h4 className="text-white font-semibold text-sm">Invoice Downloaded!</h4>
              <p className="text-slate-400 text-xs mt-1">
                {isPro 
                  ? "Your professional invoice is ready to be sent." 
                  : `You have ${remaining} free invoices left this month. Upgrade to Pro for unlimited invoices and custom branding.`}
              </p>
              {!isPro && remaining <= 2 && (
                <button 
                  onClick={() => {
                    setShowDownloadSuccess(false);
                    setShowUpgradeModal(true);
                  }}
                  className="text-emerald-400 text-xs font-semibold mt-2 hover:underline"
                >
                  Upgrade to Pro →
                </button>
              )}
            </div>
            <button 
              onClick={() => setShowDownloadSuccess(false)} 
              className="text-slate-500 hover:text-white ml-auto"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Modals */}
      {showSettings && (
        <CompanySettings
          company={company}
          onSave={saveCompany}
          onClose={() => setShowSettings(false)}
          onUpgrade={handleUpgrade}
          services={services}
          onAddService={handleAddService}
          onDeleteService={handleDeleteService}
        />
      )}

      <Dialog open={showUpgradeModal} onOpenChange={setShowUpgradeModal}>
        <DialogContent className="sm:max-w-md bg-slate-900 border-slate-800 text-white p-0 overflow-hidden">
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6 text-center">
            <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center mx-auto mb-4 backdrop-blur-sm">
              <Crown className="w-8 h-8 text-white" />
            </div>
            <DialogTitle className="text-2xl font-bold text-white">
              Upgrade to Pro
            </DialogTitle>
            <DialogDescription className="text-blue-100 mt-2">
              You've used all 5 free invoices this month. Upgrade to get unlimited invoices and premium features.
            </DialogDescription>
          </div>

          <div className="p-6">
            <ul className="space-y-3 text-sm text-slate-300 mb-6">
              <li className="flex items-center gap-3">
                <div className="bg-emerald-500/20 p-1 rounded-full"><Check className="w-3.5 h-3.5 text-emerald-400" /></div>
                <span><strong>Unlimited invoices</strong> - Never worry about limits again</span>
              </li>
              <li className="flex items-center gap-3">
                <div className="bg-emerald-500/20 p-1 rounded-full"><Check className="w-3.5 h-3.5 text-emerald-400" /></div>
                <span><strong>Company Logo</strong> - Make your invoices look official</span>
              </li>
              <li className="flex items-center gap-3">
                <div className="bg-emerald-500/20 p-1 rounded-full"><Check className="w-3.5 h-3.5 text-emerald-400" /></div>
                <span><strong>Custom Brand Colors</strong> - Match your invoice to your brand</span>
              </li>
              <li className="flex items-center gap-3">
                <div className="bg-emerald-500/20 p-1 rounded-full"><Check className="w-3.5 h-3.5 text-emerald-400" /></div>
                <span><strong>Extra Tools</strong> - Access Quote Generator & Receipt Maker</span>
              </li>
            </ul>

            <Button
              onClick={handleUpgrade}
              className="w-full py-6 text-base font-bold bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg shadow-blue-600/25 mb-3"
            >
              Upgrade for $5/month
            </Button>
            <Button
              variant="ghost"
              onClick={() => setShowUpgradeModal(false)}
              className="w-full text-slate-400 hover:text-white hover:bg-slate-800"
            >
              Maybe later
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {clientToDelete && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl max-w-sm w-full p-6 text-center animate-fade-in-up">
            <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-8 h-8 text-red-500" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Delete Client?</h3>
            <p className="text-slate-400 mb-6 text-sm">
              Are you sure you want to delete <strong className="text-white">{clientToDelete.name}</strong>? This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button 
                onClick={() => setClientToDelete(null)} 
                className="flex-1 py-2.5 bg-white/5 text-slate-200 border border-white/10 rounded-xl font-medium hover:bg-white/10 transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={handleDeleteClient} 
                className="flex-1 py-2.5 bg-red-600 text-white rounded-xl font-medium hover:bg-red-500 transition-colors shadow-lg shadow-red-500/30"
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}

      <AlertDialog open={!!confirmDialog} onOpenChange={(open) => !open && setConfirmDialog(null)}>
        <AlertDialogContent className="bg-slate-900 border-slate-800 text-white">
          <AlertDialogHeader>
            <AlertDialogTitle>{confirmDialog?.title}</AlertDialogTitle>
            <AlertDialogDescription className="text-slate-400">
              {confirmDialog?.desc}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="bg-transparent text-slate-300 border-slate-700 hover:bg-slate-800 hover:text-white">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (confirmDialog) confirmDialog.onConfirm();
                setConfirmDialog(null);
              }}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              Yes, Continue
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {showAuthModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl max-w-sm w-full p-6 text-center animate-fade-in-up">
            <div className="w-16 h-16 bg-blue-500/15 rounded-full flex items-center justify-center mx-auto mb-4">
              <Lock className="w-8 h-8 text-blue-500" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Sign In Required</h3>
            <p className="text-slate-400 mb-6 text-sm">
              You need to be logged in to save clients, generate invoices, and download PDFs. Don't worry, it's completely free!
            </p>
            <div className="flex gap-3">
              <button 
                onClick={() => setShowAuthModal(false)} 
                className="flex-1 py-2.5 bg-white/5 text-slate-200 border border-white/10 rounded-xl font-medium hover:bg-white/10 transition-colors"
              >
                Cancel
              </button>
              <Link 
                href="/login?redirect=/app" 
                className="flex-1 py-2.5 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-semibold hover:scale-[1.02] transition-all shadow-lg shadow-blue-600/30 flex items-center justify-center gap-2"
              >
                Sign In Now
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Spinner() {
  return (
    <svg className="animate-spin h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none">
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
      />
    </svg>
  );
}

// ============================================
// Invoice Templates
// ============================================
function InvoiceDocument(props: InvoiceDocProps) {
  switch (props.templateStyle) {
    case "corporate":
      return <CorporateTemplate {...props} />;
    case "creative":
      return <CreativeTemplate {...props} />;
    case "elegant":
      return <ElegantTemplate {...props} />;
    case "modern":
      return <ModernTemplate {...props} />;
    case "minimal":
      return <MinimalTemplate {...props} />;
    case "classic":
    default:
      return <ClassicTemplate {...props} />;
  }
}

function PaymentDetailsBlock({
  bankName,
  bankAccount,
}: {
  bankName: string;
  bankAccount: string;
}) {
  if (!bankName && !bankAccount) return null;
  return (
    <div className="mb-6 p-4 bg-gray-50 rounded-lg">
      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
        Payment Details
      </p>
      {bankName && (
        <p className="text-sm text-gray-700">
          Bank:{" "}
          <span className="font-medium">{bankName}</span>
        </p>
      )}
      {bankAccount && (
        <p className="text-sm text-gray-700">
          Account:{" "}
          <span className="font-medium font-mono">{bankAccount}</span>
        </p>
      )}
    </div>
  );
}

function TableRows({
  items,
  currency,
  borderClass = "border-b border-gray-200",
}: {
  items: LineItem[];
  currency: string;
  borderClass?: string;
}) {
  return (
    <>
      {items.map((item) => (
        <tr key={item.id} className={borderClass}>
          <td className="py-3 text-sm">
            {item.description || (
              <span className="text-gray-400 italic">(no description)</span>
            )}
          </td>
          <td className="py-3 text-sm text-right tabular-nums">{item.quantity}</td>
          <td className="py-3 text-sm text-right tabular-nums">
            {formatMoney(item.rate, currency)}
          </td>
          <td className="py-3 text-sm text-right tabular-nums font-medium">
            {formatMoney(item.quantity * item.rate, currency)}
          </td>
        </tr>
      ))}
    </>
  );
}

function ClassicTemplate(props: InvoiceDocProps) {
  const { company, isPro, clientName, clientAddress, clientCity, invoiceNumber, invoiceDate, dueDate, currency, items, total } = props;
  const accent = isPro ? company.brandColor : "#2563eb";

  return (
    <div className="flex flex-col min-h-full font-sans text-gray-900 bg-white">
      {/* Top Accent Bar */}
      <div className="h-2 w-full" style={{ backgroundColor: accent }}></div>

      <div className="p-8 md:p-12 flex-1 flex flex-col">
        {/* Header */}
        <div className="flex justify-between items-start mb-12">
          <div className="flex-1">
            {company.logo && isPro && (
              <img
                src={company.logo}
                alt={company.name}
                className="h-16 max-w-[200px] object-contain mb-4"
              />
            )}
            <h2 className="text-3xl font-extrabold tracking-tight text-gray-900">{company.name}</h2>
            <p className="text-sm text-gray-500 mt-2 whitespace-pre-line leading-relaxed max-w-xs">
              {company.address}
            </p>
            <div className="mt-3 text-sm text-gray-500 space-y-1">
              {company.email && <p>{company.email}</p>}
              {company.phone && <p>{company.phone}</p>}
            </div>
          </div>

          <div className="text-right flex flex-col items-end">
            <h1 className="text-5xl font-black uppercase tracking-widest" style={{ color: accent }}>
              Invoice
            </h1>
            <p className="text-base font-semibold text-gray-700 mt-3 font-mono bg-gray-50 px-3 py-1 rounded inline-block">
              {invoiceNumber || "INV-001"}
            </p>
          </div>
        </div>

        {/* Bill To & Meta */}
        <div className="flex justify-between mb-12">
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Billed To</p>
            <p className="text-lg font-bold text-gray-900">{clientName || "Client Name"}</p>
            <p className="text-sm text-gray-600 mt-1 whitespace-pre-line">{clientAddress || "Client Address"}</p>
            <p className="text-sm text-gray-600">{clientCity || "Client City"}</p>
          </div>

          <div className="text-right text-sm space-y-3">
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Issue Date</p>
              <p className="font-medium text-gray-900">{formatDate(invoiceDate)}</p>
            </div>
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Due Date</p>
              <p className="font-medium text-gray-900">{formatDate(dueDate)}</p>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="mb-10">
          <table className="w-full">
            <thead>
              <tr className="border-b-2 border-gray-900">
                <th className="text-left py-3 text-xs uppercase tracking-wider font-bold text-gray-900">Description</th>
                <th className="text-right py-3 text-xs uppercase tracking-wider font-bold text-gray-900 w-20">Qty</th>
                <th className="text-right py-3 text-xs uppercase tracking-wider font-bold text-gray-900 w-32">Rate</th>
                <th className="text-right py-3 text-xs uppercase tracking-wider font-bold text-gray-900 w-32">Amount</th>
              </tr>
            </thead>
            <tbody>
              <TableRows items={items} currency={currency} borderClass="border-b border-gray-100" />
            </tbody>
          </table>
        </div>

        {/* Total Section */}
        <div className="flex justify-end mb-12">
          <div className="w-72">
            <div className="flex justify-between py-2 text-sm text-gray-600">
              <span>Subtotal</span>
              <span>{formatMoney(total, currency)}</span>
            </div>
            <div className="flex justify-between py-3 text-xl font-bold text-gray-900 border-t-2 border-gray-900 mt-2">
              <span>Total Due</span>
              <span style={{ color: accent }}>{formatMoney(total, currency)}</span>
            </div>
          </div>
        </div>

        {/* Footer Details */}
        <div className="mt-auto pt-8 border-t border-gray-200 grid grid-cols-2 gap-8">
          <div>
            <PaymentDetailsBlock bankName={company.bankName} bankAccount={company.bankAccount} />
          </div>
          <div className="text-right flex flex-col justify-end">
            <p className="text-sm font-bold text-gray-900">Thank you for your business!</p>
            <p className="text-xs text-gray-500 mt-1 max-w-xs ml-auto">{company.paymentTerms}</p>
          </div>
        </div>

      </div>
    </div>
  );
}

function ModernTemplate(props: InvoiceDocProps) {
  const { company, isPro, clientName, clientAddress, clientCity, invoiceNumber, invoiceDate, dueDate, currency, items, total } = props;
  const accent = isPro ? company.brandColor : "#2563eb";

  return (
    <div className="flex flex-col min-h-full font-sans text-gray-900 bg-white">
      {/* Dark Header Block */}
      <div className="bg-slate-900 text-white p-8 md:p-12 rounded-b-3xl">
        <div className="flex justify-between items-start">
          <div>
            {company.logo && isPro && (
              <div className="bg-white/10 p-2 rounded-xl inline-block mb-4 backdrop-blur-sm">
                <img
                  src={company.logo}
                  alt={company.name}
                  className="h-12 max-w-[160px] object-contain"
                />
              </div>
            )}
            <h2 className="text-2xl font-bold tracking-tight text-white">{company.name}</h2>
            <p className="text-sm text-slate-400 mt-2 whitespace-pre-line max-w-[250px]">
              {company.address}
            </p>
            <div className="mt-3 text-sm text-slate-400 space-y-1">
              {company.email && <p>{company.email}</p>}
              {company.phone && <p>{company.phone}</p>}
            </div>
          </div>

          <div className="text-right">
            <h1 className="text-4xl font-black uppercase tracking-widest text-white/90">
              Invoice
            </h1>
            <div className="mt-4 inline-block bg-white/10 border border-white/20 rounded-lg px-4 py-2">
              <p className="text-xs text-slate-400 uppercase tracking-widest mb-1">Invoice No</p>
              <p className="text-lg font-mono font-bold text-white">{invoiceNumber || "INV-001"}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="p-8 md:p-12 flex-1 flex flex-col">
        {/* Bill To & Meta */}
        <div className="flex justify-between mb-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: accent }}>Billed To</p>
            <p className="text-lg font-bold text-gray-900">{clientName || "Client Name"}</p>
            <p className="text-sm text-gray-500 mt-1 whitespace-pre-line">{clientAddress || "Client Address"}</p>
            <p className="text-sm text-gray-500">{clientCity || "Client City"}</p>
          </div>

          <div className="flex gap-8 text-sm">
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Issue Date</p>
              <p className="font-semibold text-gray-900">{formatDate(invoiceDate)}</p>
            </div>
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Due Date</p>
              <p className="font-semibold text-gray-900">{formatDate(dueDate)}</p>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="mb-10">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-100 text-slate-900">
                <th className="text-left py-3 px-4 rounded-l-lg text-xs uppercase tracking-wider font-bold">Description</th>
                <th className="text-right py-3 px-2 text-xs uppercase tracking-wider font-bold w-20">Qty</th>
                <th className="text-right py-3 px-2 text-xs uppercase tracking-wider font-bold w-32">Rate</th>
                <th className="text-right py-3 px-4 rounded-r-lg text-xs uppercase tracking-wider font-bold w-32">Amount</th>
              </tr>
            </thead>
            <tbody>
              <TableRows items={items} currency={currency} borderClass="border-b border-gray-100" />
            </tbody>
          </table>
        </div>

        {/* Total Section */}
        <div className="flex justify-end mb-12">
          <div className="w-80 bg-slate-50 rounded-2xl p-6 border border-slate-100">
            <div className="flex justify-between py-2 text-sm text-gray-500 mb-2">
              <span>Subtotal</span>
              <span>{formatMoney(total, currency)}</span>
            </div>
            <div className="flex justify-between items-center pt-4 border-t border-slate-200">
              <span className="text-lg font-bold text-gray-900">Total Due</span>
              <span className="text-2xl font-black" style={{ color: accent }}>{formatMoney(total, currency)}</span>
            </div>
          </div>
        </div>

        {/* Footer Details */}
        <div className="mt-auto pt-8 border-t border-gray-100 flex justify-between items-end">
          <div className="max-w-xs">
            <PaymentDetailsBlock bankName={company.bankName} bankAccount={company.bankAccount} />
          </div>
          <div className="text-right">
            <p className="text-sm font-bold text-gray-900">Thank you for your business!</p>
            <p className="text-xs text-gray-500 mt-1 max-w-[200px] ml-auto">{company.paymentTerms}</p>
          </div>
        </div>

      </div>
    </div>
  );
}

function MinimalTemplate(props: InvoiceDocProps) {
  const { company, isPro, clientName, clientAddress, clientCity, invoiceNumber, invoiceDate, dueDate, currency, items, total } = props;
  const accent = isPro ? company.brandColor : "#2563eb";

  return (
    <div className="flex flex-col min-h-full font-sans text-gray-900 bg-white p-10 md:p-16">
      
      {/* Header */}
      <div className="flex justify-between items-start mb-20">
        <div>
          {company.logo && isPro && (
            <img
              src={company.logo}
              alt={company.name}
              className="h-12 max-w-[180px] object-contain mb-6"
            />
          )}
          <h2 className="text-xl font-bold tracking-tight text-gray-900">{company.name}</h2>
          <div className="mt-3 text-sm text-gray-500 space-y-1">
            {company.address && <p className="whitespace-pre-line">{company.address}</p>}
            {company.email && <p>{company.email}</p>}
            {company.phone && <p>{company.phone}</p>}
          </div>
        </div>

        <div className="text-right">
          <h1 className="text-2xl font-light tracking-[0.3em] uppercase text-gray-400">
            Invoice
          </h1>
          <p className="text-sm font-medium text-gray-900 mt-4">
            {invoiceNumber || "INV-001"}
          </p>
        </div>
      </div>

      {/* Bill To & Dates */}
      <div className="flex justify-between mb-16">
        <div>
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] mb-3">Billed To</p>
          <p className="text-base font-medium text-gray-900">{clientName || "Client Name"}</p>
          <div className="mt-2 text-sm text-gray-500 space-y-1">
            <p className="whitespace-pre-line">{clientAddress || "Client Address"}</p>
            <p>{clientCity || "Client City"}</p>
          </div>
        </div>

        <div className="text-right flex gap-12 text-sm">
          <div>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] mb-3">Issue Date</p>
            <p className="font-medium text-gray-900">{formatDate(invoiceDate)}</p>
          </div>
          <div>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] mb-3">Due Date</p>
            <p className="font-medium text-gray-900">{formatDate(dueDate)}</p>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="mb-16">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-900">
              <th className="text-left py-4 text-[10px] uppercase tracking-[0.2em] font-bold text-gray-900">Description</th>
              <th className="text-right py-4 text-[10px] uppercase tracking-[0.2em] font-bold text-gray-900 w-20">Qty</th>
              <th className="text-right py-4 text-[10px] uppercase tracking-[0.2em] font-bold text-gray-900 w-32">Rate</th>
              <th className="text-right py-4 text-[10px] uppercase tracking-[0.2em] font-bold text-gray-900 w-32">Amount</th>
            </tr>
          </thead>
          <tbody>
            <TableRows items={items} currency={currency} borderClass="border-b border-gray-100" />
          </tbody>
        </table>
      </div>

      {/* Total Section */}
      <div className="flex justify-end mb-20">
        <div className="w-64">
          <div className="flex justify-between py-3 text-sm text-gray-500 mb-2">
            <span>Subtotal</span>
            <span>{formatMoney(total, currency)}</span>
          </div>
          <div className="flex justify-between items-center pt-4 border-t border-gray-900">
            <span className="text-sm font-bold uppercase tracking-widest text-gray-900">Total</span>
            <span className="text-xl font-light tracking-wider" style={{ color: accent }}>
              {formatMoney(total, currency)}
            </span>
          </div>
        </div>
      </div>

      {/* Footer Details */}
      <div className="mt-auto pt-8 border-t border-gray-100 flex justify-between items-start">
        <div className="max-w-xs">
          <PaymentDetailsBlock bankName={company.bankName} bankAccount={company.bankAccount} />
        </div>
        <div className="text-right">
          <p className="text-sm text-gray-900">Thank you for your business.</p>
          <p className="text-xs text-gray-500 mt-2 max-w-[200px] ml-auto leading-relaxed">{company.paymentTerms}</p>
        </div>
      </div>
    </div>
  );
}

function CorporateTemplate(props: InvoiceDocProps) {
  const { company, isPro, clientName, clientAddress, clientCity, invoiceNumber, invoiceDate, dueDate, currency, items, total } = props;
  const accent = isPro ? company.brandColor : "#2563eb";

  return (
    <div className="flex flex-col min-h-full font-sans text-gray-900 bg-white">
      
      {/* Top Section */}
      <div className="flex flex-row justify-between items-start p-10 md:p-12 pb-8">
        {/* Company Info */}
        <div className="flex-1 pr-8">
          {company.logo && isPro && (
            <img
              src={company.logo}
              alt={company.name}
              className="h-16 max-w-[200px] object-contain mb-6"
            />
          )}
          <h2 className="text-3xl font-black tracking-tight text-gray-900">{company.name}</h2>
          <div className="mt-4 text-sm text-gray-500 space-y-1.5">
            {company.address && <p className="whitespace-pre-line">{company.address}</p>}
            {company.email && <p>{company.email}</p>}
            {company.phone && <p>{company.phone}</p>}
          </div>
        </div>

        {/* Invoice Details Block */}
        <div className="bg-slate-900 text-white p-6 rounded-xl min-w-[280px] shadow-lg">
          <h1 className="text-3xl font-bold tracking-widest text-white mb-6">
            INVOICE
          </h1>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between items-center pb-2 border-b border-slate-700">
              <span className="text-slate-400 uppercase text-[10px] font-bold tracking-wider">Invoice No</span>
              <span className="font-mono font-bold text-base">{invoiceNumber || "INV-001"}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400 uppercase text-[10px] font-bold tracking-wider">Issue Date</span>
              <span className="font-medium">{formatDate(invoiceDate)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400 uppercase text-[10px] font-bold tracking-wider">Due Date</span>
              <span className="font-medium">{formatDate(dueDate)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Accent Line */}
      <div className="h-1 w-full" style={{ backgroundColor: accent }}></div>

      <div className="p-10 md:p-12 flex-1 flex flex-col">
        {/* Bill To */}
        <div className="mb-12">
          <p className="text-[11px] font-black text-gray-400 uppercase tracking-[0.2em] mb-3">Billed To</p>
          <div className="border-l-4 pl-4" style={{ borderColor: accent }}>
            <p className="text-lg font-bold text-gray-900">{clientName || "Client Name"}</p>
            <p className="text-sm text-gray-600 mt-1 whitespace-pre-line">{clientAddress || "Client Address"}</p>
            <p className="text-sm text-gray-600">{clientCity || "Client City"}</p>
          </div>
        </div>

        {/* Table */}
        <div className="mb-10">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-100 text-slate-900 border-y-2 border-slate-900">
                <th className="text-left py-3 pl-4 text-xs uppercase tracking-wider font-bold">Description</th>
                <th className="text-right py-3 text-xs uppercase tracking-wider font-bold w-20">Qty</th>
                <th className="text-right py-3 text-xs uppercase tracking-wider font-bold w-32">Rate</th>
                <th className="text-right py-3 pr-4 text-xs uppercase tracking-wider font-bold w-32">Amount</th>
              </tr>
            </thead>
            <tbody>
              <TableRows items={items} currency={currency} borderClass="border-b border-gray-200" />
            </tbody>
          </table>
        </div>

        {/* Total Section */}
        <div className="flex justify-end mb-12">
          <div className="w-full sm:w-80">
            <div className="flex justify-between py-2 text-sm text-gray-600 border-b border-gray-200">
              <span className="font-medium">Subtotal</span>
              <span>{formatMoney(total, currency)}</span>
            </div>
            <div className="flex justify-between items-center bg-slate-900 text-white p-4 mt-2 rounded-lg">
              <span className="text-sm font-bold uppercase tracking-wider">Total Due</span>
              <span className="text-2xl font-black">{formatMoney(total, currency)}</span>
            </div>
          </div>
        </div>

        {/* Footer Details */}
        <div className="mt-auto pt-8 border-t border-gray-200 grid grid-cols-2 gap-8">
          <div>
            <PaymentDetailsBlock bankName={company.bankName} bankAccount={company.bankAccount} />
          </div>
          <div className="text-right">
            <p className="text-sm font-bold text-gray-900">Thank you for your business.</p>
            <p className="text-xs text-gray-500 mt-1 max-w-[250px] ml-auto leading-relaxed">{company.paymentTerms}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function CreativeTemplate(props: InvoiceDocProps) {
  const { company, isPro, clientName, clientAddress, clientCity, invoiceNumber, invoiceDate, dueDate, currency, items, total } = props;

  return (
    <div className="flex min-h-full font-sans text-gray-900 bg-white">
      {/* Vibrant Left Sidebar */}
      <div className="w-4 md:w-8 shrink-0 bg-gradient-to-b from-blue-600 via-purple-600 to-fuchsia-500" />

      <div className="flex-1 p-8 md:p-12 flex flex-col min-w-0">
        {/* Header */}
        <div className="flex justify-between items-start mb-12">
          <div>
            <h1 className="text-5xl md:text-6xl font-black tracking-tighter gradient-text leading-none">
              INVOICE
            </h1>
            <p className="text-sm font-bold text-gray-400 mt-4 tracking-widest uppercase">
              #{invoiceNumber || "INV-001"}
            </p>
          </div>
          <div className="text-right">
            {company.logo && isPro && (
              <img
                src={company.logo}
                alt={company.name}
                className="h-16 max-w-[180px] object-contain mb-4 ml-auto"
              />
            )}
            <h2 className="font-extrabold text-xl text-gray-900">{company.name}</h2>
            <p className="text-sm text-gray-500 mt-1 whitespace-pre-line max-w-[200px] ml-auto">
              {company.address}
            </p>
            <div className="mt-2 text-sm text-gray-500 space-y-1">
              {company.email && <p>{company.email}</p>}
              {company.phone && <p>{company.phone}</p>}
            </div>
          </div>
        </div>

        {/* Client & Meta Details in Boxes */}
        <div className="grid grid-cols-2 gap-6 mb-12">
          <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100">
            <p className="text-[10px] font-black text-blue-600 uppercase tracking-[0.2em] mb-2">Prepared For</p>
            <p className="font-bold text-lg text-gray-900">{clientName || "Client Name"}</p>
            <p className="text-sm text-gray-600 mt-1 whitespace-pre-line">{clientAddress || "Client Address"}</p>
            <p className="text-sm text-gray-600">{clientCity || "Client City"}</p>
          </div>

          <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 flex flex-col justify-center space-y-4">
            <div>
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-1">Issue Date</p>
              <p className="font-bold text-gray-900">{formatDate(invoiceDate)}</p>
            </div>
            <div>
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-1">Due Date</p>
              <p className="font-bold text-gray-900">{formatDate(dueDate)}</p>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="mb-10">
          <table className="w-full">
            <thead>
              <tr className="bg-gradient-to-r from-blue-600 to-purple-600 text-white">
                <th className="text-left py-4 pl-4 rounded-tl-xl text-[11px] uppercase tracking-[0.15em] font-bold">Description</th>
                <th className="text-right py-4 text-[11px] uppercase tracking-[0.15em] font-bold w-20">Qty</th>
                <th className="text-right py-4 text-[11px] uppercase tracking-[0.15em] font-bold w-32">Rate</th>
                <th className="text-right py-4 pr-4 rounded-tr-xl text-[11px] uppercase tracking-[0.15em] font-bold w-32">Amount</th>
              </tr>
            </thead>
            <tbody>
              <TableRows items={items} currency={currency} borderClass="border-b border-slate-100" />
            </tbody>
          </table>
        </div>

        {/* Total Section */}
        <div className="flex justify-end mb-12">
          <div className="w-full sm:w-80">
            <div className="flex justify-between py-2 text-sm text-gray-500 mb-2">
              <span>Subtotal</span>
              <span>{formatMoney(total, currency)}</span>
            </div>
            <div className="flex justify-between items-center bg-gradient-to-r from-blue-600 to-purple-600 text-white p-5 rounded-2xl shadow-lg shadow-blue-500/20">
              <span className="text-sm font-bold uppercase tracking-wider">Total</span>
              <span className="text-2xl font-black">{formatMoney(total, currency)}</span>
            </div>
          </div>
        </div>

        {/* Footer Details */}
        <div className="mt-auto pt-8 border-t border-slate-100 flex flex-col sm:flex-row justify-between items-end gap-6">
          <div className="max-w-xs">
            <PaymentDetailsBlock bankName={company.bankName} bankAccount={company.bankAccount} />
          </div>
          <div className="text-right">
            <p className="text-sm font-bold text-gray-900">Thank you for your business!</p>
            <p className="text-xs text-gray-500 mt-1 max-w-[250px] ml-auto">{company.paymentTerms}</p>
          </div>
        </div>

      </div>
    </div>
  );
}

function ElegantTemplate(props: InvoiceDocProps) {
  const { company, isPro, clientName, clientAddress, clientCity, invoiceNumber, invoiceDate, dueDate, currency, items, total } = props;

  return (
    <div className="flex flex-col min-h-full font-serif text-slate-900 bg-white">
      
      <div className="p-12 md:p-16 flex-1 flex flex-col">
        {/* Centered Elegant Header */}
        <div className="flex flex-col items-center text-center mb-16">
          {company.logo && isPro && (
            <img
              src={company.logo}
              alt={company.name}
              className="h-16 max-w-[200px] object-contain mb-6 grayscale opacity-90"
            />
          )}
          <h1 className="text-4xl md:text-5xl tracking-[0.25em] text-slate-800 uppercase font-light">
            Invoice
          </h1>
          <div className="w-16 h-px bg-slate-800 my-6"></div>
          <h2 className="text-xl tracking-widest text-slate-600 uppercase">{company.name}</h2>
          <p className="text-sm text-slate-500 mt-2 tracking-wide whitespace-pre-line">
            {company.address}
          </p>
          <div className="flex gap-4 mt-2 text-sm text-slate-500 tracking-wide">
            {company.email && <span>{company.email}</span>}
            {company.email && company.phone && <span>•</span>}
            {company.phone && <span>{company.phone}</span>}
          </div>
        </div>

        {/* Meta Details */}
        <div className="flex justify-between items-end mb-12 border-b border-slate-200 pb-8">
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-3">Billed To</p>
            <p className="text-lg font-medium text-slate-800">{clientName || "Client Name"}</p>
            <p className="text-sm text-slate-500 mt-1 whitespace-pre-line tracking-wide">{clientAddress || "Client Address"}</p>
            <p className="text-sm text-slate-500 tracking-wide">{clientCity || "Client City"}</p>
          </div>
          <div className="text-right text-sm space-y-2 tracking-widest">
            <div>
              <span className="text-slate-400 text-[10px] uppercase block mb-1">Reference</span>
              <span className="font-medium text-slate-800">{invoiceNumber || "INV-001"}</span>
            </div>
            <div>
              <span className="text-slate-400 text-[10px] uppercase block mb-1">Date</span>
              <span className="font-medium text-slate-800">{formatDate(invoiceDate)}</span>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="mb-12">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-800">
                <th className="text-left py-4 text-xs uppercase tracking-[0.15em] font-semibold text-slate-800">Description</th>
                <th className="text-right py-4 text-xs uppercase tracking-[0.15em] font-semibold text-slate-800 w-20">Qty</th>
                <th className="text-right py-4 text-xs uppercase tracking-[0.15em] font-semibold text-slate-800 w-32">Rate</th>
                <th className="text-right py-4 text-xs uppercase tracking-[0.15em] font-semibold text-slate-800 w-32">Amount</th>
              </tr>
            </thead>
            <tbody>
              <TableRows items={items} currency={currency} borderClass="border-b border-slate-100" />
            </tbody>
          </table>
        </div>

        {/* Total Section */}
        <div className="flex justify-end mb-16">
          <div className="w-72">
            <div className="flex justify-between py-2 text-sm text-slate-500 tracking-wide mb-2">
              <span>Subtotal</span>
              <span>{formatMoney(total, currency)}</span>
            </div>
            <div className="flex justify-between items-center py-4 border-t border-slate-800">
              <span className="text-sm font-semibold uppercase tracking-[0.15em] text-slate-800">Total Due</span>
              <span className="text-xl font-medium tracking-wide text-slate-900">{formatMoney(total, currency)}</span>
            </div>
          </div>
        </div>

        {/* Footer Details */}
        <div className="mt-auto pt-8 border-t border-slate-200">
          <div className="flex justify-between items-start">
            <div className="max-w-xs">
              <PaymentDetailsBlock bankName={company.bankName} bankAccount={company.bankAccount} />
            </div>
            <div className="text-right max-w-xs">
              <p className="text-xs uppercase tracking-widest text-slate-800 mb-2">Notes</p>
              <p className="text-xs text-slate-500 leading-relaxed tracking-wide">{company.paymentTerms}</p>
            </div>
          </div>
        </div>


      </div>
    </div>
  );
}