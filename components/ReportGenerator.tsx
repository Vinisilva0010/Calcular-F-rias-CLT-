import React from 'react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { ReportData } from '../types';
import Card from './Card';
import Button from './Button';
import { DownloadIcon, BackIcon } from './Icons';
import { formatCurrency } from '../formatters';

interface ReportGeneratorProps {
    data: ReportData;
    onBack: () => void;
}

const ReportGenerator: React.FC<ReportGeneratorProps> = ({ data, onBack }) => {
    const downloadCsv = () => {
        const lines: string[] = [];
    
        // Helper to safely format a value for CSV, enclosing in quotes and escaping existing quotes.
        const toCsvField = (value: any): string => {
            const str = String(value ?? '');
            // If the string contains a comma, a quote, or a newline, enclose it in double quotes.
            if (str.includes(',') || str.includes('"') || str.includes('\n')) {
                // Escape existing double quotes by doubling them up.
                const escapedStr = str.replace(/"/g, '""');
                return `"${escapedStr}"`;
            }
            return str;
        };

        // Helper to prevent timezone issues with date strings
        const formatDate = (dateString: string) => {
            if (!dateString) return '';
            // Appending T00:00:00 ensures the date is parsed in the local timezone
            const date = new Date(`${dateString}T00:00:00`);
            return date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
        };
    
        if (data.vacation) {
            const v = data.vacation;
            lines.push('"Cálculo de Férias"');
            const headers = [
                'Data de Início', 'Data Final', 'Salário Bruto', 'Meses Trabalhados', 'Dias Vencidos',
                'Dias Proporcionais', 'Total Dias a Pagar', 'Valor Base Férias', 'Adicional 1/3',
                'Valor Dobrado', 'Total a Receber'
            ];
            const values = [
                toCsvField(formatDate(v.startDate)),
                toCsvField(formatDate(v.endDate)),
                toCsvField(v.salary.toFixed(2)),
                toCsvField(v.totalMonthsWorked),
                toCsvField(v.vestedDays.toFixed(2)),
                toCsvField(v.proportionalDays.toFixed(2)),
                toCsvField(v.totalDueDays.toFixed(2)),
                toCsvField(v.baseVacationPay.toFixed(2)),
                toCsvField(v.constitutionalBonus.toFixed(2)),
                toCsvField(v.doubledPayAmount.toFixed(2)),
                toCsvField(v.totalEarnings.toFixed(2))
            ].join(',');
            lines.push(headers.map(toCsvField).join(','));
            lines.push(values);
        }
    
        if (data.overtime) {
            if (lines.length > 0) {
                lines.push(''); // Add a blank line for separation
            }
            const o = data.overtime;
            lines.push('"Cálculo de Horas Extras"');
            const headers = [
                'Salário Bruto', 'Horas Padrão no Mês', 'Total de Horas Trabalhadas', 
                'Total de Horas Extras', 'Percentual de Acréscimo (%)', 'Valor a Receber'
            ];
            const values = [
                toCsvField(o.salary.toFixed(2)),
                toCsvField(o.standardHours),
                toCsvField(o.workedHours),
                toCsvField(o.overtimeHours),
                toCsvField(o.overtimePercentage),
                toCsvField(o.overtimePay.toFixed(2))
            ].join(',');
            lines.push(headers.map(toCsvField).join(','));
            lines.push(values);
        }
    
        const csvContent = "data:text/csv;charset=utf-8," + lines.join('\n');
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", "zanvexis_relatorio.csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const downloadPdf = () => {
        const input = document.getElementById('report-content');
        if (input) {
            html2canvas(input, { scale: 2 }).then((canvas) => {
                const imgData = canvas.toDataURL('image/png');
                const pdf = new jsPDF('p', 'mm', 'a4');
                const pdfWidth = pdf.internal.pageSize.getWidth();
                const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
                pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
                pdf.save("zanvexis_relatorio.pdf");
            });
        }
    };
    
    const hasData = data.vacation || data.overtime;

    return (
        <Card title="Relatório Resumo" className="max-w-4xl">
            <div id="report-content" className="p-6 bg-gray-900 rounded-lg">
                {!hasData && <p className="text-center text-gray-400">Nenhum cálculo foi adicionado ao relatório ainda. Volte e use uma das calculadoras.</p>}
                
                {data.vacation && (
                    <div className="mb-8">
                        <h3 className="text-xl font-bold text-purple-400 mb-4 border-b border-gray-700 pb-2">Cálculo de Férias</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-3 text-sm">
                           <p><strong>Período:</strong> {new Date(`${data.vacation.startDate}T00:00:00`).toLocaleDateString('pt-BR')} a {new Date(`${data.vacation.endDate}T00:00:00`).toLocaleDateString('pt-BR')}</p>
                           <p><strong>Salário Base:</strong> {formatCurrency(data.vacation.salary)}</p>
                           <p><strong>Meses Trabalhados:</strong> {data.vacation.totalMonthsWorked}</p>
                           <p><strong>Dias Vencidos:</strong> {data.vacation.vestedDays.toFixed(2)}</p>
                           <p><strong>Dias Proporcionais:</strong> {data.vacation.proportionalDays.toFixed(2)}</p>
                           <p><strong>Total de Dias a Pagar:</strong> {data.vacation.totalDueDays.toFixed(2)}</p>
                           <p><strong>Valor Base Férias:</strong> {formatCurrency(data.vacation.baseVacationPay)}</p>
                           <p><strong>Adicional 1/3:</strong> {formatCurrency(data.vacation.constitutionalBonus)}</p>
                           {data.vacation.isDoubled && (
                                <p className="text-red-400 font-semibold"><strong>Pagamento em Dobro:</strong> {formatCurrency(data.vacation.doubledPayAmount)}</p>
                           )}
                           <p className="text-lg font-semibold text-green-400 md:col-span-2 mt-2"><strong>Total Férias a Receber:</strong> {formatCurrency(data.vacation.totalEarnings)}</p>
                        </div>
                    </div>
                )}
                
                {data.overtime && (
                     <div className="mb-6">
                        <h3 className="text-xl font-bold text-purple-400 mb-4 border-b border-gray-700 pb-2">Cálculo de Horas Extras</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-3 text-sm">
                           <p><strong>Salário Base:</strong> {formatCurrency(data.overtime.salary)}</p>
                           <p><strong>Valor da Hora:</strong> {formatCurrency(data.overtime.hourlyWage)}</p>
                           <p><strong>Horas Padrão:</strong> {data.overtime.standardHours}h</p>
                           <p><strong>Horas Trabalhadas:</strong> {data.overtime.workedHours}h</p>
                           <p><strong>Total Horas Extras:</strong> {data.overtime.overtimeHours}h</p>
                           <p><strong>Acréscimo de HE:</strong> {data.overtime.overtimePercentage}%</p>
                           <p className="text-lg font-semibold text-green-400 md:col-span-2 mt-2"><strong>Total Horas Extras a Receber:</strong> {formatCurrency(data.overtime.overtimePay)}</p>
                        </div>
                    </div>
                )}
            </div>

            <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
                 <Button onClick={onBack} variant="secondary">
                     <BackIcon /> Voltar ao Início
                </Button>
                {hasData && (
                    <>
                        <Button onClick={downloadCsv} variant="outline">
                            <DownloadIcon /> Baixar CSV
                        </Button>
                        <Button onClick={downloadPdf} variant="outline">
                            <DownloadIcon /> Baixar PDF
                        </Button>
                    </>
                )}
            </div>
        </Card>
    );
};

export default ReportGenerator;
