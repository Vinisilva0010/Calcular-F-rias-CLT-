import React from 'react';
import { ZanvexisLogo } from '../constants';

const Header: React.FC = () => {
  return (
    <header className="bg-gray-900/80 backdrop-blur-sm shadow-lg sticky top-0 z-50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <ZanvexisLogo />
          <h1 className="text-xl md:text-2xl font-bold text-gray-100 tracking-tight">
            Zanvexis <span className="text-purple-400">Calculadora</span>
          </h1>
        </div>
      </div>
    </header>
  );
};

export default Header;
