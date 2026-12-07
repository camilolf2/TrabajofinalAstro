import { fetchDeals, renderDealCards, type Deal, type DealsQuery } from './cheapshark';

type State = 'loading' | 'ok' | 'empty' | 'error';

export function mountDeals(root: HTMLElement, getQuery: () => Omit<DealsQuery, 'titles'>) {
  const find = <T extends HTMLElement>(selector: string) => root.querySelector<T>(selector);
  const status = find('[data-deals-status]');
  const statusText = find('[data-deals-status-text]');
  const grid = find('[data-deals-grid]');
  const empty = find('[data-deals-empty]');
  const errorBox = find('[data-deals-error]');
  const errorText = find('[data-deals-error-text]');
  const count = find('[data-deals-count]');
  const retry = find('[data-deals-retry]');

  const cache = new Map<string, Deal[]>();
  let current: AbortController | null = null;

  function setState(state: State, message = '') {
    if (status) status.hidden = state !== 'loading';
    if (statusText && state === 'loading') statusText.textContent = message;
    if (grid) {
      grid.hidden = state !== 'ok';
      grid.setAttribute('aria-busy', String(state === 'loading'));
    }
    if (empty) empty.hidden = state !== 'empty';
    if (errorBox) errorBox.hidden = state !== 'error';
    if (errorText && state === 'error') errorText.textContent = message;
  }

  function show(deals: Deal[]) {
    if (deals.length === 0) {
      if (count) count.textContent = '0';
      setState('empty');
      return;
    }
    if (grid) grid.innerHTML = renderDealCards(deals);
    if (count) count.textContent = String(deals.length);
    setState('ok');
  }

  const titles: string[] = JSON.parse(root.dataset.titles ?? '[]');

  async function load() {
    const query: DealsQuery = { ...getQuery(), titles };
    const key = JSON.stringify(query);

    current?.abort();
    const controller = new AbortController();
    current = controller;

    if (titles.length === 0) {
      show([]);
      return;
    }

    const cached = cache.get(key);
    if (cached) {
      show(cached);
      return;
    }

    setState('loading', 'Cargando ofertas de nuestros juegos...');
    try {
      const deals = await fetchDeals(query, controller.signal);
      cache.set(key, deals);
      if (!controller.signal.aborted) show(deals);
    } catch (err) {
      if (controller.signal.aborted) return;
      const detail = err instanceof Error ? err.message : 'Error desconocido.';
      setState('error', `No pudimos cargar las ofertas. ${detail}`);
    }
  }

  retry?.addEventListener('click', () => void load());
  void load();

  return { reload: () => void load() };
}
