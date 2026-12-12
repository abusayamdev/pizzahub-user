interface ChartDatum {
  label: string;
  value: number;
}

export default function SimpleChart({
  title,
  data,
}: {
  title: string;
  data: ChartDatum[];
}) {
  const max = Math.max(1, ...data.map((d) => d.value));

  return (
    <div className="rounded-3xl border border-orange-100 bg-white p-6 shadow-sm dark:border-stone-800 dark:bg-stone-900">
      <h3 className="text-base font-extrabold text-stone-900 dark:text-white">
        {title}
      </h3>

      <div className="mt-5 space-y-4">
        {data.map((datum) => (
          <div key={datum.label}>
            <div className="mb-1.5 flex items-center justify-between text-xs font-bold">
              <span className="text-stone-600 dark:text-stone-300">
                {datum.label}
              </span>
              <span className="text-stone-900 dark:text-white">
                {datum.value}
              </span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-orange-100 dark:bg-stone-800">
              <div
                className="h-full rounded-full bg-brand transition-all duration-500"
                style={{ width: `${Math.max(3, (datum.value / max) * 100)}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
