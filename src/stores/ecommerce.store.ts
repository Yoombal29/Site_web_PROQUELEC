import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { apiFetch } from '@/lib/api-client';
import {
  buildDocumentCommerceCatalog,
  mergeDocumentCommerceCatalog,
  normalizePaymentGateway,
  type CommerceAssetLike,
  type CommerceProductLike,
} from '@/lib/commerce-sync';

export interface ProductVariant {
  name: string;
  value: string;
  priceModifier?: number;
  inStock?: boolean;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  description?: string;
  image?: string;
  images?: string[];
  category?: string;
  rating?: number;
  reviews?: number;
  inStock?: boolean;
  featured?: boolean;
  variants?: ProductVariant[];
  variantLabels?: string[];
  source?: 'manual' | 'document';
  assetId?: string;
  downloadUrl?: string;
}

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
  variantKey?: string;
}

export interface Order {
  id: string;
  items: CartItem[];
  total: number;
  subtotal: number;
  shipping: number;
  tax: number;
  currency: string;
  customer: { name: string; email: string; address: string; city: string; phone: string };
  status: 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';
  paymentStatus?: 'pending' | 'paid' | 'failed' | 'cancelled';
  paymentToken?: string;
  paymentProvider?: string;
  paymentGateway?: string;
  createdAt: string;
}

type PaymentProvider =
  | 'paydunya'
  | 'paytech'
  | 'cinetpay'
  | 'fedapay'
  | 'moneroo'
  | 'bictorys'
  | 'flutterwave'
  | 'stripe'
  | 'orange'
  | 'wave'
  | 'free'
  | 'intouch'
  | 'julaya'
  | 'kkiapay'
  | 'senepay'
  | 'mock';

interface EcommerceState {
  products: Product[];
  cart: CartItem[];
  orders: Order[];
  currency: string;
  shippingCost: number;
  taxRate: number;
  paymentProvider: PaymentProvider;
  paymentGateway: string;
  paydunyaMasterKey: string;
  paydunyaPrivateKey: string;
  paydunyaToken: string;
  paydunyaSandbox: boolean;
  checkoutLoading: boolean;
  checkoutUrl: string | null;
  checkoutError: string | null;

  setProducts: (products: Product[]) => void;
  syncDocumentCatalog: (assets: CommerceAssetLike[]) => void;
  addToCart: (product: Product, quantity?: number, variantKey?: string) => void;
  removeFromCart: (productId: string, variantKey?: string) => void;
  updateQuantity: (productId: string, quantity: number, variantKey?: string) => void;
  clearCart: () => void;
  checkout: (customer: Order['customer']) => Promise<string | null>;
  updateOrderStatus: (orderId: string, status: Order['status']) => void;
  updatePaymentSettings: (
    settings: Partial<
      Pick<
        EcommerceState,
        | 'paymentProvider'
        | 'paymentGateway'
        | 'paydunyaMasterKey'
        | 'paydunyaPrivateKey'
        | 'paydunyaToken'
        | 'paydunyaSandbox'
        | 'currency'
        | 'shippingCost'
        | 'taxRate'
      >
    >,
  ) => void;
  bootstrapCommerce: () => Promise<void>;
  resetCheckoutState: () => void;
  getCartCount: () => number;
  getCartTotal: () => number;
  getCartSubtotal: () => number;
}

function cartItemKey(productId: string, variantKey?: string) {
  return variantKey ? `${productId}::${variantKey}` : productId;
}

export const useEcommerceStore = create<EcommerceState>()(
  persist(
    (set, get) => ({
      products: [],
      cart: [],
      orders: [],
      currency: 'XOF',
      shippingCost: 0,
      taxRate: 0,
      paymentProvider: 'paydunya',
      paymentGateway: 'paydunya',
      paydunyaMasterKey: '',
      paydunyaPrivateKey: '',
      paydunyaToken: '',
      paydunyaSandbox: true,
      checkoutLoading: false,
      checkoutUrl: null,
      checkoutError: null,

      setProducts: (products) => set({ products }),

syncDocumentCatalog: (assets) => {
        const currentProducts = get().products;
        const newProducts = mergeDocumentCommerceCatalog(
          currentProducts,
          buildDocumentCommerceCatalog(assets),
        ) as Product[];
        // Update only if the product list actually changed
        const hasChanged =
          newProducts.length !== currentProducts.length ||
          newProducts.some((p, i) => {
            const cp = currentProducts[i];
            return cp.id !== p.id || cp.price !== p.price;
          });
        if (hasChanged) {
          set({ products: newProducts });
        }
      },

      addToCart: (product, quantity = 1, variantKey) => set((state) => {
        const key = cartItemKey(product.id, variantKey);
        const existing = state.cart.find((item) => cartItemKey(item.productId, item.variantKey) === key);
        const finalPrice = variantKey ? product.variants?.find((v) => v.value === variantKey)?.priceModifier
          ? product.price + (product.variants.find((v) => v.value === variantKey)?.priceModifier || 0)
          : product.price : product.price;
        if (existing) {
          return { cart: state.cart.map((item) =>
            cartItemKey(item.productId, item.variantKey) === key ? { ...item, quantity: item.quantity + quantity } : item
          )};
        }
        return { cart: [...state.cart, {
          productId: product.id, name: product.name, price: finalPrice,
          quantity, image: product.image, variantKey
        }]};
      }),

      removeFromCart: (productId, variantKey) => set((state) => {
        const key = cartItemKey(productId, variantKey);
        return { cart: state.cart.filter((item) => cartItemKey(item.productId, item.variantKey) !== key) };
      }),

      updateQuantity: (productId, quantity, variantKey) => set((state) => {
        const key = cartItemKey(productId, variantKey);
        return { cart: quantity <= 0
          ? state.cart.filter((item) => cartItemKey(item.productId, item.variantKey) !== key)
          : state.cart.map((item) => cartItemKey(item.productId, item.variantKey) === key ? { ...item, quantity } : item)
        };
      }),

      clearCart: () => set({ cart: [] }),

      checkout: async (customer) => {
        const state = get();
        const subtotal = state.cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
        const tax = subtotal * state.taxRate;
        const total = subtotal + state.shippingCost + tax;

        set({ checkoutLoading: true, checkoutError: null, checkoutUrl: null });

        // Create local order first
        const orderRef = 'ORD-' + Date.now().toString(36).toUpperCase();
        const order: Order = {
          id: orderRef,
          items: [...state.cart],
          total,
          subtotal,
          shipping: state.shippingCost,
          tax,
          currency: state.currency,
          customer,
          status: 'pending',
          paymentStatus: 'pending',
          paymentProvider: state.paymentProvider,
          paymentGateway: state.paymentGateway,
          createdAt: new Date().toISOString(),
        };

        // Création d’une session via le registre unifié backend.
        if (state.paymentProvider !== 'mock') {
          try {
            interface CheckoutSession {
              url?: string;
              token?: string;
              id?: string;
              status?: string;
              provider?: string;
            }

            const session = await apiFetch<CheckoutSession>('/api/payments/checkout', {
              method: 'POST',
              body: JSON.stringify({
                provider: state.paymentProvider,
                amount: state.currency === 'XOF' ? Math.round(total) : total,
                currency: state.currency,
                description: `Commande ${orderRef}`,
                metadata: { order_ref: orderRef, email: customer.email },
                customer: {
                  name: customer.name,
                  email: customer.email,
                  phone: customer.phone,
                },
                storeName: 'PROQUELEC Shop',
                phone: customer.phone,
                methods: ['orange-money', 'wave', 'free-money', 'visa', 'mastercard'],
              }),
            });

            order.paymentToken = session.token || session.id;

            if (session.url) {
              set({
                orders: [order, ...state.orders],
                cart: [],
                checkoutLoading: false,
                checkoutUrl: session.url,
              });
              return session.url;
            }
          } catch (err: unknown) {
            const errMsg = err instanceof Error ? err.message : 'Unknown checkout error';
            console.warn('[CHECKOUT] Server payment failed, falling back to local:', errMsg);
            set({ checkoutError: errMsg });
          }
        }

        // Fallback: local-only checkout (mock / offline)
        set((s) => ({
          orders: [order, ...s.orders],
          cart: [],
          checkoutLoading: false,
          checkoutUrl: null,
        }));
        return null;
      },

      updateOrderStatus: (orderId, status) => set((state) => ({
        orders: state.orders.map((o) => o.id === orderId ? { ...o, status } : o),
      })),

      updatePaymentSettings: (settings) => set((state) => ({
        ...state,
        ...settings,
      })),

      bootstrapCommerce: async () => {
        try {
          const [catalogResponse, paymentResponse] = await Promise.allSettled([
            apiFetch<{ products?: CommerceProductLike[] }>('/api/ecommerce/catalog'),
            apiFetch<{ providers?: Record<string, boolean>; default_provider?: string }>(
              '/api/payment-settings',
            ),
          ]);

          if (catalogResponse.status === 'fulfilled') {
            const documentProducts = catalogResponse.value?.products || [];
            set((state) => ({
              products: mergeDocumentCommerceCatalog(
                state.products,
                documentProducts as Product[],
              ) as Product[],
            }));
          }

          if (paymentResponse.status === 'fulfilled') {
            const gateway = normalizePaymentGateway(paymentResponse.value?.default_provider);
            set((state) => ({
              ...state,
              paymentGateway: String(paymentResponse.value?.default_provider || 'paydunya'),
              paymentProvider: gateway as PaymentProvider,
            }));
          }
        } catch (err) {
          console.warn('[ECOMMERCE] Bootstrap sync failed:', err);
        }
      },

      resetCheckoutState: () => set({ checkoutLoading: false, checkoutUrl: null, checkoutError: null }),

      getCartCount: () => get().cart.reduce((sum, item) => sum + item.quantity, 0),
      getCartTotal: () => {
        const state = get();
        const subtotal = state.cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
        return subtotal + state.shippingCost + subtotal * state.taxRate;
      },
      getCartSubtotal: () => get().cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    }),
    {
      name: 'proquelec-ecommerce',
      partialize: (state) => ({
        cart: state.cart, products: state.products, orders: state.orders,
        currency: state.currency, shippingCost: state.shippingCost, taxRate: state.taxRate,
        paymentProvider: state.paymentProvider,
        paymentGateway: state.paymentGateway,
        paydunyaMasterKey: state.paydunyaMasterKey, paydunyaPrivateKey: state.paydunyaPrivateKey,
        paydunyaToken: state.paydunyaToken, paydunyaSandbox: state.paydunyaSandbox,
      }),
    }
  )
);
