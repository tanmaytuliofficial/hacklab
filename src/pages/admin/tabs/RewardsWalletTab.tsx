import React, { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import { compressImageToDataUrl } from '../../../utils/imageUpload';
import {
  Wallet,
  Plus,
  Upload,
  CheckCircle2,
  XCircle,
  Clock,
  Trophy,
  Receipt,
  ArrowDownLeft,
  ArrowUpRight,
  Trash2,
  X,
  Eye,
  BadgeIndianRupee,
} from 'lucide-react';

export type BillStatus = 'pending' | 'approved' | 'reimbursed' | 'rejected';

export interface WalletBill {
  id: string;
  billNo: string;
  title: string;
  category: string;
  amount: number;
  date: string;
  upiId?: string;
  description: string;
  proofUrl?: string;
  submittedById: string;
  submittedByName: string;
  submittedByMemberId: string;
  status: BillStatus;
  reviewerNote?: string;
  createdAt: string;
}

export interface WalletWinning {
  id: string;
  refNo: string;
  title: string;
  event: string;
  amount: number;
  date: string;
  notes?: string;
  proofUrl?: string;
  addedByName: string;
  createdAt: string;
}

const BILLS_KEY = 'hacklab_wallet_bills_v1';
const WINNINGS_KEY = 'hacklab_wallet_winnings_v1';

const BILL_CATEGORIES = [
  'Hardware / Components',
  'Hackathon Travel',
  'Cloud / Domain / API',
  'Food & Sprint',
  'Swag & Printing',
  'Software / Tools',
  'Other',
];

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function saveJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore quota errors
  }
}

function formatINR(amount: number): string {
  return `₹${Number(amount || 0).toLocaleString('en-IN')}`;
}

function generateNextNo(prefix: string, existingCount: number): string {
  const year = new Date().getFullYear();
  return `${prefix}-${year}-${String(existingCount + 1).padStart(3, '0')}`;
}

const STATUS_BADGE: Record<BillStatus, string> = {
  pending: 'bg-amber-500/15 border-amber-500/35 text-amber-300',
  approved: 'bg-[#0055FF]/20 border-[#38BDF8]/40 text-[#38BDF8]',
  reimbursed: 'bg-[#0055FF]/15 border-[#38BDF8]/40 text-[#38BDF8]',
  rejected: 'bg-red-500/15 border-red-500/35 text-red-400',
};

export const RewardsWalletTab: React.FC = () => {
  const { currentUser, canManageSystem } = useAuth();
  const { success, error } = useToast();

  const [bills, setBills] = useState<WalletBill[]>(() => loadJson<WalletBill[]>(BILLS_KEY, []));
  const [winnings, setWinnings] = useState<WalletWinning[]>(() =>
    loadJson<WalletWinning[]>(WINNINGS_KEY, [])
  );
  const [activeSubTab, setActiveSubTab] = useState<'bills' | 'winnings' | 'ledger'>('bills');

  // Modals
  const [showBillModal, setShowBillModal] = useState(false);
  const [showWinModal, setShowWinModal] = useState(false);
  const [previewProof, setPreviewProof] = useState<{ url: string; title: string } | null>(null);

  // New Bill Form
  const [billTitle, setBillTitle] = useState('');
  const [billCategory, setBillCategory] = useState(BILL_CATEGORIES[0]);
  const [billAmount, setBillAmount] = useState('');
  const [billDate, setBillDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [billUpi, setBillUpi] = useState('');
  const [billDesc, setBillDesc] = useState('');
  const [billProof, setBillProof] = useState('');
  const [uploadingProof, setUploadingProof] = useState(false);

  // New Winning Form
  const [winTitle, setWinTitle] = useState('');
  const [winEvent, setWinEvent] = useState('');
  const [winAmount, setWinAmount] = useState('');
  const [winDate, setWinDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [winNotes, setWinNotes] = useState('');
  const [winProof, setWinProof] = useState('');
  const [uploadingWinProof, setUploadingWinProof] = useState(false);

  const syncWalletToCloud = (nextBills: WalletBill[], nextWinnings: WalletWinning[]) => {
    fetch('/api/wallet/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ bills: nextBills, winnings: nextWinnings }),
    }).catch(() => {});
  };

  useEffect(() => {
    let active = true;
    fetch('/api/wallet/sync')
      .then((res) => (res.ok ? res.json() : null))
      .then((payload: { ok?: boolean; bills?: WalletBill[]; winnings?: WalletWinning[] } | null) => {
        if (!active || !payload?.ok) return;
        const cloudBills = Array.isArray(payload.bills) ? payload.bills : [];
        const cloudWinnings = Array.isArray(payload.winnings) ? payload.winnings : [];
        if (cloudBills.length > 0 || cloudWinnings.length > 0) {
          setBills(cloudBills);
          setWinnings(cloudWinnings);
          saveJson(BILLS_KEY, cloudBills);
          saveJson(WINNINGS_KEY, cloudWinnings);
        } else {
          const localBills = loadJson<WalletBill[]>(BILLS_KEY, []);
          const localWinnings = loadJson<WalletWinning[]>(WINNINGS_KEY, []);
          if (localBills.length > 0 || localWinnings.length > 0) {
            syncWalletToCloud(localBills, localWinnings);
          }
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const persistBills = (next: WalletBill[]) => {
    setBills(next);
    saveJson(BILLS_KEY, next);
    syncWalletToCloud(next, winnings);
  };

  const persistWinnings = (next: WalletWinning[]) => {
    setWinnings(next);
    saveJson(WINNINGS_KEY, next);
    syncWalletToCloud(bills, next);
  };

  const stats = useMemo(() => {
    const totalWon = winnings.reduce((acc, w) => acc + (Number(w.amount) || 0), 0);
    const totalReimbursed = bills
      .filter((b) => b.status === 'reimbursed')
      .reduce((acc, b) => acc + (Number(b.amount) || 0), 0);
    const pendingBills = bills.filter((b) => b.status === 'pending' || b.status === 'approved');
    const pendingAmount = pendingBills.reduce((acc, b) => acc + (Number(b.amount) || 0), 0);
    const balance = totalWon - totalReimbursed;
    return {
      totalWon,
      totalReimbursed,
      pendingCount: pendingBills.length,
      pendingAmount,
      balance,
    };
  }, [bills, winnings]);

  const ledger = useMemo(() => {
    const winEntries = winnings.map((w) => ({
      id: w.id,
      ref: w.refNo,
      type: 'credit' as const,
      title: w.title,
      subtitle: w.event,
      amount: w.amount,
      date: w.date,
      createdAt: w.createdAt,
    }));
    const billEntries = bills
      .filter((b) => b.status === 'reimbursed')
      .map((b) => ({
        id: b.id,
        ref: b.billNo,
        type: 'debit' as const,
        title: b.title,
        subtitle: `Reimbursed to ${b.submittedByName}`,
        amount: b.amount,
        date: b.date,
        createdAt: b.createdAt,
      }));
    return [...winEntries, ...billEntries].sort(
      (a, b) => new Date(b.date || b.createdAt).getTime() - new Date(a.date || a.createdAt).getTime()
    );
  }, [bills, winnings]);

  const handleUploadBillProof = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingProof(true);
    try {
      const dataUrl = await compressImageToDataUrl(file);
      setBillProof(dataUrl);
      success('Receipt Attached', 'Proof photo ready to submit.');
    } catch (err: any) {
      error('Upload Failed', err?.message || 'Could not process image.');
    } finally {
      setUploadingProof(false);
    }
  };

  const handleUploadWinProof = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingWinProof(true);
    try {
      const dataUrl = await compressImageToDataUrl(file);
      setWinProof(dataUrl);
      success('Proof Attached', 'Winning certificate/photo ready.');
    } catch (err: any) {
      error('Upload Failed', err?.message || 'Could not process image.');
    } finally {
      setUploadingWinProof(false);
    }
  };

  const handleSubmitBill = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(billAmount);
    if (!billTitle.trim() || !numericAmount || numericAmount <= 0) {
      error('Invalid Bill', 'Please enter a valid expense title and amount.');
      return;
    }

    const billNo = generateNextNo('HLB', bills.length);
    const created: WalletBill = {
      id: `bill_${Date.now()}`,
      billNo,
      title: billTitle.trim(),
      category: billCategory,
      amount: numericAmount,
      date: billDate,
      upiId: billUpi.trim() || undefined,
      description: billDesc.trim(),
      proofUrl: billProof.trim() || undefined,
      submittedById: currentUser?.id || 'MEMBER',
      submittedByName: currentUser?.fullName || 'HackLab Member',
      submittedByMemberId: currentUser?.memberId || 'HL-XXXX',
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    persistBills([created, ...bills]);
    success('Bill Submitted', `Generated ${billNo} (${formatINR(numericAmount)}) for review.`);
    setBillTitle('');
    setBillAmount('');
    setBillDesc('');
    setBillUpi('');
    setBillProof('');
    setShowBillModal(false);
    setActiveSubTab('bills');
  };

  const handleSubmitWinning = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(winAmount);
    if (!winTitle.trim() || !numericAmount || numericAmount <= 0) {
      error('Invalid Entry', 'Please enter a winning title and prize amount.');
      return;
    }

    const refNo = generateNextNo('HLW', winnings.length);
    const created: WalletWinning = {
      id: `win_${Date.now()}`,
      refNo,
      title: winTitle.trim(),
      event: winEvent.trim() || 'Hackathon / Grant',
      amount: numericAmount,
      date: winDate,
      notes: winNotes.trim() || undefined,
      proofUrl: winProof.trim() || undefined,
      addedByName: currentUser?.fullName || 'President',
      createdAt: new Date().toISOString(),
    };

    persistWinnings([created, ...winnings]);
    success('Winning Added to Wallet', `${refNo}: +${formatINR(numericAmount)} credited.`);
    setWinTitle('');
    setWinEvent('');
    setWinAmount('');
    setWinNotes('');
    setWinProof('');
    setShowWinModal(false);
    setActiveSubTab('winnings');
  };

  const updateBillStatus = (bill: WalletBill, status: BillStatus) => {
    const next = bills.map((b) => (b.id === bill.id ? { ...b, status } : b));
    persistBills(next);
    const label =
      status === 'approved'
        ? 'Approved & pushed to reimbursement queue'
        : status === 'reimbursed'
          ? `Marked reimbursed (${formatINR(bill.amount)})`
          : 'Rejected';
    success(`Bill ${bill.billNo}`, label);
  };

  const handleDeleteBill = (bill: WalletBill) => {
    if (!window.confirm(`Delete bill ${bill.billNo}?`)) return;
    persistBills(bills.filter((b) => b.id !== bill.id));
    success('Bill Deleted', `${bill.billNo} removed.`);
  };

  const handleDeleteWinning = (win: WalletWinning) => {
    if (!window.confirm(`Delete winning ${win.refNo}?`)) return;
    persistWinnings(winnings.filter((w) => w.id !== win.id));
    success('Entry Deleted', `${win.refNo} removed.`);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-white flex items-center gap-2.5">
            <Wallet className="w-6 h-6 text-[#38BDF8]" />
            <span>Wallet by HackLab</span>
          </h2>
          <p className="text-xs text-[#9CA3AF] mt-0.5">
            Submit expense bills with receipts, track auto-generated bill numbers, manage reimbursements, and log prize winnings.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {canManageSystem && (
            <button
              type="button"
              onClick={() => setShowWinModal(true)}
              className="px-4 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-white font-bold text-xs inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Trophy className="w-3.5 h-3.5" />
              <span>Add Winning / Prize</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowBillModal(true)}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#0055FF] to-[#0099FF] text-white font-bold text-xs inline-flex items-center gap-2 shadow-[0_0_20px_-4px_rgba(0,102,255,0.45)] hover:brightness-110 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Submit Bill</span>
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl border border-white/10 bg-[#090B10] space-y-1">
          <div className="flex items-center justify-between text-xs text-[#9CA3AF]">
            <span>Wallet Balance</span>
            <BadgeIndianRupee className="w-4 h-4 text-[#38BDF8]" />
          </div>
          <p className={`text-2xl font-extrabold tabular-nums ${stats.balance < 0 ? 'text-red-400' : 'text-white'}`}>
            {formatINR(stats.balance)}
          </p>
          <p className="text-[11px] font-mono text-[#9CA3AF]">Winnings − Reimbursed</p>
        </div>

        <div className="p-5 rounded-2xl border border-white/10 bg-[#090B10] space-y-1">
          <div className="flex items-center justify-between text-xs text-[#9CA3AF]">
            <span>Total Won / Grants</span>
            <Trophy className="w-4 h-4 text-[#38BDF8]" />
          </div>
          <p className="text-2xl font-extrabold text-[#38BDF8] tabular-nums">
            {formatINR(stats.totalWon)}
          </p>
          <p className="text-[11px] font-mono text-[#9CA3AF]">{winnings.length} entries</p>
        </div>

        <div className="p-5 rounded-2xl border border-white/10 bg-[#090B10] space-y-1">
          <div className="flex items-center justify-between text-xs text-[#9CA3AF]">
            <span>Total Reimbursed</span>
            <CheckCircle2 className="w-4 h-4 text-[#38BDF8]" />
          </div>
          <p className="text-2xl font-extrabold text-white tabular-nums">
            {formatINR(stats.totalReimbursed)}
          </p>
          <p className="text-[11px] font-mono text-[#9CA3AF]">
            {bills.filter((b) => b.status === 'reimbursed').length} bills settled
          </p>
        </div>

        <div className="p-5 rounded-2xl border border-white/10 bg-[#090B10] space-y-1">
          <div className="flex items-center justify-between text-xs text-[#9CA3AF]">
            <span>Pending Bills</span>
            <Clock className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-2xl font-extrabold text-amber-300 tabular-nums">
            {formatINR(stats.pendingAmount)}
          </p>
          <p className="text-[11px] font-mono text-[#9CA3AF]">{stats.pendingCount} awaiting payout</p>
        </div>
      </div>

      {/* Sub-Tabs */}
      <div className="inline-flex p-1 rounded-2xl bg-[#0B0B0E] border border-white/10 gap-1">
        <button
          type="button"
          onClick={() => setActiveSubTab('bills')}
          className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
            activeSubTab === 'bills'
              ? 'bg-white text-black'
              : 'text-[#9CA3AF] hover:text-white'
          }`}
        >
          Bills &amp; Reimbursements ({bills.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveSubTab('winnings')}
          className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
            activeSubTab === 'winnings'
              ? 'bg-white text-black'
              : 'text-[#9CA3AF] hover:text-white'
          }`}
        >
          Winnings &amp; Prizes ({winnings.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveSubTab('ledger')}
          className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
            activeSubTab === 'ledger'
              ? 'bg-white text-black'
              : 'text-[#9CA3AF] hover:text-white'
          }`}
        >
          Wallet Ledger ({ledger.length})
        </button>
      </div>

      {/* BILLS TAB */}
      {activeSubTab === 'bills' && (
        <div className="space-y-3">
          {bills.length === 0 ? (
            <div className="p-12 rounded-2xl border border-dashed border-white/15 bg-[#090B10] text-center space-y-2">
              <Receipt className="w-8 h-8 text-[#38BDF8]/60 mx-auto" />
              <h3 className="text-sm font-bold text-white">No expense bills submitted yet</h3>
              <p className="text-xs text-[#9CA3AF]">
                Click <strong>Submit Bill</strong> to log an expense, get a unique Bill No., and attach your receipt proof.
              </p>
            </div>
          ) : (
            bills.map((bill) => (
              <div
                key={bill.id}
                className="p-5 rounded-2xl border border-white/10 bg-[#090B10] flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:border-[#0066FF]/35 transition-all"
              >
                <div className="flex items-start gap-4 flex-1 min-w-0">
                  {bill.proofUrl ? (
                    <button
                      type="button"
                      onClick={() => setPreviewProof({ url: bill.proofUrl!, title: `${bill.billNo} — ${bill.title}` })}
                      className="w-16 h-16 rounded-xl overflow-hidden border border-white/15 shrink-0 hover:border-[#38BDF8] cursor-pointer relative group"
                      title="View Receipt Proof"
                    >
                      <img src={bill.proofUrl} alt={bill.title} className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                        <Eye className="w-4 h-4 text-white" />
                      </div>
                    </button>
                  ) : (
                    <div className="w-16 h-16 rounded-xl bg-white/[0.04] border border-white/10 flex items-center justify-center shrink-0 text-[#38BDF8]">
                      <Receipt className="w-6 h-6" />
                    </div>
                  )}

                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-mono font-bold text-[#38BDF8] bg-[#0055FF]/15 border border-[#38BDF8]/30 px-2 py-0.5 rounded">
                        {bill.billNo}
                      </span>
                      <span className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded border ${STATUS_BADGE[bill.status]}`}>
                        {bill.status}
                      </span>
                      <span className="text-[10px] font-mono text-[#9CA3AF]">{bill.category}</span>
                      <span className="text-[10px] font-mono text-white/40">{bill.date}</span>
                    </div>
                    <h3 className="text-base font-bold text-white truncate">{bill.title}</h3>
                    <p className="text-xs text-[#9CA3AF] line-clamp-2">
                      {bill.description || 'No extra notes provided.'}
                    </p>
                    <p className="text-[11px] font-mono text-white/60">
                      Submitted by <strong className="text-white">{bill.submittedByName}</strong> ({bill.submittedByMemberId})
                      {bill.upiId ? ` • UPI: ${bill.upiId}` : ''}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end gap-2.5 shrink-0">
                  <span className="text-xl font-extrabold text-white tabular-nums">
                    {formatINR(bill.amount)}
                  </span>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {canManageSystem && bill.status === 'pending' && (
                      <>
                        <button
                          type="button"
                          onClick={() => updateBillStatus(bill, 'approved')}
                          className="px-3 py-1.5 rounded-lg bg-[#0055FF]/20 hover:bg-[#0055FF]/35 border border-[#38BDF8]/40 text-[#38BDF8] text-[11px] font-bold cursor-pointer"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => updateBillStatus(bill, 'reimbursed')}
                          className="px-3 py-1.5 rounded-lg bg-[#0055FF]/20 hover:bg-[#0055FF]/35 border border-[#38BDF8]/40 text-[#38BDF8] text-[11px] font-bold cursor-pointer"
                        >
                          Reimburse
                        </button>
                        <button
                          type="button"
                          onClick={() => updateBillStatus(bill, 'rejected')}
                          className="p-1.5 rounded-lg bg-white/[0.04] hover:bg-red-500/20 text-red-400 cursor-pointer"
                          title="Reject"
                        >
                          <XCircle className="w-4 h-4" />
                        </button>
                      </>
                    )}
                    {canManageSystem && bill.status === 'approved' && (
                      <button
                        type="button"
                        onClick={() => updateBillStatus(bill, 'reimbursed')}
                        className="px-3 py-1.5 rounded-lg bg-[#0055FF]/20 hover:bg-[#0055FF]/35 border border-[#38BDF8]/40 text-[#38BDF8] text-[11px] font-bold cursor-pointer"
                      >
                        Mark Reimbursed
                      </button>
                    )}
                    {canManageSystem && (
                      <button
                        type="button"
                        onClick={() => handleDeleteBill(bill)}
                        className="p-1.5 rounded-lg bg-white/[0.04] hover:bg-red-500/20 text-red-400 cursor-pointer"
                        title="Delete Bill"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* WINNINGS TAB */}
      {activeSubTab === 'winnings' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {winnings.length === 0 ? (
            <div className="md:col-span-2 p-12 rounded-2xl border border-dashed border-white/15 bg-[#090B10] text-center space-y-2">
              <Trophy className="w-8 h-8 text-[#38BDF8]/60 mx-auto" />
              <h3 className="text-sm font-bold text-white">No winnings or grants logged yet</h3>
              <p className="text-xs text-[#9CA3AF]">
                Whenever HackLab wins a hackathon prize or receives a grant, log it here to credit the wallet.
              </p>
            </div>
          ) : (
            winnings.map((w) => (
              <div
                key={w.id}
                className="p-5 rounded-2xl border border-white/10 bg-[#090B10] flex flex-col justify-between gap-4 hover:border-[#0066FF]/45 transition-all"
              >
                <div className="flex items-start gap-4">
                  {w.proofUrl ? (
                    <button
                      type="button"
                      onClick={() => setPreviewProof({ url: w.proofUrl!, title: `${w.refNo} — ${w.title}` })}
                      className="w-16 h-16 rounded-xl overflow-hidden border border-white/15 shrink-0 cursor-pointer"
                    >
                      <img src={w.proofUrl} alt={w.title} className="w-full h-full object-cover" />
                    </button>
                  ) : (
                    <div className="w-14 h-14 rounded-xl bg-[#0055FF]/15 border border-[#38BDF8]/30 flex items-center justify-center shrink-0 text-[#38BDF8]">
                      <Trophy className="w-6 h-6" />
                    </div>
                  )}
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-mono text-[#38BDF8] bg-[#0055FF]/15 border border-[#38BDF8]/30 px-2 py-0.5 rounded">
                        {w.refNo}
                      </span>
                      <span className="text-[10px] font-mono text-[#9CA3AF]">{w.date}</span>
                    </div>
                    <h3 className="text-base font-bold text-white truncate">{w.title}</h3>
                    <p className="text-xs text-[#9CA3AF]">{w.event}</p>
                    {w.notes && <p className="text-[11px] text-zinc-400">{w.notes}</p>}
                  </div>
                </div>
                <div className="pt-3 border-t border-white/[0.06] flex items-center justify-between">
                  <span className="text-lg font-extrabold text-[#38BDF8] tabular-nums">
                    +{formatINR(w.amount)}
                  </span>
                  {canManageSystem && (
                    <button
                      type="button"
                      onClick={() => handleDeleteWinning(w)}
                      className="p-1.5 rounded-lg bg-white/[0.04] hover:bg-red-500/20 text-red-400 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* LEDGER TAB */}
      {activeSubTab === 'ledger' && (
        <div className="rounded-2xl border border-white/10 bg-[#090B10] overflow-hidden">
          {ledger.length === 0 ? (
            <div className="p-10 text-center text-xs text-[#9CA3AF]">
              No settled transactions yet. Winnings &amp; reimbursed bills appear here automatically.
            </div>
          ) : (
            <div className="divide-y divide-white/[0.06]">
              {ledger.map((tx) => (
                <div key={tx.id} className="px-5 py-3.5 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        tx.type === 'credit'
                          ? 'bg-[#0055FF]/15 text-[#38BDF8]'
                          : 'bg-red-500/15 text-red-400'
                      }`}
                    >
                      {tx.type === 'credit' ? (
                        <ArrowDownLeft className="w-4 h-4" />
                      ) : (
                        <ArrowUpRight className="w-4 h-4" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-white truncate">
                        {tx.title}{' '}
                        <span className="text-[10px] font-mono text-[#9CA3AF] font-normal">
                          ({tx.ref})
                        </span>
                      </p>
                      <p className="text-[11px] text-[#9CA3AF] truncate">
                        {tx.subtitle} • {tx.date}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`text-sm font-mono font-bold tabular-nums shrink-0 ${
                      tx.type === 'credit' ? 'text-[#38BDF8]' : 'text-red-400'
                    }`}
                  >
                    {tx.type === 'credit' ? '+' : '-'}
                    {formatINR(tx.amount)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SUBMIT BILL MODAL */}
      {showBillModal && (
        <div
          onClick={() => setShowBillModal(false)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleSubmitBill}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl border border-white/15 bg-[#0B0B0E] p-6 space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <h3 className="text-lg font-bold text-white">Submit Expense Bill</h3>
                <p className="text-[11px] font-mono text-[#38BDF8]">
                  Next Bill No: {generateNextNo('HLB', bills.length)}
                </p>
              </div>
              <button type="button" onClick={() => setShowBillModal(false)} className="text-[#9CA3AF] hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="text-xs text-white/80 block mb-1">Expense Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. ESP32-S3 + Sensors for Buddy"
                  value={billTitle}
                  onChange={(e) => setBillTitle(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#38BDF8]"
                />
              </div>
              <div>
                <label className="text-xs text-white/80 block mb-1">Amount (₹) *</label>
                <input
                  type="number"
                  required
                  min={1}
                  placeholder="e.g. 1250"
                  value={billAmount}
                  onChange={(e) => setBillAmount(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#38BDF8]"
                />
              </div>
              <div>
                <label className="text-xs text-white/80 block mb-1">Date</label>
                <input
                  type="date"
                  value={billDate}
                  onChange={(e) => setBillDate(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#38BDF8]"
                />
              </div>
              <div>
                <label className="text-xs text-white/80 block mb-1">Category</label>
                <select
                  value={billCategory}
                  onChange={(e) => setBillCategory(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-[#0B0B0E] border border-white/10 text-xs text-white focus:outline-none"
                >
                  {BILL_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs text-white/80 block mb-1">UPI ID (for payout)</label>
                <input
                  type="text"
                  placeholder="name@upi"
                  value={billUpi}
                  onChange={(e) => setBillUpi(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white font-mono focus:outline-none focus:border-[#38BDF8]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs text-white/80 block mb-1">Description / Reason</label>
                <textarea
                  rows={2}
                  placeholder="Where was this spent and for which project/event?"
                  value={billDesc}
                  onChange={(e) => setBillDesc(e.target.value)}
                  className="w-full p-3 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#38BDF8]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs text-white/80 block mb-1.5">Receipt / Bill Proof Photo</label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <label className="px-3.5 py-2 rounded-xl bg-[#0055FF]/15 border border-[#0066FF]/40 text-xs font-semibold text-[#38BDF8] hover:bg-[#0055FF]/25 cursor-pointer inline-flex items-center justify-center gap-2 shrink-0">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploadingProof ? 'Processing...' : 'Upload Proof'}</span>
                    <input type="file" accept="image/*" onChange={handleUploadBillProof} className="hidden" />
                  </label>
                  <input
                    type="text"
                    placeholder="Or paste receipt image URL"
                    value={billProof}
                    onChange={(e) => setBillProof(e.target.value)}
                    className="flex-1 px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
                  />
                </div>
                {billProof && (
                  <div className="mt-2 relative h-28 rounded-xl overflow-hidden border border-white/10">
                    <img src={billProof} alt="Proof preview" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setBillProof('')}
                      className="absolute top-2 right-2 p-1 rounded-lg bg-black/80 text-white cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="pt-3 border-t border-white/10 flex justify-end gap-2">
              <button type="button" onClick={() => setShowBillModal(false)} className="px-4 py-2 rounded-xl border border-white/10 text-xs text-white cursor-pointer">
                Cancel
              </button>
              <button type="submit" className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#0055FF] to-[#0099FF] text-white font-bold text-xs cursor-pointer">
                Push to Wallet
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ADD WINNING MODAL */}
      {showWinModal && (
        <div
          onClick={() => setShowWinModal(false)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleSubmitWinning}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl border border-white/15 bg-[#0B0B0E] p-6 space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <h3 className="text-lg font-bold text-white">Add Winning / Grant</h3>
                <p className="text-[11px] font-mono text-[#38BDF8]">
                  Next Ref: {generateNextNo('HLW', winnings.length)}
                </p>
              </div>
              <button type="button" onClick={() => setShowWinModal(false)} className="text-[#9CA3AF] hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="text-xs text-white/80 block mb-1">Winning / Grant Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 1st Place Cash Prize"
                  value={winTitle}
                  onChange={(e) => setWinTitle(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#38BDF8]"
                />
              </div>
              <div>
                <label className="text-xs text-white/80 block mb-1">Amount Won (₹) *</label>
                <input
                  type="number"
                  required
                  min={1}
                  placeholder="e.g. 25000"
                  value={winAmount}
                  onChange={(e) => setWinAmount(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#38BDF8]"
                />
              </div>
              <div>
                <label className="text-xs text-white/80 block mb-1">Date</label>
                <input
                  type="date"
                  value={winDate}
                  onChange={(e) => setWinDate(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#38BDF8]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs text-white/80 block mb-1">Event / Sponsor / Source</label>
                <input
                  type="text"
                  placeholder="e.g. CodeX 3.0 / College Lab Grant"
                  value={winEvent}
                  onChange={(e) => setWinEvent(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#38BDF8]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs text-white/80 block mb-1">Notes / Team</label>
                <textarea
                  rows={2}
                  value={winNotes}
                  onChange={(e) => setWinNotes(e.target.value)}
                  className="w-full p-3 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#38BDF8]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs text-white/80 block mb-1.5">Certificate / Proof Photo</label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <label className="px-3.5 py-2 rounded-xl bg-[#0055FF]/15 border border-[#0066FF]/40 text-xs font-semibold text-[#38BDF8] hover:bg-[#0055FF]/25 cursor-pointer inline-flex items-center justify-center gap-2 shrink-0">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploadingWinProof ? 'Processing...' : 'Upload Proof'}</span>
                    <input type="file" accept="image/*" onChange={handleUploadWinProof} className="hidden" />
                  </label>
                  <input
                    type="text"
                    placeholder="Or paste image URL"
                    value={winProof}
                    onChange={(e) => setWinProof(e.target.value)}
                    className="flex-1 px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-white/10 flex justify-end gap-2">
              <button type="button" onClick={() => setShowWinModal(false)} className="px-4 py-2 rounded-xl border border-white/10 text-xs text-white cursor-pointer">
                Cancel
              </button>
              <button type="submit" className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#0055FF] to-[#0099FF] text-white font-bold text-xs cursor-pointer">
                Credit to Wallet
              </button>
            </div>
          </form>
        </div>
      )}

      {/* PROOF LIGHTBOX */}
      {previewProof && (
        <div
          onClick={() => setPreviewProof(null)}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
        >
          <div onClick={(e) => e.stopPropagation()} className="max-w-2xl w-full rounded-2xl border border-white/15 bg-[#0B0B0E] overflow-hidden">
            <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between">
              <span className="text-sm font-bold text-white truncate">{previewProof.title}</span>
              <button type="button" onClick={() => setPreviewProof(null)} className="text-xs text-[#9CA3AF] hover:text-white cursor-pointer">
                Close
              </button>
            </div>
            <div className="bg-black flex items-center justify-center max-h-[75vh]">
              <img src={previewProof.url} alt={previewProof.title} className="max-h-[75vh] w-auto object-contain" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
