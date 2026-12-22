import { shareOut } from "../_kit/share-out";

export type Expense = {
  /** Position of the person who paid. */
  payer: number;
  amount: number;
  /** Positions of everyone the expense was for. */
  sharedBy: readonly number[];
};

export type Balance = {
  paid: number;
  share: number;
  /** Above zero when the person gets money back. */
  net: number;
};

export type Payment = { from: number; to: number; amount: number };

/** Adds up what each person paid and what their share came to, to the paisa. */
export const findBalances = (
  people: number,
  expenses: readonly Expense[],
): Balance[] => {
  const paid = Array.from({ length: people }, () => 0);
  const share = Array.from({ length: people }, () => 0);
  for (const { payer, amount, sharedBy } of expenses) {
    paid[payer] += amount;
    shareOut(
      amount,
      sharedBy.map(() => 1),
    ).forEach((part, index) => (share[sharedBy[index]] += part));
  }
  return paid.map((amount, index) => ({
    paid: amount,
    share: share[index],
    net: Math.round((amount - share[index]) * 100) / 100,
  }));
};

/** Finds a short list of payments that settles everyone: exact matches first, then largest debts to largest credits. */
export const settleUp = (balances: readonly Balance[]): Payment[] => {
  // Whole paise, so nothing is left owing because of rounding.
  const nets = balances.map(({ net }) => Math.round(net * 100));
  const payments: Payment[] = [];
  /** Records a payment and moves both people towards zero. */
  const pay = (from: number, to: number, amount: number) => {
    payments.push({ from, to, amount: amount / 100 });
    nets[from] += amount;
    nets[to] -= amount;
  };
  nets.forEach((net, from) => {
    const to = net < 0 ? nets.indexOf(-net) : -1;
    if (to >= 0) pay(from, to, -net);
  });
  while (nets.some((net) => net < 0) && nets.some((net) => net > 0)) {
    const from = nets.indexOf(Math.min(...nets));
    const to = nets.indexOf(Math.max(...nets));
    pay(from, to, Math.min(-nets[from], nets[to]));
  }
  return payments;
};
