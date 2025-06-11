'use client';

import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import { Box } from '@mui/material';
import TarsilSidebar from './sidebar/TarsilSidebar';

interface LayoutProps {
    children: React.ReactNode;
    sessionId?: string;
}

const Layout: React.FC<LayoutProps> = ({ children, sessionId }) => {
    const pathname = usePathname();
    
    const [isSidebarOpen, setSidebarOpen] = useState(true);
    const [isHomePage, setIsHomePage] = useState(false);
  
    useEffect(() => {
        const homePath = pathname === '/' || pathname === '/home';
        setIsHomePage(homePath);
        if (!homePath) {
            setSidebarOpen(true);
        }
    }, [pathname]);
  
    const handleSidebarClose = () => {
        setSidebarOpen(false);
    };
  
    return (
        <Box sx={{ display: 'flex', minHeight: '100vh' }}>
            {!isHomePage && (
                <TarsilSidebar 
                    isSidebarOpen={isSidebarOpen} 
                    onSidebarClose={handleSidebarClose}
                    sessionId={sessionId}
                />
            )}
            <Box 
                component="main" 
                sx={{ 
                    flexGrow: 1, 
                    width: '100%',
                    p: 0,
                    display: 'flex',
                    flexDirection: 'column'
                }}
            >
                {children}
            </Box>
        </Box>
    );
};

export default Layout;