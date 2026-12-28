"use client";

import { useId, useState } from "react";

/**
 * AG Grid list prices for online purchases (1 to 10 developer licences, internal applications),
 * as published on our AG Grid pricing breakdown and rechecked against ag-grid.com on Dec 28, 2026.
 * AG Grid does not publish prices for customer-facing applications or teams over 10 developers.
 */
const PRODUCTS = {
  enterprise: { label: "AG Grid Enterprise", price: 999 },
  bundle: { label: "Enterprise Bundle (AG Grid + AG Charts)", price: 1498 },
} as const;

type ProductKey = keyof typeof PRODUCTS;
type Use = "internal" | "customer";

const MAX_ONLINE_DEVELOPERS = 10;

const usd = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

export default function AgGridCostCalculator() {
  const id = useId();
  const [developers, setDevelopers] = useState(5);
  const [product, setProduct] = useState<ProductKey>("enterprise");
  const [use, setUse] = useState<Use>("internal");

  const devs = Number.isFinite(developers) ? Math.max(1, Math.min(500, Math.round(developers))) : 1;
  const quoted = use === "customer" || devs > MAX_ONLINE_DEVELOPERS;
  const listTotal = devs * PRODUCTS[product].price;

  return (
    <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4 md:p-6 shadow-sm">
      <div className="grid gap-5 md:grid-cols-3">
        <div>
          <label htmlFor={id + "-devs"} className="block text-sm font-semibold text-gray-900 dark:text-gray-100 mb-2">
            Front-end developers on the project
          </label>
          <input
            id={id + "-devs"}
            type="number"
            inputMode="numeric"
            min={1}
            max={500}
            value={developers}
            onChange={(e) => setDevelopers(e.target.value === "" ? 1 : Number(e.target.value))}
            className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 px-3 py-2 text-gray-900 dark:text-gray-100"
          />
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            AG Grid counts every front-end developer on the project, including those who never touch the grid.
          </p>
        </div>

        <fieldset>
          <legend className="block text-sm font-semibold text-gray-900 dark:text-gray-100 mb-2">Product</legend>
          {(Object.keys(PRODUCTS) as ProductKey[]).map((key) => (
            <label key={key} className="flex items-start gap-2 text-sm mb-2 cursor-pointer">
              <input
                type="radio"
                name={id + "-product"}
                checked={product === key}
                onChange={() => setProduct(key)}
                className="mt-1"
              />
              <span>
                {PRODUCTS[key].label}
                <span className="block text-xs text-gray-500 dark:text-gray-400">
                  {usd(PRODUCTS[key].price)} per developer
                </span>
              </span>
            </label>
          ))}
        </fieldset>

        <fieldset>
          <legend className="block text-sm font-semibold text-gray-900 dark:text-gray-100 mb-2">Who uses the app?</legend>
          <label className="flex items-start gap-2 text-sm mb-2 cursor-pointer">
            <input
              type="radio"
              name={id + "-use"}
              checked={use === "internal"}
              onChange={() => setUse("internal")}
              className="mt-1"
            />
            <span>Internal users only (employees)</span>
          </label>
          <label className="flex items-start gap-2 text-sm mb-2 cursor-pointer">
            <input
              type="radio"
              name={id + "-use"}
              checked={use === "customer"}
              onChange={() => setUse("customer")}
              className="mt-1"
            />
            <span>Customers or other external users</span>
          </label>
        </fieldset>
      </div>

      <div
        aria-live="polite"
        className="mt-6 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 p-4"
      >
        {quoted ? (
          <>
            <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              No public price: contact AG Grid sales
            </p>
            <p className="mt-2 text-sm text-gray-700 dark:text-gray-300">
              {use === "customer"
                ? "AG Grid sells online only for internal applications. Customer-facing applications go through sales, whatever the team size, and AG Grid does not publish that price."
                : "Online checkout covers up to 10 developer licences. Larger teams go through AG Grid sales, and AG Grid does not publish that price."}{" "}
              For reference only, {devs} developer{devs === 1 ? "" : "s"} at the online list price of{" "}
              {usd(PRODUCTS[product].price)} would be {usd(listTotal)}. Treat that as a rough floor, not a quote.
            </p>
          </>
        ) : (
          <>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {devs} developer{devs === 1 ? "" : "s"} x {usd(PRODUCTS[product].price)} ({PRODUCTS[product].label})
            </p>
            <p className="text-3xl font-bold text-gray-900 dark:text-gray-100 mt-1">{usd(listTotal)}</p>
            <p className="mt-2 text-sm text-gray-700 dark:text-gray-300">
              Upfront list price for a perpetual licence, with one year of support and updates included.
              AG Grid&apos;s checkout applies a small volume discount as the team grows, so the amount you pay
              can be slightly lower. Renewal prices for later years are not published.
            </p>
          </>
        )}
        <p className="mt-3 text-sm text-gray-700 dark:text-gray-300">
          Same team with Simple Table: <strong>$0</strong> in licence fees. It is MIT licensed, and every
          feature is included.
        </p>
      </div>
    </div>
  );
}
