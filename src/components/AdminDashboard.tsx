import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  BarChart3,
  Users,
  PhoneCall,
  Coins,
  FileText,
  Lock,
  Activity,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Plus,
} from 'lucide-react';

interface AdminOverviewData {
  analytics: {
    privacyNotice: string;
    totalReports: number;
    averageResponseTimeMinutes: number;
    caseResolutionRatePercent: number;
    verifiedDonationTotalEtb: number;
    violenceCategories: { category: string; count: number | null }[];
    regionalTrends: { region: string; count: number | null }[];
    supportUtilization: { service: string; count: number }[];
  };
  organizations: {
    id: string;
    name: string;
    category: string;
    region: string;
    isVerified: boolean;
    isConfidentialShelter: boolean;
  }[];
  actionTakers: {
    id: string;
    alias: string;
    organizationName: string;
    role: string;
    isVerified: boolean;
    faydaAssurance: string;
    activeCasesCount: number;
  }[];
  helplines: {
    id: string;
    name: string;
    phoneNumber: string;
    category: string;
    region: string;
    isTollFree: boolean;
    isActive: boolean;
  }[];
  donations: {
    id: string;
    amountEtb: number;
    isAnonymous: boolean;
    donorAlias: string;
    transactionReference: string;
    targetAccount: string;
    status: 'pending_verification' | 'verified' | 'rejected';
    createdAt: string;
  }[];
  auditLogs: {
    id: string;
    actorRole: string;
    action: string;
    resourceType: string;
    timestamp: string;
    summary: string;
  }[];
  securitySettings: {
    appMode: string;
    rlsEnforced: boolean;
    adminEvidenceAccessBlocked: boolean;
    sessionTimeoutMinutes: number;
    notificationsDefaultOff: boolean;
    fieldLevelEncryption: boolean;
  };
  systemHealth: {
    status: string;
    uptimeSeconds: number;
    geminiConfigured: boolean;
    faydaMode: string;
    emergencyMode: string;
  };
}

type AdminTab = 'overview' | 'personnel' | 'helplines' | 'donations' | 'audit';

export const AdminDashboard: React.FC<{ onBackHome: () => void }> = ({ onBackHome }) => {
  const [token, setToken] = useState<string | null>(null);
  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState('');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');

  const [newHelplineName, setNewHelplineName] = useState('');
  const [newHelplinePhone, setNewHelplinePhone] = useState('');
  const [newHelplineRegion, setNewHelplineRegion] = useState('National');

  const fetchOverview = async (authToken: string) => {
    const res = await fetch('/api/admin/overview', {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    if (res.ok) {
      setData(await res.json());
    } else if (res.status === 401) {
      setToken(null);
      setData(null);
    }
  };

  useEffect(() => {
    if (token) {
      fetchOverview(token);
    }
  }, [token]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setLoading(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode }),
      });
      const json = await res.json();
      if (!res.ok) {
        setAuthError(json.error || 'Authentication failed');
      } else {
        setToken(json.token);
        setPasscode('');
      }
    } catch {
      setAuthError('Network error while authenticating.');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleActionTaker = async (id: string) => {
    if (!token) return;
    const res = await fetch(`/api/admin/action-takers/${id}/toggle`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) fetchOverview(token);
  };

  const handleAddHelpline = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !newHelplineName.trim() || !newHelplinePhone.trim()) return;
    const res = await fetch('/api/admin/helplines', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        name: newHelplineName.trim(),
        phoneNumber: newHelplinePhone.trim(),
        category: 'gbv_hotline',
        region: newHelplineRegion,
        isTollFree: true,
      }),
    });
    if (res.ok) {
      setNewHelplineName('');
      setNewHelplinePhone('');
      fetchOverview(token);
    }
  };

  const handleReconcileDonation = async (id: string, status: 'verified' | 'rejected') => {
    if (!token) return;
    const res = await fetch(`/api/admin/donations/${id}/reconcile`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status }),
    });
    if (res.ok) fetchOverview(token);
  };

  if (!token) {
    return (
      <div className="max-w-md mx-auto mt-12 p-8 bg-white rounded-3xl shadow-sm border border-pink-100">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-3 rounded-2xl bg-pink-50 text-[#BE185D]">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[#1F2937]">Administrator Portal</h1>
            <p className="text-xs text-[#64748B]">
              Scoped to platform operations. No access to raw evidence or survivor identities.
            </p>
          </div>
        </div>

        <form onSubmit={handleLogin} className="space-y-4 mt-6">
          <div>
            <label className="block text-sm font-medium text-[#1F2937] mb-1">
              Administrator Passcode
            </label>
            <input
              type="password"
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              placeholder="Enter admin passcode (demo: TenaAdmin2026!)"
              className="w-full px-4 py-2.5 rounded-xl border border-pink-200 focus:outline-none focus:ring-2 focus:ring-[#BE185D]"
              required
            />
          </div>
          {authError && (
            <p className="text-sm text-red-600 flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4" /> {authError}
            </p>
          )}
          <div className="flex gap-3">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-2.5 px-4 rounded-xl bg-[#BE185D] text-white font-semibold hover:bg-[#9D174D] transition"
            >
              {loading ? 'Verifying...' : 'Sign In'}
            </button>
            <button
              type="button"
              onClick={onBackHome}
              className="py-2.5 px-4 rounded-xl border border-pink-200 text-[#1F2937] hover:bg-pink-50 transition"
            >
              Back
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-pink-100 shadow-sm">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-pink-50 text-[#BE185D] mb-2">
            <Lock className="w-3.5 h-3.5" /> Admin Operations Scope (Evidence Restricted)
          </span>
          <h1 className="text-2xl font-bold text-[#1F2937]">Platform Administration Dashboard</h1>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setToken(null)}
            className="px-4 py-2 rounded-xl border border-pink-200 text-sm font-medium text-[#1F2937] hover:bg-pink-50"
          >
            Lock Session
          </button>
          <button
            onClick={onBackHome}
            className="px-4 py-2 rounded-xl bg-[#BE185D] text-white text-sm font-semibold hover:bg-[#9D174D]"
          >
            Exit to Home
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'overview', label: 'Anonymized Analytics', icon: BarChart3 },
          { id: 'personnel', label: 'Action Takers & Orgs', icon: Users },
          { id: 'helplines', label: 'Helplines', icon: PhoneCall },
          { id: 'donations', label: 'Donation Reconciliation', icon: Coins },
          { id: 'audit', label: 'Audit, Security & Health', icon: Activity },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as AdminTab)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-sm font-semibold transition ${
                active
                  ? 'bg-[#BE185D] text-white shadow-sm'
                  : 'bg-white text-[#1F2937] border border-pink-100 hover:bg-pink-50'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {!data ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-pink-100 text-[#64748B]">
          Loading anonymized platform metrics...
        </div>
      ) : (
        <>
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="p-4 rounded-2xl bg-pink-50 border border-pink-200 text-sm text-[#9D174D] flex items-start gap-2.5">
                <ShieldCheck className="w-5 h-5 shrink-0 mt-0.5" />
                <p>{data.analytics.privacyNotice}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white p-5 rounded-3xl border border-pink-100">
                  <p className="text-xs text-[#64748B] font-medium">Total Reports (Aggregated)</p>
                  <p className="text-3xl font-bold text-[#1F2937] mt-1">{data.analytics.totalReports}</p>
                </div>
                <div className="bg-white p-5 rounded-3xl border border-pink-100">
                  <p className="text-xs text-[#64748B] font-medium">Avg Response Time</p>
                  <p className="text-3xl font-bold text-[#1F2937] mt-1">
                    {data.analytics.averageResponseTimeMinutes} min
                  </p>
                </div>
                <div className="bg-white p-5 rounded-3xl border border-pink-100">
                  <p className="text-xs text-[#64748B] font-medium">Case Resolution Rate</p>
                  <p className="text-3xl font-bold text-[#BE185D] mt-1">
                    {data.analytics.caseResolutionRatePercent}%
                  </p>
                </div>
                <div className="bg-white p-5 rounded-3xl border border-pink-100">
                  <p className="text-xs text-[#64748B] font-medium">Verified Donations</p>
                  <p className="text-3xl font-bold text-[#1F2937] mt-1">
                    {data.analytics.verifiedDonationTotalEtb.toLocaleString()} ETB
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-3xl border border-pink-100">
                  <h2 className="font-bold text-[#1F2937] mb-4">Violence Categories (k-Anonymized)</h2>
                  <ul className="space-y-2.5">
                    {data.analytics.violenceCategories.map((item) => (
                      <li key={item.category} className="flex justify-between text-sm">
                        <span className="text-[#1F2937]">{item.category}</span>
                        <span className="font-semibold text-[#64748B]">
                          {item.count === null ? 'Suppressed (<5)' : item.count}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="bg-white p-6 rounded-3xl border border-pink-100">
                  <h2 className="font-bold text-[#1F2937] mb-4">Regional Trends (No Precise Locations)</h2>
                  <ul className="space-y-2.5">
                    {data.analytics.regionalTrends.map((item) => (
                      <li key={item.region} className="flex justify-between text-sm">
                        <span className="text-[#1F2937]">{item.region}</span>
                        <span className="font-semibold text-[#64748B]">
                          {item.count === null ? 'Suppressed (<5)' : item.count}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'personnel' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-3xl border border-pink-100">
                <h2 className="font-bold text-[#1F2937] mb-4">Verified Action Takers</h2>
                <div className="space-y-3">
                  {data.actionTakers.map((at) => (
                    <div
                      key={at.id}
                      className="p-4 rounded-2xl border border-pink-100 flex items-center justify-between gap-3"
                    >
                      <div>
                        <p className="font-semibold text-[#1F2937]">{at.alias}</p>
                        <p className="text-xs text-[#64748B]">
                          {at.organizationName} • {at.role} • {at.faydaAssurance}
                        </p>
                      </div>
                      <button
                        onClick={() => handleToggleActionTaker(at.id)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold ${
                          at.isVerified
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}
                      >
                        {at.isVerified ? 'Verified (Click to Revoke)' : 'Pending (Click to Verify)'}
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white p-6 rounded-3xl border border-pink-100">
                <h2 className="font-bold text-[#1F2937] mb-4">Partner Organizations</h2>
                <div className="space-y-3">
                  {data.organizations.map((org) => (
                    <div key={org.id} className="p-4 rounded-2xl border border-pink-100">
                      <div className="flex items-center justify-between">
                        <p className="font-semibold text-[#1F2937]">{org.name}</p>
                        <span className="text-xs px-2.5 py-1 rounded-full bg-pink-50 text-[#BE185D] font-medium">
                          {org.category}
                        </span>
                      </div>
                      <p className="text-xs text-[#64748B] mt-1">
                        Region: {org.region}
                        {org.isConfidentialShelter ? ' • Confidential Shelter (Address Hidden)' : ''}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'helplines' && (
            <div className="bg-white p-6 rounded-3xl border border-pink-100 space-y-6">
              <h2 className="font-bold text-[#1F2937]">Emergency & Support Helplines</h2>
              <form onSubmit={handleAddHelpline} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <input
                  type="text"
                  placeholder="Helpline Name"
                  value={newHelplineName}
                  onChange={(e) => setNewHelplineName(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-pink-200 text-sm"
                  required
                />
                <input
                  type="text"
                  placeholder="Phone Number"
                  value={newHelplinePhone}
                  onChange={(e) => setNewHelplinePhone(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-pink-200 text-sm"
                  required
                />
                <input
                  type="text"
                  placeholder="Region"
                  value={newHelplineRegion}
                  onChange={(e) => setNewHelplineRegion(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-pink-200 text-sm"
                />
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#BE185D] text-white text-sm font-semibold hover:bg-[#9D174D]"
                >
                  <Plus className="w-4 h-4" /> Add Helpline
                </button>
              </form>
              <div className="divide-y divide-pink-100">
                {data.helplines.map((hl) => (
                  <div key={hl.id} className="py-3 flex items-center justify-between text-sm">
                    <div>
                      <p className="font-semibold text-[#1F2937]">{hl.name}</p>
                      <p className="text-xs text-[#64748B]">
                        {hl.region} • {hl.isTollFree ? 'Toll-Free' : 'Standard'}
                      </p>
                    </div>
                    <span className="font-mono font-bold text-[#BE185D]">{hl.phoneNumber}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'donations' && (
            <div className="bg-white p-6 rounded-3xl border border-pink-100 space-y-4">
              <h2 className="font-bold text-[#1F2937]">
                Donation Reconciliation (Account: 003111332674001)
              </h2>
              <div className="space-y-3">
                {data.donations.map((don) => (
                  <div
                    key={don.id}
                    className="p-4 rounded-2xl border border-pink-100 flex flex-wrap items-center justify-between gap-4"
                  >
                    <div>
                      <p className="font-semibold text-[#1F2937]">
                        {don.amountEtb.toLocaleString()} ETB — {don.donorAlias}
                      </p>
                      <p className="text-xs text-[#64748B]">
                        Ref: {don.transactionReference} • Status: {don.status}
                      </p>
                    </div>
                    {don.status === 'pending_verification' && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleReconcileDonation(don.id, 'verified')}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" /> Verify
                        </button>
                        <button
                          onClick={() => handleReconcileDonation(don.id, 'rejected')}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-red-600 text-white text-xs font-semibold"
                        >
                          <XCircle className="w-3.5 h-3.5" /> Reject
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'audit' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-3xl border border-pink-100">
                <h2 className="font-bold text-[#1F2937] mb-4 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[#BE185D]" /> Audit Logs
                </h2>
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {data.auditLogs.map((log) => (
                    <div key={log.id} className="p-3 rounded-xl bg-pink-50/50 border border-pink-100 text-xs">
                      <div className="flex justify-between font-semibold text-[#1F2937]">
                        <span>{log.action}</span>
                        <span className="text-[#64748B]">{new Date(log.timestamp).toLocaleString()}</span>
                      </div>
                      <p className="text-[#64748B] mt-1">{log.summary}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white p-6 rounded-3xl border border-pink-100 space-y-4">
                <h2 className="font-bold text-[#1F2937]">Security & System Health</h2>
                <ul className="space-y-2 text-sm">
                  <li className="flex justify-between">
                    <span className="text-[#64748B]">Mode</span>
                    <span className="font-semibold uppercase">{data.securitySettings.appMode}</span>
                  </li>
                  <li className="flex justify-between">
                    <span className="text-[#64748B]">Admin Raw Evidence Access</span>
                    <span className="font-semibold text-emerald-700">Blocked</span>
                  </li>
                  <li className="flex justify-between">
                    <span className="text-[#64748B]">Fayda Integration</span>
                    <span className="font-semibold">{data.systemHealth.faydaMode}</span>
                  </li>
                  <li className="flex justify-between">
                    <span className="text-[#64748B]">Emergency Provider</span>
                    <span className="font-semibold">{data.systemHealth.emergencyMode}</span>
                  </li>
                  <li className="flex justify-between">
                    <span className="text-[#64748B]">Notifications Default</span>
                    <span className="font-semibold">Disabled</span>
                  </li>
                </ul>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
