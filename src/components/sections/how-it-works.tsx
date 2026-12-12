"use client";

import { motion } from "framer-motion";
import { Bike, MousePointerClick, ShoppingBag } from "lucide-react";

const STEPS = [
  {
    icon: MousePointerClick,
    step: "Step 1",
    title: "Browse & Pick",
    description:
      "Search by name, filter by category or area, and find a pizza that matches your mood.",
  },
  {
    icon: ShoppingBag,
    step: "Step 2",
    title: "Place Your Order",
    description:
      "Choose your delivery date and address, add a note for the kitchen, and confirm in seconds.",
  },
  {
    icon: Bike,
    step: "Step 3",
    title: "Track & Devour",
    description:
      "The restaurant accepts your order and fires it up — track the status from your dashboard.",
  },
];

export default function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="scroll-mt-32 bg-orange-50/70 dark:bg-stone-900/40"
    >
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.5 }}
          className="mb-10 text-center"
        >
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand">
            Simple by design
          </p>
          <h2 className="mt-2 text-3xl font-black tracking-tight text-stone-900 dark:text-white sm:text-4xl">
            How PizzaHub Works
          </h2>
        </motion.div>

        <div className="grid gap-6 md:grid-cols-3">
          {STEPS.map((item, index) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.45, delay: index * 0.1 }}
                className="relative rounded-3xl border border-orange-100 bg-white p-7 text-center shadow-sm dark:border-stone-800 dark:bg-stone-900"
              >
                <span className="absolute right-5 top-4 text-4xl font-black text-orange-100 dark:text-stone-800">
                  {index + 1}
                </span>
                <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-brand text-white shadow-md">
                  <Icon size={26} />
                </div>
                <p className="mt-4 text-xs font-bold uppercase tracking-widest text-brand">
                  {item.step}
                </p>
                <h3 className="mt-1 text-lg font-extrabold text-stone-900 dark:text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-stone-500 dark:text-stone-400">
                  {item.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
