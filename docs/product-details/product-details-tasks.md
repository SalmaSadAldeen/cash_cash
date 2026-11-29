# Theme Details Page Implementation Tasks (`/themes/[id]`)

## Global Rules for All Tasks

- **Single Source of Truth (Save Tokens):** Read and rely ONLY on the specified `.md` files (`docs/design.md` and this file) and the attached UI wireframe image. Do NOT read other project files or directories unless explicitly instructed, and do NOT inspect extra files on your own to save tokens and prevent drift.
- **Visual Reference:** The primary visual reference for layout and element placement is the attached UI wireframe image.
- **No Header or Footer:** Do NOT create, modify, or include Navbar/Header or Footer components; ready-made components will be attached in the final step.
- Follow `docs/design.md` strictly (colors, `Nizar Cocon Kurdish` font, `24px` button border radius, `64px` desktop margin, `24px` gutter). Do NOT invent new hex colors, spacing scales, or shadows.
- Use ONLY the exact file paths listed below. Do NOT create extra folders or rename files.
- Keep RTL (`dir="rtl"`) and use logical Tailwind classes (`ms-*`, `me-*`, `ps-*`, `pe-*`, `text-start`, `text-end`).
- Complete ONLY the requested task per prompt. Do NOT jump ahead to later tasks unless asked.

Do NOT touch or create any files inside src/features/opinion/; keep everything scoped strictly to src/features/themes/ and src/app/(main)/themes/.
---

## Task 1: Types & Mock Data (`themes`)

**Target files:**

- `src/features/themes/types/theme.types.ts`
- `src/features/themes/api/mockThemes.ts`

**Requirements:**

- Define `ThemeColor`, `ThemePackageItem`, `Theme`, and `ThemeSelectionState` inside `theme.types.ts`.
- Create realistic mock data inside `mockThemes.ts` matching the wireframe:
  - Main theme: `الاحلام الملكية` with subtitle `تجهيز متكامل بلمسة رومانسية فخمة لليلتك المميزة`.
  - Colors: white, yellow, crimson/primary, black.
  - Guest capacities: `20 شخص`, `20-40 شخص`, `100 شخص`.
  - Package contents: `كوشة` (1), `شموع` (10), `كراسي` (5), `ورد صناعي` (50), `طاولات` (20), `ستاندات` (4).
  - Deposit: `100` (`ل.س.ج`), Price: `200` (`ل.س.ج`).
  - Related themes including `لاكشري سيت` (rating `5.1`).

---

## Task 2: Gallery Hook & Component (`ThemeGallery`)

**Target files:**

- `src/features/themes/hooks/useThemeGallery.ts`
- `src/features/themes/components/ThemeGallery.tsx`

**Requirements:**

- `useThemeGallery.ts`: Manage `activeIndex` (default `0`), `activeImage`, and `selectImage(index)`.
- `ThemeGallery.tsx` (Right column in the top 2-column section):
  - Large main preview container (`rounded-2xl`).
  - Row of 3 thumbnail containers (`rounded-xl`) below the main image; clicking a thumbnail switches the active main image.

---

## Task 3: Theme Details Info Hook & Component (`ThemeDetailsInfo`)

**Target files:**

- `src/features/themes/hooks/useThemeSelection.ts`
- `src/features/themes/components/ThemeDetailsInfo.tsx`

**Requirements:**

- `useThemeSelection.ts`: Manage `selectedColor`, `selectedCapacity`, `notes`, and handlers `handleAddToCart` and `handleRentNow`.
- `ThemeDetailsInfo.tsx` (Left column in the top 2-column section):
  - Title and subtitle.
  - `الألوان`: Circular color swatches with an active selection indicator.
  - `عدد الاشخاص`: Pill buttons (`20 شخص`, `20-40 شخص`, `100 شخص`) with active state styling.
  - `محتويات البكج`: 2-column list showing item name and count (`عدد X`).
  - `ملاحظات`: White pill input (`rounded-full`) with placeholder `اريد اضافة حرف الباء والياء بطريقة مناسبة على الكوشة`.
  - `التأمين`: Deposit amount (`100 ل.س.ج`) + full-width pill banner with green text (`#16A34A`): `يتم استرداد المبلغ خلال 24 ساعة من إعادة البكج`.
  - `السعر`: Price amount (`200 ل.س.ج`).
  - Action buttons (`h-[48px]`, `rounded-[24px]`): `استأجر الآن` (solid `#5F123A`, white text) and `إضافة للسلة` (bordered `#5F123A`, cart icon).

---

## Task 4: Theme Reviews Section (`ThemeReviews` inside `themes`)
**Target files:**
- `src/features/themes/types/theme.types.ts` (add `ThemeReview` interface: `id`, `author`, `rating`, `comment`)
- `src/features/themes/hooks/useThemeReviews.ts`
- `src/features/themes/components/ThemeReviews.tsx`

**Requirements:**
- Keep this strictly inside `src/features/themes/` (do NOT touch `src/features/opinion/`).
- `useThemeReviews.ts`: Manage theme-specific reviews list, `newComment` input state, and `addComment` handler.
- `ThemeReviews.tsx` (Bottom-right section titled `مراجعات العملاء`):
  - Top pill input (`rounded-full`) with placeholder `اضافة تعليق...`.
  - Outlined rounded review cards (`rounded-2xl`) displaying reviewer name (e.g., `راما الخن`), amber star (`#FCB43E`) + rating (e.g., `3.1`), and comment text (e.g., `تعامل راقي وجودة ممتازة`).
  
  ---

## Task 5: Related Themes (`ThemeCard` & `RelatedThemes`)

**Target files:**

- `src/features/themes/components/ThemeCard.tsx`
- `src/features/themes/components/RelatedThemes.tsx`

**Requirements:**

- `ThemeCard.tsx`: Reusable card with top rounded image (`rounded-2xl overflow-hidden`) and bottom white bar containing the theme title and amber star + numeric rating.
- `RelatedThemes.tsx` (Bottom-left section titled `قد يناسبك`): Renders `ThemeCard` items for related themes (such as `لاكشري سيت`).

---

## Task 6: Themes Layout & Page Integration

**Target files:**

- `src/app/(main)/themes/layout.tsx`
- `src/app/(main)/themes/[id]/page.tsx`

**Requirements:**

- `layout.tsx`: Apply background `#FEEBDD`, horizontal padding matching `docs/design.md` (`64px` on desktop), and vertical spacing (without adding a header or footer).
- `[id]/page.tsx`: Assemble the top section (ThemeGallery + ThemeDetailsInfo) and bottom section (ThemeReviews + RelatedThemes) cleanly using ONLY src/features/themes/ (without adding a header or footer)
