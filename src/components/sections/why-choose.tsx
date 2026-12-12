"use client";

import { motion } from "framer-motion";
import { BadgeCheck, Clock3, ShieldCheck, Wallet } from "lucide-react";

const BENEFITS = [
  {
    icon: BadgeCheck,
    title: "Verified Restaurants",
    description:
      "Every kitchen on PizzaHub is reviewed and approved, so the menu you see is the quality you get.",
  },
  {
    icon: Clock3,
    title: "Fresh, On Time",
    description:
      "Orders go straight to the restaurant with your delivery slot, so your pizza arrives hot — never lukewarm.",
  },
  {
    icon: ShieldCheck,
    title: "Safe Ordering",
    description:
      "Account protection, role-based dashboards and verified payments keep every order and account secure.",
  },
  {
    icon: Wallet,
    title: "Honest Prices",
    description:
      "Clear pricing with no surprises at checkout. Premium vendors unlock even more choice for pizza lovers.",
  },
];

export default function WhyChoose() {
  return (
    <section id="why-us" className="mx-auto max-w-7xl scroll-mt-32 px-4 py-20 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.5 }}
        className="mb-10 text-center"
      >
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand">
          The PizzaHub promise
        </p>
        <h2 className="mt-2 text-3xl font-black tracking-tight text-stone-900 dark:text-white sm:text-4xl">
          Why Choose PizzaHub?
        </h2>
      </motion.div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {BENEFITS.map((benefit, index) => {
          const Icon = benefit.icon;
          return (
            <motion.div
              key={benefit.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.45, delay: index * 0.08 }}
              className="rounded-3xl border border-orange-100 bg-white p-6 shadow-sm dark:border-stone-800 dark:bg-stone-900"
            >
              <div className="flex size-12 items-center justify-center rounded-2xl bg-orange-100 text-brand">
                <Icon size={24} />
              </div>
              <h3 className="mt-4 text-lg font-extrabold text-stone-900 dark:text-white">
                {benefit.title}
              </h3>
              <p className="mt-2 text-sm leading-6 text-stone-500 dark:text-stone-400">
                {benefit.description}
              </p>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
