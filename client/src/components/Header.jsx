import React from 'react';
import { useUser, UserButton } from '@clerk/clerk-react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { ModeToggle } from "@/components/mode-toggle";

const Header = ({ onToggleSidebar, sidebarOpen, onSidebarToggle }) => {
  const { user } = useUser();

  return (
    <div className="flex items-center justify-between px-3 py-2 sm:p-4 border-b border-gray-100 dark:border-gray-800 bg-white/80 dark:bg-gray-950/80 backdrop-blur-md relative z-50 h-14 sm:h-[72px]">
      <div className="flex items-center gap-3 sm:gap-4">
        {/* Mobile hamburger menu */}
        <Button
          variant="ghost"
          size="icon"
          onClick={onToggleSidebar}
          className="lg:hidden text-blue-600 dark:text-blue-600 hover:bg-blue-50 hover:text-blue-700 dark:hover:bg-blue-900/20 dark:hover:text-blue-300"
          aria-label="Toggle sidebar"
        >
          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </Button>

        {/* Desktop sidebar toggle */}
        <Button
          variant="ghost"
          size="icon"
          onClick={onSidebarToggle}
          className="hidden lg:flex text-blue-600 dark:text-blue-400 hover:bg-blue-50 hover:text-blue-700 dark:hover:bg-blue-900/20 dark:hover:text-blue-300"
          aria-label={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
        >
          {sidebarOpen ? <ChevronLeft className="h-5 w-5" /> : <ChevronRight className="h-5 w-5" />}
        </Button>

        <div className="flex items-center space-x-2">
          <img src="/AskIT.png" alt="AskIT Logo" className="h-6 w-6 sm:h-8 sm:w-8 rounded-lg object-contain" />
          <span className="text-lg sm:text-2xl font-extrabold tracking-tight bg-gradient-to-r from-blue-600 to-blue-400 bg-clip-text text-transparent">
            AskIT
          </span>
        </div>
      </div>
      <div className="flex items-center gap-2 sm:gap-4">
        {user?.publicMetadata?.role === 'admin' && (
          <Button variant="outline" size="sm" asChild className="px-2 sm:px-4 bg-white dark:bg-gray-900 text-blue-600 dark:text-blue-400 border-gray-200 dark:border-gray-800 hover:bg-blue-50 hover:text-blue-700 dark:hover:bg-blue-900/20 dark:hover:text-blue-300">
            <a href="/admin">
              <span className="hidden sm:inline">Admin Portal</span>
              <span className="sm:hidden">Admin</span>
            </a>
          </Button>
        )}
        <ModeToggle />
        <UserButton
          afterSignOutUrl="/"
          appearance={{
            elements: {
              avatarBox: "w-6 h-6 sm:w-8 sm:h-8"
            }
          }}
        />
      </div>
    </div>
  );
};

export default Header;