"use client";

import { useRef, useState } from "react";
import { Settings, Crown, Lock, Upload, X, Wrench, Trash2, ArrowRight, Save } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

export type CompanyInfo = {
  name: string;
  address: string;
  email: string;
  phone: string;
  brandColor: string;
  bankName: string;
  bankAccount: string;
  paymentTerms: string;
  logo: string;
  plan: "free" | "pro";
};

type Service = { id: string; name: string; rate: number };

type Props = {
  company: CompanyInfo;
  onSave: (company: CompanyInfo) => void;
  onClose: () => void;
  onUpgrade: () => void;
  services: Service[];
  onAddService: (name: string, rate: number) => Promise<void>;
  onDeleteService: (id: string) => Promise<void>;
};

const MAX_LOGO_SIZE = 1 * 1024 * 1024; // 1 MB

export default function CompanySettings({
  company,
  onSave,
  onClose,
  onUpgrade,
  services,
  onAddService,
  onDeleteService,
}: Props) {
  const [form, setForm] = useState<CompanyInfo>(company);
  const [logoError, setLogoError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [newServiceName, setNewServiceName] = useState("");
  const [newServiceRate, setNewServiceRate] = useState("");
  const [isAddingService, setIsAddingService] = useState(false);

  const handleAddNewService = async () => {
    if (!newServiceName || !newServiceRate) return;
    setIsAddingService(true);
    await onAddService(newServiceName, parseFloat(newServiceRate));
    setNewServiceName("");
    setNewServiceRate("");
    setIsAddingService(false);
  };

  const isPro = form.plan === "pro";

  const update = (field: keyof CompanyInfo, value: string) => {
    setForm({ ...form, [field]: value });
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLogoError("");
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_LOGO_SIZE) {
      setLogoError("Logo file must be under 1 MB");
      return;
    }

    if (!file.type.startsWith("image/")) {
      setLogoError("Please select an image file (PNG, JPG, SVG)");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      setForm((prev) => ({ ...prev, logo: dataUrl }));
    };
    reader.onerror = () => {
      setLogoError("Failed to read the file");
    };
    reader.readAsDataURL(file);
  };

  const removeLogo = () => {
    setForm((prev) => ({ ...prev, logo: "" }));
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSave = () => {
    onSave(form);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-slate-800 bg-slate-900/95 sticky top-0 z-10 rounded-t-2xl">
          <div className="flex items-center gap-3">
            <h2 className="flex items-center text-xl font-semibold text-white">
              <Settings className="w-5 h-5 mr-2 text-slate-400" />
              Company Settings
            </h2>
            {isPro ? (
              <span className="flex items-center text-xs px-2.5 py-1 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-full font-semibold">
                <Crown className="w-3 h-3 mr-1" /> PRO
              </span>
            ) : (
              <span className="text-xs px-2.5 py-1 bg-white/5 text-slate-300 border border-white/10 rounded-full font-medium">
                Free Plan
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Body - Scrollable */}
        <div className="p-6 space-y-6 overflow-y-auto flex-1">
          {/* Logo Upload */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Label className="text-slate-300">Company Logo</Label>
              {!isPro && (
                <span className="flex items-center text-[10px] px-2 py-0.5 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-full font-semibold">
                  <Crown className="w-3 h-3 mr-1" /> PRO
                </span>
              )}
            </div>
            <div className="flex items-center gap-4">
              <div className="w-24 h-24 border-2 border-dashed border-slate-700 rounded-xl flex items-center justify-center bg-slate-800/50 overflow-hidden relative">
                {form.logo ? (
                  <img
                    src={form.logo}
                    alt="Logo preview"
                    className={`max-w-full max-h-full object-contain ${
                      !isPro ? "opacity-40" : ""
                    }`}
                  />
                ) : (
                  <span className="text-xs text-slate-500 text-center px-2">
                    No logo
                  </span>
                )}
                {!isPro && (
                  <div className="absolute inset-0 flex items-center justify-center bg-slate-900/40 rounded-xl backdrop-blur-[1px]">
                    <Lock className="w-6 h-6 text-slate-300" />
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  className="hidden"
                  disabled={!isPro}
                />
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={!isPro}
                  className="bg-slate-800 text-slate-200 hover:bg-slate-700"
                >
                  {isPro ? (
                    <><Upload className="w-4 h-4 mr-2" /> Upload Logo</>
                  ) : (
                    <><Lock className="w-4 h-4 mr-2" /> Upgrade</>
                  )}
                </Button>
                {form.logo && isPro && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={removeLogo}
                    className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
                  >
                    <X className="w-4 h-4 mr-2" /> Remove
                  </Button>
                )}
              </div>
            </div>
            {logoError && (
              <p className="text-red-400 text-xs mt-2">{logoError}</p>
            )}
            <p className="text-xs text-slate-500 mt-2">
              {isPro
                ? "Max 1 MB · PNG, JPG, or SVG"
                : "Upgrade to Pro to add your company logo"}
            </p>
          </div>

          {/* Company Name + Brand Color */}
          <div className="grid grid-cols-3 gap-4">
            <div className="col-span-2 space-y-2">
              <Label htmlFor="companyName" className="text-slate-300">Company Name</Label>
              <Input
                id="companyName"
                type="text"
                value={form.name}
                onChange={(e) => update("name", e.target.value)}
                className="bg-slate-800/50 border-slate-700 text-white focus-visible:ring-blue-500"
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2 mb-1.5">
                <Label className="text-slate-300">Brand Color</Label>
                {!isPro && (
                  <span className="flex items-center text-[10px] px-2 py-0.5 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-full font-semibold">
                    <Crown className="w-3 h-3 mr-1" /> PRO
                  </span>
                )}
              </div>
              <div className="relative">
                <input
                  type="color"
                  value={form.brandColor}
                  onChange={(e) => update("brandColor", e.target.value)}
                  disabled={!isPro}
                  className="w-full h-10 border border-slate-700 bg-slate-800/50 rounded-lg cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed p-1"
                />
                {!isPro && (
                  <div className="absolute inset-0 flex items-center justify-center bg-slate-900/50 rounded-lg backdrop-blur-[1px]">
                    <Lock className="w-4 h-4 text-slate-300" />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Address */}
          <div className="space-y-2">
            <Label htmlFor="address" className="text-slate-300">Address</Label>
            <Textarea
              id="address"
              value={form.address}
              onChange={(e) => update("address", e.target.value)}
              rows={3}
              className="bg-slate-800/50 border-slate-700 text-white focus-visible:ring-blue-500 resize-none"
            />
          </div>

          {/* Email + Phone */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-slate-300">Email</Label>
              <Input
                id="email"
                type="email"
                value={form.email}
                onChange={(e) => update("email", e.target.value)}
                className="bg-slate-800/50 border-slate-700 text-white focus-visible:ring-blue-500"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone" className="text-slate-300">Phone</Label>
              <Input
                id="phone"
                type="text"
                value={form.phone}
                onChange={(e) => update("phone", e.target.value)}
                className="bg-slate-800/50 border-slate-700 text-white focus-visible:ring-blue-500"
              />
            </div>
          </div>

          {/* Bank Details */}
          <div className="pt-4 border-t border-slate-800">
            <p className="text-sm font-semibold text-slate-300 mb-3">
              Bank Details (Optional)
            </p>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="bankName" className="text-slate-300">Bank Name</Label>
                <Input
                  id="bankName"
                  type="text"
                  value={form.bankName}
                  onChange={(e) => update("bankName", e.target.value)}
                  placeholder="e.g. Commercial Bank"
                  className="bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500 focus-visible:ring-blue-500"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="bankAccount" className="text-slate-300">Account Number</Label>
                <Input
                  id="bankAccount"
                  type="text"
                  value={form.bankAccount}
                  onChange={(e) => update("bankAccount", e.target.value)}
                  placeholder="e.g. 1234567890"
                  className="bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500 focus-visible:ring-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Services Section */}
          <div className="pt-4 border-t border-slate-800">
            <p className="flex items-center text-sm font-semibold text-slate-300 mb-3">
              <Wrench className="w-4 h-4 mr-2 text-slate-400" />
              Saved Services (Optional)
            </p>
            
            {/* List of saved services */}
            {services.length > 0 ? (
              <div className="space-y-2 mb-4 max-h-40 overflow-y-auto pr-1">
                {services.map((service) => (
                  <div key={service.id} className="flex justify-between items-center p-3 bg-slate-800/50 border border-slate-800 rounded-lg">
                    <span className="text-sm font-medium text-slate-200">{service.name}</span>
                    <div className="flex items-center gap-3">
                      <span className="text-sm text-slate-400">${service.rate.toFixed(2)}</span>
                      <button
                        type="button"
                        onClick={() => onDeleteService(service.id)}
                        className="text-slate-500 hover:text-red-400 transition-colors p-1"
                        title="Delete Service"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500 mb-4">No services saved yet. Add one below to speed up invoicing.</p>
            )}

            {/* Add new service form */}
            <div className="flex gap-3 items-end">
              <div className="flex-1 space-y-2">
                <Label className="text-slate-300 text-xs">Service Name</Label>
                <Input
                  type="text"
                  value={newServiceName}
                  onChange={(e) => setNewServiceName(e.target.value)}
                  placeholder="e.g. Web Design"
                  className="bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500 h-10 focus-visible:ring-blue-500"
                />
              </div>
              <div className="w-28 space-y-2">
                <Label className="text-slate-300 text-xs">Rate ($)</Label>
                <Input
                  type="number"
                  value={newServiceRate}
                  onChange={(e) => setNewServiceRate(e.target.value)}
                  placeholder="0.00"
                  className="bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500 h-10 focus-visible:ring-blue-500"
                />
              </div>
              <Button
                type="button"
                onClick={handleAddNewService}
                disabled={isAddingService || !newServiceName || !newServiceRate}
                className="h-10 bg-slate-800 text-slate-200 hover:bg-slate-700"
              >
                {isAddingService ? "..." : "Add"}
              </Button>
            </div>
          </div>

          {/* Payment Terms */}
          <div className="space-y-2">
            <Label htmlFor="paymentTerms" className="text-slate-300">Payment Terms</Label>
            <Input
              id="paymentTerms"
              type="text"
              value={form.paymentTerms}
              onChange={(e) => update("paymentTerms", e.target.value)}
              placeholder="e.g. Payment due within 14 days"
              className="bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500 focus-visible:ring-blue-500"
            />
          </div>

          {/* Upgrade CTA for Free users */}
          {!isPro && (
            <div className="p-4 bg-slate-800/50 border border-slate-700 rounded-xl mt-6">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="flex items-center text-sm font-semibold text-white">
                    <Crown className="w-4 h-4 mr-2 text-purple-400" /> Unlock Pro features
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    Logo upload · Custom brand colors · Unlimited invoices
                  </p>
                </div>
                <Button
                  type="button"
                  onClick={() => {
                    onClose();
                    onUpgrade();
                  }}
                  className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white whitespace-nowrap group"
                >
                  Upgrade
                  <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 p-6 border-t border-slate-800 bg-slate-900/95 sticky bottom-0 rounded-b-2xl">
          <Button
            variant="outline"
            onClick={onClose}
            className="border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            className="bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-600/20"
          >
            <Save className="w-4 h-4 mr-2" /> Save Settings
          </Button>
        </div>
      </div>
    </div>
  );
}