import Link from "next/link";

export default function Home() {
  return (
    <main className="flex-1">
      <section className="bg-[#fff7ed] px-4 py-24 sm:py-32">
        <div className="mx-auto max-w-7xl">
          <p className="mb-4 text-sm font-bold uppercase tracking-widest text-brand">
            Welcome to PizzaHub
          </p>

          <h1 className="max-w-3xl text-4xl font-black leading-tight text-stone-900 sm:text-6xl">
            Discover Your
            <span className="block text-brand">Favorite Pizza.</span>
          </h1>

          <p className="mt-6 max-w-xl text-base leading-8 text-stone-600">
            Explore local pizza restaurants, discover delicious menus, and find
            something special for every craving.
          </p>

          <Link
            href="/menu"
            className="mt-8 inline-flex rounded-full bg-brand px-7 py-4 text-sm font-bold text-white transition-colors hover:bg-brand-dark"
          >
            Browse Pizza Menu
          </Link>
        </div>
      </section>

      <section id="why-us" className="px-4 py-24 text-center">
        <h2 className="text-3xl font-extrabold text-stone-900">
          Why Choose PizzaHub?
        </h2>
        <p className="mt-4 text-stone-500">
          Discover great restaurants and delicious food.
        </p>
      </section>

      <section
        id="how-it-works"
        className="bg-[#fff7ed] px-4 py-24 text-center"
      >
        <h2 className="text-3xl font-extrabold text-stone-900">
          How PizzaHub Works
        </h2>
        <p className="mt-4 text-stone-500">
          Explore, choose, and connect with restaurants.
        </p>
      </section>
    </main>
  );
}
