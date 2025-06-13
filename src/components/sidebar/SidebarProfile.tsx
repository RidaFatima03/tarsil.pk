import React from 'react';
import { Box, Button } from '@mui/material';

const SidebarProfile = () => {
  return (
    <Box
      sx={{
        backgroundColor: '#e3f2fd', // light blue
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
      {/* Avatar and name */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          width: '100%',
        }}
      >
        <Box
          sx={{
            width: 40,
            height: 40,
            borderRadius: '50%',
            backgroundColor: '#ccc',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 600,
            color: 'white',
          }}
        >
          U
        </Box>
        <Box
          sx={{
            fontWeight: 600,
            fontSize: '1rem',
            color: 'black',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          BusinessName
        </Box>
      </Box>

      {/* Logout Button */}
      <Button
        variant="contained"
        color="primary"
        fullWidth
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
