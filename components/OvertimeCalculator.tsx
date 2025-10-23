import React, { useState, useEffect } from 'react';
import { OvertimeCalculation } from '../types';
import Card from './Card';
import Button from './Button';
import { BackIcon } from './Icons';
import InputGroup from './InputGroup';
import { formatCurrency } from '../formatters';

interface OvertimeCalculatorProps {
    onCalculate: (data: OvertimeCalculation) => void;
    onBack: () => void;
}

const OvertimeCalculator: React.FC<OvertimeCalculatorProps> = ({ onCalculate, onBack }) => {
    const [salary, setSalary] = useState('');
    const [standardHours, setStandardHours] = useState('220');
    const [workedHours, setWorkedHours] = useState('');
    const [overtimePercentage, setOvertimePercentage] = useState('50');
    const [result, setResult] = useState<OvertimeCalculation | null>(null);
    const [errors, setErrors] = useState<Record<string, string>>({});

    useEffect(() => {
        const validationErrors = validate({ salary, standardHours, workedHours, overtimePercentage });
        setErrors(validationErrors);
    }, [salary, standardHours, workedHours, overtimePercentage]);

    const validate = (currentValues: { salary: string; standardHours: string; workedHours: string; overtimePercentage: string; }) => {
        const { salary, standardHours, workedHours, overtimePercentage } = currentValues;
        const newErrors: Record<string, string> = {};

        const numSalary = parseFloat(salary);
        if (!salary || isNaN(numSalary) || numSalary <= 0) {
            newErrors.salary = 'O salário deve ser um número positivo.';
        }

        const numStandardHours = parseInt(standardHours, 10);
        if (!standardHours || isNaN(numStandardHours) || numStandardHours <= 0) {
            newErrors.standardHours = 'As horas padrão devem ser um número positivo.';
        }

        const numWorkedHours = parseInt(workedHours, 10);
        if (!workedHours || isNaN(numWorkedHours) || numWorkedHours < 0) {
            newErrors.workedHours = 'As horas trabalhadas devem ser um número não negativo.';
        } else if (numWorkedHours <= numStandardHours) {
            newErrors.workedHours = 'As horas trabalhadas devem ser maiores que as horas padrão para haver horas extras.';
        }
        
        const numOvertimePercentage = parseFloat(overtimePercentage);
        if (overtimePercentage === '' || isNaN(numOvertimePercentage) || numOvertimePercentage < 0) {
            newErrors.overtimePercentage = 'A porcentagem deve ser um número não negativo.';
        }

        return newErrors;
    };

    const handleCalculate = () => {
        const validationErrors = validate({ salary, standardHours, workedHours, overtimePercentage });
        setErrors(validationErrors);
        
        if (Object.keys(validationErrors).length > 0) {
            setResult(null);
            return;
        }

        const numSalary = parseFloat(salary);
        const numStandardHours = parseInt(standardHours, 10);
        const numWorkedHours = parseInt(workedHours, 10);
        const numOvertimePercentage = parseFloat(overtimePercentage);
        
        // --- CLT Calculation Logic ---
        // 1. Calculate the normal hourly wage. The monthly divisor (e.g., 220) is standard practice.
        const hourlyWage = numSalary / numStandardHours;

        // 2. Determine the number of overtime hours worked.
        const overtimeHours = numWorkedHours - numStandardHours;
        
        // 3. Calculate the total pay for overtime hours.
        // CLT Art. 59 establishes that overtime hours must be paid with an additional percentage,
        // with a minimum of 50% over the normal hour's value.
        const overtimeMultiplier = 1 + (numOvertimePercentage / 100);
        const overtimePay = overtimeHours * hourlyWage * overtimeMultiplier;

        const calculationResult: OvertimeCalculation = {
            id: `ot-${Date.now()}`,
            salary: numSalary,
            standardHours: numStandardHours,
            workedHours: numWorkedHours,
            hourlyWage: parseFloat(hourlyWage.toFixed(2)),
            overtimeHours: overtimeHours,
            overtimePay: parseFloat(overtimePay.toFixed(2)),
            overtimePercentage: numOvertimePercentage,
        };

        setResult(calculationResult);
    };

    return (
        <Card title="Calcular Horas Extras">
            <div className="space-y-4">
                <InputGroup label="Salário Bruto Mensal (R$)" id="salary" type="number" value={salary} onChange={e => setSalary(e.target.value)} placeholder="Ex: 3000.00" error={errors.salary} />
                <InputGroup label="Horas Padrão no Mês" id="standardHours" type="number" value={standardHours} onChange={e => setStandardHours(e.target.value)} placeholder="Ex: 220" error={errors.standardHours} />
                <InputGroup label="Total de Horas Trabalhadas no Mês" id="workedHours" type="number" value={workedHours} onChange={e => setWorkedHours(e.target.value)} placeholder="Ex: 240" error={errors.workedHours} />
                <div>
                    <InputGroup label="Percentual de Acréscimo da Hora Extra (%)" id="overtimePercentage" type="number" value={overtimePercentage} onChange={e => setOvertimePercentage(e.target.value)} placeholder="Ex: 50" error={errors.overtimePercentage} />
                    <p className="text-xs text-gray-400 mt-2 px-1">
                        Conforme a CLT, o percentual padrão é de 50% para dias de semana e sábados, e 100% para domingos e feriados.
                    </p>
                </div>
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
                    <div className="space-y-2 text-sm md:text-base">
                        <p><strong>Valor da Hora Normal:</strong> {formatCurrency(result.hourlyWage)}</p>
                        <p><strong>Total de Horas Extras:</strong> {result.overtimeHours} horas</p>
                        <p className="text-lg font-bold text-green-400"><strong>Valor a Receber de Horas Extras:</strong> {formatCurrency(result.overtimePay)}</p>
                        <p className="text-xs text-gray-400 mt-2">*Cálculo baseado em um adicional de {result.overtimePercentage}% para horas extras.</p>
                    </div>
                    <Button onClick={() => onCalculate(result)} variant="primary" className="w-full mt-6">
                        Adicionar ao Relatório e Ver Resumo
                    </Button>
                </div>
            )}
        </Card>
    );
};

export default OvertimeCalculator;
