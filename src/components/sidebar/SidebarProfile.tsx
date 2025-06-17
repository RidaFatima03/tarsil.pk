'use client';

import React, { useEffect, useState } from 'react';
import { Box, Button, Avatar } from '@mui/material';
import apiService from '@/lib/api-service';

interface UserResponse {
  name?: string;
  companyName?: string;
  businessName?: string;
}

const SidebarProfile = () => {
  const [profileData, setProfileData] = useState({
    name: '',
    businessName: '',
  });

  useEffect(() => {
    const fetchProfileData = async () => {
      console.log('Starting profile data fetch...');
      try {
        const userRes = await apiService.get<UserResponse | { data: UserResponse }>(
          '/person/get'
        );

        console.log('User Response:', userRes);

        const user: UserResponse = 'data' in userRes ? userRes.data : userRes;
        const name = user?.name || '[Unknown Name]';
        const businessName = user?.companyName || user?.businessName || '[Unknown Business]';

        setProfileData({ name, businessName });
      } catch (error) {
        console.error('Failed to fetch profile data:', error);
      }
    };

    fetchProfileData();
  }, []);

  const handleLogout = async () => {
    try {
      console.log('🚪 Initiating logout...');
      const res = await fetch('/api/person/logout', {
        method: 'POST',
      });

      const result = await res.json();

      if (!res.ok || !result.success) {
        console.error('Logout failed:', result.message);
        return;
      }

      localStorage.removeItem('authToken');

      window.location.href = '/';
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  return (
    <Box
      sx={{
        backgroundColor: '#e3f2fd',
        borderRadius: '12px',
        px: 2,
        py: 2,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 1.5,
        m: 2,
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          width: '100%',
        }}
      >
        <Avatar
          alt={profileData.name}
          sx={{
            width: 40,
            height: 40,
            backgroundColor: '#ccc',
            fontWeight: 600,
          }}
        >
          {profileData.name?.[0]?.toUpperCase() || 'U'}
        </Avatar>

        <Box>
          <Box
            sx={{
              fontWeight: 600,
              fontSize: '1rem',
              color: 'black',
              lineHeight: 1.2,
            }}
          >
            {profileData.name}
          </Box>
          <Box
            sx={{
              fontWeight: 400,
              fontSize: '0.85rem',
              color: 'rgba(0, 0, 0, 0.6)',
              mt: 0.5,
            }}
          >
            {profileData.businessName}
          </Box>
        </Box>
      </Box>

      <Button
        variant="contained"
        color="primary"
        fullWidth
        onClick={handleLogout}
        sx={{
          textTransform: 'none',
          fontWeight: 600,
          borderRadius: '20px',
          py: 1,
        }}
      >
        Logout
      </Button>
    </Box>
  );
};

export default SidebarProfile;
