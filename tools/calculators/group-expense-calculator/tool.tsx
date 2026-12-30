"use client";

import { X } from "lucide-react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import { CurrencySelect, useCurrency } from "@/components/tool/currency-select";
import { FigureActions, FigureTable } from "@/components/tool/figures";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { CopyButton } from "@/components/ui/copy-button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NumberField } from "@/components/ui/number-field";
import { Select } from "@/components/ui/select";
import { TextField } from "@/components/ui/text-field";
import { readNumber } from "@/lib/money";

import { AddRow, RowCard, useRows } from "../_kit/rows";
import { findBalances, settleUp } from "./logic";

const AMOUNT = { exclusiveMin: true, max: 1e10 };

type Person = { name: string };
type ExpenseRow = {
  what: string;
  amount: string;
  /** Id of the person who paid; undefined means the first person listed. */
  payer?: number;
  /** Ids of people the expense was not for. */
  without: readonly number[];
};

/** Works out who owes whom after a trip or a month of shared costs. */
const GroupExpenseCalculator = () => {
  const { currency, setCurrency, abroad, symbol, exact } = useCurrency();
  const people = useRows<Person>(
    [{ name: "Asha" }, { name: "Ravi" }, { name: "Meera" }, { name: "John" }],
    { name: "" },
    20,
  );
  const expenses = useRows<ExpenseRow>(
    [
      {
        what: "Hotel",
        amount: abroad ? "480" : "6,000",
        payer: 0,
        without: [],
      },
      {
        what: "Dinner",
        amount: abroad ? "132" : "2,400",
        payer: 1,
        without: [],
      },
      { what: "Cab", amount: abroad ? "36" : "900", payer: 2, without: [3] },
    ],
    { what: "", amount: "", payer: undefined, without: [] },
    100,
  );

  const names = people.rows.map(
    ({ name }, index) => name.trim() || `Person ${index + 1}`,
  );
  const ids = people.rows.map(({ id }) => id);
  const read = expenses.rows.map((row) => {
    const { value, error } = readNumber(row.amount, AMOUNT);
    const payer = row.payer === undefined ? 0 : ids.indexOf(row.payer);
    const sharedBy = ids.flatMap((id, index) =>
      row.without.includes(id) ? [] : [index],
    );
    const problem = !sharedBy.length
      ? "Tick at least one person"
      : payer < 0
        ? "Choose who paid"
        : undefined;
    return { amount: value, error, payer, sharedBy, problem };
  });
  const ready = read.flatMap(({ amount, payer, sharedBy, problem }) =>
    amount === undefined || problem ? [] : [{ amount, payer, sharedBy }],
  );
  const unfinished = read.length - ready.length;
  const balances = ready.length > 0 && findBalances(names.length, ready);
  const payments = balances ? settleUp(balances) : [];
  const total = ready.reduce((sum, { amount }) => sum + amount, 0);
  const summary = [
    `Total spent: ${exact(total)}`,
    ...payments.map(
      ({ from, to, amount }) =>
        `${names[from]} pays ${names[to]} ${exact(amount)}`,
    ),
  ].join("\n");

  return (
    <CalculatorLayout
      inputs={
        <>
          <div className="space-y-3">
            <p className="text-sm font-medium">People</p>
            <ul className="grid gap-2 sm:grid-cols-2">
              {people.rows.map((person, index) => (
                <li key={person.id} className="flex items-center gap-1">
                  <Input
                    aria-label={`Name of person ${index + 1}`}
                    value={person.name}
                    placeholder={`Person ${index + 1}`}
                    maxLength={40}
                    autoComplete="off"
                    onChange={(event) =>
                      people.change(person.id, { name: event.target.value })
                    }
                  />
                  {people.rows.length > 2 && (
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Remove ${names[index]}`}
                      onClick={() => people.remove(person.id)}
                    >
                      <X aria-hidden="true" />
                    </Button>
                  )}
                </li>
              ))}
            </ul>
            <AddRow disabled={people.full} onClick={() => people.add()}>
              Add a person
            </AddRow>
          </div>
          <div className="space-y-3">
            <p className="text-sm font-medium">Expenses</p>
            <ul className="space-y-3">
              {expenses.rows.map((row, index) => (
                <RowCard
                  key={row.id}
                  title={row.what.trim() || `Expense ${index + 1}`}
                  onRemove={
                    expenses.rows.length > 1
                      ? () => expenses.remove(row.id)
                      : undefined
                  }
                >
                  <div className="space-y-3">
                    <div className="grid gap-3 sm:grid-cols-3">
                      <TextField
                        label="What for"
                        value={row.what}
                        maxLength={60}
                        onChange={(what) => expenses.change(row.id, { what })}
                      />
                      <NumberField
                        label="Amount"
                        prefix={symbol}
                        value={row.amount}
                        error={read[index].error}
                        onChange={(amount) =>
                          expenses.change(row.id, { amount })
                        }
                      />
                      <Field id={`expense-payer-${row.id}`} label="Paid by">
                        <Select
                          id={`expense-payer-${row.id}`}
                          value={ids[read[index].payer] ?? ""}
                          onChange={(event) =>
                            expenses.change(row.id, {
                              payer: Number(event.target.value),
                            })
                          }
                          className="h-10 w-full"
                        >
                          {read[index].payer < 0 && (
                            <option value="" disabled>
                              Choose
                            </option>
                          )}
                          {names.map((name, position) => (
                            <option key={ids[position]} value={ids[position]}>
                              {name}
                            </option>
                          ))}
                        </Select>
                      </Field>
                    </div>
                    <fieldset>
                      <legend className="mb-1.5 text-sm font-medium">
                        Split between
                      </legend>
                      <div className="flex flex-wrap gap-x-4 gap-y-2">
                        {names.map((name, position) => {
                          const id = ids[position];
                          return (
                            <Checkbox
                              key={id}
                              label={name}
                              checked={!row.without.includes(id)}
                              onChange={(event) =>
                                expenses.change(row.id, {
                                  without: event.target.checked
                                    ? row.without.filter((out) => out !== id)
                                    : [...row.without, id],
                                })
                              }
                            />
                          );
                        })}
                      </div>
                    </fieldset>
                    {read[index].problem && (
                      <p className="text-xs text-danger">
                        {read[index].problem}
                      </p>
                    )}
                  </div>
                </RowCard>
              ))}
            </ul>
            <AddRow disabled={expenses.full} onClick={() => expenses.add()}>
              Add an expense
            </AddRow>
          </div>
          <CurrencySelect value={currency} onChange={setCurrency} />
          <FigureActions
            onClear={() => {
              people.clear(2);
              expenses.clear();
            }}
          />
        </>
      }
      results={
        balances ? (
          <>
            <ResultHero
              label="Total spent"
              value={exact(total)}
              note={
                payments.length
                  ? `Settled in ${payments.length} ${payments.length === 1 ? "payment" : "payments"}`
                  : "Everyone is even"
              }
            />
            <ResultRows
              rows={payments.map(({ from, to, amount }) => ({
                label: `${names[from]} pays ${names[to]}`,
                value: exact(amount),
                strong: true,
              }))}
            />
            {unfinished > 0 && (
              <p className="text-xs leading-relaxed text-muted">
                {unfinished === 1
                  ? "1 unfinished expense is left out."
                  : `${unfinished} unfinished expenses are left out.`}
              </p>
            )}
            <CopyButton value={summary} label="Copy for the group" />
            <p className="text-xs leading-relaxed text-muted">
              Nothing is saved. Copy the result before you close the page.
            </p>
          </>
        ) : (
          <ResultEmpty>Add an expense to see who owes whom</ResultEmpty>
        )
      }
      working={
        balances && (
          <FigureTable
            caption="Where everyone stands"
            head={["Person", "Paid", "Their share", "Balance"]}
            rows={balances.map(({ paid, share, net }, index) => [
              names[index],
              exact(paid),
              exact(share),
              net > 0
                ? `gets ${exact(net)}`
                : net < 0
                  ? `owes ${exact(-net)}`
                  : "even",
            ])}
          />
        )
      }
    />
  );
};

export default GroupExpenseCalculator;
