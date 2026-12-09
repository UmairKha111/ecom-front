export function formatINR(amount: number): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(safeAmount);
}

export function formatOrderDate(dateInput?: number | string): string {
  if (!dateInput) return '—';
  const parsed = typeof dateInput === 'number' ? new Date(dateInput) : new Date(dateInput);
  if (Number.isNaN(parsed.getTime())) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(parsed);
}

export function formatVariantLabel(size?: string): string {
  if (!size || !size.trim()) return 'Default';
  return size.trim();
}

export function extractErrorMessage(err: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (typeof err === 'object' && err !== null) {
    const anyErr = err as {
      response?: { data?: { message?: string; error?: string }; status?: number };
      message?: string;
      code?: string;
    };
    if (anyErr.response?.data?.message) {
      return anyErr.response.data.message;
    }
    if (anyErr.response?.data?.error) {
      return anyErr.response.data.error;
    }
    if (anyErr.code === 'ERR_NETWORK') {
      return 'Unable to connect to the Mahek Jewellery server. Please ensure the backend is running and VITE_API_BASE_URL is configured.';
    }
    if (anyErr.message) {
      return anyErr.message;
    }
  }
  return fallback;
}
