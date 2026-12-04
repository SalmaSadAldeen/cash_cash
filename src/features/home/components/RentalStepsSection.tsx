import * as React from "react";
import Image from "next/image";
import { LandingConfetti } from "./LandingConfetti";

const STEPS = [
  {
    num: "1",
    image: "/images/landing/1.png",
    alt: "الرقم 1",
    text: "اختار زينتك المفضلة ورتب لمناسبتك برواق",
  },
  {
    num: "2",
    image: "/images/landing/2.png",
    alt: "الرقم 2",
    text: "دفعة أولى 50% وبيكون طلبك مؤكد",
  },
  {
    num: "3",
    image: "/images/landing/3.png",
    alt: "الرقم 3",
    text: "كمل باقي الدفعة لما تسلّم أغراضك",
  },
];

export function RentalStepsSection() {
  return (
    <section
      dir="rtl"
      className="w-full bg-surface-bg px-4 py-12 font-sans sm:px-8 lg:px-16"
    >
      <div
        className="relative mx-auto flex max-w-[1312px] flex-col gap-20 overflow-hidden rounded-[24px] border border-[#F9CDD1] px-6 py-[50px] lg:min-h-[709px] lg:justify-center"
        style={{
          background:
            "linear-gradient(253.5deg, rgba(250, 206, 138, 0.9) 0%, rgba(254, 247, 236, 0.147115) 49.46%, #F9CDD1 98.92%), linear-gradient(0deg, #F6EBE5, #F6EBE5)",
        }}
      >
        {/* صورة الخلفية */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <Image
            src="/images/landing/promo-50-offer.png"
            alt=""
            fill
            unoptimized
            sizes="(max-width: 1312px) 100vw, 1312px"
            className="object-cover opacity-30"
          />
        </div>

        <LandingConfetti className="opacity-60" />

        {/* العنوان والوصف */}
        <div className="relative z-10 text-center">
          <h2 className="text-2xl font-extrabold text-gray-dark-2 lg:text-[36px]">
            تأجير بكل بساطة وراحة بال
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-gray-dark-1 lg:text-lg">
            لأننا بنعرف إنه تحضيرات المناسبات بدها رواق، خلّينا الخطوات واضحة
            ومرنة على الآخر
          </p>
        </div>

        {/* الخطوات الثلاث بالأرقام والبطاقات */}
        <ol className="relative z-10 grid grid-cols-1 gap-10 sm:grid-cols-3 lg:gap-16 lg:px-6">
          {STEPS.map((step) => (
            <li key={step.num} className="flex flex-col items-center">
              <div className="relative mb-4 flex h-[135px] w-[135px] items-center justify-center lg:h-[210px] lg:w-[210px]">
                <Image
                  src={step.image}
                  alt={step.alt}
                  fill
                  unoptimized
                  sizes="(max-width: 1024px) 135px, 210px"
                  className="object-contain drop-shadow-[0_6px_12px_rgba(184,120,26,0.25)]"
                />
              </div>

              <p className="flex min-h-[110px] w-full max-w-[270px] items-center justify-center rounded-[20px] border border-amber-dark-1/70 bg-background/95 px-5 py-4 text-center text-base leading-relaxed text-gray-dark-2 shadow-[0_4px_14px_-8px_rgba(0,0,0,0.25)] lg:text-lg">
                <span className="sr-only">الخطوة {step.num}: </span>
                {step.text}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}