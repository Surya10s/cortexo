// Shared by middleware (Edge) and server pages, so it must stay free of Node and Next server imports.
export const ORDER_COOKIE = "ll_order_";
export const ORDER_COOKIE_MAX_AGE = 7 * 24 * 60 * 60; // a week; the link in the order email always works again
export const isOrderId = (v: string | null): v is string => !!v && /^[A-Za-z0-9_-]{8,64}$/.test(v);
export const isOrderToken = (v: string | null): v is string => !!v && /^[A-Za-z0-9-]{16,64}$/.test(v);
