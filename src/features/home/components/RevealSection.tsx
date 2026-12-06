"use client";

import * as React from "react";
import { motion } from "framer-motion";

interface RevealSectionProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}

export function RevealSection({
  children,
  delay = 0,
  className = "",
}: RevealSectionProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 44 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some", margin: "0px 0px -60px 0px" }}
      transition={{
        opacity: { duration: 0.65, delay, ease: "easeOut" },
        y: { duration: 0.75, delay, ease: [0.22, 1, 0.36, 1] },
      }}
      style={{ willChange: "opacity, transform" }}
      className={className}
    >
      {children}
    </motion.div>
  );
}