import React, { useState, useEffect } from 'react';
import { User, Invoice } from '../types';
import { findNearbyBanksOrAgents } from '../geminiService';
import ServiceModal from '../components/ServiceModal';
import { ConciergeContext } from '../components/ConciergeDesk';
import { t } from '../localization';
import { getCorridorTheme, isFrench } from '../corridorTheme';

interface B2BPortalProps {
  user: User;
  onNewTransaction?: (amount: number, name: string, category: string) => void;
  onOpenConcierge?: (ctx?: ConciergeContext) => void;
  onNotify?: (msg: string, tone?: 'success' | 'info' | 'warning') => void;
}

const B2BPortal: React.FC<B2BPortalProps> = ({ user, onNewTransaction, onOpenConcierge, onNotify }) => {
  const theme = getCorridorTheme(user.country);
  const fr = isFrench(user.country);

  const [invoices, setInvoices] = useState<Invoice[]>([
    { id: '1', clientName: 'Globex Corp Africa', amount: 250000, dueDate: '2026-12-20', status: 'pending' },
    { id: '2', clientName: 'Sokoto Solar Energy', amount: 800000, dueDate: '2026-11-28', status: 'paid' },
    { id: '3', clientName: 'Lagos Tech Hub', amount: 150000, dueDate: '2026-12-01', status: 'overdue' },
  ]);
  const [invoiceFilter, setInvoiceFilter] = useState<'all' | 'pending' | 'paid' | 'overdue'>('all');
  const [showBulk, setShowBulk] = useState(false);
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [selectedGovService, setSelectedGovService] = useState<string | null>(null);
  const [bulkData, setBulkData] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const [bankNetwork, setBankNetwork] = useState<{ text: string; grounding: any } | null>(null);
  const [isSearchingBanks, setIsSearchingBanks] = useState(false);
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);

  const [newInvoice, setNewInvoice] = useState({ clientName: '', amount: '', dueDate: '' });

  useEffect(() => {
    const fallbacks = {
      Nigeria: { lat: 6.5244, lng: 3.3792 },
      Ghana: { lat: 5.6037, lng: -0.187 },
      Senegal: { lat: 14.7167, lng: -17.4677 },
    };
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        pos => setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        () => setLocation(fallbacks[user.country])
      );
    } else {
      setLocation(fallbacks[user.country]);
    }
  }, [user.country]);

  const fetchBankNetwork = async () => {
    if (!location) return;
    setIsSearchingBanks(true);
    try {
      const prompt = fr
        ? 'Trouve les principales banques commerciales et agences entreprises au Sénégal (Dakar). Réponds uniquement en français.'
        : `Find major commercial banks and business finance hubs in ${user.country}`;
      const res = await findNearbyBanksOrAgents(location, prompt);
      setBankNetwork(res);
    } catch {
      onNotify?.(
        fr
          ? 'Impossible de scanner le réseau bancaire régional pour le moment.'
          : 'Could not scan regional bank network right now.',
        'warning'
      );
    } finally {
      setIsSearchingBanks(false);
    }
  };

  const handleBulkTransfer = async () => {
    if (!bulkData.trim()) {
      onNotify?.(
        fr
          ? 'Collez au moins une ligne bénéficiaire au format CSV.'
          : 'Paste at least one recipient line in CSV format first.',
        'warning'
      );
      return;
    }

    const lines = bulkData.split('\n').filter(l => l.trim() !== '');
    let totalAmount = 0;
    const processedLines: { account: string; amount: number }[] = [];

    for (const line of lines) {
      const parts = line.split(',');
      if (parts.length >= 2) {
        const amt = parseFloat(parts[1]);
        if (!isNaN(amt) && amt > 0) {
          totalAmount += amt;
          processedLines.push({ account: parts[0].trim(), amount: amt });
        }
      }
    }

    if (processedLines.length === 0) {
      onNotify?.(
        fr
          ? 'Aucune ligne valide détectée. Format : COMPTE, MONTANT, CODE_BANQUE'
          : 'No valid rows detected. Format: ACCOUNT, AMOUNT, BANK_CODE',
        'warning'
      );
      return;
    }

    if (totalAmount > user.balance) {
      onNotify?.(
        fr
          ? `Solde insuffisant. Requis : ${user.currency} ${totalAmount.toLocaleString()}.`
          : `Insufficient balance. Required: ${user.currency} ${totalAmount.toLocaleString()}.`,
        'warning'
      );
      return;
    }

    setIsProcessing(true);
    await new Promise(r => setTimeout(r, 1400));

    onNewTransaction?.(
      -totalAmount,
      fr
        ? `Paiement Groupé (${processedLines.length} bénéficiaires)`
        : `Bulk Disbursement (${processedLines.length} recipients)`,
      'B2B Disbursement'
    );
    setIsProcessing(false);
    setShowBulk(false);
    setBulkData('');
    onNotify?.(
      fr
        ? `${processedLines.length} virements B2B exécutés avec succès.`
        : `Processed ${processedLines.length} B2B disbursements seamlessly.`,
      'success'
    );
  };

  const handleCreateInvoice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newInvoice.clientName || !newInvoice.amount || !newInvoice.dueDate) return;
    const invoice: Invoice = {
      id: Math.random().toString(36).substring(2, 11),
      clientName: newInvoice.clientName.trim(),
      amount: parseFloat(newInvoice.amount),
      dueDate: newInvoice.dueDate,
      status: 'pending',
    };
    setInvoices(prev => [invoice, ...prev]);
    setShowInvoiceModal(false);
    setNewInvoice({ clientName: '', amount: '', dueDate: '' });
    onNotify?.(
      fr ? `Facture émise pour ${invoice.clientName}.` : `Invoice issued to ${invoice.clientName}.`,
      'success'
    );
  };

  const toggleInvoiceStatus = (id: string) => {
    setInvoices(prev =>
      prev.map(inv => (inv.id === id ? { ...inv, status: inv.status === 'paid' ? 'pending' : 'paid' } : inv))
    );
  };

  const handleExportReport = () => {
    const header = fr ? 'Client,Montant,Devise,Échéance,Statut\n' : 'Client,Amount,Currency,Due Date,Status\n';
    const rows = invoices
      .map(inv => `"${inv.clientName}",${inv.amount},${user.currency},${inv.dueDate},${inv.status}`)
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `zynctra-b2b-ledger-${user.country.toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify?.(
      fr ? 'Registre B2B exporté au format CSV.' : 'B2B settlement ledger exported as CSV.',
      'success'
    );
  };

  const formatStatus = (status: 'all' | 'pending' | 'paid' | 'overdue') => {
    if (!fr) return status;
    if (status === 'all') return 'Toutes';
    if (status === 'pending') return 'En attente';
    if (status === 'paid') return 'Payée';
    return 'En retard';
  };

  const stats = [
    {
      label: t('receivables', user.country),
      value: invoices.filter(i => i.status !== 'paid').reduce((acc, c) => acc + c.amount, 0),
      accent: 'text-amber-700',
      card: 'bg-amber-50/70 border-amber-200/70',
    },
    {
      label: t('total_invoiced', user.country),
      value: invoices.reduce((acc, c) => acc + c.amount, 0),
      accent: theme.primaryText,
      card: `${theme.softBg} ${theme.softBorder}`,
    },
    {
      label: fr ? 'Encaissé ce mois' : 'Collected This Month',
      value: invoices.filter(i => i.status === 'paid').reduce((acc, c) => acc + c.amount, 0),
      accent: 'text-emerald-800',
      card: 'bg-emerald-50/70 border-emerald-200/70',
    },
  ];

  const visibleInvoices = invoiceFilter === 'all' ? invoices : invoices.filter(i => i.status === invoiceFilter);
  const countryLabel = fr ? theme.corridorName.fr : theme.corridorName.en;

  return (
    <div className="space-y-8 pb-12">
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
        <div>
          <p className={`text-xs font-semibold ${theme.primaryText}`}>
            {fr ? 'Trésorerie Entreprise & Facturation' : 'Corporate Treasury & Invoicing'} · {countryLabel}
          </p>
          <h1 className="font-display text-3xl md:text-4xl font-bold text-slate-900 mt-1">
            {t('b2b_portal', user.country)}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {fr
              ? 'Facturation B2B, impôts & services publics, et paiements groupés de salaires.'
              : 'Enterprise receivables, tax & government rails, and bulk payroll disbursements.'}
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={() => setSelectedGovService('Gov Services')}
            className={`${theme.softBg} border ${theme.softBorder} ${theme.primaryText} px-4 py-2.5 rounded-xl font-bold text-xs ${theme.softHover} transition-all`}
          >
            {t('grid_gov', user.country)}
          </button>
          <button
            onClick={() => setShowBulk(true)}
            className="bg-white border border-[#E5DFD3] text-slate-800 px-4 py-2.5 rounded-xl font-bold text-xs hover:border-slate-400 transition-all"
          >
            {t('bulk_pay', user.country)}
          </button>
          <button
            onClick={() => setShowInvoiceModal(true)}
            className={`${theme.primaryBg} ${theme.primaryHover} text-white px-5 py-2.5 rounded-xl font-bold text-xs shadow-md transition-all`}
          >
            + {t('invoice', user.country)}
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {stats.map((s, i) => (
          <div key={i} className={`p-6 rounded-2xl border ${s.card} space-y-1.5`}>
            <p className="text-xs font-semibold text-slate-600">{s.label}</p>
            <p className={`font-mono-num text-2xl md:text-3xl font-bold ${s.accent}`}>
              {user.currency} {s.value.toLocaleString()}
            </p>
          </div>
        ))}
      </div>

      {/* REGIONAL BANK & SETTLEMENT DISCOVERY */}
      <section className="relative overflow-hidden bg-white p-7 rounded-3xl border border-[#EAE4D8] shadow-sm space-y-6">
        <div className="absolute top-0 left-0 right-0 h-1" style={{ background: theme.topStripeGradient }} />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className={`text-xs font-semibold ${theme.primaryText}`}>
              {fr ? 'Réseau Bancaire Commercial' : 'Commercial Banking Network'}
            </p>
            <h2 className="font-display text-2xl font-bold text-slate-900 mt-0.5">
              {t('bank_agent_network', user.country)}
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              {fr
                ? `Localisez les agences bancaires partenaires et centres de règlement entreprises au ${countryLabel}.`
                : `Locate verified partner bank branches and corporate settlement hubs in ${countryLabel}.`}
            </p>
          </div>
          {!bankNetwork && (
            <button
              onClick={fetchBankNetwork}
              disabled={isSearchingBanks}
              className={`${theme.primaryBg} ${theme.primaryHover} text-white px-6 py-3 rounded-xl font-bold text-xs transition-all disabled:opacity-50 self-start md:self-auto`}
            >
              {isSearchingBanks
                ? fr
                  ? 'Recherche des agences...'
                  : 'Scanning Regional Hubs...'
                : fr
                ? 'Explorer le Réseau Local'
                : 'Discover Local Network'}
            </button>
          )}
        </div>

        {bankNetwork && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-[#FAF8F4] p-6 rounded-2xl border border-[#EAE4D8] space-y-4">
              <p className="text-xs font-bold text-slate-700">
                {fr ? 'Aperçu du Réseau' : 'Network Overview'}
              </p>
              <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap">{bankNetwork.text}</p>
              <div className="flex gap-4 pt-2">
                <button
                  onClick={() => setBankNetwork(null)}
                  className="text-xs font-semibold text-slate-500 hover:text-rose-600"
                >
                  {fr ? 'Effacer' : 'Clear'}
                </button>
                <button
                  onClick={fetchBankNetwork}
                  className={`text-xs font-bold ${theme.primaryText} hover:underline`}
                >
                  {fr ? 'Relancer la recherche' : 'Re-scan Area'}
                </button>
              </div>
            </div>

            <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1 luxury-scrollbar">
              {bankNetwork.grounding?.map(
                (chunk: any, i: number) =>
                  chunk.maps && (
                    <a
                      key={i}
                      href={chunk.maps.uri}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between p-4 bg-[#FAF8F4] hover:bg-emerald-50/60 rounded-2xl border border-[#EAE4D8] hover:border-emerald-400 transition-all"
                    >
                      <div className="min-w-0">
                        <p className="font-bold text-slate-900 text-sm truncate">
                          {chunk.maps.title || (fr ? 'Banque Partenaire Vérifiée' : 'Verified Bank Partner')}
                        </p>
                        <p className={`text-xs ${theme.primaryText}`}>
                          {fr ? 'Ouvrir dans Maps' : 'Open in Maps'}
                        </p>
                      </div>
                      <svg className="text-slate-400 shrink-0" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                        <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                        <polyline points="15 3 21 3 21 9" />
                        <line x1="10" y1="14" x2="21" y2="3" />
                      </svg>
                    </a>
                  )
              )}
            </div>
          </div>
        )}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
        {/* INVOICE LEDGER */}
        <div className="lg:col-span-8 bg-white p-7 rounded-3xl border border-[#EAE4D8] shadow-sm space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-2xl font-bold text-slate-900">
                {fr ? 'Registre des Factures' : 'Invoice Ledger'}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {fr
                  ? 'Cliquez sur une facture pour basculer entre Payée et En attente'
                  : 'Click any invoice row to toggle Paid / Pending status'}
              </p>
            </div>
            <div className="flex gap-1 bg-[#FAF8F4] p-1 rounded-xl border border-[#EAE4D8]">
              {(['all', 'pending', 'paid', 'overdue'] as const).map(f => (
                <button
                  key={f}
                  onClick={() => setInvoiceFilter(f)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize transition-all ${
                    invoiceFilter === f ? theme.activePill : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {formatStatus(f)}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            {visibleInvoices.map(inv => (
              <div
                key={inv.id}
                onClick={() => toggleInvoiceStatus(inv.id)}
                className="flex items-center justify-between p-4 bg-[#FAF8F4] hover:bg-slate-100/70 rounded-2xl border border-[#EAE4D8] cursor-pointer transition-all"
              >
                <div className="min-w-0">
                  <p className="font-bold text-slate-900 text-sm truncate">{inv.clientName}</p>
                  <p className="font-mono-num text-xs text-slate-500 mt-0.5">
                    {fr ? 'Échéance' : 'Due'} {inv.dueDate}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-mono-num font-bold text-slate-900 text-sm">
                    {user.currency} {inv.amount.toLocaleString()}
                  </p>
                  <p
                    className={`text-xs font-bold capitalize mt-0.5 ${
                      inv.status === 'paid'
                        ? 'text-emerald-700'
                        : inv.status === 'overdue'
                        ? 'text-rose-600'
                        : 'text-amber-700'
                    }`}
                  >
                    {formatStatus(inv.status)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* SIDEBAR: METRICS, EXPORT & B2B CONCIERGE */}
        <div className="lg:col-span-4 space-y-6">
          <div className={`relative overflow-hidden bg-gradient-to-br ${theme.heroGradient} text-white p-7 rounded-3xl ${theme.heroShadow} border ${theme.heroBorder} space-y-5`}>
            <div className="absolute top-0 left-0 right-0 h-1.5" style={{ background: theme.topStripeGradient }} />
            <h3 className="font-display text-xl font-bold">
              {fr ? 'Vélocité de Trésorerie' : 'Treasury Velocity'}
            </h3>
            <div className="bg-white/10 p-4 rounded-2xl border border-white/15">
              <p className={`text-xs ${theme.heroLabelText}`}>
                {fr ? 'Rythme Hebdomadaire' : 'Weekly Billing Pace'}
              </p>
              <p className="font-mono-num text-2xl font-bold mt-1">
                {user.currency} {Math.round(stats[1].value / 4).toLocaleString()}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="bg-white/8 p-3 rounded-xl">
                <p className="text-[11px] text-white/70">{fr ? 'Partenaires Actifs' : 'Active Partners'}</p>
                <p className="font-mono-num text-xl font-bold mt-0.5">12</p>
              </div>
              <div className="bg-white/8 p-3 rounded-xl">
                <p className="text-[11px] text-white/70">{fr ? 'Ponctualité' : 'On-Time Rate'}</p>
                <p className={`font-mono-num text-xl font-bold ${theme.heroLabelText} mt-0.5`}>98%</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-[#EAE4D8] shadow-sm space-y-4">
            <div>
              <h3 className="font-display text-xl font-bold text-slate-900">
                {fr ? 'Rapports de Conformité' : 'Compliance Reporting'}
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                {fr
                  ? 'Téléchargez vos relevés de factures et règlements conformes FIRS / GRA / DGID.'
                  : 'Download FIRS / GRA / DGID ready invoice & settlement records.'}
              </p>
            </div>
            <button
              onClick={handleExportReport}
              className="w-full py-3 bg-[#FAF8F4] hover:bg-slate-100 border border-[#E5DFD3] rounded-xl font-bold text-xs text-slate-800 transition-all"
            >
              {fr ? 'Exporter le Registre (CSV)' : 'Export Ledger (CSV)'}
            </button>
            {onOpenConcierge && (
              <button
                onClick={() =>
                  onOpenConcierge({
                    topic: fr ? 'Trésorerie B2B & Support Entreprise' : 'B2B Treasury & Enterprise Support',
                  })
                }
                className={`w-full py-3 ${theme.primaryBg} ${theme.primaryHover} text-white rounded-xl font-bold text-xs transition-all`}
              >
                {fr ? 'Contacter le Bureau Entreprises' : 'Contact Corporate Desk'}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* GOV SERVICE MODAL */}
      {selectedGovService && (
        <ServiceModal
          isOpen={true}
          onClose={() => setSelectedGovService(null)}
          serviceName={selectedGovService}
          country={user.country}
          currency={user.currency}
          onComplete={(amt, name) => {
            onNewTransaction?.(-amt, name, 'Government');
            setSelectedGovService(null);
          }}
        />
      )}

      {/* NEW INVOICE MODAL */}
      {showInvoiceModal && (
        <div
          className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-md"
          onClick={() => setShowInvoiceModal(false)}
        >
          <div
            className="relative overflow-hidden bg-white w-full max-w-md rounded-3xl p-8 shadow-2xl border border-[#EAE4D8]"
            onClick={e => e.stopPropagation()}
          >
            <div className="absolute top-0 left-0 right-0 h-1.5" style={{ background: theme.topStripeGradient }} />
            <div className="flex justify-between items-start mb-6">
              <div>
                <h2 className="font-display text-2xl font-bold text-slate-900">
                  {fr ? 'Émettre une Facture' : 'Issue Invoice'}
                </h2>
                <p className={`text-xs ${theme.primaryText} font-medium mt-0.5`}>
                  {fr ? 'Règlement B2B Régional' : 'Regional B2B Settlement'}
                </p>
              </div>
              <button onClick={() => setShowInvoiceModal(false)} className="p-2 text-slate-400 hover:text-slate-900 rounded-xl">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>
            <form onSubmit={handleCreateInvoice} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">
                  {fr ? 'Nom du Client / Entreprise' : 'Client / Entity Name'}
                </label>
                <input
                  required
                  className={`w-full bg-[#FAF8F4] border border-[#E5DFD3] rounded-xl px-4 py-3 text-sm outline-none ${theme.ringFocus}`}
                  placeholder={fr ? 'ex. Dakar Logistique SARL' : 'e.g. Acme West Africa Ltd'}
                  value={newInvoice.clientName}
                  onChange={e => setNewInvoice({ ...newInvoice, clientName: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700">
                    {fr ? 'Montant' : 'Amount'} ({user.currency})
                  </label>
                  <input
                    required
                    type="number"
                    className={`w-full bg-[#FAF8F4] border border-[#E5DFD3] rounded-xl px-4 py-3 text-sm font-mono-num outline-none ${theme.ringFocus}`}
                    placeholder="150000"
                    value={newInvoice.amount}
                    onChange={e => setNewInvoice({ ...newInvoice, amount: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700">
                    {fr ? 'Date d’échéance' : 'Due Date'}
                  </label>
                  <input
                    required
                    type="date"
                    className={`w-full bg-[#FAF8F4] border border-[#E5DFD3] rounded-xl px-4 py-3 text-sm outline-none ${theme.ringFocus}`}
                    value={newInvoice.dueDate}
                    onChange={e => setNewInvoice({ ...newInvoice, dueDate: e.target.value })}
                  />
                </div>
              </div>
              <button
                type="submit"
                className={`w-full ${theme.primaryBg} ${theme.primaryHover} text-white py-3.5 rounded-xl font-bold text-sm shadow-md mt-2`}
              >
                {fr ? 'Créer & Envoyer la Facture' : 'Create & Send Invoice'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* BULK DISBURSEMENT MODAL */}
      {showBulk && (
        <div
          className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-md"
          onClick={() => !isProcessing && setShowBulk(false)}
        >
          <div
            className="relative overflow-hidden bg-white w-full max-w-xl rounded-3xl p-8 shadow-2xl border border-[#EAE4D8] space-y-5"
            onClick={e => e.stopPropagation()}
          >
            <div className="absolute top-0 left-0 right-0 h-1.5" style={{ background: theme.topStripeGradient }} />
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-display text-2xl font-bold text-slate-900">
                  {fr ? 'Moteur de Paiements Groupés' : 'Bulk Payout Engine'}
                </h3>
                <p className={`text-xs ${theme.primaryText} font-medium mt-0.5`}>
                  {fr ? 'Virements salaires et fournisseurs par lot' : 'Payroll & vendor batch disbursement'}
                </p>
              </div>
              <button onClick={() => setShowBulk(false)} className="p-2 text-slate-400 hover:text-slate-900 rounded-xl">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>

            {isProcessing ? (
              <div className="py-12 flex flex-col items-center gap-4">
                <div className="w-12 h-12 border-4 border-slate-200 border-t-slate-900 rounded-full animate-spin" />
                <p className="text-sm font-semibold text-slate-700">
                  {fr ? 'Règlement du lot en cours...' : 'Settling batch recipients...'}
                </p>
              </div>
            ) : (
              <>
                <div className="bg-slate-900 rounded-2xl p-4 text-xs text-slate-200 font-mono-num space-y-1">
                  <p className="text-amber-300 font-sans font-semibold">
                    {fr ? 'Format : NUMÉRO_COMPTE, MONTANT, CODE_BANQUE' : 'Format: ACCOUNT_NUMBER, AMOUNT, BANK_CODE'}
                  </p>
                  <p>0123456789, 50000, 058</p>
                  <p>0987654321, 75000, 044</p>
                </div>
                <textarea
                  className={`w-full h-40 bg-[#FAF8F4] border border-[#E5DFD3] rounded-2xl p-4 font-mono-num text-xs outline-none ${theme.ringFocus}`}
                  placeholder={fr ? 'Collez un bénéficiaire par ligne...' : 'Paste one recipient per line...'}
                  value={bulkData}
                  onChange={e => setBulkData(e.target.value)}
                />
                <div className="flex gap-3">
                  <button
                    onClick={handleBulkTransfer}
                    className={`flex-1 ${theme.primaryBg} ${theme.primaryHover} text-white py-3.5 rounded-xl font-bold text-xs shadow-md`}
                  >
                    {fr ? 'Exécuter le Lot' : 'Execute Batch Payout'}
                  </button>
                  <button
                    onClick={() => setShowBulk(false)}
                    className="px-6 bg-[#FAF8F4] border border-[#E5DFD3] text-slate-600 py-3.5 rounded-xl font-semibold text-xs"
                  >
                    {fr ? 'Annuler' : 'Cancel'}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default B2BPortal;
