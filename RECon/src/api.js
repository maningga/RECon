export const BIN_CODE = import.meta.env.VITE_RECON_BIN_CODE?.trim() || 'RECON-TEST-01';
export const BIN_LOCATION = 'ICT Building, 4th Floor';

export async function request(path, options = {}) {
  const { body, csrf, ...rest } = options;
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (csrf) headers['X-CSRFToken'] = csrf;
  const response = await fetch(`${import.meta.env.BASE_URL}api/${path}`, {
    ...rest, headers, credentials: 'same-origin', cache: 'no-store',
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!response.headers.get('content-type')?.includes('application/json')) {
    throw new Error('Django did not return JSON. Check the API connection.');
  }
  const data = await response.json();
  if (!response.ok) {
    if (typeof data.detail === 'string') throw new Error(data.detail);
    const field = Object.entries(data).find(([, errors]) => Array.isArray(errors));
    throw new Error(field ? `${field[0]}: ${field[1].join(' ')}` : data.error || `Request failed (${response.status}).`);
  }
  return data;
}

export async function staffWrite(path, method, body) {
  const session = await request('staff-session/');
  return request(path, { method, body, csrf: session.csrf_token });
}

const date = new Intl.DateTimeFormat('en-PH', {
  dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Manila',
});
export function formatDate(value) {
  return value ? date.format(new Date(value)) : '—';
}
export function localDay(value) {
  return new Date(Date.parse(value) + 8 * 3600000).toISOString().slice(0, 10);
}
export function downloadFile(filename, data, type) {
  const url = URL.createObjectURL(new Blob([data], { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export function exportCsv(filename, headings, rows) {
  const csv = [headings, ...rows].map((row) => row.map((value) => {
    let cell = String(value ?? '');
    if (typeof value === 'string' && /^[\s]*[=+@-]/.test(cell)) cell = "'" + cell;
    return '"' + cell.replaceAll('"', '""') + '"';
  }).join(',')).join('\r\n');
  downloadFile(filename, csv, 'text/csv;charset=utf-8');
}
