import * as React from "react";
import Link from "next/link";
import Image from "next/image";

const STEPS = [
  {
    title: "اختَر البكج:",
    body: "تصفّح البكجات والقطع القابلة للتخصيص.",
  },
  {
    title: "اكتب بمربع الـ Note:",
    body: "سجّل العبارة والمكان المطلوب",
    hint: "(مثلاً على الكوشة أو اللوحة).",
  },
  {
    title: "استلمها جاهزة:",
    body: "بننفذها إلك بأجمل شكل ضمن طلبك.",
  },
];

// الصورة تملأ الكرت بالكامل، والبوردر الداخلي مرسوم من جواها كما في الصورة
function InnerBorderedImage({
  src,
  alt,
  sizes,
  outerRadiusClass,
  innerRadiusClass,
  className = "",
  priority = false,
}: {
  src: string;
  alt: string;
  sizes: string;
  outerRadiusClass: string;
  innerRadiusClass: string;
  className?: string;
  priority?: boolean;
}) {
  return (
    <div
      className={`relative overflow-hidden shadow-[0px_10px_18px_rgba(0,0,0,0.12)] ${outerRadiusClass} ${className}`}
    >
      <Image
        src={src}
        alt={alt}
        fill
        unoptimized
        priority={priority}
        sizes={sizes}
        className="object-cover"
      />

      {/* بوردر داخلي (من جوا الصورة) */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-[10px] border border-[#986B22]/90 sm:inset-[12px] ${innerRadiusClass}`}
      />
    </div>
  );
}

export function CustomNameSection() {
  return (
    <section
      dir="rtl"
      className="w-full bg-surface-bg px-4 py-10 font-sans sm:px-8 lg:px-12"
    >
      <div className="relative mx-auto w-full max-w-[1424px] overflow-hidden rounded-[48px] bg-[#FBE5BC] px-6 py-10 sm:px-10 lg:flex lg:min-h-[759px] lg:items-center lg:justify-between lg:gap-12 lg:px-14 lg:py-12">
        {/* المساحة اليسارية الأغمق مزاحة شوي إضافية لليسار */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 bg-amber-light-2 lg:[clip-path:polygon(0_0,38%_0,57%_100%,0_100%)]"
        />

        {/* على اليمين في RTL: الصور الثلاث (decor-1 فوق، decor-2 تحت، decor-3 القوسية يمين) */}
        <div
          dir="ltr"
          className="relative z-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:h-[659px] lg:w-[710px] lg:shrink-0 lg:grid-cols-[345.5px_345.5px] lg:grid-rows-[314.5px_314.5px] lg:gap-[30px]"
        >
          {/* الصورة العلوية */}
          <InnerBorderedImage
            src="/images/landing/magic-decor-1.png"
            alt="كوشة بحرف مخصص"
            sizes="(max-width: 1024px) 50vw, 346px"
            outerRadiusClass="rounded-[24px]"
            innerRadiusClass="rounded-[16px]"
            className="aspect-[345.5/312] lg:aspect-auto"
          />

          {/* الصورة القوسية الطويلة */}
          <InnerBorderedImage
            src="/images/landing/magic-decor-3.png"
            alt="لوحة ترحيب بأسماء العروسين"
            sizes="(max-width: 1024px) 50vw, 346px"
            outerRadiusClass="rounded-t-[200px] rounded-b-[24px]"
            innerRadiusClass="rounded-t-[190px] rounded-b-[16px]"
            className="min-h-[480px] sm:col-start-2 sm:row-span-2 sm:row-start-1 lg:min-h-0"
          />

          {/* الصورة السفلية */}
          <InnerBorderedImage
            src="/images/landing/magic-decor-2.png"
            alt="عبارة نيون مخصصة"
            sizes="(max-width: 1024px) 50vw, 346px"
            outerRadiusClass="rounded-[24px]"
            innerRadiusClass="rounded-[16px]"
            className="aspect-[345.5/312] lg:aspect-auto"
          />
        </div>

        {/* على اليسار في RTL: النصوص والزر */}
        <div className="relative z-10 mt-10 flex w-full flex-col justify-between text-right lg:mt-0 lg:h-[540px] lg:w-[470px] lg:shrink-0">
          {/* زخرفة العروسين الخلفية تحت النصوص */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-[56px] left-2 z-0 h-[430px] w-[320px] opacity-10"
          >
            <Image
              src="/images/landing/mar.png.png"
              alt=""
              fill
              unoptimized
              sizes="320px"
              className="object-contain"
            />
          </div>

          <div className="relative z-10">
            <h2 className="text-2xl font-bold text-gray-dark-2 lg:text-[32px] lg:leading-[1.3]">
              اسمك بلمسة سحرية
            </h2>

            <ol className="mt-8 space-y-7 lg:mt-10 lg:space-y-9">
              {STEPS.map((step, idx) => (
                <li key={step.title} className="flex flex-col gap-2">
                  <h3 className="text-lg font-bold text-gray-dark-2 lg:text-[22px] lg:leading-[1.35]">
                    {idx + 1}. {step.title}
                  </h3>
                  <p className="text-sm font-normal text-gray-dark-2/90 lg:text-[18px] lg:leading-[1.45]">
                    {step.body}{" "}
                    {step.hint && (
                      <span className="text-xs text-gray lg:text-[15px]">
                        {step.hint}
                      </span>
                    )}
                  </p>
                </li>
              ))}
            </ol>
          </div>

          <div className="relative z-10 mt-9 lg:mt-0">
            <Link
              href="/products"
              className="inline-flex w-full max-w-[360px] items-center justify-center rounded-full bg-[#4A0E2E] px-8 py-3.5 text-sm font-bold text-white transition-colors hover:bg-[#360921] sm:w-[340px]"
            >
              تصفح البكجات
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}