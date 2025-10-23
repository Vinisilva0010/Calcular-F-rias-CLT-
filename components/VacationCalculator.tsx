import React, { useState, useEffect } from 'react';
import { VacationCalculation } from '../types';
import Card from './Card';
import Button from './Button';
import { BackIcon } from './Icons';
import InputGroup from './InputGroup';
import { formatCurrency } from '../formatters';

interface VacationCalculatorProps {
    onCalculate: (data: VacationCalculation) => void;
    onBack: () => void;
}

const VacationCalculator: React.FC<VacationCalculatorProps> = ({ onCalculate, onBack }) => {
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);
    const [salary, setSalary] = useState('');
    const [daysTaken, setDaysTaken] = useState('0');
    const [result, setResult] = useState<VacationCalculation | null>(null);
    const [errors, setErrors] = useState<Record<string, string>>({});

    useEffect(() => {
        const validationErrors = validate({ startDate, endDate, salary, daysTaken });
        setErrors(validationErrors);
    }, [startDate, endDate, salary, daysTaken]);

    const validate = (currentValues: { startDate: string; endDate: string; salary: string; daysTaken: string; }) => {
        const { startDate, endDate, salary, daysTaken } = currentValues;
        const newErrors: Record<string, string> = {};

        if (!startDate) newErrors.startDate = 'A data de início é obrigatória.';
        if (!endDate) newErrors.endDate = 'A data final é obrigatória.';
        if (startDate && endDate && new Date(endDate) <= new Date(startDate)) {
            newErrors.endDate = 'A data final deve ser posterior à data inicial.';
        }

        const numSalary = parseFloat(salary);
        if (!salary || isNaN(numSalary) || numSalary <= 0) {
            newErrors.salary = 'O salário deve ser um número positivo.';
        }
        
        const numDaysTaken = parseInt(daysTaken, 10);
        if (daysTaken === '' || isNaN(numDaysTaken) || numDaysTaken < 0) {
            newErrors.daysTaken = 'Os dias gozados devem ser um número não negativo.';
        }

        return newErrors;
    };

    const calculateCLTMonths = (startDate: string, endDate: string): number => {
        // According to CLT (Consolidação das Leis do Trabalho) and Decree-Law No. 1.535, 
        // a fraction of a month equal to or greater than 15 days is considered a full month.
        const d1 = new Date(startDate + 'T00:00:00');
        const d2 = new Date(endDate + 'T00:00:00');

        let months = (d2.getFullYear() - d1.getFullYear()) * 12;
        months -= d1.getMonth();
        months += d2.getMonth();
        
        // If the end day is less than the start day, it doesn't complete a full month cycle yet.
        // But if it's the same month, we don't decrement.
        if (d2.getDate() < d1.getDate() && !(d1.getFullYear() === d2.getFullYear() && d1.getMonth() === d2.getMonth())) {
             months--;
        }
        const daysInPartialMonth = d2.getDate() - d1.getDate() + 1;
        if (daysInPartialMonth >= 15) {
            months++;
        }

        return months <= 0 ? 0 : months;
    };

    const handleCalculate = () => {
        const validationErrors = validate({ startDate, endDate, salary, daysTaken });
        setErrors(validationErrors);

        if (Object.keys(validationErrors).length > 0) {
            setResult(null);
            return;
        }

        const numSalary = parseFloat(salary);
        const numDaysTaken = parseInt(daysTaken, 10);

        // --- CLT Calculation Logic ---

        // 1. Calculate total months worked according to CLT rules.
        const totalMonthsWorked = calculateCLTMonths(startDate, endDate);

        // 2. Vested vacation (férias vencidas): Each 12-month period grants 30 days.
        const vestedPeriods = Math.floor(totalMonthsWorked / 12);
        const vestedDays = vestedPeriods * 30;

        // 3. Proportional vacation (férias proporcionais): For remaining months in the incomplete period.
        const proportionalMonths = totalMonthsWorked % 12;
        const proportionalDays = parseFloat(((proportionalMonths / 12) * 30).toFixed(2));

        // 4. Calculate total days due, subtracting any days already taken.
        const totalEntitledDays = vestedDays + proportionalDays;
        const totalDueDays = Math.max(0, totalEntitledDays - numDaysTaken);

        // 5. Calculate pay values.
        const dailyRate = numSalary / 30;
        const baseVacationPay = dailyRate * totalDueDays;
        const constitutionalBonus = baseVacationPay / 3;
        let totalEarnings = baseVacationPay + constitutionalBonus;

        // 6. Check for double pay (pagamento em dobro) for VESTED days.
        // This applies if vacation is not granted within the subsequent 12 months (concession period).
        let isDoubled = false;
        let totalDoubledPayAmount = 0;
        let daysTakenForDoubleCalc = numDaysTaken;

        const calculationEndDate = new Date(endDate + 'T00:00:00');
        const firstPeriodStartDate = new Date(startDate + 'T00:00:00');

        // Iterate over each completed 12-month period
        for (let i = 0; i < vestedPeriods; i++) {
            const periodStartDate = new Date(firstPeriodStartDate);
            periodStartDate.setFullYear(firstPeriodStartDate.getFullYear() + i);

            // The concession period ends at the end of the 24th month after the period started.
            // So, we go to the start of the 25th month and subtract one day to get the exact deadline.
            const concessionDeadline = new Date(periodStartDate.getFullYear() + 2, periodStartDate.getMonth() + 1, 0);


            // If the calculation date is past the deadline for this period
            if (calculationEndDate > concessionDeadline) {
                // These 30 days from the expired period are subject to double pay, unless already taken.
                const daysToDouble = Math.max(0, 30 - daysTakenForDoubleCalc);
                daysTakenForDoubleCalc = Math.max(0, daysTakenForDoubleCalc - 30); // Subtract the 30 days from the pool of taken days

                const periodDoubledPay = (dailyRate * daysToDouble) * (1 + 1/3);
                totalDoubledPayAmount += periodDoubledPay;
                isDoubled = true;
            }
        }

        const calculationResult: VacationCalculation = {
            id: `vac-${Date.now()}`,
            salary: numSalary,
            startDate,
            endDate,
            totalMonthsWorked,
            daysTaken: numDaysTaken,
            vestedDays,
            proportionalDays,
            totalDueDays,
            baseVacationPay: parseFloat(baseVacationPay.toFixed(2)),
            constitutionalBonus: parseFloat(constitutionalBonus.toFixed(2)),
            totalEarnings: parseFloat((totalEarnings + totalDoubledPayAmount).toFixed(2)),
            isDoubled,
            doubledPayAmount: parseFloat(totalDoubledPayAmount.toFixed(2)),
        };

        setResult(calculationResult);
    };

    return (
        <Card title="Calcular Férias (CLT)">
            <div className="space-y-4">
                <InputGroup label="Data de Início do Período Aquisitivo" id="startDate" type="date" value={startDate} onChange={e => setStartDate(e.target.value)} placeholder="" error={errors.startDate} />
                <InputGroup label="Data Final para Cálculo" id="endDate" type="date" value={endDate} onChange={e => setEndDate(e.target.value)} placeholder="" error={errors.endDate} />
                <InputGroup label="Salário Bruto Mensal (R$)" id="salary" type="number" value={salary} onChange={e => setSalary(e.target.value)} placeholder="Ex: 3000.00" error={errors.salary} />
                <InputGroup label="Total de Dias de Férias Já Gozados" id="daysTaken" type="number" value={daysTaken} onChange={e => setDaysTaken(e.target.value)} placeholder="Ex: 10" error={errors.daysTaken} />
            </div>
            
            <div className="mt-6 flex flex-col sm:flex-row gap-4">
                 <Button onClick={onBack} variant="secondary" className="w-full sm:w-auto">
                    <BackIcon /> Voltar
                </Button>
                <Button onClick={handleCalculate} variant="primary" className="w-full">Calcular</Button>
            </div>
            
            {result && (
                <div className="mt-8 p-4 bg-gray-700/50 rounded-lg border border-gray-600">
                    <h3 className="text-xl font-bold text-purple-400 mb-4">Resultado do Cálculo</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-sm md:text-base">
                        <p><strong>Meses Trabalhados (CLT):</strong> {result.totalMonthsWorked}</p>
                        <p><strong>Dias de Férias Vencidas:</strong> {result.vestedDays.toFixed(2)}</p>
                        <p><strong>Dias de Férias Proporcionais:</strong> {result.proportionalDays.toFixed(2)}</p>
                        <p><strong>Dias a Pagar:</strong> {result.totalDueDays.toFixed(2)}</p>
                        <hr className="col-span-1 sm:col-span-2 my-2 border-gray-600" />
                        <p><strong>Valor Base das Férias:</strong> {formatCurrency(result.baseVacationPay)}</p>
                        <p><strong>Adicional de 1/3:</strong> {formatCurrency(result.constitutionalBonus)}</p>
                        
                        {result.isDoubled && (
                            <div className="col-span-1 sm:col-span-2 mt-2 p-3 rounded-lg bg-red-500/20 text-red-300">
                                <p className="font-semibold">Pagamento em Dobro Aplicado</p>
                                <p><strong>Valor Adicional (Dobro):</strong> {formatCurrency(result.doubledPayAmount)}</p>
                                <p className="text-xs mt-1">Atenção: O prazo para o empregador conceder as férias venceu. O pagamento das férias vencidas deve ser em dobro, conforme Art. 137 da CLT.</p>
                            </div>
                        )}

                        <p className="text-lg font-bold text-green-400 col-span-1 sm:col-span-2 mt-3">
                            <strong>Total a Receber:</strong> {formatCurrency(result.totalEarnings)}
                        </p>
                    </div>
                     <Button onClick={() => onCalculate(result)} variant="primary" className="w-full mt-6">
                        Adicionar ao Relatório e Ver Resumo
                    </Button>
                </div>
            )}
        </Card>
    );
};

export default VacationCalculator;
