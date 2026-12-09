import * as React from "react";
import Image from "next/image";

export function AboutBrandSection() {
  return (
    <section
      dir="rtl"
      className="flex w-full justify-center overflow-x-clip bg-surface-bg font-sans"
    >
      <div className="relative flex min-h-[520px] w-full max-w-[1441px] items-center overflow-hidden bg-[#F2E5E5] py-12 lg:h-[822px] lg:w-[1441px] lg:shrink-0 lg:py-0">
        {/* طبقة الخلفية المتدرجة لإبراز الموجة الفاتحة */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 bg-gradient-to-l from-[#EFE0E2]/40 to-[#D0707A]/20"
        />

        {/* الموجة الفاتحة على اليمين خلف الحكي */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 right-0 z-[1] h-full w-full lg:w-[66%]"
        >
          <Image
            src="/images/landing/wave.png"
            alt=""
            fill
            unoptimized
            sizes="(max-width: 1023px) 100vw, 950px"
            className="object-cover object-right brightness-110 contrast-95"
          />
        </div>

        {/* طبقة #F2E5E5 فوق الموجة */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[2] bg-[#F2E5E5]/25"
        />

        {/* 1) الشاحنة: تظهر فقط على قياس اللابتوب وما فوق (lg) */}
        <div
          dir="ltr"
          className="pointer-events-none hidden lg:block lg:absolute lg:top-1/2 lg:left-6 lg:z-10 lg:w-[1040px] xl:w-[1340px] lg:max-w-none lg:-translate-y-[39%]"
        >
          <Image
            src="/images/landing/delivery2-truck.png"
            alt="سيارة توصيل كَش كِش"
            width={2517}
            height={499}
            unoptimized
            sizes="(max-width: 1279px) 1040px, 1340px"
            className="h-auto w-full object-contain drop-shadow-[0_14px_24px_rgba(0,0,0,0.12)]"
          />
        </div>

        {/* 2) الحكي والشعار: راكز وواضح على كل القياسات */}
        <div className="relative z-20 flex h-full w-full flex-col items-start justify-center px-6 text-right lg:w-[440px] lg:px-0 lg:pr-12">
          <h2 className="text-[32px] font-extrabold leading-[42px] text-[#5F123A] lg:text-[40px] lg:leading-[50px]">
            مناسبتك من عنا بتبلّش!
          </h2>

          <p className="mt-5 max-w-[440px] text-[15px] font-semibold leading-[29px] text-[#1A1A1A] lg:text-[16px] lg:leading-[31px]">
            في كَش كِش، منآمن إن كل مناسبة بتستاهل أجواء بتشبهها، وتفاصيل
            بتخلّيها مميزة. ومن هون إجت فكرتنا لنغيّر الطريقة اللي منجهّز فيها
            مناسباتنا، ونقدّم تجربة أسهل وأذكى لاستئجار ديكورات المناسبات بدل
            شرائها واستخدامها لمرة واحدة.
          </p>

          <div
            className="mt-8 flex min-h-[64px] w-full max-w-[440px] items-center justify-center rounded-[22px] border-t-[0.8px] border-r-[4.8px] border-b-[0.8px] border-l-[0.8px] border-[#FCB43E]/45 px-4 py-3.5 text-center shadow-[0px_12px_28px_rgba(95,18,58,0.07)] lg:mt-10 lg:min-h-[68px] lg:w-[440px] lg:px-5"
            style={{
              background:
                "linear-gradient(135deg, #FADE80 0%, rgba(250, 222, 128, 0.5) 100%)",
            }}
          >
            <p className="text-[13px] font-extrabold leading-[24px] text-[#5F123A] sm:whitespace-nowrap sm:text-[15px] sm:leading-[28px]">
              «نحنا كَش كِش، من ديكور وتفاصيل لذكرى تبقى ببالك!»
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}