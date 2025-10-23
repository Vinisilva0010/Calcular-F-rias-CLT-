import React, { useState } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import VacationCalculator from './components/VacationCalculator';
import OvertimeCalculator from './components/OvertimeCalculator';
import ReportGenerator from './components/ReportGenerator';
import { VacationCalculation, OvertimeCalculation, ReportData } from './types';
import { BeachIcon, ClockIcon, DocumentReportIcon } from './components/Icons';

type View = 'home' | 'vacation' | 'overtime' | 'report';

// Home Page Component
interface HomePageProps {
  onNavigate: (view: View) => void;
}

const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => (
    <div className="text-center">
        <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-4">
            Bem-vindo à <span className="text-purple-400">Calculadora Zanvexis</span>
        </h1>
        <p className="text-lg md:text-xl text-gray-300 max-w-3xl mx-auto mb-12">
            Calcule suas férias, horas extras e gere relatórios de forma simples, rápida e intuitiva.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div
                onClick={() => onNavigate('vacation')}
                className="bg-gray-800/50 backdrop-blur-lg p-8 rounded-xl border border-gray-700 hover:border-purple-500 cursor-pointer transition-all duration-300 transform hover:-translate-y-2"
            >
                <BeachIcon />
                <h3 className="text-2xl font-bold text-white mb-2">Calcular Férias</h3>
                <p className="text-gray-400">Estime valores de férias proporcionais e vencidas.</p>
            </div>
            <div
                onClick={() => onNavigate('overtime')}
                className="bg-gray-800/50 backdrop-blur-lg p-8 rounded-xl border border-gray-700 hover:border-purple-500 cursor-pointer transition-all duration-300 transform hover:-translate-y-2"
            >
                <ClockIcon />
                <h3 className="text-2xl font-bold text-white mb-2">Calcular Horas Extras</h3>
                <p className="text-gray-400">Veja o valor a receber por horas trabalhadas a mais.</p>
            </div>
            <div
                onClick={() => onNavigate('report')}
                className="bg-gray-800/50 backdrop-blur-lg p-8 rounded-xl border border-gray-700 hover:border-purple-500 cursor-pointer transition-all duration-300 transform hover:-translate-y-2"
            >
                <DocumentReportIcon />
                <h3 className="text-2xl font-bold text-white mb-2">Gerar Relatório</h3>
                <p className="text-gray-400">Visualize e baixe um resumo dos seus cálculos.</p>
            </div>
        </div>
    </div>
);


const App: React.FC = () => {
  const [view, setView] = useState<View>('home');
  const [reportData, setReportData] = useState<ReportData>({});

  // Handler to update vacation data and switch to report view
  const handleVacationCalculated = (data: VacationCalculation) => {
    setReportData(prev => ({ ...prev, vacation: data }));
    setView('report');
  };

  // Handler to update overtime data and switch to report view
  const handleOvertimeCalculated = (data: OvertimeCalculation) => {
    setReportData(prev => ({ ...prev, overtime: data }));
    setView('report');
  };
  
  // Renders the current view based on the state
  const renderView = () => {
    switch(view) {
      case 'vacation':
        return <VacationCalculator onCalculate={handleVacationCalculated} onBack={() => setView('home')} />;
      case 'overtime':
        return <OvertimeCalculator onCalculate={handleOvertimeCalculated} onBack={() => setView('home')} />;
      case 'report':
        return <ReportGenerator data={reportData} onBack={() => setView('home')} />;
      case 'home':
      default:
        return <HomePage onNavigate={setView} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-900 bg-grid-gray-700/[0.2]">
      <Header />
      <main className="flex-grow container mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-20">
        <div className="w-full">
            {renderView()}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default App;
