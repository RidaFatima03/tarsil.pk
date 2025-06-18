"use client";

import { Box, Button } from "@mui/material";
import { useRouter } from "next/navigation";

const SignupLink = () => {
    const router = useRouter();

    const handleSignupRedirect = () => {
        router.push("/signup");
    };

    return (
        <Box display="flex" width="100%" my={2}>
            <Button
                variant="contained"
                disabled
                sx={{
                    fontWeight: "bold",
                    flex: 1,
                    borderTopRightRadius: 0,
                    borderBottomRightRadius: 0,
                }}
            >
                Login
            </Button>
            <Button
                variant="contained"
                color="primary"
                onClick={handleSignupRedirect}
                sx={{
                    color: "text.secondary",
                    fontWeight: "bold",
                    flex: 1,
                    borderTopLeftRadius: 0,
                    borderBottomLeftRadius: 0,
                }}
            >
                Signup
            </Button>
        </Box>
    );
};

export default SignupLink;
