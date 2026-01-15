import React from 'react';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-center p-4">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Numera Calc</h1>
      </header>
      <main className="w-full max-w-md bg-white rounded-xl shadow-lg overflow-hidden">
        {children}
      </main>
      <footer className="mt-8 text-gray-500 text-sm">
        &copy; {new Date().getFullYear()} Sezzle Assessment
      </footer>
    </div>
  );
};
