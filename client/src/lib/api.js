import { sessionStore } from './storage.js';

// Every request to the server goes through this file.

export class ApiError extends Error {
  constructor(status, message, endpoint) {
    super(message);
    this.status = status;
    this.endpoint = endpoint;
  }
}

// The server has no such route yet, so the screen says that this part is not connected.
export class NotConnectedError extends ApiError {}

const NO_CONNECTION = 'Check your connection or try again when the server is back online.';

// Used only when an error comes without its own { error } message.
const FALLBACK_MESSAGES = {
  400: 'The server did not accept this data. Check the fields.',
  401: 'Sign in to do this.',
  403: 'You can only change what belongs to you.',
  404: 'There is no such record.',
  409: 'This record already exists.',
  413: 'These files are too large.',
  502: NO_CONNECTION, // the dev server answers 502 when the API is not running
};

// route: true marks an address without a record id, such as /games or /auth/login.
// There a 404 can only mean that the route itself does not exist yet.
async function request(path, { method = 'GET', body, form, signal, route = false } = {}) {
  const endpoint = `${method} /api${path.split('?')[0]}`;
  const headers = {};
  const token = sessionStore.get()?.token;
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  let response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      signal,
      headers,
      body: form ?? (body === undefined ? undefined : JSON.stringify(body)),
    });
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    throw new ApiError(0, NO_CONNECTION, endpoint);
  }

  if (response.status === 204) return null;

  const data = await response.json().catch(() => null);

  if (response.ok) {
    if (data === null) throw new ApiError(response.status, 'The server sent a response that is not JSON.', endpoint);
    return data;
  }

  if (response.status === 501 || (route && response.status === 404)) {
    throw new NotConnectedError(response.status, `This part is not connected yet: ${endpoint}`, endpoint);
  }
  if (response.status === 401 && token) sessionStore.set(null);

  const message =
    data?.error ??
    FALLBACK_MESSAGES[response.status] ??
    `The server answered with error ${response.status}. Look at its log for details.`;
  throw new ApiError(response.status, message, endpoint);
}

function toQuery(params) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') query.set(key, value);
  }
  const text = query.toString();
  return text ? `?${text}` : '';
}

// Lists may come as a plain array or as { data, page, limit, total }.
export const toArray = (result) => (Array.isArray(result) ? result : (result?.data ?? []));

const at = (path, id) => `${path}/${encodeURIComponent(id)}`;

function createResource(path) {
  return {
    list: (params = {}, signal) => request(path + toQuery(params), { signal, route: true }),
    get: (id, signal) => request(at(path, id), { signal }),
    create: (body) => request(path, { method: 'POST', body, route: true }),
    update: (id, body) => request(at(path, id), { method: 'PUT', body }),
    remove: (id) => request(at(path, id), { method: 'DELETE' }),
  };
}

export const games = {
  ...createResource('/games'),
  // images is { cover: File, hero: File, screenshots: [File] }, each part is optional.
  addImages(id, images) {
    const form = new FormData();
    if (images.cover) form.append('cover', images.cover);
    if (images.hero) form.append('hero', images.hero);
    for (const file of images.screenshots ?? []) form.append('screenshots', file);
    return request(`${at('/games', id)}/images`, { method: 'POST', form, route: true });
  },
  reviews: (id, signal) => request(`${at('/games', id)}/reviews`, { signal, route: true }),
  addReview: (id, body) => request(`${at('/games', id)}/reviews`, { method: 'POST', body, route: true }),
  removeReview: (id, reviewId) => request(at(`${at('/games', id)}/reviews`, reviewId), { method: 'DELETE' }),
};

export const genres = createResource('/genres');
export const studios = createResource('/studios');

export const orders = {
  list: (signal) => request('/orders', { signal, route: true }),
  create: (gameIds) => request('/orders', { method: 'POST', body: { gameIds }, route: true }),
};

export const getLibrary = (signal) => request('/library', { signal, route: true });

export const auth = {
  register: (body) => request('/auth/register', { method: 'POST', body, route: true }),
  login: (body) => request('/auth/login', { method: 'POST', body, route: true }),
  me: (signal) => request('/auth/me', { signal, route: true }),
  updateMe: (body) => request('/auth/me', { method: 'PUT', body, route: true }),
};

export const getUsdRate = () => request('/rates/usd', { route: true });
