// "use client";

// import { useState } from "react";
// import {
//   Settings,
//   Store,
//   Bell,
//   ShieldCheck,
//   Palette,
//   ShoppingBag,
//   Save,
//   RotateCcw,
//   Check,
//   Upload,
//   Mail,
//   Phone,
//   MapPin,
//   Globe,
//   Lock,
//   Eye,
//   EyeOff,
//   Clock,
//   CreditCard,
//   Truck,
//   AlertCircle,
// } from "lucide-react";

// const defaultSettings = {
//   store: {
//     name: "VELOR OUTFITS",
//     email: "support@veloroutfits.com",
//     phone: "+880 1700-000000",
//     address: "Dhaka, Bangladesh",
//     description:
//       "Premium fashion essentials designed for modern everyday style.",
//     website: "https://veloroutfits.com",
//   },

//   general: {
//     currency: "BDT",
//     timezone: "Asia/Dhaka",
//     language: "English",
//     dateFormat: "DD MMM YYYY",
//   },

//   orders: {
//     orderPrefix: "VO",
//     autoConfirm: false,
//     allowCancellation: true,
//     cancellationHours: "24",
//     lowStockThreshold: "5",
//     enableGuestCheckout: true,
//   },

//   notifications: {
//     newOrder: true,
//     orderCancelled: true,
//     lowStock: true,
//     newCustomer: false,
//     emailNotifications: true,
//     pushNotifications: false,
//   },

//   security: {
//     twoFactor: false,
//     loginAlerts: true,
//     sessionTimeout: "30",
//   },

//   appearance: {
//     theme: "light",
//     compactMode: false,
//     showSidebarLabels: true,
//   },
// };

// const sections = [
//   {
//     id: "store",
//     label: "Store Information",
//     description: "Your store details and contact information",
//     icon: Store,
//   },
//   {
//     id: "general",
//     label: "General Settings",
//     description: "Language, currency and regional preferences",
//     icon: Settings,
//   },
//   {
//     id: "orders",
//     label: "Order Settings",
//     description: "Configure order processing preferences",
//     icon: ShoppingBag,
//   },
//   {
//     id: "notifications",
//     label: "Notifications",
//     description: "Manage alerts and notification preferences",
//     icon: Bell,
//   },
//   {
//     id: "security",
//     label: "Security",
//     description: "Account security and session settings",
//     icon: ShieldCheck,
//   },
//   {
//     id: "appearance",
//     label: "Appearance",
//     description: "Customize your dashboard experience",
//     icon: Palette,
//   },
// ];

// function SettingsSectionHeader({ title, description }) {
//   return (
//     <div className="mb-6">
//       <h2 className="text-lg font-semibold text-[#242424]">{title}</h2>
//       <p className="mt-1 text-sm text-gray-500">{description}</p>
//     </div>
//   );
// }

// function FormField({
//   label,
//   description,
//   children,
// }) {
//   return (
//     <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_1.5fr] sm:gap-6">
//       <div>
//         <label className="text-sm font-medium text-gray-700">{label}</label>
//         {description && (
//           <p className="mt-1 text-xs leading-5 text-gray-400">{description}</p>
//         )}
//       </div>

//       <div>{children}</div>
//     </div>
//   );
// }

// function TextInput({
//   value,
//   onChange,
//   placeholder,
//   type = "text",
// }) {
//   return (
//     <input
//       type={type}
//       value={value}
//       onChange={onChange}
//       placeholder={placeholder}
//       className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-gray-700 outline-none transition focus:border-gray-400 focus:ring-2 focus:ring-gray-100"
//     />
//   );
// }

// function SelectInput({ value, onChange, children }) {
//   return (
//     <select
//       value={value}
//       onChange={onChange}
//       className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-gray-700 outline-none transition focus:border-gray-400"
//     >
//       {children}
//     </select>
//   );
// }

// function Toggle({ checked, onChange }) {
//   return (
//     <button
//       type="button"
//       onClick={() => onChange(!checked)}
//       className={`relative h-6 w-11 rounded-full transition ${
//         checked ? "bg-[#242424]" : "bg-gray-300"
//       }`}
//       aria-checked={checked}
//       role="switch"
//     >
//       <span
//         className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow transition ${
//           checked ? "left-6" : "left-1"
//         }`}
//       />
//     </button>
//   );
// }

// function ToggleSetting({
//   title,
//   description,
//   checked,
//   onChange,
// }) {
//   return (
//     <div className="flex items-center justify-between gap-4 py-4">
//       <div>
//         <h3 className="text-sm font-medium text-gray-800">{title}</h3>
//         {description && (
//           <p className="mt-1 text-xs leading-5 text-gray-400">
//             {description}
//           </p>
//         )}
//       </div>

//       <Toggle checked={checked} onChange={onChange} />
//     </div>
//   );
// }

// function SectionCard({ children }) {
//   return (
//     <div className="rounded-2xl border border-[#EAE8E3] bg-white p-5 sm:p-6">
//       {children}
//     </div>
//   );
// }

// export default function AdminSettingsPage() {
//   const [settings, setSettings] = useState(defaultSettings);
//   const [activeSection, setActiveSection] = useState("store");
//   const [saved, setSaved] = useState(false);
//   const [showPassword, setShowPassword] = useState(false);

//   function updateSetting(section, key, value) {
//     setSettings((previous) => ({
//       ...previous,
//       [section]: {
//         ...previous[section],
//         [key]: value,
//       },
//     }));

//     setSaved(false);
//   }

//   function saveSettings() {
//     // Frontend demo: settings are currently saved in React state only.
//     setSaved(true);

//     window.setTimeout(() => {
//       setSaved(false);
//     }, 3000);
//   }

//   function resetSettings() {
//     const confirmed = window.confirm(
//       "Are you sure you want to reset all settings to their default values?"
//     );

//     if (!confirmed) return;

//     setSettings(defaultSettings);
//     setSaved(false);
//   }

//   const activeSectionInfo = sections.find(
//     (section) => section.id === activeSection
//   );

//   return (
//     <div className="space-y-6 pb-10">
//       {/* Page Heading */}
//       <div>
//         <h1 className="text-2xl font-semibold tracking-tight text-[#242424]">
//           Settings
//         </h1>

//         <p className="mt-1 text-sm text-gray-500">
//           Manage your store, preferences and dashboard configuration.
//         </p>
//       </div>

//       {/* Settings Layout */}
//       <div className="grid grid-cols-1 gap-5 lg:grid-cols-[240px_1fr]">
//         {/* Settings Navigation */}
//         <div className="h-fit rounded-2xl border border-[#EAE8E3] bg-white p-3">
//           <p className="px-3 pb-3 pt-2 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
//             Settings Menu
//           </p>

//           <div className="space-y-1">
//             {sections.map((section) => {
//               const Icon = section.icon;
//               const active = activeSection === section.id;

//               return (
//                 <button
//                   key={section.id}
//                   onClick={() => setActiveSection(section.id)}
//                   className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition ${
//                     active
//                       ? "bg-[#242424] text-white"
//                       : "text-gray-600 hover:bg-gray-50"
//                   }`}
//                 >
//                   <Icon
//                     size={18}
//                     className={active ? "text-white" : "text-gray-400"}
//                   />

//                   <div className="min-w-0">
//                     <p className="text-sm font-medium">{section.label}</p>
//                     <p
//                       className={`mt-0.5 text-[10px] ${
//                         active ? "text-gray-300" : "text-gray-400"
//                       }`}
//                     >
//                       {section.description}
//                     </p>
//                   </div>
//                 </button>
//               );
//             })}
//           </div>
//         </div>

//         {/* Settings Content */}
//         <div className="min-w-0 space-y-5">
//           {/* Store Information */}
//           {activeSection === "store" && (
//             <SectionCard>
//               <SettingsSectionHeader
//                 title="Store Information"
//                 description="Manage your store identity and public contact information."
//               />

//               <div className="space-y-5">
//                 {/* Store Brand */}
//                 <div className="flex flex-col gap-4 rounded-xl bg-[#FAFAF9] p-4 sm:flex-row sm:items-center">
//                   <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-[#242424] text-sm font-bold tracking-w-[0.2em] text-white">
//                     VO
//                   </div>

//                   <div>
//                     <h3 className="text-sm font-medium text-gray-800">
//                       Store Brand
//                     </h3>
//                     <p className="mt-1 text-xs text-gray-400">
//                       Your store branding is displayed throughout your store.
//                     </p>

//                     <button
//                       type="button"
//                       className="mt-3 inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-gray-600 transition hover:bg-gray-50"
//                     >
//                       <Upload size={14} />
//                       Upload Logo
//                     </button>
//                   </div>
//                 </div>

//                 <FormField label="Store Name" description="Your business name">
//                   <TextInput
//                     value={settings.store.name}
//                     onChange={(e) =>
//                       updateSetting("store", "name", e.target.value)
//                     }
//                     placeholder="Store name"
//                   />
//                 </FormField>

//                 <FormField label="Store Email" description="Customer support email">
//                   <TextInput
//                     type="email"
//                     value={settings.store.email}
//                     onChange={(e) =>
//                       updateSetting("store", "email", e.target.value)
//                     }
//                     placeholder="support@example.com"
//                   />
//                 </FormField>

//                 <FormField label="Phone Number" description="Store contact number">
//                   <TextInput
//                     value={settings.store.phone}
//                     onChange={(e) =>
//                       updateSetting("store", "phone", e.target.value)
//                     }
//                     placeholder="+880..."
//                   />
//                 </FormField>

//                 <FormField label="Website" description="Your store website URL">
//                   <TextInput
//                     value={settings.store.website}
//                     onChange={(e) =>
//                       updateSetting("store", "website", e.target.value)
//                     }
//                     placeholder="https://example.com"
//                   />
//                 </FormField>

//                 <FormField label="Store Address" description="Business address">
//                   <TextInput
//                     value={settings.store.address}
//                     onChange={(e) =>
//                       updateSetting("store", "address", e.target.value)
//                     }
//                     placeholder="City, Country"
//                   />
//                 </FormField>

//                 <FormField label="Description" description="Short store description">
//                   <textarea
//                     rows={3}
//                     value={settings.store.description}
//                     onChange={(e) =>
//                       updateSetting("store", "description", e.target.value)
//                     }
//                     className="w-full resize-none rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-700 outline-none transition focus:border-gray-400"
//                   />
//                 </FormField>
//               </div>
//             </SectionCard>
//           )}

//           {/* General Settings */}
//           {activeSection === "general" && (
//             <SectionCard>
//               <SettingsSectionHeader
//                 title="General Settings"
//                 description="Configure your regional, language and formatting preferences."
//               />

//               <div className="space-y-5">
//                 <FormField
//                   label="Currency"
//                   description="Default currency used for product prices"
//                 >
//                   <SelectInput
//                     value={settings.general.currency}
//                     onChange={(e) =>
//                       updateSetting("general", "currency", e.target.value)
//                     }
//                   >
//                     <option value="BDT">BDT — Bangladeshi Taka (৳)</option>
//                     <option value="USD">USD — US Dollar ($)</option>
//                     <option value="EUR">EUR — Euro (€)</option>
//                     <option value="GBP">GBP — British Pound (£)</option>
//                   </SelectInput>
//                 </FormField>

//                 <FormField label="Timezone" description="Store operating timezone">
//                   <SelectInput
//                     value={settings.general.timezone}
//                     onChange={(e) =>
//                       updateSetting("general", "timezone", e.target.value)
//                     }
//                   >
//                     <option value="Asia/Dhaka">Asia/Dhaka (GMT+6)</option>
//                     <option value="Asia/Kolkata">Asia/Kolkata (GMT+5:30)</option>
//                     <option value="UTC">UTC</option>
//                     <option value="Europe/London">Europe/London</option>
//                     <option value="America/New_York">America/New_York</option>
//                   </SelectInput>
//                 </FormField>

//                 <FormField label="Language" description="Dashboard display language">
//                   <SelectInput
//                     value={settings.general.language}
//                     onChange={(e) =>
//                       updateSetting("general", "language", e.target.value)
//                     }
//                   >
//                     <option value="English">English</option>
//                     <option value="Bangla">Bangla</option>
//                   </SelectInput>
//                 </FormField>

//                 <FormField label="Date Format" description="How dates appear in the dashboard">
//                   <SelectInput
//                     value={settings.general.dateFormat}
//                     onChange={(e) =>
//                       updateSetting("general", "dateFormat", e.target.value)
//                     }
//                   >
//                     <option value="DD MMM YYYY">28 Nov 2026</option>
//                     <option value="DD/MM/YYYY">28/11/2026</option>
//                     <option value="MM/DD/YYYY">11/28/2026</option>
//                     <option value="YYYY-MM-DD">2026-11-28</option>
//                   </SelectInput>
//                 </FormField>
//               </div>
//             </SectionCard>
//           )}

//           {/* Order Settings */}
//           {activeSection === "orders" && (
//             <SectionCard>
//               <SettingsSectionHeader
//                 title="Order Settings"
//                 description="Configure order handling and checkout preferences."
//               />

//               <div className="space-y-5">
//                 <FormField
//                   label="Order Prefix"
//                   description="Prefix used for order numbers"
//                 >
//                   <TextInput
//                     value={settings.orders.orderPrefix}
//                     onChange={(e) =>
//                       updateSetting("orders", "orderPrefix", e.target.value)
//                     }
//                     placeholder="VO"
//                   />
//                 </FormField>

//                 <FormField
//                   label="Cancellation Window"
//                   description="Hours during which customers may request cancellation"
//                 >
//                   <TextInput
//                     type="number"
//                     value={settings.orders.cancellationHours}
//                     onChange={(e) =>
//                       updateSetting(
//                         "orders",
//                         "cancellationHours",
//                         e.target.value
//                       )
//                     }
//                     placeholder="24"
//                   />
//                 </FormField>

//                 <FormField
//                   label="Low Stock Threshold"
//                   description="Alert when inventory reaches this amount"
//                 >
//                   <TextInput
//                     type="number"
//                     value={settings.orders.lowStockThreshold}
//                     onChange={(e) =>
//                       updateSetting(
//                         "orders",
//                         "lowStockThreshold",
//                         e.target.value
//                       )
//                     }
//                     placeholder="5"
//                   />
//                 </FormField>

//                 <div className="divide-y divide-gray-100">
//                   <ToggleSetting
//                     title="Automatically Confirm Orders"
//                     description="Automatically confirm orders after checkout"
//                     checked={settings.orders.autoConfirm}
//                     onChange={(value) =>
//                       updateSetting("orders", "autoConfirm", value)
//                     }
//                   />

//                   <ToggleSetting
//                     title="Allow Order Cancellation"
//                     description="Allow customers to request order cancellation"
//                     checked={settings.orders.allowCancellation}
//                     onChange={(value) =>
//                       updateSetting("orders", "allowCancellation", value)
//                     }
//                   />

//                   <ToggleSetting
//                     title="Guest Checkout"
//                     description="Allow customers to place orders without an account"
//                     checked={settings.orders.enableGuestCheckout}
//                     onChange={(value) =>
//                       updateSetting("orders", "enableGuestCheckout", value)
//                     }
//                   />
//                 </div>
//               </div>
//             </SectionCard>
//           )}

//           {/* Notifications */}
//           {activeSection === "notifications" && (
//             <SectionCard>
//               <SettingsSectionHeader
//                 title="Notification Settings"
//                 description="Choose which events trigger notifications for your store."
//               />

//               <div className="divide-y divide-gray-100">
//                 <ToggleSetting
//                   title="New Order Notifications"
//                   description="Get notified whenever a customer places a new order"
//                   checked={settings.notifications.newOrder}
//                   onChange={(value) =>
//                     updateSetting("notifications", "newOrder", value)
//                   }
//                 />

//                 <ToggleSetting
//                   title="Order Cancellation Alerts"
//                   description="Receive alerts when an order is cancelled"
//                   checked={settings.notifications.orderCancelled}
//                   onChange={(value) =>
//                     updateSetting("notifications", "orderCancelled", value)
//                   }
//                 />

//                 <ToggleSetting
//                   title="Low Stock Alerts"
//                   description="Notify when products reach the low-stock threshold"
//                   checked={settings.notifications.lowStock}
//                   onChange={(value) =>
//                     updateSetting("notifications", "lowStock", value)
//                   }
//                 />

//                 <ToggleSetting
//                   title="New Customer Notifications"
//                   description="Receive notifications when new customers register"
//                   checked={settings.notifications.newCustomer}
//                   onChange={(value) =>
//                     updateSetting("notifications", "newCustomer", value)
//                   }
//                 />

//                 <ToggleSetting
//                   title="Email Notifications"
//                   description="Send administrative notifications via email"
//                   checked={settings.notifications.emailNotifications}
//                   onChange={(value) =>
//                     updateSetting("notifications", "emailNotifications", value)
//                   }
//                 />

//                 <ToggleSetting
//                   title="Push Notifications"
//                   description="Enable browser push notification preferences"
//                   checked={settings.notifications.pushNotifications}
//                   onChange={(value) =>
//                     updateSetting("notifications", "pushNotifications", value)
//                   }
//                 />
//               </div>
//             </SectionCard>
//           )}

//           {/* Security */}
//           {activeSection === "security" && (
//             <SectionCard>
//               <SettingsSectionHeader
//                 title="Security Settings"
//                 description="Manage security preferences for your admin account."
//               />

//               <div className="divide-y divide-gray-100">
//                 <ToggleSetting
//                   title="Two-Factor Authentication"
//                   description="Add an extra layer of protection to your account"
//                   checked={settings.security.twoFactor}
//                   onChange={(value) =>
//                     updateSetting("security", "twoFactor", value)
//                   }
//                 />

//                 <ToggleSetting
//                   title="Login Alerts"
//                   description="Receive alerts when a new login is detected"
//                   checked={settings.security.loginAlerts}
//                   onChange={(value) =>
//                     updateSetting("security", "loginAlerts", value)
//                   }
//                 />
//               </div>

//               <div className="mt-5 border-t border-gray-100 pt-5">
//                 <FormField
//                   label="Session Timeout"
//                   description="Automatically expire inactive sessions"
//                 >
//                   <SelectInput
//                     value={settings.security.sessionTimeout}
//                     onChange={(e) =>
//                       updateSetting(
//                         "security",
//                         "sessionTimeout",
//                         e.target.value
//                       )
//                     }
//                   >
//                     <option value="15">15 minutes</option>
//                     <option value="30">30 minutes</option>
//                     <option value="60">1 hour</option>
//                     <option value="120">2 hours</option>
//                     <option value="0">Never</option>
//                   </SelectInput>
//                 </FormField>
//               </div>

//               <div className="mt-6 rounded-xl border border-amber-100 bg-amber-50 p-4">
//                 <div className="flex gap-3">
//                   <AlertCircle
//                     size={18}
//                     className="mt-0.5 shrink-0 text-amber-600"
//                   />

//                   <div>
//                     <h3 className="text-sm font-medium text-amber-800">
//                       Security notice
//                     </h3>
//                     <p className="mt-1 text-xs leading-5 text-amber-700">
//                       Security options displayed here are UI preferences. Actual
//                       two-factor authentication, session expiration and login
//                       protection must be implemented by the authentication backend.
//                     </p>
//                   </div>
//                 </div>
//               </div>
//             </SectionCard>
//           )}

//           {/* Appearance */}
//           {activeSection === "appearance" && (
//             <SectionCard>
//               <SettingsSectionHeader
//                 title="Appearance"
//                 description="Customize the appearance of your admin dashboard."
//               />

//               <div className="space-y-5">
//                 <FormField label="Dashboard Theme" description="Choose a visual theme">
//                   <div className="grid grid-cols-2 gap-3">
//                     {["light", "dark"].map((theme) => (
//                       <button
//                         key={theme}
//                         onClick={() =>
//                           updateSetting("appearance", "theme", theme)
//                         }
//                         className={`rounded-xl border p-4 text-left transition ${
//                           settings.appearance.theme === theme
//                             ? "border-[#242424] ring-2 ring-gray-100"
//                             : "border-gray-200 hover:border-gray-300"
//                         }`}
//                       >
//                         <div
//                           className={`mb-3 h-16 rounded-lg border ${
//                             theme === "light"
//                               ? "border-gray-200 bg-gray-50"
//                               : "border-gray-700 bg-gray-900"
//                           }`}
//                         >
//                           <div
//                             className={`m-2 h-3 w-1/2 rounded ${
//                               theme === "light" ? "bg-gray-300" : "bg-gray-700"
//                             }`}
//                           />
//                           <div
//                             className={`mx-2 h-6 rounded ${
//                               theme === "light" ? "bg-white" : "bg-gray-800"
//                             }`}
//                           />
//                         </div>

//                         <p className="text-sm font-medium capitalize text-gray-700">
//                           {theme} Mode
//                         </p>

//                         {settings.appearance.theme === theme && (
//                           <span className="mt-1 inline-flex items-center gap-1 text-xs text-emerald-600">
//                             <Check size={13} />
//                             Selected
//                           </span>
//                         )}
//                       </button>
//                     ))}
//                   </div>
//                 </FormField>

//                 <div className="divide-y divide-gray-100">
//                   <ToggleSetting
//                     title="Compact Mode"
//                     description="Use smaller spacing throughout the dashboard"
//                     checked={settings.appearance.compactMode}
//                     onChange={(value) =>
//                       updateSetting("appearance", "compactMode", value)
//                     }
//                   />

//                   <ToggleSetting
//                     title="Show Sidebar Labels"
//                     description="Display text labels next to sidebar navigation icons"
//                     checked={settings.appearance.showSidebarLabels}
//                     onChange={(value) =>
//                       updateSetting("appearance", "showSidebarLabels", value)
//                     }
//                   />
//                 </div>
//               </div>
//             </SectionCard>
//           )}

//           {/* Save actions */}
//           <div className="flex flex-col-reverse gap-3 rounded-2xl border border-[#EAE8E3] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
//             <button
//               onClick={resetSettings}
//               className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-gray-50"
//             >
//               <RotateCcw size={16} />
//               Reset Defaults
//             </button>

//             <div className="flex flex-col items-end gap-2 sm:flex-row sm:items-center">
//               {saved && (
//                 <span className="flex items-center gap-1.5 text-sm text-emerald-600">
//                   <Check size={16} />
//                   Settings saved successfully
//                 </span>
//               )}

//               <button
//                 onClick={saveSettings}
//                 className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#242424] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-black"
//               >
//                 <Save size={16} />
//                 Save Changes
//               </button>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }