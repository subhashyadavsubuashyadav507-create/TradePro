quantity: '',
  status: 'idle',
  message: '',
  expanded: false,
});

function saveTrade(
  symbol: Symbol,
  side: 'BUY' | 'SELL',
  amount: number,
  price: number,
  txHash: string
) {
  const trade = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    type: side,
    symbol: symbol.split('/')[0],
    amount,
    price,
    value: parseFloat((amount * price).toFixed(2)),
    timestamp: new Date().toISOString(),
    status: 'completed',
    txHash,
  };
  const existing = JSON.parse(localStorage.getItem('
