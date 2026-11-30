import type { Product } from "@/features/product/types/product.types";

const singleImages = [
  "/images/product-details-one-main.png",
  "/images/product-details-one-1.png",
  "/images/product-details-one-2.png",
  "/images/product-details-one-3.png",
];

const packageImages = [
  "/images/product-details-package-main.png",
  "/images/producy-details-package1.png",
  "/images/producy-details-package2.png",
  "/images/producy-details-package3.png",
];

const singleCardImages = [
  "/images/product-details-one-for-you-1.png",
  "/images/product-details-one-for-you-2.png",
  "/images/product-details-one-for-you-3.png",
  "/images/product-details-one-for-you-4.png",
];

const packageCardImages = [
  "/images/producy-details-package-for-you1.png",
  "/images/producy-details-package-for-you2.png",
  "/images/producy-details-package-for-you3.png",
  "/images/producy-details-package-for-you4.png",
];

export const mockProduct: Product = {
  id: "1",
  title: "الاحلام الملكية",
  subtitle: "تجهيز متكامل بلمسة رومانسية فخمة لليلتك المميزة",
  kind: "package",
  description:
    "تجهيز فاخر ومتكامل للمناسبات، بتنسيق أنيق ولمسات رومانسية تعكس تفاصيل الحلم.",
  images: packageImages,
  colors: [
    { name: "white", label: "ابيض", value: "#FFFFFF" },
    { name: "yellow", label: "اصفر", value: "#FACE8A" },
    { name: "crimson", label: "كرمزي", value: "#5F123A" },
    { name: "black", label: "اسود", value: "#1A1A1A" },
  ],
  capacities: ["100 شخص", "20-40 شخص", "20 شخص"],
  packageItems: [
    { name: "كوشة", count: 1 },
    { name: "شموع", count: 10 },
    { name: "كراسي", count: 5 },
    { name: "ورد صناعي", count: 50 },
    { name: "طاولات", count: 20 },
    { name: "ستاندات", count: 4 },
  ],
  deposit: 100,
  price: 200,
  currency: "ل.س.ج",
  rating: 5.1,
  category: "wedding",
};

export const singleRelatedProducts: Product[] = [
  {
    id: "2",
    title: "لاكشري سيت",
    subtitle: "جلسة ضيافة فاخرة بتصميم عصري",
    kind: "single",
    description: "جلسة مناسبة للمناسبات الفاخرة بتنسيق أنيق ومواد راقية.",
    images: singleImages,
    cardImage: singleCardImages[0],
    colors: [
      { name: "white", label: "ابيض", value: "#FFFFFF" },
      { name: "crimson", label: "كرمزي", value: "#5F123A" },
    ],
    capacities: ["20 شخص", "20-40 شخص"],
    packageItems: [
      { name: "كوشة", count: 1 },
      { name: "كراسي", count: 5 },
      { name: "طاولات", count: 4 },
    ],
    deposit: 100,
    price: 200,
    currency: "ل.س.ج",
    rating: 5.1,
    category: "wedding",
  },
  {
    id: "3",
    title: "لاكشري سيت",
    subtitle: "جلسة ضيافة فاخرة بتصميم عصري",
    kind: "single",
    description: "جلسة مناسبة للمناسبات الفاخرة بتنسيق أنيق ومواد راقية.",
    images: singleImages,
    cardImage: singleCardImages[1],
    colors: [
      { name: "white", label: "ابيض", value: "#FFFFFF" },
      { name: "crimson", label: "كرمزي", value: "#5F123A" },
    ],
    capacities: ["20 شخص", "20-40 شخص"],
    packageItems: [
      { name: "كوشة", count: 1 },
      { name: "كراسي", count: 5 },
      { name: "طاولات", count: 4 },
    ],
    deposit: 100,
    price: 200,
    currency: "ل.س.ج",
    rating: 5.1,
    category: "wedding",
  },
  {
    id: "4",
    title: "لاكشري سيت",
    subtitle: "جلسة ضيافة فاخرة بتصميم عصري",
    kind: "single",
    description: "جلسة مناسبة للمناسبات الفاخرة بتنسيق أنيق ومواد راقية.",
    images: singleImages,
    cardImage: singleCardImages[2],
    colors: [
      { name: "white", label: "ابيض", value: "#FFFFFF" },
      { name: "crimson", label: "كرمزي", value: "#5F123A" },
    ],
    capacities: ["20 شخص", "20-40 شخص"],
    packageItems: [
      { name: "كوشة", count: 1 },
      { name: "كراسي", count: 5 },
      { name: "طاولات", count: 4 },
    ],
    deposit: 100,
    price: 200,
    currency: "ل.س.ج",
    rating: 5.1,
    category: "wedding",
  },
  {
    id: "5",
    title: "لاكشري سيت",
    subtitle: "جلسة ضيافة فاخرة بتصميم عصري",
    kind: "single",
    description: "جلسة مناسبة للمناسبات الفاخرة بتنسيق أنيق ومواد راقية.",
    images: singleImages,
    cardImage: singleCardImages[3],
    colors: [
      { name: "white", label: "ابيض", value: "#FFFFFF" },
      { name: "crimson", label: "كرمزي", value: "#5F123A" },
    ],
    capacities: ["20 شخص", "20-40 شخص"],
    packageItems: [
      { name: "كوشة", count: 1 },
      { name: "كراسي", count: 5 },
      { name: "طاولات", count: 4 },
    ],
    deposit: 100,
    price: 200,
    currency: "ل.س.ج",
    rating: 5.1,
    category: "wedding",
  },
];

export const packageRelatedProducts: Product[] = packageCardImages.map(
  (cardImage, index) => ({
    id: `package-${index + 2}`,
    title: `بكج زينة ${index + 1}`,
    subtitle: "تجهيز أنيق ومتكامل للمناسبات",
    kind: "package",
    description: "بكج زينة متكامل بتفاصيل أنيقة للمناسبات.",
    images: packageImages,
    cardImage,
    colors: [
      { name: "white", label: "ابيض", value: "#FFFFFF" },
      { name: "yellow", label: "اصفر", value: "#FACE8A" },
      { name: "crimson", label: "كرمزي", value: "#5F123A" },
      { name: "black", label: "اسود", value: "#1A1A1A" },
    ],
    capacities: ["100 شخص", "20-40 شخص", "20 شخص"],
    packageItems: [
      { name: "كوشة", count: 1 },
      { name: "شموع", count: 10 },
      { name: "كراسي", count: 5 },
      { name: "ورد صناعي", count: 50 },
      { name: "طاولات", count: 20 },
      { name: "ستاندات", count: 4 },
    ],
    deposit: 100,
    price: 200,
    currency: "ل.س.ج",
    rating: 5.1,
    category: "wedding",
  }),
);

export const mockProducts: Product[] = [
  mockProduct,
  ...singleRelatedProducts,
  ...packageRelatedProducts,
];
