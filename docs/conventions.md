#### 3. `docs/conventions.md`

```markdown
# Coding Conventions — cash_cash

## 1. File Naming & Component Structure
- **Folders & non-component files:** `kebab-case` (e.g., `theme-card.tsx`, `use-themes.ts`, `order-schema.ts`).
- **Components:** `PascalCase` names and named exports (`export function ThemeList() {}`).
- **App Router pages (`src/app/**/page.tsx`):** Thin entry points that render feature components without heavy business logic.

## 2. Forms & Validation
- Every form (`login`, `register`, `pay`, `profile/edit`, `opinion`, and pending order editing) must use **React Hook Form** + **Zod** (`zodResolver`).
- Avoid storing form field values in separate `useState` hooks.

## 3. Notifications & Browser APIs
- Always use **Toaster** for user feedback (success, error, info).
- **Do not** use browser `window` popups (`window.alert`, `window.confirm`, `window.prompt`).

## 4. Styling, Responsiveness & Icons
- Use **Tailwind CSS** with responsive breakpoints (`sm:`, `md:`, `lg:`) across all layouts.
- Use **Lucide React** exclusively for icons.
- Keep order status badges consistent:
  - `pending`: editable status badge
  - `confirmed`: confirmed status badge
  - `completed`: completed status badge
  - `cancelled`: cancelled status badge

## 5. UI Library (`shadcn/ui`) Rules
- Place installed `shadcn/ui` primitives in `src/shared/components/ui/` and wrap or compose them inside feature components (`src/features/**`) rather than putting business logic inside UI primitives.
- Connect `shadcn/ui` form controls (`Input`, `Select`, `Textarea`, `Button`, `Dialog`) with **React Hook Form** and **Zod** validation.
- Map `shadcn/ui` `Badge` or status variants consistently to order statuses (`pending`, `confirmed`, `completed`, `cancelled`).