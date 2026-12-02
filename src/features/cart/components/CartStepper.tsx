export interface CartStepperProps {
  activeStep?: 1 | 2 | 3;
}

const steps = [
  "مراجعة السلة",
  "بيانات الحجز والتوصيل",
  "تأكيد الطلب",
] as const;

export function CartStepper({ activeStep = 1 }: CartStepperProps) {
  return (
    <nav className="cart-stepper" aria-label="خطوات السلة" dir="rtl">
      <ol className="cart-stepper-track">
        {steps.map((label, index) => {
          const stepNumber = index + 1;
          const isActive = stepNumber === activeStep;
          const stepContent = (
            <>
              <span
                className={`cart-stepper-circle ${isActive ? "cart-stepper-circle-active" : ""}`}
                aria-current={isActive ? "step" : undefined}
              >
                {stepNumber}
              </span>
              <span
                className={`cart-stepper-label ${isActive ? "cart-stepper-label-active" : ""}`}
              >
                {label}
              </span>
            </>
          );

          return (
            <li className="cart-stepper-item" key={label}>
              {stepContent}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}