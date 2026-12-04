import * as React from "react";
import Image from "next/image";

export function AboutBrandSection() {
  return (
    <section
      dir="rtl"
      className="w-full overflow-x-clip bg-surface-bg px-4 py-8 font-sans sm:px-8 lg:px-12"
    >
      <div className="relative mx-auto min-h-[460px] max-w-[1440px] overflow-hidden rounded-[24px] bg-[#F2E5E5] px-6 py-10 lg:h-[740px] lg:px-12 lg:py-0">
        {/* طبقة الخلفية المتدرجة لإبراز الموجة الفاتحة */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 bg-gradient-to-l from-[#EFE0E2]/40 to-[#D0707A]/20"
        />

        {/* الموجة الفاتحة على اليمين خلف الحكي (ديسكتوب فقط) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 right-0 z-[1] hidden h-full lg:block lg:w-[66%]"
        >
          <Image
            src="/images/landing/wave.png"
            alt=""
            fill
            unoptimized
            sizes="(max-width: 1024px) 100vw, 950px"
            className="object-cover object-right brightness-110 contrast-95"
          />
        </div>

        {/* طبقة #F2E5E5 فوق الموجة (ديسكتوب فقط) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[2] hidden bg-[#F2E5E5]/25 lg:block"
        />

        {/* 1) الشاحنة مفصولة لحالها: مزاحة شوي لليمين (ديسكتوب فقط) */}
        <div
          dir="ltr"
          className="pointer-events-none relative z-10 hidden lg:absolute lg:top-1/2 lg:left-6 lg:block lg:w-[1340px] lg:max-w-none lg:-translate-y-[39%]"
        >
          <Image
            src="/images/landing/delivery2-truck.png"
            alt="سيارة توصيل كَش كِش"
            width={2517}
            height={499}
            unoptimized
            sizes="1340px"
            className="h-auto w-full object-contain drop-shadow-[0_14px_24px_rgba(0,0,0,0.12)]"
          />
        </div>

        {/* 2) الحكي والشعار مفصولين لحالهم على اليمين وبـ z-20 ليبقوا واضحين */}
        <div className="relative z-20 mx-auto flex w-full max-w-[440px] flex-col items-start text-right lg:absolute lg:top-1/2 lg:right-12 lg:mx-0 lg:w-[440px] lg:-translate-y-1/2">
          <h2 className="text-3xl font-extrabold leading-[1.25] text-[#5F123A] sm:text-[40px] lg:leading-[50px]">
            مناسبتك من عنا بتبلّش!
          </h2>

          <p className="mt-5 text-[15px] font-semibold leading-[29px] text-[#1A1A1A] sm:text-[16px] sm:leading-[31px]">
            في كَش كِش، منآمن إن كل مناسبة بتستاهل أجواء بتشبهها، وتفاصيل
            بتخلّيها مميزة. ومن هون إجت فكرتنا لنغيّر الطريقة اللي منجهّز فيها
            مناسباتنا، ونقدّم تجربة أسهل وأذكى لاستئجار ديكورات المناسبات بدل
            شرائها واستخدامها لمرة واحدة.
          </p>

          <div
            className="mt-8 flex min-h-[68px] w-full max-w-[440px] items-center justify-center rounded-[22px] border-t-[0.8px] border-r-[4.8px] border-b-[0.8px] border-l-[0.8px] border-[#FCB43E]/45 px-5 py-3.5 text-center shadow-[0px_12px_28px_rgba(95,18,58,0.07)] lg:mt-10"
            style={{
              background:
                "linear-gradient(135deg, #FADE80 0%, rgba(250, 222, 128, 0.5) 100%)",
            }}
          >
            <p className="text-xs font-extrabold leading-[28px] text-[#5F123A] sm:text-[15px] lg:whitespace-nowrap">
              «نحنا كَش كِش، من ديكور وتفاصيل لذكرى تبقى ببالك!»
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}