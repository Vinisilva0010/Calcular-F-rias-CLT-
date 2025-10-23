export interface VacationCalculation {
  id: string;
  salary: number;
  startDate: string;
  endDate: string;
  totalMonthsWorked: number;
  daysTaken: number;

  // Breakdown of days
  vestedDays: number;
  proportionalDays: number;
  totalDueDays: number;

  // Breakdown of pay
  baseVacationPay: number; // Raw value for due days
  constitutionalBonus: number; // 1/3 bonus on top
  doubledPayAmount: number; // The amount paid in double, if any
  totalEarnings: number; // Final total

  isDoubled: boolean;
}

export interface OvertimeCalculation {
  id: string;
  salary: number;
  standardHours: number;
  workedHours: number;
  hourlyWage: number;
  overtimeHours: number;
  overtimePay: number;
  overtimePercentage: number;
}

export interface ReportData {
  vacation?: VacationCalculation;
  overtime?: OvertimeCalculation;
}
