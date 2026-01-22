import React from 'react';
import { Link } from 'react-router-dom';
import AdminUpload from './AdminUpload';
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

const AdminPortal = () => (
  <div className="relative bg-white dark:bg-gray-950 min-h-screen">
    <div className="fixed top-0 left-0 w-full z-10 bg-white/80 dark:bg-gray-950/80 backdrop-blur-md border-b border-gray-100 dark:border-gray-800 flex items-center justify-between px-4 py-4">
      <h2 className="text-xl sm:text-3xl font-extrabold tracking-tight bg-gradient-to-r from-blue-600 to-blue-400 bg-clip-text text-transparent">Admin Portal</h2>
      <Button variant="outline" asChild className="bg-white dark:bg-gray-900 hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-900/20 dark:hover:text-blue-400 border-gray-200 dark:border-gray-800 px-3 sm:px-4">
        <Link to="/chat" className="flex items-center gap-1.5 sm:gap-2">
          <ArrowLeft className="h-4 w-4" />
          <span className="inline">Chat</span>
        </Link>
      </Button>
    </div>
    <div className="flex justify-center pt-24 px-4">
      <AdminUpload />
    </div>
  </div>
);

export default AdminPortal; 