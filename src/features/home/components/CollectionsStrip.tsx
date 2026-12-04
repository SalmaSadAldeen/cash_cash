import * as React from "react";
import Link from "next/link";
import Image from "next/image";

// أسماء التشكيلات كما في التصميم — يمكن ربطها لاحقاً بالباك إند
const COLLECTIONS = ["غولدين لايت", "لاكشري بالاس", "مون لايت", "الفورسيزن"];

function FleurIcon() {
  return (
    <Image
      src="/images/landing/iconoven_fleur-de-lis.png"
      alt=""
      aria-hidden="true"
      width={18}
      height={17.25}
      unoptimized
      className="h-[17.25px] w-[18px] shrink-0 object-contain opacity-100"
    />
  );
}

export function CollectionsStrip() {
  return (
    <section
      dir="rtl"
      className="w-full overflow-x-clip bg-surface-bg px-4 pt-5 font-sans sm:px-8 lg:px-0"
    >
      <div className="mx-auto w-full max-w-[1441px]">
        <div className="flex min-h-[52px] w-full items-center justify-between gap-4 overflow-x-auto rounded-[27px] border border-background bg-surface-bg px-6 py-3 opacity-100 shadow-[0_6px_18px_-10px_rgba(0,0,0,0.18)] sm:px-10 lg:h-[60px] lg:gap-6 lg:px-[64px] lg:py-0">
          {COLLECTIONS.map((name, idx) => (
            <React.Fragment key={name}>
              {idx > 0 && <FleurIcon />}
              <Link
                href="/products"
                className="shrink-0 whitespace-nowrap text-lg font-light leading-none tracking-normal text-gray-dark-2 transition-colors hover:text-berry sm:text-xl lg:text-[28px]"
              >
                {name}
              </Link>
            </React.Fragment>
          ))}
        </div>
      </div>
    </section>
  );
}