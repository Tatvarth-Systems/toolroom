import { PAYROLL } from "../_kit/uk";

/** Employers' yearly pay bill above which the Apprenticeship Levy starts, and its rate in percent. */
export const LEVY_RATE = 0.5;

export type EmployerCostInput = {
  /** Pay of one employee for a year. */
  salary: number;
  /** People on this pay. */
  staff: number;
  /** Under 21, an apprentice under 25, or a veteran in their first job after service. */
  reducedInsurance: boolean;
  pensionPercent: number;
  /** Whether pension is worked out on all pay, or on the band of earnings the law asks for. */
  pensionOnAllPay: boolean;
  /** Employment Allowance still free for these employees. */
  allowance: number;
  levy: boolean;
  /** Equipment, training, insurance and the like, for each employee and year. */
  other: number;
  hoursPerWeek: number;
  /** Days of paid holiday in a year, bank holidays included, for a five-day week. */
  holidayDays: number;
};

export type EmployerCostResult = {
  salaries: number;
  /** Employer's National Insurance before the allowance. */
  insurance: number;
  allowanceUsed: number;
  pension: number;
  levy: number;
  other: number;
  total: number;
  perPerson: number;
  /** Cost of an hour that is really worked, after holidays; undefined without hours. */
  perHour?: number;
  /** Cost on top of pay, as a share of pay in percent. */
  onTop: number;
  /** Pay for an hour, holidays included, to compare with the minimum wage. */
  hourlyPay?: number;
};

/** Weeks in a year. */
const YEAR_WEEKS = 52;

/** Works out what employees cost in a year beyond their pay. */
export const calculateEmployerCost = ({
  salary,
  staff,
  reducedInsurance,
  pensionPercent,
  pensionOnAllPay,
  allowance,
  levy,
  other,
  hoursPerWeek,
  holidayDays,
}: EmployerCostInput): EmployerCostResult => {
  const from = reducedInsurance
    ? PAYROLL.upperLimit
    : PAYROLL.secondaryThreshold;
  const insurance =
    (Math.max(0, salary - from) * PAYROLL.employerRate * staff) / 100;
  const allowanceUsed = Math.min(insurance, allowance);
  const pensionable = pensionOnAllPay
    ? salary
    : Math.max(0, Math.min(salary, PAYROLL.pensionTo) - PAYROLL.pensionFrom);
  const pension = (pensionable * pensionPercent * staff) / 100;
  const salaries = salary * staff;
  const levyCost = levy ? (salaries * LEVY_RATE) / 100 : 0;
  const others = other * staff;
  const total =
    salaries + insurance - allowanceUsed + pension + levyCost + others;
  const workedHours = hoursPerWeek * (YEAR_WEEKS - holidayDays / 5) * staff;
  return {
    salaries,
    insurance,
    allowanceUsed,
    pension,
    levy: levyCost,
    other: others,
    total,
    perPerson: total / staff,
    perHour: workedHours > 0 ? total / workedHours : undefined,
    onTop: salaries > 0 ? (total / salaries - 1) * 100 : 0,
    hourlyPay:
      hoursPerWeek > 0 ? salary / (hoursPerWeek * YEAR_WEEKS) : undefined,
  };
};
