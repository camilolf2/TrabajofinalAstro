export type Deal = {
  dealID: string;
  title: string;
  salePrice: string;
  normalPrice: string;
  savings: string;
  thumb: string;
  metacriticScore: string;
  steamRatingPercent: string;
  dealRating: string;
};

export type DealsQuery = {
  titles: string[];
  upperPrice: number;
  sortBy: 'DealRating' | 'Savings' | 'Price' | 'Metacritic';
  pageSize?: number;
};

export class ApiError extends Error {}

const ENDPOINT = 'https://www.cheapshark.com/api/1.0/deals';
const TIMEOUT_MS = 8000;

export async function fetchDeals(query: DealsQuery, signal?: AbortSignal): Promise<Deal[]> {
  const results = await Promise.allSettled(query.titles.map((title) => fetchTitle(title, query, signal)));

  if (signal?.aborted) throw new ApiError('Consulta cancelada.');

  const lists = results.flatMap((r) => (r.status === 'fulfilled' ? [r.value] : []));
  if (lists.length === 0 && results.length > 0) {
    const failure = results.find((r): r is PromiseRejectedResult => r.status === 'rejected');
    throw failure?.reason instanceof ApiError ? failure.reason : new ApiError('No se pudo consultar CheapShark.');
  }

  const unique = new Map<string, Deal>();
  for (const deal of lists.flat()) unique.set(deal.dealID, deal);

  return sortDeals([...unique.values()], query.sortBy).slice(0, query.pageSize ?? 8);
}

async function fetchTitle(title: string, query: DealsQuery, signal?: AbortSignal): Promise<Deal[]> {
  const params = new URLSearchParams({
    storeID: '1',
    title,
    exact: '1',
    upperPrice: String(query.upperPrice),
    sortBy: query.sortBy,
    pageSize: '10',
  });
  const timeout = AbortSignal.timeout(TIMEOUT_MS);
  const combined = signal ? AbortSignal.any([signal, timeout]) : timeout;

  let res: Response;
  try {
    res = await fetch(`${ENDPOINT}?${params}`, { signal: combined, headers: { Accept: 'application/json' } });
  } catch {
    throw new ApiError('Sin conexión o la API tardó demasiado en responder.');
  }

  if (!res.ok) throw new ApiError(`CheapShark respondió con error ${res.status}.`);

  let data: unknown;
  try {
    data = await res.json();
  } catch {
    throw new ApiError('La respuesta de CheapShark no es JSON válido.');
  }
  if (!Array.isArray(data)) throw new ApiError('El formato de la respuesta no es el esperado.');

  return data.filter(isDeal);
}

function sortDeals(deals: Deal[], sortBy: DealsQuery['sortBy']): Deal[] {
  const num = (value: string) => Number(value) || 0;
  const comparators: Record<DealsQuery['sortBy'], (a: Deal, b: Deal) => number> = {
    DealRating: (a, b) => num(b.dealRating) - num(a.dealRating),
    Savings: (a, b) => num(b.savings) - num(a.savings),
    Price: (a, b) => num(a.salePrice) - num(b.salePrice),
    Metacritic: (a, b) => num(b.metacriticScore) - num(a.metacriticScore),
  };
  return deals.sort(comparators[sortBy]);
}

function isDeal(value: unknown): value is Deal {
  if (typeof value !== 'object' || value === null) return false;
  const d = value as Partial<Deal>;
  return typeof d.dealID === 'string' && typeof d.title === 'string';
}

export function dealUrl(dealID: string): string {
  return `https://www.cheapshark.com/redirect?dealID=${encodeURIComponent(dealID)}`;
}

const ENTITIES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (c) => ENTITIES[c]);
}

export function renderDealCards(deals: Deal[]): string {
  return deals
    .map((deal) => {
      const title = escapeHtml(deal.title);
      const url = escapeHtml(dealUrl(deal.dealID));
      const savings = Math.round(Number(deal.savings) || 0);
      const score = Number(deal.metacriticScore) || 0;
      const steam = Number(deal.steamRatingPercent) || 0;
      const rating = score > 0 ? `Metacritic ${score}` : steam > 0 ? `Steam ${steam}%` : 'PC';
      const price = Number(deal.salePrice) === 0 ? 'Gratis' : `$${escapeHtml(deal.salePrice)}`;
      const badge = savings > 0 ? `<span class="deal-badge">-${savings}%</span>` : '';
      const old = savings > 0 ? `<span class="deal-old">$${escapeHtml(deal.normalPrice)}</span>` : '';

      return `<article class="deal-card">
  <a class="deal-media" href="${url}" target="_blank" rel="noopener noreferrer" aria-label="Ver oferta de ${title}">
    <img src="${escapeHtml(deal.thumb)}" alt="${title}" loading="lazy" />
    ${badge}
  </a>
  <div class="deal-body">
    <p class="deal-rating">${rating}</p>
    <h3 class="deal-title"><a href="${url}" target="_blank" rel="noopener noreferrer">${title}</a></h3>
    <div class="deal-prices">
      <span class="deal-price">${price}</span>
      ${old}
    </div>
  </div>
</article>`;
    })
    .join('');
}
