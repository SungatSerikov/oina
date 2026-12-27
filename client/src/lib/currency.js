import { getUsdRate } from './api.js';
import { notify } from './notify.js';
import { createStore } from './storage.js';

// null while prices are in tenge, otherwise how many dollars one tenge costs.
export const rateStore = createStore(null);

export async function toggleCurrency() {
  if (rateStore.get()) return rateStore.set(null);
  try {
    const { rate } = await getUsdRate();
    if (!(rate > 0)) throw new Error('The server sent no exchange rate.');
    rateStore.set(rate);
  } catch (error) {
    notify(error.message, { tone: 'bad' });
  }
}
