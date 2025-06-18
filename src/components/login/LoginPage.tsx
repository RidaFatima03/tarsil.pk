"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
    Box,
    Typography,
    Divider,
    Container,
    TextField,
    Button,
} from "@mui/material";
import Link from "next/link";
import PageContainer from "@/components/PageContainer";
import ContactUs from "@/components/login/ContactUs";
import Image from "next/image";

const LoginPage = () => {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const router = useRouter();

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError("");
        setIsLoading(true);

        try {
            const response = await fetch("/api/person/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ username, password }),
            });

            const data = await response.json();
            if (!response.ok) throw new Error(data.message || "Login failed");

            router.push("/dashboard");
        } catch (err: unknown) {
            if (err instanceof Error) {
                setError(err.message);
            } else {
                setError("Invalid credentials. Please try again.");
            }
        }
    };

    return (
        <PageContainer
            title="Tarsil - Login"
            description="Login page for the Tarsil cloud app"
        >
            <Box
                component="main"
                sx={{
                    display: "flex",
                    flexDirection: { xs: "column", md: "row" },
                    height: { xs: "auto", md: "100vh" },
                    overflowX: "hidden",
                }}
            >
                {/* LEFT PANEL */}
                <Box
                    sx={{
                        backgroundImage: "url('/blue-pattern-bg.png')",
                        backgroundSize: "cover",
                        backgroundRepeat: "no-repeat",
                        backgroundPosition: "center",

                        width: { xs: "100vw", md: "65%" },
                        display: "flex",
                        flexDirection: "column",
                        position: "relative",
                    }}
                >
                    <Box
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            px: 1.5,
                            py: 0.8,
                            mt: { xs: 0, md: 2 },
                            ml: { xs: 0, md: 2 },
                            backgroundColor: { xs: "#007bff", md: "white" },
                            borderRadius: { xs: 0, md: 1 },
                            justifyContent: { xs: "center", md: "flex-start" },
                            width: {
                                xs: "100%",
                                md: "fit-content",
                            },
                            boxShadow: {
                                xs: "none",
                                md: "0 2px 6px rgba(0,0,0,0.1)",
                            },
                        }}
                    >
                        <Image
                            src="/tarsil-icon.ico"
                            alt="Tarsil.pk Icon"
                            width={50}
                            height={50}
                            style={{ marginRight: "10px" }}
                        />
                        <Typography
                            variant="h5"
                            sx={{
                                fontWeight: "bold",
                                color: { xs: "white", md: "#007bff" },
                                fontSize: { xs: "1.5rem", md: "2rem" },
                            }}
                        >
                            Tarsil.pk
                        </Typography>
                    </Box>

                    <Box
                        sx={{
                            display: { xs: "none", md: "flex" },
                            justifyContent: "center",
                            position: "absolute",
                            bottom: 16,
                            width: "100%",
                        }}
                    >
                        <ContactUs />
                    </Box>

                    <Box
                        sx={{
                            display: { xs: "none", md: "block" },
                            position: "absolute",
                            bottom: 16,
                            left: 16,
                            zIndex: 10,
                        }}
                    >
                        <a
                            href="https://play.google.com/store/apps/details?id=com.binyte.tarsilfieldapp&hl=en"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            <Image
                                src="/google-play-badge.png"
                                alt="Get it on Google Play"
                                width={150}
                                height={50}
                                style={{ objectFit: "contain" }}
                            />
                        </a>
                    </Box>
                </Box>

                {/* RIGHT PANEL */}
                <Box
                    sx={{
                        backgroundColor: "secondary.light",
                        boxShadow: 10,
                        width: { xs: "100vw", md: "42%" },
                        display: "flex",
                        flexDirection: "column",
                        overflow: "hidden",
                    }}
                >
                    <Box
                        sx={{
                            flex: 1,
                            display: {
                                xs: "block",
                                md: "flex",
                            },
                            alignItems: {
                                md: "center",
                            },
                            justifyContent: {
                                md: "center",
                            },
                            height: "100%",
                            overflowY: "auto",
                        }}
                    >
                        <Container
                            maxWidth="sm"
                            sx={{
                                textAlign: "center",
                                display: "flex",
                                flexDirection: "column",
                                flex: 1,
                                gap: 2,
                                pt: 2,
                                pb: 0,
                            }}
                        >
                            <Typography
                                variant="h3"
                                fontWeight="bold"
                                sx={{
                                    fontSize: { xs: "0rem", sm: "2.25rem" },
                                    mt: { xs: 0, sm: 2 },
                                    mb: { xs: -5, sm: 3 },
                                }}
                            >
                                Welcome to Tarsil
                            </Typography>

                            <Box
                                sx={{
                                    display: "flex",
                                    justifyContent: "center",
                                    mb: 2,
                                    gap: 2,
                                    mt: 2,
                                }}
                            >
                                <Button
                                    variant="contained"
                                    sx={{
                                        backgroundColor: "#007bff",
                                        color: "white",
                                        flex: 1,
                                        fontWeight: "bold",
                                        fontSize: "1rem",
                                        px: 3,
                                        py: 1,
                                        borderRadius: 0,
                                    }}
                                >
                                    Login
                                </Button>
                                <Button
                                    variant="outlined"
                                    sx={{
                                        borderColor: "#ccc",
                                        color: "#007bff",
                                        flex: 1,
                                        fontWeight: "bold",
                                        fontSize: "1rem",
                                        px: 3,
                                        py: 1,
                                        borderRadius: 0,
                                    }}
                                >
                                    Signup
                                </Button>
                            </Box>

                            <Button
                                variant="outlined"
                                color="primary"
                                size="large"
                                fullWidth
                                startIcon={
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        width="36px"
                                        height="36px"
                                        viewBox="0 0 48 48"
                                    >
                                        <path
                                            fill="#ffc107"
                                            d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4C12.955 4 4 12.955 4 24s8.955 20 20 20s20-8.955 20-20c0-1.341-.138-2.65-.389-3.917"
                                        />
                                        <path
                                            fill="#ff3d00"
                                            d="m6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4C16.318 4 9.656 8.337 6.306 14.691"
                                        />
                                        <path
                                            fill="#4caf50"
                                            d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238A11.9 11.9 0 0 1 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44"
                                        />
                                        <path
                                            fill="#1976d2"
                                            d="M43.611 20.083H42V20H24v8h11.303a12.04 12.04 0 0 1-4.087 5.571l.003-.002l6.19 5.238C36.971 39.205 44 34 44 24c0-1.341-.138-2.65-.389-3.917"
                                        />
                                    </svg>
                                }
                                sx={{
                                    fontWeight: "bold",
                                    borderRadius: "8px",
                                    py: 0,
                                    height: "7vh",
                                    minHeight: "44px",
                                    fontSize: "1rem",
                                    textTransform: "none",
                                    ".MuiButton-startIcon": {
                                        margin: 1,
                                    },
                                }}
                                onClick={() => {
                                    alert("Google Login coming soon...");
                                }}
                            >
                                <Typography
                                    sx={{
                                        fontSize: "1.1rem",
                                        fontWeight: "bold",
                                    }}
                                >
                                    Login with Google
                                </Typography>
                            </Button>

                            <Box
                                sx={{
                                    display: "flex",
                                    alignItems: "center",
                                    mb: 1.5,
                                    mt: 1,
                                }}
                            >
                                <Divider
                                    sx={{
                                        flexGrow: 1,
                                        borderColor: "#000",
                                        borderBottomWidth: 2,
                                    }}
                                />
                                <Typography
                                    variant="body1"
                                    sx={{
                                        mx: 2,
                                        fontWeight: "bold",
                                        fontSize: "1.1rem",
                                        color: "#000",
                                    }}
                                >
                                    or login with
                                </Typography>
                                <Divider
                                    sx={{
                                        flexGrow: 1,
                                        borderColor: "#000",
                                        borderBottomWidth: 2,
                                    }}
                                />
                            </Box>

                            <form onSubmit={handleSubmit}>
                                <TextField
                                    fullWidth
                                    placeholder="Username / Email / Phone No."
                                    variant="outlined"
                                    margin="none"
                                    value={username}
                                    onChange={(e) =>
                                        setUsername(e.target.value)
                                    }
                                    sx={{
                                        mb: 1,
                                        "& .MuiInputBase-root": {
                                            height: { xs: "7vh", sm: 48 },
                                        },
                                        input: {
                                            fontSize: "1rem",
                                            fontWeight: 500,
                                            padding: "0 14px",
                                        },
                                        py: { xs: 0.5, sm: 1 },
                                    }}
                                />

                                <TextField
                                    fullWidth
                                    placeholder="Password"
                                    type="password"
                                    variant="outlined"
                                    margin="none"
                                    value={password}
                                    onChange={(e) =>
                                        setPassword(e.target.value)
                                    }
                                    sx={{
                                        mb: 1,
                                        "& .MuiInputBase-root": {
                                            height: { xs: "7vh", sm: 48 },
                                        },
                                        input: {
                                            fontSize: "1rem",
                                            fontWeight: 500,
                                            padding: "0 14px",
                                        },
                                        py: { xs: 0.5, sm: 1 },
                                    }}
                                />

                                <Box
                                    sx={{
                                        display: "flex",
                                        justifyContent: "flex-end",
                                        mt: 1,
                                        mb: 2,
                                    }}
                                >
                                    <Link href="#" passHref>
                                        <Typography
                                            variant="body2"
                                            sx={{
                                                color: "#007bff",
                                                textDecoration: "none",
                                                fontSize: "0.95rem",
                                            }}
                                        >
                                            Forgot Password?
                                        </Typography>
                                    </Link>
                                </Box>

                                {error && (
                                    <Typography
                                        variant="body2"
                                        color="error"
                                        mb={2}
                                    >
                                        {error}
                                    </Typography>
                                )}

                                <Button
                                    type="submit"
                                    fullWidth
                                    variant="contained"
                                    color="primary"
                                    sx={{
                                        height: "7vh",
                                        minHeight: "44px",
                                        mt: 1,
                                        fontSize: "1rem",
                                        fontWeight: "bold",
                                    }}
                                    disabled={isLoading}
                                >
                                    {isLoading ? "Signing in..." : "Login"}
                                </Button>
                            </form>

                            <Typography
                                variant="body2"
                                align="center"
                                mt={0}
                                sx={{ fontSize: "0.9rem" }}
                            >
                                By clicking Login, I accept the{" "}
                                <Link
                                    href="https://tarsil.pk/terms-and-conditions/"
                                    target="_blank"
                                >
                                    Terms of Use
                                </Link>
                                .
                            </Typography>

                            <Typography
                                variant="body2"
                                align="center"
                                mt={-1}
                                mb={2}
                                sx={{ fontSize: "0.95rem" }}
                            >
                                New to Tarsil?{" "}
                                <Link href="/signup" passHref>
                                    <Typography
                                        component="span"
                                        sx={{
                                            color: "primary.main",
                                            fontWeight: "bold",
                                        }}
                                    >
                                        Create an Account.
                                    </Typography>
                                </Link>
                            </Typography>
                        </Container>
                    </Box>
                    <Box
                        sx={{
                            display: { xs: "flex", md: "none" },
                            backgroundImage: "url('/blue-pattern-bg.png')",
                            backgroundSize: "cover",
                            backgroundRepeat: "no-repeat",
                            backgroundPosition: "center",
                            justifyContent: "center",
                            alignItems: "center",
                            height: 200,
                            flexShrink: 0,
                            width: "100%",
                        }}
                    >
                        <ContactUs />
                    </Box>
                </Box>
            </Box>
        </PageContainer>
    );
};

export default LoginPage;
