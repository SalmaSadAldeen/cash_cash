# Product Specification — cash_cash

## 1. Overview
**cash_cash** is a client-side Next.js web application for browsing and ordering decoration themes for events and celebrations (graduations, weddings, births, birthdays, and corporate events). It serves individual users and companies looking to decorate their events, with full editing capabilities on pending orders connected to live API endpoints.

## 2. User Flow
1. **Landing Page (`/`):** Introductory page presenting **cash_cash** services, event categories, and calls to action to sign in or register.
2. **Authentication (`/login`, `/register`):** Mandatory gate. Unauthenticated users cannot access internal pages.
3. **Home (`/home`):** Main themes catalog with event filtering (graduation, wedding, birth, birthday, corporate, etc.), pagination, and lazy loading for media/components.
4. **Theme Details (`/themes/[id]`):** Displays theme images, included decoration items, description, customization notes, and an "Add to Cart" action.
5. **Cart (`/cart`):** Displays cart items, allows updating quantities, removing items, and proceeding to checkout.
6. **Checkout / Pay (`/pay`):** Collects event details (date, location, notes) and confirms payment to create an order with `pending` status via the API.
7. **Orders / Show (`/show`):** Displays user orders and their status (`pending`, `confirmed`, `completed`, `cancelled`).
   - **Pending Edit Rule:** When an order's status is `pending`, the user can edit everything on it: add themes, remove themes, change quantities, and update event details, saving changes through the API.
8. **Profile (`/profile` & `/profile/edit`):** Views and edits user and company profile data.
9. **Opinion (`/opinion`):** Allows submitting complaints, feedback, or suggestions to the API.

## 3. UX & System Requirements
- **Responsive Design & UI Components:** Build interfaces with `shadcn/ui` components and Tailwind CSS responsive breakpoints (`sm:`, `md:`, `lg:`) so all pages and modals adapt cleanly across mobile, tablet, and desktop screens.
- **Notifications:** Use `Toaster` notifications for all feedback, confirmations, and errors. Avoid browser `window` dialogs (`alert`, `confirm`, `prompt`).
- **Loading & Paging:** Support pagination in lists/catalogs, lazy loading where applicable, and loading spinners during async API operations.