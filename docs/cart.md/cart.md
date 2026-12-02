# Cart Page Implementation Prompt — Task-by-Task

Read the following reference files completely before writing or modifying any code:
- [`cart_api.md`](./cart_api.md) (hybrid cart rules: guest in `localStorage` under key `kashe:guest-cart:v1`, server via `/cart`, and merge on login)
- `conventions.md` (project naming, structure, and coding conventions)
- API docs, product docs, architecture docs, design docs, and any other reference `.md` files in the project
- `globals.css` (existing CSS variables and classes in the project)
- The attached reference screenshot for the Cart Page (Step 1)[cite: 2]

---

## Mandatory Rules Across All Tasks
1. **Background:** Use the `.checkout-page-bg` class from `globals.css` for the page.
2. **Colors & Fonts Strictly from `globals.css`:** Do NOT hardcode arbitrary colors or raw color values (`#hex`, `rgb`, or literal color numbers) in components. Rely strictly on variables and classes defined in `globals.css`. If a color or variable is missing from `globals.css`, **add it as a CSS variable in `globals.css` first**, then use it.
3. **Buttons:** Use the existing `AppButton` component from `shared` for buttons (such as "استأجر الآن" and others), and check its alignment with the product details page, unifying/adjusting if needed so it is shared consistently.
4. **Loading State:** Use the `Skeleton` component (from shadcn/ui) for loading states.
5. **"قد يناسبك" (You May Also Like) Section:** Use the existing `ProductCard` component while preserving the card measurements:
   - `width: 258.6px`
   - `height: 326.45px`
   - `gap: 12px`
   - `border-radius: 24px`
   - `border-width: 1px`
6. **One Task at a Time:** Execute **only one task per response** and stop after completing it so I can review the result via screenshot and approve the next task.

---

## Typography & Counter Measurements from Design
- **Table headers (منتج، سعر، كمية، سعر إجمالي):**
  `font-family: Nizar Cocon Kurdish` | `font-weight: 300` | `font-size: 28px` | `line-height: 100%` | `letter-spacing: 0%` | `text-align: center`
- **Decoration title (اسم الزينة):**
  `font-family: Nizar Cocon Kurdish` | `font-weight: 700` | `font-size: 20px` | `line-height: 100%` | `letter-spacing: 0%` | `text-align: right`
- **Price (سعر):**
  `font-family: Nizar Cocon Kurdish` | `font-weight: 300` | `font-size: 28px` | `line-height: 100%` | `letter-spacing: 0%` | `text-align: center`
- **Deposit label & deposit value (تأمين + رقم تأمين):**
  `font-family: Nizar Cocon Kurdish` | `font-weight: 700` | `font-size: 16px` | `line-height: 100%` | `letter-spacing: 0%`
- **Counter box (مربع العداد):**
  `width: 151px` | `height: 32px` | `gap: 38px`
- **Plus & minus (`+` / `-`):**
  `font-family: Nizar Cocon Kurdish` | `font-weight: 700` | `font-size: 32px` | `line-height: 100%` | `vertical-align: middle`
- **Number between plus & minus:**
  `font-family: Nizar Cocon Kurdish` | `font-weight: 300` | `font-size: 28px` | `line-height: 100%`

---

## Tasks (Execute in Order — One Task Per Response)

### Task 1: Inspect `globals.css` & Reference Docs + Types + Mock Data + `CartStepper`
- Inspect `conventions.md`, reference `.md` files, and `globals.css`; identify missing colors/variables and add them as CSS variables in `globals.css` (no raw color numbers).
- Create cart item types and initial mock data to render the UI.
- Create the `CartStepper` component for the 3 steps (1: مراجعة السلة، 2: بيانات الحجز والتوصيل، 3: تأكيد الطلب)[cite: 2].
- **Stop here and provide a summary so I can take a screenshot and review with you.**

### Task 2: Cart Table (`CartTable` + `CartItemRow`) + `AppButton` + `Skeleton`
- Create the item row and cart table using the exact measurements above (product info, price & deposit, `151x32` counter box, total price, delete action, price & deposit summary rows, deposit refund note, and shared `AppButton` for "استأجر الآن").
- Add `Skeleton` loading state and `.checkout-page-bg` background.
- **Stop here and provide a summary so I can take a screenshot and review with you.**

### Task 3: "قد يناسبك" Section + Assemble Step 1 Page
- Wire up the "قد يناسبك" section using the existing `ProductCard` component with the specified dimensions.
- Assemble the full Step 1 page in RTL.
- **Stop here and provide a summary so I can take a screenshot and review with you.**

### Task 4: State Management & Hybrid Storage (`Zustand` + `localStorage` + `cartMerge` + `API`)
- Implement cart logic per [`cart_api.md`](./cart_api.md) using Zustand (`kashe:guest-cart:v1` storing only `productId` and `quantity` for guests, server `/cart` for authenticated users, and merging guest cart on login).
- **Stop here for review.**

### Task 5: Connect Steps 2 & 3 (Checkout Flow)
- Connect the "استأجر الآن" button to Step 2 and then Step 3 (already built) using the cart state from Zustand.

Start now with **Task 1 only** and stop for review.