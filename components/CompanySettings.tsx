"use client";

import { useRef, useState } from "react";
import { Settings, Crown, Lock, Upload, X, Wrench, Trash2, ArrowRight } from "lucide-react";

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

  // අලුත් සර්විස් එකක් ඇතුලත් කරන්න අවශ්‍ය State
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
      className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-200 sticky top-0 bg-white z-10">
          <div className="flex items-center gap-3">
            <h2 className="flex items-center text-xl font-semibold text-gray-900">
              <Settings className="w-5 h-5 mr-2 text-gray-500" />
              Company Settings
            </h2>
            {isPro ? (
              <span className="flex items-center text-xs px-2 py-1 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-full font-semibold">
                <Crown className="w-3 h-3 mr-1" /> PRO
              </span>
            ) : (
              <span className="text-xs px-2 py-1 bg-gray-200 text-gray-700 rounded-full font-medium">
                Free Plan
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-700 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          {/* Logo Upload */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <label className="block text-sm font-medium text-gray-700">
                Company Logo
              </label>
              {!isPro && (
                <span className="flex items-center text-xs px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full font-semibold">
                  <Crown className="w-3 h-3 mr-1" /> PRO
                </span>
              )}
            </div>
            <div className="flex items-center gap-4">
              <div className="w-24 h-24 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center bg-gray-50 overflow-hidden relative">
                {form.logo ? (
                  <img
                    src={form.logo}
                    alt="Logo preview"
                    className={`max-w-full max-h-full object-contain ${
                      !isPro ? "opacity-40" : ""
                    }`}
                  />
                ) : (
                  <span className="text-xs text-gray-400 text-center px-2">
                    No logo
                  </span>
                )}
                {!isPro && (
                  <div className="absolute inset-0 flex items-center justify-center bg-gray-50/50 rounded-lg backdrop-blur-[1px]">
                    <Lock className="w-6 h-6 text-gray-500" />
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
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={!isPro}
                  className="flex items-center px-4 py-2 bg-gray-100 text-gray-800 rounded-lg hover:bg-gray-200 font-medium text-sm disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-gray-100 transition-colors"
                >
                  {isPro ? (
                    <><Upload className="w-4 h-4 mr-2" /> Upload Logo</>
                  ) : (
                    <><Lock className="w-4 h-4 mr-2" /> Upgrade to Upload</>
                  )}
                </button>
                {form.logo && isPro && (
                  <button
                    type="button"
                    onClick={removeLogo}
                    className="flex items-center px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg font-medium text-sm transition-colors"
                  >
                    <X className="w-4 h-4 mr-2" /> Remove
                  </button>
                )}
              </div>
            </div>
            {logoError && (
              <p className="text-red-600 text-sm mt-2">{logoError}</p>
            )}
            <p className="text-xs text-gray-500 mt-2">
              {isPro
                ? "Max 1 MB · PNG, JPG, or SVG"
                : "Upgrade to Pro to add your company logo"}
            </p>
          </div>

          {/* Company Name + Brand Color */}
          <div className="grid grid-cols-3 gap-4">
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Company Name
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => update("name", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <label className="block text-sm font-medium text-gray-700">
                  Brand Color
                </label>
                {!isPro && (
                  <span className="text-xs px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full font-semibold">
                    ⭐ PRO
                  </span>
                )}
              </div>
              <div className="relative">
                <input
                  type="color"
                  value={form.brandColor}
                  onChange={(e) => update("brandColor", e.target.value)}
                  disabled={!isPro}
                  className="w-full h-10 border border-gray-300 rounded-lg cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                />
                {!isPro && (
                  <div className="absolute inset-0 flex items-center justify-center bg-gray-100/80 rounded-lg backdrop-blur-[1px]">
                    <Lock className="w-5 h-5 text-gray-500" />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Address */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Address
            </label>
            <textarea
              value={form.address}
              onChange={(e) => update("address", e.target.value)}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Email + Phone */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => update("email", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Phone
              </label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => update("phone", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Bank Details */}
          <div className="pt-4 border-t border-gray-200">
            <p className="text-sm font-semibold text-gray-800 mb-3">
              Bank Details (Optional)
            </p>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Bank Name
                </label>
                <input
                  type="text"
                  value={form.bankName}
                  onChange={(e) => update("bankName", e.target.value)}
                  placeholder="e.g. Commercial Bank"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Account Number
                </label>
                <input
                  type="text"
                  value={form.bankAccount}
                  onChange={(e) => update("bankAccount", e.target.value)}
                  placeholder="e.g. 1234567890"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

                    {/* Services Section */}
          <div className="pt-4 border-t border-gray-200">
            <p className="flex items-center text-sm font-semibold text-gray-800 mb-3">
              <Wrench className="w-4 h-4 mr-2 text-gray-500" />
              Saved Services (Optional)
            </p>
            
            {/* List of saved services */}
            {services.length > 0 ? (
              <div className="space-y-2 mb-4 max-h-40 overflow-y-auto pr-1">
                {services.map((service) => (
                  <div key={service.id} className="flex justify-between items-center p-2 bg-gray-50 border border-gray-200 rounded-lg">
                    <span className="text-sm font-medium text-gray-700">{service.name}</span>
                    <div className="flex items-center gap-3">
                      <span className="text-sm text-gray-600">${service.rate.toFixed(2)}</span>
                      <button
                        type="button"
                        onClick={() => onDeleteService(service.id)}
                        className="text-red-500 hover:text-red-700 p-1 transition-colors"
                        title="Delete Service"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-gray-500 mb-4">No services saved yet. Add one below to speed up invoicing.</p>
            )}

            {/* Add new service form */}
            <div className="flex gap-2 items-end">
              <div className="flex-1">
                <label className="block text-xs font-medium text-gray-600 mb-1">Service Name</label>
                <input
                  type="text"
                  value={newServiceName}
                  onChange={(e) => setNewServiceName(e.target.value)}
                  placeholder="e.g. Web Design"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="w-24">
                <label className="block text-xs font-medium text-gray-600 mb-1">Rate ($)</label>
                <input
                  type="number"
                  value={newServiceRate}
                  onChange={(e) => setNewServiceRate(e.target.value)}
                  placeholder="0.00"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <button
                type="button"
                onClick={handleAddNewService}
                disabled={isAddingService || !newServiceName || !newServiceRate}
                className="px-4 py-2 bg-gray-800 text-white rounded-lg font-medium text-sm hover:bg-gray-900 disabled:opacity-50 transition-colors"
              >
                {isAddingService ? "..." : "+ Add"}
              </button>
            </div>
          </div>

          {/* Payment Terms */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Payment Terms
            </label>
            <input
              type="text"
              value={form.paymentTerms}
              onChange={(e) => update("paymentTerms", e.target.value)}
              placeholder="e.g. Payment due within 14 days"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Upgrade CTA for Free users */}
          {!isPro && (
            <div className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-lg">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="flex items-center text-sm font-semibold text-gray-900">
                    <Crown className="w-4 h-4 mr-2 text-purple-600" />
                    Unlock Pro features
                  </p>
                  <p className="text-xs text-gray-600 mt-1">
                    Logo upload · Custom brand colors · Unlimited invoices
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onUpgrade();
                  }}
                  className="flex items-center px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all text-sm whitespace-nowrap group"
                >
                  Upgrade
                  <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-2 p-6 border-t border-gray-200 sticky bottom-0 bg-white">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg font-medium"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
          >
            Save Settings
          </button>
        </div>
      </div>
    </div>
  );
}