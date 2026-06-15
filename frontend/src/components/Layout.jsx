import React from 'react';
import Sidebar from './Sidebar';
import Navbar from './Navbar';

const Layout = ({ children }) => {
  return (
    <div className="min-h-screen w-full bg-background transition-colors duration-200">
      {/* Permanent Sidebar (Left) */}
      <Sidebar />

      {/* Main Panel Content (Right) */}
      <div className="pl-64 flex flex-col min-h-screen">
        {/* Top Navbar */}
        <Navbar />

        {/* Dynamic Inner Page Component */}
        <main className="flex-1 p-8 overflow-y-auto max-w-7xl w-full mx-auto fade-in">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;
