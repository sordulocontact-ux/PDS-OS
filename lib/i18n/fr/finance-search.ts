/** Finance's alerts bell and the details of its records in the app's ⌘K
 * (docs/FINANCE-V2.md, lot 5). */

const plural = (count: number, one: string, many: string) =>
  `${count} ${count > 1 ? many : one}`;

export const financeSearch = {
  bell: (count: number) =>
    count ? `Alertes : ${plural(count, "alerte", "alertes")}` : "Alertes",
  spendDetail: (amount: string, envelope: string, day: string) =>
    [amount, envelope, day].join(" · "),
  incomeDetail: (amount: string, payer: string | null, number: string | null) =>
    [amount, payer, number].filter(Boolean).join(" · "),
  proofDetail: (
    amount: string | null,
    reference: string | null,
    file: string | null,
  ) => [amount, reference, file].filter(Boolean).join(" · "),
  transactionDetail: (amount: string, day: string) => `${amount} · ${day}`,
  offBudget: "Hors budget",
};
