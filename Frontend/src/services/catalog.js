import axios from 'axios';

export const api = axios.create({ baseURL: '/api', timeout: 15000 });
// The controller's complex parameter is named `page`, so use its binding prefix.
function catalogParams({ page, pageSize, search, sort, ...filters } = {}) {
  return { ...filters, 'page.Page': page, 'page.PageSize': pageSize,
    'page.Search': search, 'page.Sort': sort };
}
export const catalog = {
  products: (params = {}, signal) => api.get('/Items', { params: catalogParams(params), signal }).then(r => r.data),
  product: (id, signal) => api.get('/Items/' + encodeURIComponent(id), { signal }).then(r => r.data),
  categories: (params = {}, signal) => api.get('/Categories', { params: catalogParams(params), signal }).then(r => r.data),
  category: (id, signal) => api.get('/Categories/' + encodeURIComponent(id), { signal }).then(r => r.data),
  async allCategories(signal) {
    const result = [];
    const seen = new Set();
    for (let page = 1; ; page++) {
      const batch = await this.categories({ page, pageSize: 100 }, signal);
      for (const category of batch) {
        if (seen.has(category.id)) throw new Error('Category pagination returned a repeated record.');
        seen.add(category.id);
      }
      result.push(...batch);
      if (batch.length < 100) return result;
    }
  }
};

export function errorMessage(error) {
  if (error.code === 'ECONNABORTED') return 'The store took too long to respond. Please try again.';
  if (!error.response) return 'The store is currently unreachable. Please try again.';
  if (error.response.status >= 500) return 'The store is temporarily unavailable. Please try again.';
  if (error.response.status === 404) return 'This item could not be found.';
  const data = error.response.data;
  return typeof data === 'object' && data?.detail ? data.detail : 'The request could not be completed.';
}
