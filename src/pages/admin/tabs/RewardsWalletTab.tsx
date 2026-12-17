import React, { useState } from 'react';
import { DataService } from '../../../services/dataService';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import { RewardItem, WalletTransaction, RewardRedemption } from '../../../types';
import {
  Coins,
  Plus,
  ArrowUpRight,
  ArrowDownLeft,
  CheckCircle2,
  XCircle,
  PackageCheck,
  Gift,
  Clock,
  Sparkles,
} from 'lucide-react';

export const RewardsWalletTab: React.FC = () => {
  const { canManageSystem, currentUser } = useAuth();
  const { success, error } = useToast();

  const [rewards, setRewards] = useState<RewardItem[]>(() => DataService.getRewards());
  const [redemptions, setRedemptions] = useState<RewardRedemption[]>(() => DataService.getRedemptions());
  const [transactions, setTransactions] = useState<WalletTransaction[]>(() => DataService.getWalletTransactions());
  const users = DataService.getUsers();

  const [activeSubTab, setActiveSubTab] = useState<'rewards' | 'redemptions' | 'transactions'>('rewards');
  const [showAddRewardModal, setShowAddRewardModal] = useState(false);
  const [showDisburseModal, setShowDisburseModal] = useState(false);

  // New Reward Form
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newCost, setNewCost] = useState(1000);
  const [newCategory, setNewCategory] = useState<RewardItem['category']>('swag');
  const [newStock, setNewStock] = useState(10);

  // Disburse Form
  const [targetUserId, setTargetUserId] = useState(users[0]?.id || '');
  const [disburseAmount, setDisburseAmount] = useState(250);
  const [disburseReason, setDisburseReason] = useState('Hackathon Bounty Disbursement');

  const refreshAll = () => {
    setRewards(DataService.getRewards());
    setRedemptions(DataService.getRedemptions());
    setTransactions(DataService.getWalletTransactions());
  };

  const handleCreateReward = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newDesc) return;

    DataService.createReward({
      title: newTitle,
      description: newDesc,
      pointsCost: newCost,
      category: newCategory,
      stock: newStock,
      icon: 'Gift',
      active: true,
    });

    success('Reward Published', `${newTitle} has been added to the member store.`);
    setShowAddRewardModal(false);
    refreshAll();
  };

  const handleDisbursePoints = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = DataService.addPoints(
      targetUserId,
      disburseAmount,
      disburseReason,
      currentUser?.id || 'ADMIN'
    );

    if (ok) {
      const u = users.find((x) => x.id === targetUserId);
      success('Points Transferred', `${disburseAmount >= 0 ? '+' : ''}${disburseAmount} pts credited to ${u?.fullName}.`);
      setShowDisburseModal(false);
      refreshAll();
    }
  };

  const handleRedemptionStatus = (id: string, status: RewardRedemption['status']) => {
    DataService.updateRedemptionStatus(id, status);
    success('Redemption Updated', `Status changed to ${status}.`);
    refreshAll();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-white">Wallet & Rewards System</h2>
          <p className="text-xs text-[#9CA3AF] mt-0.5">
            Manage student hack points, prize pool disbursements, rewards store catalog, and merchandise fulfillment.
          </p>
        </div>

        {canManageSystem && (
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowDisburseModal(true)}
              className="px-4 py-2.5 rounded-xl bg-white/[0.04] hover:bg-white/10 text-white border border-white/10 font-bold text-xs flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Coins className="w-3.5 h-3.5 text-[#FFFFFF]" />
              <span>Credit / Debit Hack Points</span>
            </button>

            <button
              onClick={() => setShowAddRewardModal(true)}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#FFFFFF] to-[#D4D4D8] text-black font-bold text-xs flex items-center gap-2 shadow-lg shadow-[#FFFFFF]/20 hover:brightness-105 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>Add Reward</span>
            </button>
          </div>
        )}
      </div>

      {/* Sub-tab navigation */}
      <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-[#0B0B0E] border border-white/10 self-start">
        <button
          onClick={() => setActiveSubTab('rewards')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
            activeSubTab === 'rewards'
              ? 'bg-[#FFFFFF] text-black font-bold shadow-md shadow-[#FFFFFF]/20'
              : 'text-[#9CA3AF] hover:text-white'
          }`}
        >
          Reward Items ({rewards.length})
        </button>
        <button
          onClick={() => setActiveSubTab('redemptions')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
            activeSubTab === 'redemptions'
              ? 'bg-[#FFFFFF] text-black font-bold shadow-md shadow-[#FFFFFF]/20'
              : 'text-[#9CA3AF] hover:text-white'
          }`}
        >
          Redemptions Queue ({redemptions.filter((r) => r.status === 'pending').length} pending)
        </button>
        <button
          onClick={() => setActiveSubTab('transactions')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
            activeSubTab === 'transactions'
              ? 'bg-[#FFFFFF] text-black font-bold shadow-md shadow-[#FFFFFF]/20'
              : 'text-[#9CA3AF] hover:text-white'
          }`}
        >
          Transaction History ({transactions.length})
        </button>
      </div>

      {/* SUB-TAB 1: REWARDS STORE */}
      {activeSubTab === 'rewards' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {rewards.map((rew) => (
            <div
              key={rew.id}
              className="p-6 rounded-2xl border border-white/10 bg-[#0B0B0E] flex flex-col justify-between hover:border-white/20 transition-all space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/[0.04] text-[#FFFFFF] font-bold uppercase">
                    {rew.category}
                  </span>
                  <span className="text-xs font-mono text-[#9CA3AF]">
                    Stock: <strong className="text-white">{rew.stock}</strong>
                  </span>
                </div>

                <h3 className="text-base font-bold text-white">{rew.title}</h3>
                <p className="text-xs text-[#9CA3AF] leading-relaxed line-clamp-3">
                  {rew.description}
                </p>
              </div>

              <div className="pt-4 border-t border-white/[0.08] flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-[#FFFFFF] font-mono font-bold text-sm">
                  <Coins className="w-4 h-4" />
                  <span>{rew.pointsCost} PTS</span>
                </div>

                <button
                  onClick={() => {
                    if (!currentUser) return;
                    const res = DataService.redeemReward(rew.id, currentUser);
                    if (res.success) {
                      success('Reward Redeemed', res.message);
                      refreshAll();
                    } else {
                      error('Unable to Redeem', res.message);
                    }
                  }}
                  disabled={rew.stock <= 0 || (currentUser?.points || 0) < rew.pointsCost}
                  className="px-3 py-1.5 rounded-lg bg-[#FFFFFF]/10 hover:bg-[#FFFFFF]/20 text-[#FFFFFF] border border-[#FFFFFF]/30 text-xs font-semibold transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  Redeem
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* SUB-TAB 2: REDEMPTIONS QUEUE */}
      {activeSubTab === 'redemptions' && (
        <div className="rounded-2xl border border-white/10 bg-[#0B0B0E] overflow-hidden shadow-xl">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-white/10 bg-white/[0.02] text-[#9CA3AF] font-mono uppercase text-[10px]">
              <tr>
                <th className="py-3 px-4">Member</th>
                <th className="py-3 px-4">Reward Item</th>
                <th className="py-3 px-4">Points Spent</th>
                <th className="py-3 px-4">Date Requested</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06] text-white/90">
              {redemptions.map((rdm) => (
                <tr key={rdm.id} className="hover:bg-white/[0.02] transition-colors">
                  <td className="py-3 px-4 font-bold text-white">{rdm.userName}</td>
                  <td className="py-3 px-4">{rdm.rewardTitle}</td>
                  <td className="py-3 px-4 font-mono font-semibold text-[#FFFFFF]">
                    {rdm.pointsSpent} pts
                  </td>
                  <td className="py-3 px-4 font-mono text-[#9CA3AF]">
                    {new Date(rdm.requestedAt).toLocaleDateString()}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`inline-block px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${
                        rdm.status === 'pending'
                          ? 'bg-yellow-500/15 text-yellow-400'
                          : rdm.status === 'fulfilled'
                          ? 'bg-white/15 text-zinc-200'
                          : 'bg-blue-500/15 text-blue-400'
                      }`}
                    >
                      {rdm.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    {canManageSystem && rdm.status === 'pending' && (
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleRedemptionStatus(rdm.id, 'fulfilled')}
                          className="px-2 py-1 rounded bg-[#FFFFFF]/10 hover:bg-[#FFFFFF]/20 text-[#FFFFFF] text-[10px] font-bold"
                        >
                          Fulfill
                        </button>
                        <button
                          onClick={() => handleRedemptionStatus(rdm.id, 'rejected')}
                          className="px-2 py-1 rounded bg-red-500/10 hover:bg-red-500/20 text-red-400 text-[10px]"
                        >
                          Reject
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* SUB-TAB 3: TRANSACTION LOG */}
      {activeSubTab === 'transactions' && (
        <div className="rounded-2xl border border-white/10 bg-[#0B0B0E] overflow-hidden shadow-xl">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-white/10 bg-white/[0.02] text-[#9CA3AF] font-mono uppercase text-[10px]">
              <tr>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">Recipient</th>
                <th className="py-3 px-4">Amount</th>
                <th className="py-3 px-4">Reason & Audit Trail</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4 text-right">Disbursed By</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06] text-white/90">
              {transactions.map((tx) => (
                <tr key={tx.id} className="hover:bg-white/[0.02] transition-colors">
                  <td className="py-3 px-4">
                    {tx.type === 'credit' ? (
                      <span className="flex items-center gap-1 text-zinc-200 font-mono text-[11px] font-bold">
                        <ArrowDownLeft className="w-3.5 h-3.5" />
                        <span>CREDIT</span>
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-red-400 font-mono text-[11px] font-bold">
                        <ArrowUpRight className="w-3.5 h-3.5" />
                        <span>DEBIT</span>
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 font-bold text-white">{tx.userName || tx.userId}</td>
                  <td className="py-3 px-4 font-mono font-bold text-[#FFFFFF]">
                    {tx.type === 'credit' ? `+${tx.amount}` : `-${tx.amount}`} pts
                  </td>
                  <td className="py-3 px-4 text-white/80">{tx.reason}</td>
                  <td className="py-3 px-4 font-mono text-[#9CA3AF]">
                    {new Date(tx.createdAt).toLocaleDateString()}
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-[10px] text-white/50">
                    {tx.createdBy}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Disburse Modal */}
      {showDisburseModal && (
        <div
          onClick={() => setShowDisburseModal(false)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleDisbursePoints}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-white/15 bg-[#111115] p-6 space-y-4 shadow-2xl relative"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-base font-bold text-white">Disburse Hack Points</h3>
              <button
                type="button"
                onClick={() => setShowDisburseModal(false)}
                className="text-[#9CA3AF] hover:text-white text-xs font-mono"
              >
                ✕
              </button>
            </div>

            <div>
              <label className="text-xs text-white/80 block mb-1">Select Member</label>
              <select
                value={targetUserId}
                onChange={(e) => setTargetUserId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
              >
                {users.map((u) => (
                  <option key={u.id} value={u.id} className="bg-[#0B0B0E]">
                    {u.fullName} ({u.memberId}) — Currently: {u.points} pts
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs text-white/80 block mb-1">Hack Points Amount</label>
              <input
                type="number"
                required
                value={disburseAmount}
                onChange={(e) => setDisburseAmount(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs text-white/80 block mb-1">Transaction Reason</label>
              <input
                type="text"
                required
                value={disburseReason}
                onChange={(e) => setDisburseReason(e.target.value)}
                placeholder="e.g. 1st Place MIT Hackathon Bounty"
                className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
              />
            </div>

            <div className="pt-3 border-t border-white/10 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowDisburseModal(false)}
                className="px-4 py-2 rounded-xl border border-white/10 text-xs text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#FFFFFF] text-black font-bold text-xs"
              >
                Confirm Transfer
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Add Reward Modal */}
      {showAddRewardModal && (
        <div
          onClick={() => setShowAddRewardModal(false)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleCreateReward}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-white/15 bg-[#111115] p-6 space-y-4 shadow-2xl relative"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-base font-bold text-white">Create Store Reward</h3>
              <button
                type="button"
                onClick={() => setShowAddRewardModal(false)}
                className="text-[#9CA3AF] hover:text-white text-xs font-mono"
              >
                ✕
              </button>
            </div>

            <div>
              <label className="text-xs text-white/80 block mb-1">Reward Title *</label>
              <input
                type="text"
                required
                placeholder="e.g. HackLab Stealth Founder Hoodie"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#FFFFFF]/50"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-white/80 block mb-1">Cost in Hack Points</label>
                <input
                  type="number"
                  required
                  value={newCost}
                  onChange={(e) => setNewCost(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs text-white/80 block mb-1">Initial Stock</label>
                <input
                  type="number"
                  required
                  value={newStock}
                  onChange={(e) => setNewStock(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="text-xs text-white/80 block mb-1">Category</label>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as any)}
                className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
              >
                <option value="swag" className="bg-[#0B0B0E]">Exclusive Merch / Swag</option>
                <option value="hardware" className="bg-[#0B0B0E]">Hardware Kit / Device</option>
                <option value="cloud_credits" className="bg-[#0B0B0E]">Cloud / GPU Compute Credits</option>
                <option value="mentorship" className="bg-[#0B0B0E]">VC / Founder Mentorship</option>
                <option value="ticket" className="bg-[#0B0B0E]">Conference Ticket</option>
              </select>
            </div>

            <div>
              <label className="text-xs text-white/80 block mb-1">Description *</label>
              <textarea
                required
                rows={3}
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                className="w-full p-3 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none"
              />
            </div>

            <div className="pt-3 border-t border-white/10 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddRewardModal(false)}
                className="px-4 py-2 rounded-xl border border-white/10 text-xs text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#FFFFFF] text-black font-bold text-xs"
              >
                Publish Reward
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
