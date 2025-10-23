/**
 * Formats a number into a Brazilian currency string (BRL).
 * @param value The number to format.
 * @returns A string formatted as R$ 0,00.
 */
export const formatCurrency = (value: number): string => {
    if (isNaN(value)) {
        return (0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    }
    return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
};