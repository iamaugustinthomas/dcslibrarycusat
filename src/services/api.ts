import type {
  AuthStatusResponse,
  BootstrapPayload,
  DepartmentArchiveItem,
  NewBookItem,
  NoticeItem,
  ResourceLinkItem,
  SiteSettingsData,
} from '../types/library';

async function requestJson<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null
): Promise<T> {
  const headers = new Headers(options.headers);
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(path, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message =
      typeof data === 'object' && data !== null && 'error' in data && typeof data.error === 'string'
        ? data.error
        : `Request failed (${response.status})`;
    throw new Error(message);
  }
  return data as T;
}

export const libraryApi = {
  getBootstrap: () => requestJson<BootstrapPayload>('/api/bootstrap'),

  getAuthStatus: (token?: string | null) =>
    requestJson<AuthStatusResponse>('/api/auth/status', {}, token),

  setupAdmin: (username: string, password: string) =>
    requestJson<{ token: string; username: string }>('/api/auth/setup', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),

  loginAdmin: (username: string, password: string) =>
    requestJson<{ token: string; username: string }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),

  changePassword: (currentPassword: string, newPassword: string, token: string) =>
    requestJson<{ ok: boolean; message: string }>(
      '/api/auth/password',
      {
        method: 'POST',
        body: JSON.stringify({ currentPassword, newPassword }),
      },
      token
    ),

  updateSettings: (settings: SiteSettingsData, token: string) =>
    requestJson<{ settings: SiteSettingsData }>(
      '/api/settings',
      {
        method: 'PUT',
        body: JSON.stringify(settings),
      },
      token
    ),

  createResource: (payload: Omit<ResourceLinkItem, 'id' | 'order'>, token: string) =>
    requestJson<{ resource: ResourceLinkItem }>(
      '/api/resources',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      token
    ),

  updateResource: (
    id: string,
    payload: Omit<ResourceLinkItem, 'id' | 'order'>,
    token: string
  ) =>
    requestJson<{ resource: ResourceLinkItem }>(
      `/api/resources/${encodeURIComponent(id)}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      token
    ),

  deleteResource: (id: string, token: string) =>
    requestJson<{ ok: boolean }>(
      `/api/resources/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      token
    ),

  reorderResources: (orderedIds: string[], token: string) =>
    requestJson<{ resources: ResourceLinkItem[] }>(
      '/api/resources/reorder',
      {
        method: 'PUT',
        body: JSON.stringify({ orderedIds }),
      },
      token
    ),

  createNotice: (payload: Omit<NoticeItem, 'id'>, token: string) =>
    requestJson<{ notice: NoticeItem }>(
      '/api/notices',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      token
    ),

  updateNotice: (id: string, payload: Omit<NoticeItem, 'id'>, token: string) =>
    requestJson<{ notice: NoticeItem }>(
      `/api/notices/${encodeURIComponent(id)}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      token
    ),

  deleteNotice: (id: string, token: string) =>
    requestJson<{ ok: boolean }>(
      `/api/notices/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      token
    ),

  createArchive: (payload: Omit<DepartmentArchiveItem, 'id' | 'order'>, token: string) =>
    requestJson<{ archive: DepartmentArchiveItem }>(
      '/api/archives',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      token
    ),

  updateArchive: (
    id: string,
    payload: Omit<DepartmentArchiveItem, 'id' | 'order'>,
    token: string
  ) =>
    requestJson<{ archive: DepartmentArchiveItem }>(
      `/api/archives/${encodeURIComponent(id)}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      token
    ),

  deleteArchive: (id: string, token: string) =>
    requestJson<{ ok: boolean }>(
      `/api/archives/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      token
    ),

  createBook: (payload: Omit<NewBookItem, 'id' | 'order'>, token: string) =>
    requestJson<{ book: NewBookItem }>(
      '/api/books',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      token
    ),

  updateBook: (id: string, payload: Omit<NewBookItem, 'id' | 'order'>, token: string) =>
    requestJson<{ book: NewBookItem }>(
      `/api/books/${encodeURIComponent(id)}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      token
    ),

  deleteBook: (id: string, token: string) =>
    requestJson<{ ok: boolean }>(
      `/api/books/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      token
    ),

  uploadImage: async (file: File, token: string): Promise<{ imageUrl: string }> => {
    const allowedTypes = new Set(['image/jpeg', 'image/png', 'image/webp']);
    if (!allowedTypes.has(file.type)) {
      throw new Error('Please choose a JPEG, PNG, or WebP image file.');
    }
    if (file.size > 2.5 * 1024 * 1024) {
      throw new Error('Image file must be smaller than 2.5 MB.');
    }

    const dataBase64 = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = typeof reader.result === 'string' ? reader.result : '';
        const commaIdx = result.indexOf(',');
        if (commaIdx === -1) {
          reject(new Error('Could not read the selected image file.'));
          return;
        }
        resolve(result.slice(commaIdx + 1));
      };
      reader.onerror = () => reject(new Error('Failed to read image file.'));
      reader.readAsDataURL(file);
    });

    return requestJson<{ imageUrl: string }>(
      '/api/upload-image',
      {
        method: 'POST',
        body: JSON.stringify({
          mimeType: file.type,
          dataBase64,
        }),
      },
      token
    );
  },
};
