import React from "react";
import { Box, Typography, Stack, IconButton, Divider } from "@mui/material";
import { plus } from "@/theme/theme";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import FacebookIcon from "@mui/icons-material/Facebook";
import LinkedInIcon from "@mui/icons-material/LinkedIn";
import XIcon from "@mui/icons-material/X";
import YouTubeIcon from "@mui/icons-material/YouTube";

const ContactUs = () => {
    return (
        <Box
            sx={{
                pt: { xs: 0, sm: 1.5 },
                pb: { xs: 0, sm: 1.5 },
                px: { xs: 0, sm: 2 },
                borderRadius: { xs: 0, sm: 2 },
                textAlign: "center",
            }}
        >
            <Box
                display="flex"
                alignItems="center"
                justifyContent="center"
                mb={1}
            >
                <Divider sx={{ flexGrow: 1, borderColor: "white" }} />
                <Typography
                    variant="h6"
                    color="white"
                    sx={{
                        fontWeight: "bold",
                        fontSize: "1.3rem",
                        mx: 2,
                        fontFamily: plus.style.fontFamily,
                    }}
                >
                    Contact Us
                </Typography>
                <Divider sx={{ flexGrow: 1, borderColor: "white" }} />
            </Box>
            <Typography
                variant="body1"
                color="white"
                sx={{
                    fontWeight: "bold",
                    fontSize: "1.1rem",
                    fontFamily: plus.style.fontFamily,
                }}
            >
                Phone: +92 30 11129555
            </Typography>
            <Typography
                variant="body1"
                color="white"
                sx={{
                    fontWeight: "bold",
                    fontSize: "1.1rem",
                    fontFamily: plus.style.fontFamily,
                    mb: 1,
                }}
            >
                Email: cs@tarsil.pk
            </Typography>

            <Stack
                direction="row"
                justifyContent="center"
                spacing={1}
                sx={{ mb: 0 }}
            >
                <IconButton
                    href="https://api.whatsapp.com/send?phone=923011129555"
                    target="_blank"
                    rel="noopener noreferrer"
                    sx={{ color: "white" }}
                >
                    <WhatsAppIcon fontSize="large" />
                </IconButton>
                <IconButton
                    href="https://www.facebook.com/tarsilofficial/"
                    target="_blank"
                    rel="noopener noreferrer"
                    sx={{ color: "white" }}
                >
                    <FacebookIcon fontSize="large" />
                </IconButton>

                <IconButton
                    href="https://www.youtube.com/@tarsil"
                    target="_blank"
                    rel="noopener noreferrer"
                    sx={{ color: "white" }}
                >
                    <YouTubeIcon fontSize="large" />
                </IconButton>

                <IconButton
                    href="https://www.linkedin.com/company/tarsil"
                    target="_blank"
                    rel="noopener noreferrer"
                    sx={{ color: "white" }}
                >
                    <LinkedInIcon fontSize="large" />
                </IconButton>

                <IconButton
                    href="https://x.com/TarsilOfficial"
                    target="_blank"
                    rel="noopener noreferrer"
                    sx={{ color: "white" }}
                >
                    <XIcon fontSize="large" />
                </IconButton>
            </Stack>
        </Box>
    );
};

export default ContactUs;
