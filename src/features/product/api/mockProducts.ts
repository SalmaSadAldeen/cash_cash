import type { Product } from "@/features/product/types/product.types";

export const mockProduct: Product = {
  id: "1",
  title: "الاحلام الملكية",
  subtitle: "تجهيز متكامل بلمسة رومانسية فخمة لليلتك المميزة",
  kind: "theme",
  description:
    "تجهيز فاخر ومتكامل للمناسبات، بتنسيق أنيق ولمسات رومانسية تعكس تفاصيل الحلم.",
  images: [
    "/images/occasion-engagement.png",
    "/images/featured-decor.svg",
    "/images/occasion-events.png",
  ],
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

export const relatedProducts: Product[] = [
  {
    id: "2",
    title: "لاكشري سيت",
    subtitle: "جلسة ضيافة فاخرة بتصميم عصري",
    kind: "single",
    description: "جلسة مناسبة للمناسبات الفاخرة بتنسيق أنيق ومواد راقية.",
    images: [
      "/images/occasion-baby.png",
      "/images/featured-decor.svg",
      "/images/occasion-birthday.png",
    ],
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
    images: [
      "/images/occasion-events.png",
      "/images/occasion-engagement.png",
      "/images/featured-decor.svg",
    ],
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
    images: [
      "/images/occasion-graduation.png",
      "/images/occasion-events.png",
      "/images/featured-decor.svg",
    ],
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
    images: [
      "/images/occasion-other.png",
      "/images/occasion-birthday.png",
      "/images/featured-decor.svg",
    ],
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

export const mockProducts: Product[] = [mockProduct, ...relatedProducts];
