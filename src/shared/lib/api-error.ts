// src/shared/lib/api-error.ts

export type ApiErrorCode =
  | "BAD_REQUEST"
  | "UNAUTHENTICATED"
  | "INVALID_CREDENTIALS"
  | "FORBIDDEN"
  | "ACCOUNT_INACTIVE"
  | "NOT_FOUND"
  | "METHOD_NOT_ALLOWED"
  | "CONFLICT"
  | "EMAIL_ALREADY_EXISTS"
  | "CART_EMPTY"
  | "OUT_OF_STOCK"
  | "PRODUCT_INACTIVE"
  | "ORDER_NOT_EDITABLE"
  | "ORDER_NOT_CANCELLABLE"
  | "REVIEW_ALREADY_EXISTS"
  | "REVIEW_NOT_ELIGIBLE"
  | "LAST_ACTIVE_ADMIN"
  | "CANNOT_DELETE_SELF"
  | "RESOURCE_IN_USE"
  | "PAYMENT_ALREADY_PAID"
  | "IDEMPOTENCY_KEY_REUSED"
  | "REQUEST_IN_PROGRESS"
  | "VALIDATION_ERROR"
  | "TOO_MANY_REQUESTS"
  | "INTERNAL_ERROR"
  | "PAYMENT_PROVIDER_ERROR"
  | "SERVICE_UNAVAILABLE"
  | "INVALID_SIGNATURE"
  | "NETWORK_ERROR"
  | "UNKNOWN_ERROR";

export interface ApiErrorDetail {
  field?: string;
  property?: string;
  issue?: string;
  message?: string;
  constraints?: Record<string, string>;
  productId?: number;
  available?: number;
  requested?: number;
  [key: string]: unknown;
}

export interface ApiErrorPayload {
  error?: {
    code?: string;
    message?: string;
    details?: ApiErrorDetail[];
    requestId?: string;
  } | string;
  code?: string;
  statusCode?: number;
  message?: string | string[];
  details?: ApiErrorDetail[];
  requestId?: string;
}

const KNOWN_ERROR_CODES = new Set<ApiErrorCode>([
  "BAD_REQUEST",
  "UNAUTHENTICATED",
  "INVALID_CREDENTIALS",
  "FORBIDDEN",
  "ACCOUNT_INACTIVE",
  "NOT_FOUND",
  "METHOD_NOT_ALLOWED",
  "CONFLICT",
  "EMAIL_ALREADY_EXISTS",
  "CART_EMPTY",
  "OUT_OF_STOCK",
  "PRODUCT_INACTIVE",
  "ORDER_NOT_EDITABLE",
  "ORDER_NOT_CANCELLABLE",
  "REVIEW_ALREADY_EXISTS",
  "REVIEW_NOT_ELIGIBLE",
  "LAST_ACTIVE_ADMIN",
  "CANNOT_DELETE_SELF",
  "RESOURCE_IN_USE",
  "PAYMENT_ALREADY_PAID",
  "IDEMPOTENCY_KEY_REUSED",
  "REQUEST_IN_PROGRESS",
  "VALIDATION_ERROR",
  "TOO_MANY_REQUESTS",
  "INTERNAL_ERROR",
  "PAYMENT_PROVIDER_ERROR",
  "SERVICE_UNAVAILABLE",
  "INVALID_SIGNATURE",
]);

const ARABIC_MESSAGES: Record<ApiErrorCode, string> = {
  BAD_REQUEST: "الطلب غير مكتمل أو بصيغة غير صالحة.",
  UNAUTHENTICATED: "يرجى تسجيل الدخول للمتابعة.",
  INVALID_CREDENTIALS: "البريد الإلكتروني أو كلمة المرور غير صحيحة.",
  FORBIDDEN: "ليس لديك صلاحية لتنفيذ هذا الإجراء.",
  ACCOUNT_INACTIVE: "هذا الحساب غير مفعّل حالياً.",
  NOT_FOUND: "العنصر المطلوب غير موجود أو غير متاح.",
  METHOD_NOT_ALLOWED: "طريقة الطلب غير مسموحة لهذا المسار.",
  CONFLICT: "تعذّر إتمام العملية بسبب تعارض في حالة البيانات.",
  EMAIL_ALREADY_EXISTS: "البريد الإلكتروني مستخدم مسبقاً.",
  CART_EMPTY: "السلة فارغة؛ أضف منتجات قبل إتمام الطلب.",
  OUT_OF_STOCK: "الكمية المطلوبة غير متوفرة بالمخزون.",
  PRODUCT_INACTIVE: "هذا المنتج غير متاح حالياً.",
  ORDER_NOT_EDITABLE: "لا يمكن تعديل الطلب إلا إذا كانت حالته قيد الانتظار (pending).",
  ORDER_NOT_CANCELLABLE: "لا يمكن إلغاء الطلب في حالته الحالية.",
  REVIEW_ALREADY_EXISTS: "لقد قمت بإضافة تقييم لهذا المنتج مسبقاً.",
  REVIEW_NOT_ELIGIBLE: "يمكن إضافة التقييم فقط بعد استلام طلب يتضمن هذا المنتج.",
  LAST_ACTIVE_ADMIN: "لا يمكن تنفيذ العملية لأنها ستترك النظام بدون مدير نشط.",
  CANNOT_DELETE_SELF: "لا يمكنك تعديل صلاحيتك أو تعطيل أو حذف حسابك الخاص.",
  RESOURCE_IN_USE: "لا يمكن حذف هذا العنصر لارتباطه ببيانات أو طلبات قائمة.",
  PAYMENT_ALREADY_PAID: "تم تأكيد دفع هذا الطلب مسبقاً.",
  IDEMPOTENCY_KEY_REUSED: "تم استخدام مفتاح الطلب مسبقاً مع بيانات مختلفة. يرجى المحاولة مجدداً.",
  REQUEST_IN_PROGRESS: "الطلب قيد المعالجة حالياً، يرجى الانتظار قليلاً.",
  VALIDATION_ERROR: "يرجى التحقق من صحة البيانات المدخلة.",
  TOO_MANY_REQUESTS: "تم تجاوز الحد المسموح من الطلبات، يرجى المحاولة بعد قليل.",
  INTERNAL_ERROR: "حدث خطأ غير متوقع في الخادم، يرجى المحاولة لاحقاً.",
  PAYMENT_PROVIDER_ERROR: "تعذّر التواصل مع بوابة الدفع حالياً، يمكنك إعادة المحاولة.",
  SERVICE_UNAVAILABLE: "الخدمة غير متاحة مؤقتاً للصيانة، يرجى المحاولة لاحقاً.",
  INVALID_SIGNATURE: "فشل التحقق من صحة إشعار الدفع.",
  NETWORK_ERROR: "تعذّر الاتصال بالخادم، تحقق من اتصالك بالإنترنت.",
  UNKNOWN_ERROR: "حدث خطأ غير معروف.",
};

export class ApiError extends Error {
  public readonly status: number;
  public readonly code: ApiErrorCode;
  public readonly details: ApiErrorDetail[];
  public readonly requestId?: string;
  public readonly retryAfterSeconds?: number;
  public readonly userMessage: string;

  constructor(params: {
    status: number;
    code: ApiErrorCode;
    message?: string;
    userMessage?: string;
    details?: ApiErrorDetail[];
    requestId?: string;
    retryAfterSeconds?: number;
  }) {
    const fallbackMessage = params.message || ARABIC_MESSAGES[params.code] || ARABIC_MESSAGES.UNKNOWN_ERROR;
    super(fallbackMessage);

    this.name = "ApiError";
    this.status = params.status;
    this.code = params.code;
    this.details = params.details ?? [];
    this.requestId = params.requestId;
    this.retryAfterSeconds = params.retryAfterSeconds;
    this.userMessage = params.userMessage ?? buildUserFriendlyMessage(this.code, this.details, this.retryAfterSeconds);

    Object.setPrototypeOf(this, ApiError.prototype);
  }

  public getFieldErrors(): Record<string, string> {
    const map: Record<string, string> = {};
    for (const item of this.details) {
      const field = item.field || item.property;
      if (field) {
        const constraintIssue = item.constraints
          ? Object.values(item.constraints)[0]
          : undefined;
        map[field] = item.issue || item.message || constraintIssue || this.userMessage;
      }
    }
    return map;
  }

  public isAuthError(): boolean {
    return this.status === 401 || this.code === "UNAUTHENTICATED" || this.code === "INVALID_CREDENTIALS";
  }

  public isForbiddenError(): boolean {
    return this.status === 403 || this.code === "FORBIDDEN" || this.code === "ACCOUNT_INACTIVE";
  }

  public isValidationError(): boolean {
    return this.status === 422 || this.code === "VALIDATION_ERROR";
  }
}

function normalizeErrorCode(rawCode: unknown, status?: number): ApiErrorCode {
  if (typeof rawCode === "string") {
    const upper = rawCode.trim().toUpperCase() as ApiErrorCode;
    if (KNOWN_ERROR_CODES.has(upper)) {
      return upper;
    }
  }

  if (status === 400) return "BAD_REQUEST";
  if (status === 401) return "UNAUTHENTICATED";
  if (status === 403) return "FORBIDDEN";
  if (status === 404) return "NOT_FOUND";
  if (status === 405) return "METHOD_NOT_ALLOWED";
  if (status === 409) return "CONFLICT";
  if (status === 422) return "VALIDATION_ERROR";
  if (status === 429) return "TOO_MANY_REQUESTS";
  if (status === 502) return "PAYMENT_PROVIDER_ERROR";
  if (status === 503) return "SERVICE_UNAVAILABLE";
  if (status !== undefined && status >= 500) return "INTERNAL_ERROR";

  return "UNKNOWN_ERROR";
}

function parseRetryAfter(headerValue: unknown): number | undefined {
  if (typeof headerValue === "number" && Number.isFinite(headerValue) && headerValue > 0) {
    return Math.ceil(headerValue);
  }
  if (typeof headerValue === "string") {
    const asNumber = Number(headerValue);
    if (Number.isFinite(asNumber) && asNumber > 0) {
      return Math.ceil(asNumber);
    }
    const asDate = Date.parse(headerValue);
    if (!Number.isNaN(asDate)) {
      const diffSeconds = Math.ceil((asDate - Date.now()) / 1000);
      return diffSeconds > 0 ? diffSeconds : undefined;
    }
  }
  return undefined;
}

function buildUserFriendlyMessage(
  code: ApiErrorCode,
  details: ApiErrorDetail[],
  retryAfterSeconds?: number
): string {
  if (code === "OUT_OF_STOCK") {
    const first = details[0];
    if (typeof first?.available === "number") {
      return `الكمية المطلوبة غير متوفرة؛ المتاح حالياً: ${first.available}.`;
    }
  }

  if (code === "TOO_MANY_REQUESTS" && retryAfterSeconds) {
    return `تم تجاوز الحد المسموح من الطلبات، يرجى المحاولة بعد ${retryAfterSeconds} ثانية.`;
  }

  if (code === "REQUEST_IN_PROGRESS" && retryAfterSeconds) {
    return `الطلب قيد التنفيذ حالياً، يرجى إعادة المحاولة بعد ${retryAfterSeconds} ثانية.`;
  }

  return ARABIC_MESSAGES[code] ?? ARABIC_MESSAGES.UNKNOWN_ERROR;
}

interface AxiosLikeError {
  isAxiosError?: boolean;
  message?: string;
  response?: {
    status?: number;
    data?: unknown;
    headers?: Record<string, unknown>;
  };
  request?: unknown;
}

export function normalizeApiError(error: unknown): ApiError {
  if (error instanceof ApiError) {
    return error;
  }

  const err = (error ?? {}) as AxiosLikeError;
  const response = err.response;

  if (response) {
    const status = typeof response.status === "number" ? response.status : 0;
    const headers = response.headers ?? {};
    const headerRequestId =
      typeof headers["x-request-id"] === "string"
        ? headers["x-request-id"]
        : typeof headers["X-Request-Id"] === "string"
          ? headers["X-Request-Id"]
          : undefined;

    const retryAfterSeconds = parseRetryAfter(
      headers["retry-after"] ?? headers["Retry-After"]
    );

    const payload = (
      typeof response.data === "object" && response.data !== null
        ? response.data
        : {}
    ) as ApiErrorPayload;

    const apiErr = typeof payload.error === "object" && payload.error !== null
      ? payload.error
      : undefined;

    const rawDetails = Array.isArray(apiErr?.details)
      ? apiErr.details
      : Array.isArray(payload.details)
        ? payload.details
        : [];
    const mergedDetails: ApiErrorDetail[] = rawDetails.length > 0
      ? rawDetails
      : [];

    // دعم تضمين productId / available مباشرة في مستوى error عند خطأ OUT_OF_STOCK
    if (apiErr && ("productId" in apiErr || "available" in apiErr)) {
      const extra = apiErr as unknown as ApiErrorDetail;
      if (mergedDetails.length === 0) {
        mergedDetails.push({
          productId: extra.productId,
          available: extra.available,
          requested: extra.requested,
        });
      }
    }

    const rawCode = apiErr?.code ?? payload.code ??
      (typeof payload.error === "string" ? payload.error : undefined);
    const code = normalizeErrorCode(rawCode, status);
    const requestId = apiErr?.requestId ?? payload.requestId ?? headerRequestId;
    const payloadMessage = Array.isArray(payload.message)
      ? payload.message.join("، ")
      : payload.message;

    return new ApiError({
      status,
      code,
      message: apiErr?.message ?? payloadMessage ?? err.message,
      details: mergedDetails,
      requestId,
      retryAfterSeconds,
    });
  }

  if (err.request || err.isAxiosError) {
    return new ApiError({
      status: 0,
      code: "NETWORK_ERROR",
      message: err.message,
    });
  }

  if (error instanceof Error) {
    return new ApiError({
      status: 0,
      code: "UNKNOWN_ERROR",
      message: error.message,
    });
  }

  return new ApiError({
    status: 0,
    code: "UNKNOWN_ERROR",
  });
}

export function getErrorMessage(error: unknown): string {
  return normalizeApiError(error).userMessage;
}