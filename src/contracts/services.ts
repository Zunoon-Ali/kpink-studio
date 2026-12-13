import type {
  Coupon,
  Order,
  OrderItem,
  OrderStatus,
  Product,
  Category,
  Collection,
  Brand,
  ProductImage,
  ProductVariant,
  Review,
  ProductStatus,
  SiteSettings,
} from "@prisma/client";

export type PublicCatalogProduct = Product & {
  images: ProductImage[];
  category: Category | null;
  collection: Collection | null;
  brand: Brand | null;
};
export type ProductDetail = PublicCatalogProduct & {
  variants: ProductVariant[];
  reviews: Review[];
};

export interface CartItemInput {
  productId: string;
  variantId?: string | null;
  quantity: number;
  customization?: string | null;
}

export interface CreateOrderInput {
  idempotencyKey?: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  city: string;
  notes?: string;
  hearAboutUs?: string;
  paymentMethod?: string;
  couponCode?: string;
  items: CartItemInput[];
}

export interface CouponEvaluationResult {
  valid: boolean;
  couponId?: string;
  code?: string;
  discountAmount: number;
  freeDelivery: boolean;
  reason?: string;
}

export interface IProductService {
  listPublic(filters?: {
    categorySlug?: string;
    collectionSlug?: string;
    status?: ProductStatus;
    search?: string;
    featured?: boolean;
  }): Promise<PublicCatalogProduct[]>;
  listPublicPage(filters?: {
    categorySlug?: string;
    collectionSlug?: string;
    brandSlug?: string;
    search?: string;
    sort?: "newest" | "price-low" | "price-high";
    page?: number;
    pageSize?: number;
  }): Promise<{ products: PublicCatalogProduct[]; total: number; page: number; pageSize: number }>;
  getBySlug(slug: string): Promise<ProductDetail | null>;
}

export interface ICouponService {
  evaluate(
    code: string,
    subtotal: number,
    customerEmail: string
  ): Promise<CouponEvaluationResult>;
  listAll(): Promise<Coupon[]>;
}

export interface IOrderService {
  createOrder(input: CreateOrderInput): Promise<Order & { items: OrderItem[] }>;
  trackOrder(orderNumber: string, customerEmail: string): Promise<Order | null>;
  updateStatus(orderId: string, status: OrderStatus, actorId: string): Promise<Order>;
}

export interface IBrandingService {
  getSettings(): Promise<SiteSettings>;
  updateSettings(
    data: Partial<SiteSettings>,
    actorId: string
  ): Promise<SiteSettings>;
}

export interface IChatbotService {
  reply(
    message: string,
    options?: { skipAI?: boolean }
  ): Promise<{
    answer: string;
    sources: Array<{ title: string; href: string }>;
    aiStatus?: string;
  }>;
}
