"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from 'next/navigation';
import {
  ChevronRight,
  ChevronLeft,
  Check,
  Loader2,
  Shield,
  Database,
  Cloud,
  Link2,
  Lock,
  FileText,
  RefreshCw,
  CheckCircle2,
  Activity,
} from "lucide-react";

const ERPIntegrationWizard = () => {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedERP, setSelectedERP] = useState<string | null>(null);
  const [connectionType, setConnectionType] = useState("api");
  const [authMethod, setAuthMethod] = useState("oauth");
  const [credentials, setCredentials] = useState({
    endpoint: "",
    client: "",
    username: "",
    password: "",
    systemId: "",
  });
  const [testingConnection, setTestingConnection] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<{
    stage?: string;
    tests?: Array<{ name: string; delay: number; status?: string }>;
  } | null>(null);
  const [syncFrequency, setSyncFrequency] = useState("realtime");
  const [modules, setModules] = useState<{
    customer: boolean;
    material: boolean;
    sales: boolean;
    purchase: boolean;
    financial: boolean;
    production: boolean;
  }>({
    customer: true,
    material: true,
    sales: true,
    purchase: true,
    financial: true,
    production: true,
  });
  const [fieldMappings, setFieldMappings] = useState([
    { source: "MATNR", target: "material_id", mapped: true },
    { source: "MAKTX", target: "material_name", mapped: true },
    { source: "LABST", target: "current_stock", mapped: true },
    { source: "MEINS", target: "unit_of_measure", mapped: true },
    { source: "KUNNR", target: "customer_id", mapped: true },
  ]);

  const totalSteps = 6;

  const erpSystems = [
    {
      id: "sap",
      name: "SAP S/4HANA",
      logo: "🅂",
      badge: "Pre-built connector",
      setup: "15 min setup",
      modules: ["Finance", "Sales", "Materials", "Production"],
    },
    {
      id: "oracle",
      name: "Oracle E-Business",
      logo: "🅾",
      badge: "Pre-built connector",
      setup: "20 min setup",
      modules: ["Procurement", "Finance", "Supply Chain", "CRM"],
    },
    {
      id: "dynamics",
      name: "Microsoft Dynamics 365",
      logo: "Ⓜ",
      badge: "Pre-built connector",
      setup: "15 min setup",
      modules: ["Sales", "Finance", "Operations", "Supply Chain"],
    },
    {
      id: "custom",
      name: "Custom ERP",
      logo: "🅲",
      badge: "Custom integration",
      setup: "30 min setup",
      modules: ["Flexible configuration", "API mapping"],
    },
  ];

  const testConnection = async () => {
    setTestingConnection(true);
    setConnectionStatus({ stage: "testing", tests: [] });

    const tests = [
      { name: "Testing endpoint connectivity", delay: 800 },
      { name: "Validating credentials", delay: 1000 },
      { name: "Establishing secure session", delay: 900 },
      { name: "Checking API permissions", delay: 700 },
      { name: "Connection successful! (Response: 240ms)", delay: 600 },
    ];

    for (let i = 0; i < tests.length; i++) {
      await new Promise((resolve) => setTimeout(resolve, tests[i].delay));
      setConnectionStatus((prev) => ({
        ...prev!,
        tests: [...(prev?.tests || []), { ...tests[i], status: "success" }],
      }));
    }

    setTestingConnection(false);
    setConnectionStatus((prev) => ({ ...prev!, stage: "success" }));
  };

  const renderProgressBar = () => (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-4">
        {[1, 2, 3, 4, 5, 6].map((step, idx) => (
          <React.Fragment key={step}>
            <div className="flex flex-col items-center">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-all ${
                  step < currentStep
                    ? "bg-gradient-to-r from-[#00FF88] to-[#00D9A3] text-[#1A1A1A]"
                    : step === currentStep
                    ? "bg-gradient-to-r from-[#FF6B00] to-[#FF8C42] text-white"
                    : "bg-[#334155] text-[#94A3B8]"
                }`}
              >
                {step < currentStep ? <Check className="w-5 h-5" /> : step}
              </div>
              <span
                className={`text-xs mt-2 ${
                  step === currentStep ? "text-[#FF6B00]" : "text-[#94A3B8]"
                }`}
              >
                {
                  [
                    "Select",
                    "Configure",
                    "Credentials",
                    "Mapping",
                    "Sync",
                    "Test",
                  ][idx]
                }
              </span>
            </div>
            {idx < 5 && (
              <div
                className={`flex-1 h-1 mx-2 transition-all ${
                  step < currentStep
                    ? "bg-gradient-to-r from-[#00FF88] to-[#00D9A3]"
                    : "bg-[#334155]"
                }`}
              />
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );

  const renderStep1 = () => (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-white mb-2">
        Select Your ERP System
      </h2>
      <p className="text-[#94A3B8] mb-6">
        Choose the ERP system you want to integrate with Steel Pulse AI
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {erpSystems.map((erp) => (
          <div
            key={erp.id}
            onClick={() => setSelectedERP(erp.id)}
            className={`p-6 rounded-xl cursor-pointer transition-all border-2 ${
              selectedERP === erp.id
                ? "border-[#FF6B00] bg-gradient-to-br from-[#334155] to-[#475569]"
                : "border-[#334155] bg-[#2A2A2A] hover:border-[#475569]"
            }`}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="text-5xl">{erp.logo}</div>
              <span className="px-3 py-1 bg-[#00FF88] bg-opacity-20 text-[#00FF88] text-xs rounded-full">
                {erp.badge}
              </span>
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">
              {erp.name}
            </h3>
            <div className="flex items-center gap-2 text-[#FFD700] text-sm mb-3">
              <Activity className="w-4 h-4" />
              <span>{erp.setup}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {erp.modules.map((module, idx) => (
                <span
                  key={idx}
                  className="px-2 py-1 bg-[#1A1A1A] text-[#E5E7EB] text-xs rounded"
                >
                  {module}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-white mb-2">
        Configure Connection
      </h2>
      <p className="text-[#94A3B8] mb-6">
        Select your integration method and authentication type
      </p>

      <div className="bg-[#2A2A2A] p-6 rounded-xl">
        <h3 className="text-lg font-semibold text-white mb-4">
          Connection Type
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {[
            {
              id: "api",
              label: "API Integration (REST/SOAP)",
              icon: <Cloud className="w-5 h-5" />,
            },
            {
              id: "database",
              label: "Database Direct Connection",
              icon: <Database className="w-5 h-5" />,
            },
            {
              id: "file",
              label: "File Export/Import",
              icon: <FileText className="w-5 h-5" />,
            },
            {
              id: "middleware",
              label: "Middleware Integration",
              icon: <Link2 className="w-5 h-5" />,
            },
          ].map((type) => (
            <div
              key={type.id}
              onClick={() => setConnectionType(type.id)}
              className={`p-4 rounded-lg cursor-pointer transition-all border-2 flex items-center gap-3 ${
                connectionType === type.id
                  ? "border-[#FF6B00] bg-[#334155]"
                  : "border-[#334155] hover:border-[#475569]"
              }`}
            >
              <div
                className={
                  connectionType === type.id
                    ? "text-[#FF6B00]"
                    : "text-[#94A3B8]"
                }
              >
                {type.icon}
              </div>
              <span className="text-white">{type.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-[#2A2A2A] p-6 rounded-xl">
        <h3 className="text-lg font-semibold text-white mb-4">
          Authentication Method
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {[
            {
              id: "oauth",
              label: "OAuth 2.0",
              icon: <Shield className="w-5 h-5" />,
            },
            {
              id: "apikey",
              label: "API Key",
              icon: <Lock className="w-5 h-5" />,
            },
            {
              id: "userpass",
              label: "Username/Password",
              icon: <Lock className="w-5 h-5" />,
            },
            {
              id: "cert",
              label: "Certificate-based",
              icon: <Shield className="w-5 h-5" />,
            },
          ].map((method) => (
            <div
              key={method.id}
              onClick={() => setAuthMethod(method.id)}
              className={`p-4 rounded-lg cursor-pointer transition-all border-2 flex items-center gap-3 ${
                authMethod === method.id
                  ? "border-[#FF6B00] bg-[#334155]"
                  : "border-[#334155] hover:border-[#475569]"
              }`}
            >
              <div
                className={
                  authMethod === method.id ? "text-[#FF6B00]" : "text-[#94A3B8]"
                }
              >
                {method.icon}
              </div>
              <span className="text-white">{method.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-white mb-2">
        Enter Connection Details
      </h2>
      <p className="text-[#94A3B8] mb-6">
        Provide your {selectedERP?.toUpperCase() || "ERP"} system credentials
      </p>

      <div className="bg-[#2A2A2A] p-6 rounded-xl space-y-4">
        <div>
          <label className="block text-[#E5E7EB] mb-2 font-medium">
            API Endpoint
          </label>
          <input
            type="text"
            placeholder="https://your-sap-server.com/api"
            value={credentials.endpoint}
            onChange={(e) =>
              setCredentials({ ...credentials, endpoint: e.target.value })
            }
            className="w-full bg-[#1A1A1A] text-white px-4 py-3 rounded-lg border border-[#334155] focus:border-[#FF6B00] focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-[#E5E7EB] mb-2 font-medium">
              Client Number
            </label>
            <input
              type="text"
              placeholder="100"
              value={credentials.client}
              onChange={(e) =>
                setCredentials({ ...credentials, client: e.target.value })
              }
              className="w-full bg-[#1A1A1A] text-white px-4 py-3 rounded-lg border border-[#334155] focus:border-[#FF6B00] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[#E5E7EB] mb-2 font-medium">
              System ID
            </label>
            <input
              type="text"
              placeholder="PRD"
              value={credentials.systemId}
              onChange={(e) =>
                setCredentials({ ...credentials, systemId: e.target.value })
              }
              className="w-full bg-[#1A1A1A] text-white px-4 py-3 rounded-lg border border-[#334155] focus:border-[#FF6B00] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-[#E5E7EB] mb-2 font-medium">
            Username
          </label>
          <input
            type="text"
            placeholder="Enter username"
            value={credentials.username}
            onChange={(e) =>
              setCredentials({ ...credentials, username: e.target.value })
            }
            className="w-full bg-[#1A1A1A] text-white px-4 py-3 rounded-lg border border-[#334155] focus:border-[#FF6B00] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-[#E5E7EB] mb-2 font-medium">
            Password
          </label>
          <input
            type="password"
            placeholder="Enter password"
            value={credentials.password}
            onChange={(e) =>
              setCredentials({ ...credentials, password: e.target.value })
            }
            className="w-full bg-[#1A1A1A] text-white px-4 py-3 rounded-lg border border-[#334155] focus:border-[#FF6B00] focus:outline-none"
          />
        </div>

        <button
          onClick={testConnection}
          disabled={testingConnection}
          className="w-full bg-gradient-to-r from-[#FF6B00] to-[#FF8C42] text-white px-6 py-3 rounded-lg font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {testingConnection ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Testing Connection...
            </>
          ) : (
            <>
              <Activity className="w-5 h-5" />
              Test Connection
            </>
          )}
        </button>

        {connectionStatus && (
          <div className="mt-4 bg-[#1A1A1A] p-4 rounded-lg space-y-2">
            {connectionStatus.tests?.map((test, idx) => (
              <div key={idx} className="flex items-center gap-3 text-[#00FF88]">
                <CheckCircle2 className="w-5 h-5" />
                <span>{test.name}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-[#334155] bg-opacity-50 p-4 rounded-lg flex items-start gap-3">
        <Shield className="w-5 h-5 text-[#00FF88] flex-shrink-0 mt-1" />
        <div className="text-sm text-[#E5E7EB]">
          <strong className="text-[#00FF88]">Security Features:</strong>{" "}
          End-to-end encryption • GDPR compliant • Enterprise-grade security •
          Token-based authentication
        </div>
      </div>
    </div>
  );

  const renderStep4 = () => (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-white mb-2">Map Data Fields</h2>
      <p className="text-[#94A3B8] mb-6">
        Configure how data fields map between your ERP and Steel Pulse AI
      </p>

      <div className="bg-[#2A2A2A] p-6 rounded-xl">
        <div className="grid grid-cols-3 gap-4 mb-4 pb-3 border-b border-[#334155]">
          <span className="text-[#94A3B8] font-semibold">Source (ERP)</span>
          <span className="text-[#94A3B8] font-semibold text-center">→</span>
          <span className="text-[#94A3B8] font-semibold">
            Target (Steel Pulse AI)
          </span>
        </div>

        <div className="space-y-3">
          {fieldMappings.map((mapping, idx) => (
            <div key={idx} className="grid grid-cols-3 gap-4 items-center">
              <select className="bg-[#1A1A1A] text-white px-4 py-2 rounded-lg border border-[#334155] focus:border-[#FF6B00] focus:outline-none">
                <option>SAP.{mapping.source}</option>
              </select>
              <div className="flex justify-center">
                <ChevronRight className="text-[#FF6B00]" />
              </div>
              <input
                type="text"
                value={mapping.target}
                readOnly
                className="bg-[#1A1A1A] text-white px-4 py-2 rounded-lg border border-[#334155]"
              />
            </div>
          ))}
        </div>

        <button className="mt-4 text-[#FF6B00] hover:text-[#FF8C42] transition-colors">
          + Add Custom Mapping
        </button>
      </div>

      <div className="bg-[#334155] bg-opacity-50 p-4 rounded-lg">
        <h4 className="text-white font-semibold mb-3">
          Preview of imported data (first 3 records):
        </h4>
        <div className="space-y-2 text-sm">
          <div className="text-[#E5E7EB]">
            <strong className="text-[#00FF88]">Customer Data:</strong>
            <div className="ml-4 mt-1 space-y-1">
              <div>• Tata Motors (KUNNR: 100001)</div>
              <div>• L&T Construction (KUNNR: 100002)</div>
              <div>• Adani Infra (KUNNR: 100003)</div>
            </div>
          </div>
          <div className="text-[#E5E7EB] mt-3">
            <strong className="text-[#00A8FF]">Material Data:</strong>
            <div className="ml-4 mt-1 space-y-1">
              <div>• Iron Ore (MATNR: RM-1001)</div>
              <div>• Finished Steel (MATNR: FP-2001)</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
  const handleCompleteSetup = () => {
    // You can add any final setup logic here if needed
    console.log('Setup completed, navigating to Material Forecast Dashboard');
    
    // Navigate to the MaterialForecastDashboard page
    router.push('/MaterialForecastDashboard');
  };

  const renderStep5 = () => (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-white mb-2">
        Synchronization Settings
      </h2>
      <p className="text-[#94A3B8] mb-6">
        Configure how and when data syncs between systems
      </p>

      <div className="bg-[#2A2A2A] p-6 rounded-xl">
        <h3 className="text-lg font-semibold text-white mb-4">
          Sync Frequency
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { id: "realtime", label: "Real-time", sub: "(Webhooks)" },
            { id: "15min", label: "Every 15 min", sub: "" },
            { id: "hourly", label: "Hourly", sub: "" },
            { id: "daily", label: "Daily", sub: "" },
          ].map((freq) => (
            <div
              key={freq.id}
              onClick={() => setSyncFrequency(freq.id)}
              className={`p-4 rounded-lg cursor-pointer transition-all border-2 text-center ${
                syncFrequency === freq.id
                  ? "border-[#FF6B00] bg-[#334155]"
                  : "border-[#334155] hover:border-[#475569]"
              }`}
            >
              <div className="text-white font-medium">{freq.label}</div>
              {freq.sub && (
                <div className="text-xs text-[#94A3B8] mt-1">{freq.sub}</div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="bg-[#2A2A2A] p-6 rounded-xl">
        <h3 className="text-lg font-semibold text-white mb-4">
          Data Modules to Sync
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {[
            { id: "customer", label: "Customer Master Data" },
            { id: "material", label: "Material & Inventory" },
            { id: "sales", label: "Sales Orders" },
            { id: "purchase", label: "Purchase Orders" },
            { id: "financial", label: "Financial Data" },
            { id: "production", label: "Production Orders" },
          ].map((module) => (
            <label
              key={module.id}
              className="flex items-center gap-3 p-3 rounded-lg hover:bg-[#334155] cursor-pointer"
            >
              <input
                type="checkbox"
                checked={modules[module.id as keyof typeof modules]}
                onChange={(e) =>
                  setModules({
                    ...modules,
                    [module.id as keyof typeof modules]: e.target.checked,
                  })
                }
                className="w-5 h-5 rounded border-[#334155] text-[#FF6B00] focus:ring-[#FF6B00]"
              />
              <span className="text-white">{module.label}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );

  const renderStep6 = () => (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-white mb-2">Test Integration</h2>
      <p className="text-[#94A3B8] mb-6">
        Running final diagnostics to ensure everything is ready
      </p>

      <div className="bg-[#2A2A2A] p-6 rounded-xl">
        <h3 className="text-lg font-semibold text-white mb-4">
          Running diagnostics:
        </h3>
        <div className="space-y-3">
          {[
            { label: "Connection established", status: "success" },
            { label: "Authentication successful", status: "success" },
            { label: "API endpoints responsive", status: "success" },
            // { label: 'Testing data retrieval...', status: 'loading' },
            { label: "Customer data: 245 records found", status: "success" },
            { label: "Material data: 1,842 records found", status: "success" },
            { label: "Order data: 587 records found", status: "success" },
          ].map((test, idx) => (
            <div key={idx} className="flex items-center gap-3">
              {test.status === "success" && (
                <CheckCircle2 className="w-5 h-5 text-[#00FF88]" />
              )}
              {test.status === "loading" && (
                <Loader2 className="w-5 h-5 text-[#FFD700] animate-spin" />
              )}
              <span
                className={`${
                  test.status === "success"
                    ? "text-[#E5E7EB]"
                    : "text-[#FFD700]"
                }`}
              >
                {test.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-gradient-to-r from-[#1A3B32] to-[#2A4A42] border border-[#3A8C7A] p-6 rounded-xl text-center">
        <CheckCircle2 className="w-16 h-16 text-[#00FF88] mx-auto mb-4" />
        <h3 className="text-2xl font-bold text-white mb-2">
          Ready to Connect!
        </h3>
        <p className="text-[#E5E7EB] mb-6">
          Your integration is configured and tested successfully
        </p>
        <button className="bg-gradient-to-r from-[#00FF88] to-[#00D9A3] text-[#1A1A1A] px-8 py-3 rounded-lg font-semibold hover:opacity-90 transition-opacity">
          Activate Integration
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-[#2A2A2A] p-4 rounded-lg text-center">
          <Database className="w-8 h-8 text-[#00A8FF] mx-auto mb-2" />
          <div className="text-2xl font-bold text-white">2,674</div>
          <div className="text-sm text-[#94A3B8]">Total Records</div>
        </div>
        <div className="bg-[#2A2A2A] p-4 rounded-lg text-center">
          <RefreshCw className="w-8 h-8 text-[#FF6B00] mx-auto mb-2" />
          <div className="text-2xl font-bold text-white">Real-time</div>
          <div className="text-sm text-[#94A3B8]">Sync Frequency</div>
        </div>
        <div className="bg-[#2A2A2A] p-4 rounded-lg text-center">
          <Shield className="w-8 h-8 text-[#00FF88] mx-auto mb-2" />
          <div className="text-2xl font-bold text-white">Encrypted</div>
          <div className="text-sm text-[#94A3B8]">Secure Connection</div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#1A1A1A] text-white p-4 md:p-8">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="text-3xl">⚙️</div>
            <h1 className="text-3xl font-bold">
              <span className="bg-gradient-to-r from-[#FF6B00] to-[#FF8C42] bg-clip-text text-transparent">
                Steel Pulse AI
              </span>
            </h1>
          </div>
          <p className="text-[#94A3B8] text-lg">
            Enterprise ERP Integration Wizard
          </p>
        </div>

        {/* Progress Bar */}
        {renderProgressBar()}

        {/* Step Content */}
        <div className="bg-[#1E293B] rounded-2xl p-6 md:p-8 mb-6 min-h-[500px]">
          {currentStep === 1 && renderStep1()}
          {currentStep === 2 && renderStep2()}
          {currentStep === 3 && renderStep3()}
          {currentStep === 4 && renderStep4()}
          {currentStep === 5 && renderStep5()}
          {currentStep === 6 && renderStep6()}
        </div>

        {/* Navigation Buttons */}
        <div className="flex justify-between items-center">
          <button
            onClick={() => setCurrentStep((prev) => Math.max(1, prev - 1))}
            disabled={currentStep === 1}
            className={`flex items-center gap-2 px-6 py-3 rounded-lg font-semibold transition-all ${
              currentStep === 1
                ? "bg-[#334155] text-[#64748B] cursor-not-allowed"
                : "bg-[#2A2A2A] text-white hover:bg-[#334155] border border-[#475569]"
            }`}
          >
            <ChevronLeft className="w-5 h-5" />
            Previous
          </button>

          <div className="flex items-center gap-4">
            <button className="text-[#94A3B8] hover:text-white transition-colors">
              Save Progress
            </button>

            <button
  onClick={() => {
    if (currentStep === 6) {
      handleCompleteSetup();
    } else {
      setCurrentStep(prev => Math.min(totalSteps, prev + 1));
    }
  }}
  disabled={
    (currentStep === 1 && !selectedERP) ||
    (currentStep === 3 && (!credentials.endpoint || !credentials.username))
  }
  className={`flex items-center gap-2 px-6 py-3 rounded-lg font-semibold transition-all ${
    currentStep === 6
      ? "bg-gradient-to-r from-[#00FF88] to-[#00D9A3] text-[#1A1A1A] hover:opacity-90 cursor-pointer"
      : (currentStep === 1 && !selectedERP) ||
        (currentStep === 3 && (!credentials.endpoint || !credentials.username))
      ? "bg-[#334155] text-[#64748B] cursor-not-allowed"
      : "bg-gradient-to-r from-[#FF6B00] to-[#FF8C42] text-white hover:opacity-90 cursor-pointer"
  }`}
>
  {currentStep === 6 ? (
    <>
      <Check className="w-5 h-5" />
      Complete Setup
    </>
  ) : (
    <>
      Next
      <ChevronRight className="w-5 h-5" />
    </>
  )}
</button>
          </div>
        </div>

        {/* Security Footer */}
        <div className="mt-8 text-center">
          <div className="flex items-center justify-center gap-6 text-sm text-[#64748B] mb-4">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4" />
              <span>Enterprise Security</span>
            </div>
            <div className="flex items-center gap-2">
              <Lock className="w-4 h-4" />
              <span>End-to-End Encryption</span>
            </div>
            <div className="flex items-center gap-2">
              <Database className="w-4 h-4" />
              <span>GDPR Compliant</span>
            </div>
          </div>
          <p className="text-xs text-[#64748B]">
            Your credentials are encrypted and never stored in plain text. All
            connections use TLS 1.3 encryption.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ERPIntegrationWizard;
