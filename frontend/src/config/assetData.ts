
/* India Trade Pro - Shared Asset Metadata */

export type AssetType = 'stock' | 'crypto';

export interface AssetInfo {
  name: string;
  sector: string;
  industry: string;
  type: AssetType;
  logo?: string;
  color: string;
  exchange?: 'NSE' | 'BSE' | 'CRYPTO';
  currency?: 'INR' | 'USD';
}

/* Indian Stock Registry */

export const ASSETS: Record<string, AssetInfo> = {
  RELIANCE: {
    name: 'Reliance Industries',
    sector: 'Energy',
    industry: 'Oil, Retail & Telecom',
    type: 'stock',
    color: '#2563EB',
    exchange: 'NSE',
    currency: 'INR',
  },
  TCS: {
    name: 'Tata Consultancy Services',
    sector: 'Technology',
    industry: 'IT Services',
    type: 'stock',
    color: '#2563EB',
    exchange: 'NSE',
    currency: 'INR',
  },
  INFY: {
    name: 'Infosys',
    sector: 'Technology',
    industry: 'IT Services',
    type: 'stock',
    color: '#007CC3',
    exchange: 'NSE',
    currency: 'INR',
  },
  HDFCBANK: {
    name: 'HDFC Bank',
    sector: 'Financial Services',
    industry: 'Banking',
    type: 'stock',
    color: '#004C8F',
    exchange: 'NSE',
    currency: 'INR',
  },
  ICICIBANK: {
    name: 'ICICI Bank',
    sector: 'Financial Services',
    industry: 'Banking',
    type: 'stock',
    color: '#F58220',
    exchange: 'NSE',
    currency: 'INR',
  },
  SBIN: {
    name: 'State Bank of India',
    sector: 'Financial Services',
    industry: 'Banking',
    type: 'stock',
    color: '#00A9E0',
    exchange: 'NSE',
    currency: 'INR',
  },
  BHARTIARTL: {
    name: 'Bharti Airtel',
    sector: 'Communication Services',
    industry: 'Telecom',
    type: 'stock',
    color: '#E40000',
    exchange: 'NSE',
    currency: 'INR',
  },
  ITC: {
    name: 'ITC Limited',
    sector: 'Consumer Goods',
    industry: 'FMCG',
    type: 'stock',
    color: '#6B8E23',
    exchange: 'NSE',
    currency: 'INR',
  },
  LT: {
    name: 'Larsen & Toubro',
    sector: 'Industrials',
    industry: 'Engineering & Construction',
    type: 'stock',
    color: '#00529B',
    exchange: 'NSE',
    currency: 'INR',
  },
  AXISBANK: {
    name: 'Axis Bank',
    sector: 'Financial Services',
    industry: 'Banking',
    type: 'stock',
    color: '#97144D',
    exchange: 'NSE',
    currency: 'INR',
  },
  KOTAKBANK: {
    name: 'Kotak Mahindra Bank',
    sector: 'Financial Services',
    industry: 'Banking',
    type: 'stock',
    color: '#ED1C24',
    exchange: 'NSE',
    currency: 'INR',
  },
  WIPRO: {
    name: 'Wipro',
    sector: 'Technology',
    industry: 'IT Services',
    type: 'stock',
    color: '#341C75',
    exchange: 'NSE',
    currency: 'INR',
  },
  HCLTECH: {
    name: 'HCL Technologies',
    sector: 'Technology',
    industry: 'IT Services',
    type: 'stock',
    color: '#0072AA',
    exchange: 'NSE',
    currency: 'INR',
  },
  MARUTI: {
    name: 'Maruti Suzuki India',
    sector: 'Automotive',
    industry: 'Automobiles',
    type: 'stock',
    color: '#00529B',
    exchange: 'NSE',
    currency: 'INR',
  },
  TATAMOTORS: {
    name: 'Tata Motors',
    sector: 'Automotive',
    industry: 'Automobiles',
    type: 'stock',
    color: '#004B8D',
    exchange: 'NSE',
    currency: 'INR',
  },
  SUNPHARMA: {
    name: 'Sun Pharmaceutical',
    sector: 'Healthcare',
    industry: 'Pharmaceuticals',
    type: 'stock',
    color: '#E31837',
    exchange: 'NSE',
    currency: 'INR',
  },
  TITAN: {
    name: 'Titan Company',
    sector: 'Consumer Goods',
    industry: 'Jewellery & Watches',
    type: 'stock',
    color: '#6B3E26',
    exchange: 'NSE',
    currency: 'INR',
  },
  ULTRACEMCO: {
    name: 'UltraTech Cement',
    sector: 'Materials',
    industry: 'Cement',
    type: 'stock',
    color: '#003B71',
    exchange: 'NSE',
    currency: 'INR',
  },
  ASIANPAINT: {
    name: 'Asian Paints',
    sector: 'Materials',
    industry: 'Paints',
    type: 'stock',
    color: '#ED1C24',
    exchange: 'NSE',
    currency: 'INR',
  },
  BAJFINANCE: {
    name: 'Bajaj Finance',
    sector: 'Financial Services',
    industry: 'NBFC',
    type: 'stock',
    color: '#00529B',
    exchange: 'NSE',
    currency: 'INR',
  },

  /* Cryptocurrency */

  'BTC-USD': {
    name: 'Bitcoin',
    sector: 'Cryptocurrency',
    industry: 'Digital Currency',
    type: 'crypto',
    logo: 'btc',
    color: '#F7931A',
    exchange: 'CRYPTO',
    currency: 'USD',
  },
  'ETH-USD': {
    name: 'Ethereum',
    sector: 'Cryptocurrency',
    industry: 'Smart Contracts',
    type: 'crypto',
    logo: 'eth',
    color: '#627EEA',
    exchange: 'CRYPTO',
    currency: 'USD',
  },
  'SOL-USD': {
    name: 'Solana',
    sector: 'Cryptocurrency',
    industry: 'Layer 1',
    type: 'crypto',
    logo: 'sol',
    color: '#9945FF',
    exchange: 'CRYPTO',
    currency: 'USD',
  },
};

export function getDisplaySymbol(symbol: string): string {
  return symbol.replace(/-USD$/i, '');
}

export function getAsset(symbol: string): AssetInfo {
  return ASSETS[symbol] || {
    name: symbol,
    sector: 'Equity',
    industry: '',
    type: 'stock',
    color: '#374151',
    exchange: 'NSE',
    currency: 'INR',
  };
}

export function getLogoUrl(symbol: string): string | null {
  const asset = ASSETS[symbol];

  if (!asset?.logo) return null;

  const cryptoCdn =
    process.env.NEXT_PUBLIC_CRYPTO_LOGO_CDN ||
    'https://cdn.jsdelivr.net/gh/atomiclabs/cryptocurrency-icons@master/128/color';

  const stockCdn =
    process.env.NEXT_PUBLIC_STOCK_LOGO_CDN ||
    'https://s3-symbol-logo.tradingview.com';

  if (asset.type === 'crypto') {
    return `${cryptoCdn}/${asset.logo}.png`;
  }

  return `${stockCdn}/${asset.logo}--big.svg`;
}

export function isCrypto(symbol: string): boolean {
  return symbol.endsWith('-USD') || ASSETS[symbol]?.type === 'crypto';
}

export const POPULAR_STOCKS = [
  'RELIANCE',
  'TCS',
  'INFY',
  'HDFCBANK',
  'ICICIBANK',
  'SBIN',
  'BHARTIARTL',
  'ITC',
];

export const POPULAR_CRYPTO = [
  'BTC-USD',
  'ETH-USD',
  'SOL-USD',
];

export const SIDEBAR_STOCKS = [
  'AXISBANK',
  'KOTAKBANK',
  'WIPRO',
  'HCLTECH',
  'MARUTI',
  'TATAMOTORS',
  'SUNPHARMA',
  'TITAN',
  'ULTRACEMCO',
  'ASIANPAINT',
  'BAJFINANCE',
];

export const SIDEBAR_CRYPTO = [
  'BTC-USD',
  'ETH-USD',
  'SOL-USD',
];

export const TICKER_SYMBOLS = [
  'RELIANCE',
  'TCS',
  'INFY',
  'HDFCBANK',
  'ICICIBANK',
  'BTC-USD',
  'ETH-USD',
];
