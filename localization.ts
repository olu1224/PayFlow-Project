import { Country } from './types';

export const translations: Record<string, Record<'en' | 'fr', string>> = {
  // Common
  home: { en: 'Home', fr: 'Accueil' },
  dashboard: { en: 'Dashboard', fr: 'Tableau de bord' },
  workspace: { en: 'workspace', fr: 'espace' },
  good_morning: { en: 'Good Morning', fr: 'Bonjour' },
  good_afternoon: { en: 'Good Afternoon', fr: 'Bon après-midi' },
  good_evening: { en: 'Good Evening', fr: 'Bonsoir' },

  // Navigation
  nav_home: { en: 'Home', fr: 'Accueil' },
  nav_money_hub: { en: 'Money Hub', fr: 'Coffre Épargne' },
  nav_loans: { en: 'Loans', fr: 'Prêts' },
  nav_crypto: { en: 'Crypto', fr: 'Crypto' },
  nav_forge: { en: 'Deal Forge', fr: 'Forge Deals' },
  nav_work: { en: 'B2B Portal', fr: 'Portail B2B' },
  nav_helpers: { en: 'Smart Helpers', fr: 'Assistants IA' },
  nav_settings: { en: 'Settings', fr: 'Paramètres' },
  money_hub: { en: 'Money Hub', fr: 'Coffre Épargne' },
  loans: { en: 'Loans', fr: 'Prêts' },
  crypto: { en: 'Crypto', fr: 'Crypto' },
  forge: { en: 'Deal Forge', fr: 'Forge Deals' },
  elite: { en: 'Elite Plan', fr: 'Offre Élite' },
  history: { en: 'History', fr: 'Historique' },
  settings: { en: 'Settings', fr: 'Paramètres' },
  logout: { en: 'Sign Out', fr: 'Déconnexion' },

  // Command Bar (Top Actions)
  send: { en: 'Send', fr: 'Envoyer' },
  request: { en: 'Request', fr: 'Recevoir' },
  scan: { en: 'Scan', fr: 'Scanner' },
  wallet: { en: 'Wallet', fr: 'Portefeuille' },
  money: { en: 'Money', fr: 'Argent' },
  funds: { en: 'Funds', fr: 'Des fonds' },
  store_qr: { en: 'Store QR', fr: 'QR Marchand' },
  tap_to_pay: { en: 'Tap to Pay', fr: 'Sans contact' },

  // Vault
  vault_balance: { en: 'Vault Balance', fr: 'Solde du Coffre' },
  withdraw: { en: 'Withdraw', fr: 'Retirer' },
  add_cash: { en: 'Add Cash', fr: 'Déposer' },

  // Feature Cards
  bills_title: { en: 'Pay Bills', fr: 'Factures' },
  bills_desc: { en: 'Instantly pay for electricity, internet, and cable TV.', fr: 'Payez instantanément l’électricité, l’internet et la TV.' },
  bills_action: { en: 'Pay Now', fr: 'Payer' },

  transfer_title: { en: 'Transfer', fr: 'Transfert' },
  transfer_desc: { en: 'Send money to any bank or mobile wallet instantly.', fr: 'Envoyez de l’argent vers toute banque ou portefeuille mobile.' },
  transfer_action: { en: 'Send Money', fr: 'Envoyer' },

  savings_title: { en: 'Savings', fr: 'Épargne' },
  savings_desc: { en: 'Protect your funds from inflation with smart goals.', fr: 'Protégez vos fonds contre l’inflation avec des objectifs intelligents.' },
  savings_action: { en: 'Start Saving', fr: 'Épargner' },

  crypto_title: { en: 'Crypto Hub', fr: 'Hub Crypto' },
  crypto_subtitle: { en: 'Buy, sell, and custody Bitcoin, Ethereum, and USDT with instant local settlement.', fr: 'Achetez, vendez et sécurisez Bitcoin, Ethereum et USDT avec règlement instantané en CFA.' },
  crypto_portfolio: { en: 'Your Holdings', fr: 'Votre Portefeuille' },
  crypto_ledger: { en: 'Order Ledger', fr: 'Journal des Ordres' },
  crypto_buy: { en: 'Buy', fr: 'Acheter' },
  crypto_sell: { en: 'Sell', fr: 'Vendre' },
  crypto_withdraw: { en: 'Withdraw', fr: 'Retirer' },
  crypto_desc: { en: 'Buy and sell Bitcoin or Tether safely.', fr: 'Achetez et vendez du Bitcoin ou Tether en toute sécurité.' },
  crypto_action: { en: 'Go to Crypto', fr: 'Ouvrir Crypto' },

  business_title: { en: 'Business', fr: 'Entreprise' },
  business_desc: { en: 'Enterprise tools for invoicing and bulk payments.', fr: 'Outils professionnels pour factures et paiements groupés.' },
  business_action: { en: 'Business Hub', fr: 'Portail B2B' },

  nearby_title: { en: 'Nearby', fr: 'À proximité' },
  nearby_desc: { en: 'Find verified agents and bank branches near you.', fr: 'Trouvez des agences bancaires et agents vérifiés proches.' },
  nearby_action: { en: 'Find Agents', fr: 'Chercher' },

  // Sections
  daily_services: { en: 'Daily Services', fr: 'Services Quotidiens' },
  mpn_subtitle: { en: 'Bills · Travel · Shopping', fr: 'Factures · Voyages · Achats' },
  recent_activity: { en: 'Recent Activity', fr: 'Activité Récente' },
  audit_history: { en: 'Audit History', fr: 'Historique' },

  // Deal Forge
  forge_syndicate: { en: 'Zynctra Deal Syndicate', fr: 'Syndicat d’Achats Zynctra' },
  forge_title: { en: 'Deal Forge', fr: 'Forge des Deals' },
  forge_power: { en: 'Pool Progress', fr: 'Progression du Pool' },
  forge_members: { en: 'members', fr: 'membres' },
  forge_join: { en: 'Join Syndicate Pool', fr: 'Rejoindre le Pool' },
  forge_maker: { en: 'Launch Your Own Deal Syndicate', fr: 'Lancez Votre Propre Syndicat' },

  // Membership Plans
  plan_title: { en: 'Choose Your Zynctra Tier', fr: 'Choisissez Votre Niveau Zynctra' },
  plan_standard: { en: 'Standard', fr: 'Standard' },
  plan_elite: { en: 'Elite Pro', fr: 'Élite Pro' },
  plan_enterprise: { en: 'Enterprise', fr: 'Entreprise' },
  plan_active: { en: 'Current Active Tier', fr: 'Forfait Actif' },
  plan_activate: { en: 'Activate This Tier', fr: 'Activer ce Forfait' },

  // History
  history_title: { en: 'Transaction History', fr: 'Historique des Transactions' },
  history_desc: { en: 'Every payment, deposit, and settlement with instant verified receipts.', fr: 'Chaque paiement, dépôt et règlement avec reçu vérifié instantané.' },
  history_search: { en: 'Search by service, category, or reference ID...', fr: 'Rechercher par service, catégorie ou référence...' },
  history_sent: { en: 'Paid Out', fr: 'Envoyés' },
  history_received: { en: 'Received', fr: 'Reçus' },
  history_deposits: { en: 'Deposits', fr: 'Dépôts' },
  history_for: { en: 'Paid For', fr: 'Objet du paiement' },
  history_cat: { en: 'Category', fr: 'Catégorie' },
  history_when: { en: 'Paid At', fr: 'Date et heure' },
  history_amount: { en: 'Amount', fr: 'Montant' },

  // B2B Portal
  b2b_portal: { en: 'B2B Treasury Portal', fr: 'Portail Trésorerie B2B' },
  receivables: { en: 'Pending Receivables', fr: 'Créances en Attente' },
  total_invoiced: { en: 'Total Invoiced', fr: 'Total Facturé' },
  grid_gov: { en: 'Tax & Gov Rails', fr: 'Impôts & État' },
  bulk_pay: { en: 'Bulk Payouts', fr: 'Paiements Groupés' },
  invoice: { en: 'New Invoice', fr: 'Nouvelle Facture' },
  bank_agent_network: { en: 'Partner Banks & Settlement Hubs', fr: 'Banques Partenaires & Agences' },

  // About
  about_title: { en: 'Zynctra Pro', fr: 'Zynctra Pro' },
  about_quote: {
    en: 'The Pan-African financial infrastructure for high-velocity settlements.',
    fr: 'L’infrastructure financière panafricaine conçue pour des règlements rapides et sécurisés.',
  },
  security: { en: 'Security', fr: 'Sécurité' },
  usability: { en: 'Usability', fr: 'Ergonomie' },
  simplicity: { en: 'Simplicity', fr: 'Simplicité' },
  mission_statement: { en: 'Mission Statement', fr: 'Notre Mission' },

  // Onboarding
  plan: { en: 'Plan', fr: 'Forfait' },
  define_identity: { en: 'Define your identity on the hub.', fr: 'Définissez votre identité sur le hub.' },
  full_legal_name: { en: 'Full Legal Name', fr: 'Nom Légal Complet' },
  continue: { en: 'Continue', fr: 'Continuer' },
  back: { en: 'Back', fr: 'Retour' },
};

export const getLanguage = (country: Country): 'en' | 'fr' => {
  return country === 'Senegal' ? 'fr' : 'en';
};

export const t = (key: string, country: Country): string => {
  const lang = getLanguage(country);
  const result = translations[key]?.[lang];

  if (!result) {
    return key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  }

  return result;
};
