import React, { useState, useMemo, useEffect } from 'react';
import { User, CryptoAsset } from '../types';
import { Trade } from '../App';
import { t } from '../localization';
import { ConciergeContext } from '../components/ConciergeDesk';
import { getCorridorTheme, pickLang } from '../corridorTheme';

interface CryptoHubProps {
  user: User;
  portfolio: CryptoAsset[];
  trades: Trade[];
  onTrade: (id: string, amount: number, price: number, isBuy: boolean) => void;
  onWithdrawCrypto: (assetId: string, amount: number, address: string, priceUsd: number) => void;
  onOpenConcierge?: (ctx?: ConciergeContext) => void;
  onNotify?: (msg: string, tone?: 'success' | 'info' | 'warning') => void;
}

interface MarketAsset {
  id: string;
  name: string;
  symbol: string;
  price: number;
  prevPrice: number;
  openPrice: number;
  change: string;
  isPositive: boolean;
  iconBg: string;
  network: string;
}

const FX_RATES: Record<string, number> = {
  NGN: 1600,
  GHS: 15.4,
  XOF: 615,
};

const CryptoHub: React.FC<CryptoHubProps> = ({
  user,
  portfolio,
  trades,
  onTrade,
  onWithdrawCrypto,
  onOpenConcierge,
  onNotify,
}) => {
  const [marketAssets, setMarketAssets] = useState<MarketAsset[]>([
    { id: 'btc', name: 'Bitcoin', symbol: 'BTC', price: 42350, prevPrice: 42350, openPrice: 41200, change: '+2.79%', isPositive: true, iconBg: 'bg-amber-500 text-white', network: 'Bitcoin Mainnet' },
    { id: 'eth', name: 'Ethereum', symbol: 'ETH', price: 2240, prevPrice: 2240, openPrice: 2280, change: '-1.75%', isPositive: false, iconBg: 'bg-indigo-600 text-white', network: 'ERC-20' },
    { id: 'usdt', name: 'Tether', symbol: 'USDT', price: 1.0001, prevPrice: 1.0001, openPrice: 1.0, change: '+0.01%', isPositive: true, iconBg: 'bg-emerald-600 text-white', network: 'TRC-20 / ERC-20' },
  ]);

  const [activeAssetId, setActiveAssetId] = useState('btc');
  const [tradeAmount, setTradeAmount] = useState('');
  const [mode, setMode] = useState<'buy' | 'sell' | 'withdraw'>('buy');
  const [destinationAddress, setDestinationAddress] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const [historyFilter, setHistoryFilter] = useState<'all' | 'buy' | 'sell' | 'withdraw'>('all');

  const theme = getCorridorTheme(user.country);
  const fr = (en: string, frText: string) => pickLang(user.country, en, frText);

  useEffect(() => {
    const interval = setInterval(() => {
      setMarketAssets(prev =>
        prev.map(asset => {
          const volatility = asset.id === 'usdt' ? 0.0001 : 0.0015;
          const changePercent = (Math.random() * 2 - 1) * volatility;
          const newPrice = asset.price * (1 + changePercent);
          const diff = newPrice - asset.openPrice;
          const perc = (diff / asset.openPrice) * 100;
          const isPos = perc >= 0;
          return {
            ...asset,
            prevPrice: asset.price,
            price: newPrice,
            change: `${isPos ? '+' : ''}${perc.toFixed(2)}%`,
            isPositive: isPos,
          };
        })
      );
    }, 3500);
    return () => clearInterval(interval);
  }, []);

  const currentAsset = marketAssets.find(a => a.id === activeAssetId)!;
  const userAsset = portfolio.find(p => p.id === activeAssetId);
  const currencySymbol = user.currency === 'NGN' ? '₦' : user.currency === 'GHS' ? 'GH₵' : 'CFA';
  const fxRate = FX_RATES[user.currency] || 1600;

  const totalPortfolioUsd = useMemo(() => {
    return portfolio.reduce((sum, p) => {
      const m = marketAssets.find(a => a.id === p.id);
      return sum + p.amount * (m?.price || p.valueUsd);
    }, 0);
  }, [portfolio, marketAssets]);

  const filteredTrades = useMemo(() => {
    return trades.filter(tr => historyFilter === 'all' || tr.type === historyFilter);
  }, [trades, historyFilter]);

  const parsedAmt = parseFloat(tradeAmount) || 0;
  const estimatedUsd = parsedAmt * currentAsset.price;
  const estimatedLocal = Math.round(estimatedUsd * fxRate);

  const handleExecute = async () => {
    const amt = parseFloat(tradeAmount);
    if (!amt || amt <= 0) {
      onNotify?.(fr('Enter a valid amount to execute your order.', 'Saisissez un montant valide pour exécuter l’ordre.'), 'warning');
      return;
    }
    if (mode === 'withdraw') {
      if (!destinationAddress.trim()) {
        onNotify?.(fr('Enter a destination wallet address.', 'Indiquez une adresse de portefeuille de destination.'), 'warning');
        return;
      }
      if (!userAsset || userAsset.amount < amt) {
        onNotify?.(
          fr(`Insufficient ${currentAsset.symbol} balance for withdrawal.`, `Solde ${currentAsset.symbol} insuffisant pour ce retrait.`),
          'warning'
        );
        return;
      }
      setIsProcessing(true);
      await new Promise(r => setTimeout(r, 900));
      onWithdrawCrypto(activeAssetId, amt, destinationAddress.trim(), currentAsset.price);
      setIsProcessing(false);
      setTradeAmount('');
      setDestinationAddress('');
    } else {
      onTrade(activeAssetId, amt, currentAsset.price, mode === 'buy');
      setTradeAmount('');
    }
  };

  const filterLabels: Record<'all' | 'buy' | 'sell' | 'withdraw', string> = {
    all: fr('All', 'Tout'),
    buy: fr('Buy', 'Achat'),
    sell: fr('Sell', 'Vente'),
    withdraw: fr('Withdraw', 'Retrait'),
  };

  return (
    <div className="space-y-8 pb-12">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-5">
        <div>
          <p className={`text-xs font-semibold ${theme.primaryText}`}>
            {fr('Digital Asset Trading & Custody', 'Échange & Conservation d’Actifs Numériques')} · {fr(`${user.currency} Corridor`, `Corridor ${user.currency}`)}
          </p>
          <h1 className="font-display text-3xl md:text-4xl font-bold text-slate-900 mt-1">
            {t('crypto_title', user.country)}
          </h1>
          <p className="text-sm text-slate-500 mt-1">{t('crypto_subtitle', user.country)}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="bg-white border border-[#EAE4D8] px-5 py-2.5 rounded-2xl shadow-sm">
            <p className="text-[11px] text-slate-500 font-medium">
              {fr('Portfolio Valuation', 'Valorisation du Portefeuille')}
            </p>
            <p className="font-mono-num text-lg font-bold text-slate-900">
              ${totalPortfolioUsd.toLocaleString(undefined, { maximumFractionDigits: 2 })}{' '}
              <span className={`text-xs font-medium ${theme.primaryText}`}>
                ≈ {currencySymbol}
                {Math.round(totalPortfolioUsd * fxRate).toLocaleString()}
              </span>
            </p>
          </div>
          {onOpenConcierge && (
            <button
              type="button"
              onClick={() => onOpenConcierge({ topic: fr('Crypto Settlement Desk', 'Bureau de Règlement Crypto') })}
              className={`px-4 py-3 ${theme.softBg} ${theme.softHover} ${theme.primaryText} border ${theme.softBorder} rounded-2xl font-bold text-xs transition-all`}
            >
              {fr('Crypto Desk Support', 'Support Bureau Crypto')}
            </button>
          )}
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        <div className="lg:col-span-8 space-y-7">
          {/* LIVE MARKET CARDS */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {marketAssets.map(asset => {
              const isSelected = activeAssetId === asset.id;
              return (
                <button
                  key={asset.id}
                  type="button"
                  onClick={() => setActiveAssetId(asset.id)}
                  className={`p-6 rounded-3xl border-2 transition-all text-left relative overflow-hidden ${
                    isSelected
                      ? `bg-gradient-to-br ${theme.heroGradient} text-white ${theme.heroBorder} shadow-xl`
                      : 'bg-white text-slate-900 border-[#EAE4D8] hover:border-amber-300 shadow-sm'
                  }`}
                >
                  {isSelected && (
                    <div className="absolute inset-x-0 top-0 h-1" style={{ background: theme.topStripeGradient }} />
                  )}
                  <div className="flex items-center justify-between mb-5">
                    <div className={`w-11 h-11 rounded-2xl flex items-center justify-center font-bold text-lg shadow-sm ${asset.iconBg}`}>
                      {asset.symbol[0]}
                    </div>
                    <span
                      className={`font-mono-num text-xs font-bold ${
                        asset.isPositive ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {asset.change}
                    </span>
                  </div>
                  <p className={`text-xs font-semibold ${isSelected ? 'text-white/70' : 'text-slate-500'}`}>
                    {asset.name} · {asset.symbol}
                  </p>
                  <p className="font-mono-num text-2xl font-bold mt-1">
                    ${asset.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </p>
                  <p className={`text-[11px] mt-1 ${isSelected ? theme.heroLabelText : 'text-slate-400'}`}>
                    {asset.network}
                  </p>
                </button>
              );
            })}
          </div>

          {/* PORTFOLIO & TRADE LEDGER */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white p-6 md:p-7 rounded-3xl border border-[#EAE4D8] shadow-sm space-y-5">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-xl font-bold text-slate-900">{t('crypto_portfolio', user.country)}</h3>
                <span className={`text-xs font-semibold ${theme.primaryText}`}>{fr('Live Custody', 'Garde Sécurisée')}</span>
              </div>
              <div className="space-y-3">
                {portfolio.map(p => {
                  const livePrice = marketAssets.find(a => a.id === p.id)?.price || p.valueUsd;
                  const usdVal = p.amount * livePrice;
                  return (
                    <div
                      key={p.id}
                      onClick={() => setActiveAssetId(p.id)}
                      className="flex justify-between items-center p-4 bg-[#FAF8F4] hover:bg-amber-50/50 rounded-2xl border border-[#EAE4D8] cursor-pointer transition-colors"
                    >
                      <div>
                        <p className="font-bold text-slate-900 text-sm">{p.name}</p>
                        <p className="font-mono-num text-xs text-slate-500 mt-0.5">
                          {p.amount.toFixed(4)} {p.symbol}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-mono-num font-bold text-slate-900 text-sm">
                          ${usdVal.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                        </p>
                        <p className="font-mono-num text-[11px] text-slate-500">
                          {currencySymbol}
                          {Math.round(usdVal * fxRate).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="bg-white p-6 md:p-7 rounded-3xl border border-[#EAE4D8] shadow-sm flex flex-col h-[400px]">
              <div className="flex items-center justify-between gap-2 mb-4">
                <h3 className="font-display text-xl font-bold text-slate-900">{t('crypto_ledger', user.country)}</h3>
                <div className="flex gap-1 bg-[#FAF8F4] p-1 rounded-lg border border-[#EAE4D8]">
                  {(['all', 'buy', 'sell', 'withdraw'] as const).map(f => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setHistoryFilter(f)}
                      className={`px-2 py-1 rounded-md text-[11px] font-semibold ${
                        historyFilter === f ? 'bg-slate-900 text-white' : 'text-slate-500 hover:text-slate-900'
                      }`}
                    >
                      {filterLabels[f]}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex-1 overflow-y-auto pr-1 space-y-2.5 luxury-scrollbar">
                {filteredTrades.length > 0 ? (
                  filteredTrades.map(trade => (
                    <div
                      key={trade.id}
                      className="p-4 bg-[#FAF8F4] rounded-2xl border border-[#EAE4D8] flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="font-bold text-sm text-slate-900">
                          <span
                            className={`mr-1.5 ${
                              trade.type === 'buy'
                                ? 'text-emerald-700'
                                : trade.type === 'sell'
                                ? 'text-rose-700'
                                : 'text-indigo-700'
                            }`}
                          >
                            {filterLabels[trade.type]}
                          </span>
                          {trade.amount} {trade.asset}
                        </p>
                        <p className="text-[11px] text-slate-500 mt-0.5 truncate">{trade.date}</p>
                      </div>
                      <p className="font-mono-num font-bold text-sm text-slate-900 shrink-0">
                        ${(trade.amount * trade.priceUsd).toLocaleString(undefined, { maximumFractionDigits: 2 })}
                      </p>
                    </div>
                  ))
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-center px-4">
                    <p className="text-sm font-semibold text-slate-700">
                      {fr('No crypto orders yet', 'Aucun ordre crypto pour le moment')}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      {fr(
                        `Buy, sell, or withdraw ${currentAsset.symbol} on the right to see timestamped settlement logs here.`,
                        `Achetez, vendez ou retirez du ${currentAsset.symbol} à droite pour consulter vos ordres horodatés ici.`
                      )}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* ORDER EXECUTION DESK */}
        <div className={`lg:col-span-4 bg-gradient-to-b ${theme.heroGradient} p-7 rounded-3xl shadow-2xl sticky top-28 border ${theme.heroBorder} text-white space-y-6 relative overflow-hidden`}>
          <div className="absolute inset-x-0 top-0 h-1.5" style={{ background: theme.topStripeGradient }} />
          <div className="flex items-center justify-between pt-1">
            <div>
              <p className={`text-xs font-semibold ${theme.heroLabelText}`}>
                {fr('Instant Execution Desk', 'Bureau d’Exécution Instantanée')}
              </p>
              <h3 className="font-display text-2xl font-bold mt-0.5">{currentAsset.name}</h3>
            </div>
            <div className="text-right">
              <p className="text-[11px] text-white/65">{fr('Your Holding', 'Votre Solde')}</p>
              <p className="font-mono-num text-sm font-bold text-emerald-300">
                {(userAsset?.amount || 0).toFixed(4)} {currentAsset.symbol}
              </p>
            </div>
          </div>

          <div className="flex bg-white/10 p-1 rounded-xl border border-white/15">
            {(['buy', 'sell', 'withdraw'] as const).map(m => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={`flex-1 py-2.5 rounded-lg font-bold text-xs transition-all ${
                  mode === m ? theme.heroCta : 'text-white/80 hover:text-white'
                }`}
              >
                {t(`crypto_${m}`, user.country)}
              </button>
            ))}
          </div>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs text-white/70">
                <span>{fr(`Quantity (${currentAsset.symbol})`, `Quantité (${currentAsset.symbol})`)}</span>
                <span className="font-mono-num">
                  {fr('Vault:', 'Coffre :')} {currencySymbol}
                  {user.balance.toLocaleString()}
                </span>
              </div>
              <div className="relative">
                <input
                  type="number"
                  step="any"
                  className="w-full bg-white/10 border border-white/15 focus:border-white/50 rounded-2xl px-5 py-4 font-mono-num font-bold text-2xl text-white outline-none transition-all"
                  placeholder="0.00"
                  value={tradeAmount}
                  onChange={e => setTradeAmount(e.target.value)}
                />
                <span className={`absolute right-5 top-1/2 -translate-y-1/2 font-bold text-sm ${theme.heroLabelText}`}>
                  {currentAsset.symbol}
                </span>
              </div>
            </div>

            {mode === 'withdraw' && (
              <div className="space-y-1.5">
                <label className="text-xs text-white/70">
                  {fr('Destination Wallet Address', 'Adresse du portefeuille de destination')}
                </label>
                <input
                  className="w-full bg-white/10 border border-white/15 focus:border-white/50 rounded-xl px-4 py-3 text-xs font-mono-num text-white outline-none"
                  placeholder="0x... ou bc1..."
                  value={destinationAddress}
                  onChange={e => setDestinationAddress(e.target.value)}
                />
              </div>
            )}

            <div className="bg-white/8 border border-white/12 rounded-2xl p-4 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-white/70">{fr('Estimated USD Value', 'Valeur estimée (USD)')}</span>
                <span className="font-mono-num font-semibold text-white">
                  ${estimatedUsd.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/70">
                  {fr(`Local Equivalent (${user.currency})`, `Équivalent local (${user.currency})`)}
                </span>
                <span className={`font-mono-num font-semibold ${theme.heroLabelText}`}>
                  {currencySymbol}
                  {estimatedLocal.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/70">{fr('Settlement Speed', 'Délai de règlement')}</span>
                <span className="text-emerald-300 font-semibold">
                  {fr('Instant · Concierge Protected', 'Instantané · Protégé')}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleExecute}
              disabled={isProcessing}
              className={`w-full py-4 rounded-xl font-bold text-sm shadow-lg transition-all active:scale-[0.98] disabled:opacity-50 ${
                mode === 'buy'
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                  : mode === 'sell'
                  ? 'bg-rose-600 hover:bg-rose-500 text-white'
                  : theme.heroCta
              }`}
            >
              {isProcessing
                ? fr('Broadcasting...', 'Diffusion en cours...')
                : `${t(`crypto_${mode}`, user.country)} ${currentAsset.name}`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CryptoHub;
