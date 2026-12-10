import React, { useState, useMemo } from 'react';
import { User, Transaction } from '../types';
import { t } from '../localization';
import { ConciergeContext } from '../components/ConciergeDesk';
import { getCorridorTheme, isFrench } from '../corridorTheme';

type SortField = 'name' | 'category' | 'date' | 'amount';
type SortOrder = 'asc' | 'desc';
type FilterType = 'all' | 'debit' | 'credit' | 'deposit';

interface HistoryProps {
  user: User;
  transactions: Transaction[];
  onOpenConcierge?: (ctx?: ConciergeContext) => void;
}

const CATEGORY_DOTS: Record<string, string> = {
  Deposit: 'bg-emerald-600',
  Electricity: 'bg-amber-500',
  Internet: 'bg-sky-600',
  Crypto: 'bg-orange-500',
  Savings: 'bg-teal-600',
  Investment: 'bg-amber-600',
  Loan: 'bg-blue-600',
  Settlement: 'bg-violet-600',
  'B2B Disbursement': 'bg-cyan-700',
  Withdrawal: 'bg-rose-600',
};

const CATEGORY_FR: Record<string, string> = {
  Deposit: 'Dépôt',
  Electricity: 'Électricité',
  Internet: 'Internet',
  Crypto: 'Crypto',
  Savings: 'Épargne',
  Investment: 'Investissement',
  Loan: 'Crédit',
  Settlement: 'Règlement',
  'B2B Disbursement': 'Paiement B2B',
  Withdrawal: 'Retrait',
  Government: 'Administration',
  Transfer: 'Transfert',
};

const History: React.FC<HistoryProps> = ({ user, transactions, onOpenConcierge }) => {
  const theme = getCorridorTheme(user.country);
  const fr = isFrench(user.country);

  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState<SortField>('date');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [filterType, setFilterType] = useState<FilterType>('all');
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);

  const currencySymbol = theme.symbol;

  const formatCategory = (cat: string) => (fr ? CATEGORY_FR[cat] || cat : cat);
  const formatStatus = (status: string) => {
    if (!fr) return status;
    if (status === 'completed') return 'Effectué';
    if (status === 'pending') return 'En attente';
    if (status === 'failed') return 'Échoué';
    return status;
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  const processedTransactions = useMemo(() => {
    let filtered = transactions.filter(
      tx =>
        tx.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tx.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tx.id.toLowerCase().includes(searchTerm.toLowerCase())
    );
    if (filterType !== 'all') {
      if (filterType === 'deposit') filtered = filtered.filter(tx => tx.category === 'Deposit');
      else filtered = filtered.filter(tx => tx.type === filterType);
    }
    return [...filtered].sort((a, b) => {
      if (sortField === 'amount') return sortOrder === 'asc' ? a.amount - b.amount : b.amount - a.amount;
      if (sortField === 'name') return sortOrder === 'asc' ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name);
      if (sortField === 'category') {
        return sortOrder === 'asc' ? a.category.localeCompare(b.category) : b.category.localeCompare(a.category);
      }
      return 0;
    });
  }, [transactions, searchTerm, sortField, sortOrder, filterType]);

  const totalInflow = useMemo(
    () => transactions.filter(tx => tx.type === 'credit').reduce((s, tx) => s + tx.amount, 0),
    [transactions]
  );
  const totalOutflow = useMemo(
    () => transactions.filter(tx => tx.type === 'debit').reduce((s, tx) => s + tx.amount, 0),
    [transactions]
  );

  return (
    <div className="space-y-8 pb-12">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-5">
        <div>
          <p className={`text-xs font-semibold ${theme.primaryText}`}>
            {fr ? 'Reçus Vérifiés & Journal d’Audit' : 'Verified Receipts & Audit Ledger'} · {user.currency}
          </p>
          <h1 className="font-display text-3xl md:text-4xl font-bold text-slate-900 mt-1">
            {t('history_title', user.country)}
          </h1>
          <p className="text-sm text-slate-500 mt-1">{t('history_desc', user.country)}</p>
        </div>

        <div className="flex flex-wrap gap-3">
          <div className="bg-white border border-[#EAE4D8] px-4 py-2.5 rounded-2xl shadow-xs">
            <p className="text-[11px] text-slate-500">{fr ? 'Total Entrées' : 'Total Inflow'}</p>
            <p className={`font-mono-num text-sm font-bold ${theme.primaryText}`}>
              +{currencySymbol}
              {totalInflow.toLocaleString()}
            </p>
          </div>
          <div className="bg-white border border-[#EAE4D8] px-4 py-2.5 rounded-2xl shadow-xs">
            <p className="text-[11px] text-slate-500">{fr ? 'Total Payé' : 'Total Paid Out'}</p>
            <p className="font-mono-num text-sm font-bold text-slate-900">
              -{currencySymbol}
              {totalOutflow.toLocaleString()}
            </p>
          </div>
        </div>
      </header>

      <div className="relative bg-white rounded-3xl border border-[#EAE4D8] shadow-sm overflow-hidden flex flex-col min-h-[540px]">
        <div className="h-1 w-full" style={{ background: theme.topStripeGradient }} />
        <div className="p-5 md:p-6 border-b border-[#F0ECE2] bg-[#FAF8F4]/60">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="flex-1 relative">
              <svg
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
              <input
                type="text"
                placeholder={t('history_search', user.country)}
                className={`w-full bg-white border border-[#E5DFD3] rounded-xl pl-11 pr-4 py-3 text-sm font-medium text-slate-800 outline-none ${theme.ringFocus} transition-all`}
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="flex gap-1.5 bg-white border border-[#E5DFD3] p-1 rounded-xl">
              {(
                [
                  { id: 'all', label: fr ? 'Tout' : 'All' },
                  { id: 'debit', label: t('history_sent', user.country) },
                  { id: 'credit', label: t('history_received', user.country) },
                  { id: 'deposit', label: t('history_deposits', user.country) },
                ] as const
              ).map(f => (
                <button
                  key={f.id}
                  onClick={() => setFilterType(f.id)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all ${
                    filterType === f.id ? theme.activePill : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-x-auto luxury-scrollbar">
          {processedTransactions.length > 0 ? (
            <table className="w-full text-left border-collapse min-w-[780px]">
              <thead className="sticky top-0 z-10 bg-white border-b border-[#EAE4D8]">
                <tr className="text-xs font-semibold text-slate-500">
                  <th className="py-4 pl-7 cursor-pointer hover:text-slate-900" onClick={() => handleSort('name')}>
                    {t('history_for', user.country)}
                  </th>
                  <th className="py-4 cursor-pointer hover:text-slate-900" onClick={() => handleSort('category')}>
                    {t('history_cat', user.country)}
                  </th>
                  <th className="py-4 cursor-pointer hover:text-slate-900" onClick={() => handleSort('date')}>
                    {t('history_when', user.country)}
                  </th>
                  <th className="py-4 text-right cursor-pointer hover:text-slate-900" onClick={() => handleSort('amount')}>
                    {t('history_amount', user.country)}
                  </th>
                  <th className="py-4 pr-7 text-right">{fr ? 'Reçu & Aide' : 'Receipt & Care'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3EFE6]">
                {processedTransactions.map(tx => {
                  const dotColor = CATEGORY_DOTS[tx.category] || 'bg-slate-400';
                  return (
                    <tr key={tx.id} className="hover:bg-[#FAF8F4] transition-colors">
                      <td className="py-4 pl-7">
                        <p className="font-bold text-slate-900 text-sm">{tx.name}</p>
                        <p className="font-mono-num text-[11px] text-slate-400 mt-0.5">
                          {fr ? 'Réf :' : 'Ref:'} {tx.id.toUpperCase()}
                        </p>
                      </td>
                      <td className="py-4">
                        <span className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
                          <span className={`w-2 h-2 rounded-full ${dotColor}`} />
                          {formatCategory(tx.category)}
                        </span>
                      </td>
                      <td className="py-4">
                        <span className="font-mono-num text-xs text-slate-600">{tx.date}</span>
                      </td>
                      <td className="py-4 text-right">
                        <span
                          className={`font-mono-num font-bold text-sm ${
                            tx.type === 'credit' ? 'text-emerald-700' : 'text-slate-900'
                          }`}
                        >
                          {tx.type === 'credit' ? '+' : '-'}
                          {currencySymbol}
                          {tx.amount.toLocaleString()}
                        </span>
                      </td>
                      <td className="py-4 pr-7 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            onClick={() => setSelectedTx(tx)}
                            className="px-3 py-1.5 rounded-lg bg-[#FAF8F4] border border-[#E5DFD3] hover:border-slate-400 text-xs font-semibold text-slate-700 hover:text-slate-900 transition-colors"
                          >
                            {fr ? 'Reçu' : 'Receipt'}
                          </button>
                          {onOpenConcierge && (
                            <button
                              onClick={() => onOpenConcierge({ transaction: tx })}
                              className={`px-3 py-1.5 rounded-lg ${theme.softBg} ${theme.softHover} text-xs font-semibold ${theme.primaryText} transition-colors`}
                            >
                              {fr ? 'Aide' : 'Get Help'}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <div className="py-20 text-center px-6 space-y-2">
              <p className="font-display text-2xl font-semibold text-slate-800">
                {fr ? 'Aucune transaction correspondante' : 'No matching transactions'}
              </p>
              <p className="text-sm text-slate-500 max-w-sm mx-auto">
                {fr
                  ? 'Vos factures, transferts, dépôts et ordres crypto apparaîtront ici avec reçus instantanés et conciergerie.'
                  : 'Your completed bills, transfers, deposits, and crypto orders will appear here with instant receipts and concierge care.'}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* TRANSACTION RECEIPT MODAL */}
      {selectedTx && (
        <div
          className="fixed inset-0 z-[180] bg-slate-950/75 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={() => setSelectedTx(null)}
        >
          <div
            className="relative overflow-hidden bg-white w-full max-w-md rounded-3xl p-8 shadow-2xl border border-[#EAE4D8] animate-in zoom-in-95 space-y-6"
            onClick={e => e.stopPropagation()}
          >
            <div className="absolute top-0 left-0 right-0 h-1.5" style={{ background: theme.topStripeGradient }} />
            <div className="flex justify-between items-start">
              <div>
                <p className={`text-xs font-semibold ${theme.primaryText}`}>
                  {fr ? 'Reçu de Paiement Vérifié' : 'Verified Payment Receipt'}
                </p>
                <h3 className="font-display text-2xl font-bold text-slate-900 mt-0.5">{selectedTx.name}</h3>
              </div>
              <button
                onClick={() => setSelectedTx(null)}
                className="p-2 text-slate-400 hover:text-slate-900 rounded-xl hover:bg-slate-100"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="bg-[#FAF8F4] rounded-2xl p-5 border border-[#EAE4D8] text-center space-y-1">
              <p className="text-xs text-slate-500">{fr ? 'Montant Réglé' : 'Settled Amount'}</p>
              <p
                className={`font-mono-num text-3xl font-bold ${
                  selectedTx.type === 'credit' ? 'text-emerald-700' : 'text-slate-900'
                }`}
              >
                {selectedTx.type === 'credit' ? '+' : '-'}
                {currencySymbol}
                {selectedTx.amount.toLocaleString()}
              </p>
              <p className={`text-xs font-semibold ${theme.primaryText} capitalize`}>
                {formatStatus(selectedTx.status)}
              </p>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex justify-between py-2 border-b border-[#F2EDE3]">
                <span className="text-slate-500">{fr ? 'Payé pour' : 'Paid For'}</span>
                <span className="font-bold text-slate-900">{selectedTx.name}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-[#F2EDE3]">
                <span className="text-slate-500">{fr ? 'Catégorie' : 'Category'}</span>
                <span className="font-semibold text-slate-800">{formatCategory(selectedTx.category)}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-[#F2EDE3]">
                <span className="text-slate-500">{fr ? 'Date & Heure' : 'Date & Time'}</span>
                <span className="font-mono-num font-semibold text-slate-800">{selectedTx.date}</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-slate-500">{fr ? 'Référence' : 'Reference ID'}</span>
                <span className="font-mono-num font-semibold text-slate-800">{selectedTx.id.toUpperCase()}</span>
              </div>
            </div>

            <div className="flex gap-3">
              {onOpenConcierge && (
                <button
                  onClick={() => {
                    const tx = selectedTx;
                    setSelectedTx(null);
                    onOpenConcierge({ transaction: tx });
                  }}
                  className={`flex-1 py-3 ${theme.primaryBg} ${theme.primaryHover} text-white rounded-xl font-bold text-xs transition-all`}
                >
                  {fr ? 'Besoin d’aide ?' : 'Need Help With This?'}
                </button>
              )}
              <button
                onClick={() => setSelectedTx(null)}
                className="px-5 py-3 bg-[#FAF8F4] border border-[#E5DFD3] hover:bg-slate-100 text-slate-700 rounded-xl font-semibold text-xs transition-all"
              >
                {fr ? 'Fermer' : 'Close'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default History;
