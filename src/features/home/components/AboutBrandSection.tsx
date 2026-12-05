import * as React from "react";
import Image from "next/image";

export function AboutBrandSection() {
  return (
    <section
      dir="rtl"
      className="flex w-full justify-center overflow-x-clip bg-surface-bg font-sans"
    >
      <div className="relative h-[822px] w-[1441px] shrink-0 overflow-hidden bg-[#F2E5E5]">
        {/* طبقة الخلفية المتدرجة لإبراز الموجة الفاتحة */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 bg-gradient-to-l from-[#EFE0E2]/40 to-[#D0707A]/20"
        />

        {/* الموجة الفاتحة على اليمين خلف الحكي */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 right-0 z-[1] h-full w-[66%]"
        >
          <Image
            src="/images/landing/wave.png"
            alt=""
            fill
            unoptimized
            sizes="950px"
            className="object-cover object-right brightness-110 contrast-95"
          />
        </div>

        {/* طبقة #F2E5E5 فوق الموجة */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[2] bg-[#F2E5E5]/25"
        />

        {/* 1) الشاحنة مفصولة لحالها: مزاحة شوي لليمين */}
        <div
          dir="ltr"
          className="pointer-events-none absolute top-1/2 left-6 z-10 w-[1340px] max-w-none -translate-y-[39%]"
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
        <div className="relative z-20 flex h-full w-[440px] flex-col items-start justify-center pr-12 text-right">
          <h2 className="text-[40px] font-extrabold leading-[50px] text-[#5F123A]">
            مناسبتك من عنا بتبلّش!
          </h2>

          <p className="mt-5 text-[16px] font-semibold leading-[31px] text-[#1A1A1A]">
            في كَش كِش، منآمن إن كل مناسبة بتستاهل أجواء بتشبهها، وتفاصيل
            بتخلّيها مميزة. ومن هون إجت فكرتنا لنغيّر الطريقة اللي منجهّز فيها
            مناسباتنا، ونقدّم تجربة أسهل وأذكى لاستئجار ديكورات المناسبات بدل
            شرائها واستخدامها لمرة واحدة.
          </p>

          <div
            className="mt-10 flex min-h-[68px] w-[440px] items-center justify-center rounded-[22px] border-t-[0.8px] border-r-[4.8px] border-b-[0.8px] border-l-[0.8px] border-[#FCB43E]/45 px-5 py-3.5 text-center shadow-[0px_12px_28px_rgba(95,18,58,0.07)]"
            style={{
              background:
                "linear-gradient(135deg, #FADE80 0%, rgba(250, 222, 128, 0.5) 100%)",
            }}
          >
            <p className="whitespace-nowrap text-[15px] font-extrabold leading-[28px] text-[#5F123A]">
              «نحنا كَش كِش، من ديكور وتفاصيل لذكرى تبقى ببالك!»
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}