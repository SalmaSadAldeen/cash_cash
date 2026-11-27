# Technical Architecture — cash_cash

## 1. Rendering & Routing Strategy
- **Client-Side Only (`'use client'`):** All interactive pages and features run client-side in Next.js App Router for rapid delivery and direct integration with live API endpoints.
- **Route Protection:** An `<AuthGuard>` wrapper protects main authenticated routes, checks authenticated user state, and redirects to `/login` when unauthenticated.

## 2. State Management & API Layer
- **Zustand (with `persist`):**
  - `useAuthStore`: Stores current authenticated user session, token/auth state, and hydration status.
  - `useCartStore`: Manages cart items (add, remove, update quantity, clear cart after payment).
- **TanStack Query + Axios:**
  - All data fetching and mutations communicate directly with the real backend API via a centralized `Axios` client (`apiClient`) and `TanStack Query` hooks (`useQuery`, `useMutation`).
  - Queries handle event filters and pagination parameters (`page`, `limit`, `category`), while mutations invalidate or update cached data upon success and surface errors via `Toaster`.

## 3. UI & Feedback Layer (shadcn/ui)
- Interactive UI primitives (buttons, inputs, dialogs/modals for pending order editing, badges, selects) and `Toaster` notifications use `shadcn/ui` components styled with Tailwind CSS v4 and the custom palette.

## 4. Pagination, Lazy Loading & Spinner Flow
- **Pagination:** Managed in theme listings and list views with page controls, total count/pages from API responses, and query state synchronization.
- **Lazy Loading:** Applied to heavy or off-screen media/components (such as `next/dynamic` or lazy-loaded images/modals) to keep initial load fast.
- **Spinner:** Loading states during queries and mutations display a spinner indicator alongside disabled action buttons to prevent duplicate submissions.

## 5. Pending Order Full Editing Flow
- For any order with `status === 'pending'` on `/show`:
  - User can add new themes to the order, delete existing items, adjust quantities, or edit event metadata.
  - Saving runs a TanStack Query mutation against the API to persist changes and refresh orders state.

## 6. Folder Structure
```text
src/
├── app/
│   ├── (public)/
│   │   └── page.tsx
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   └── register/page.tsx
│   ├── (main)/
│   │   ├── layout.tsx
│   │   ├── home/page.tsx
│   │   ├── themes/[id]/page.tsx
│   │   ├── cart/page.tsx
│   │   ├── pay/page.tsx
│   │   ├── show/page.tsx
│   │   ├── profile/
│   │   │   ├── page.tsx
│   │   │   └── edit/page.tsx
│   │   └── opinion/page.tsx
│   ├── globals.css
│   └── layout.tsx
├── features/
│   ├── auth/
│   ├── themes/
│   ├── cart/
│   ├── orders/
│   ├── profile/
│   └── opinion/
└── shared/
    ├── components/
    ├── lib/
    └── types/