import React from "react";
import { Card, CardContent, Typography, Stack, Box } from "@mui/material";

type Props = {
    title?: string;
    subtitle?: string;
    action?: React.ReactNode;
    footer?: React.ReactNode;
    cardheading?: string | React.ReactNode;
    headtitle?: string | React.ReactNode;
    headsubtitle?: string | React.ReactNode;
    children?: React.ReactNode;
    middlecontent?: string | React.ReactNode;
};

const DashboardCard = ({
    title,
    subtitle,
    children,
    action,
    footer,
    cardheading,
    headtitle,
    headsubtitle,
    middlecontent,
}: Props) => {
    return (
        <Card
            sx={{
                display: "flex",
                flexDirection: "column",
                height: "100%",
                width: "100%",
                maxHeight: "100%",
                maxWidth: "100%",
            }}
            elevation={9}
            variant={undefined}
        >
            {cardheading ? (
                <CardContent>
                    <Typography variant="h5">{headtitle}</Typography>
                    <Typography variant="subtitle2">{headsubtitle}</Typography>
                </CardContent>
            ) : (
                <CardContent
                    sx={{
                        p: 2,
                        mb: 1,
                        flexGrow: 1,
                        display: "flex",
                        flexDirection: "column",
                        overflow: "hidden",
                    }}
                >
                    {title ? (
                        <Stack
                            direction="row"
                            spacing={2}
                            justifyContent="space-between"
                            alignItems="center"
                            mb={1}
                        >
                            <Box sx={{ flexGrow: 1 }}>
                                <Typography variant="h5">{title}</Typography>
                                {subtitle && (
                                    <Typography variant="subtitle2">
                                        {subtitle}
                                    </Typography>
                                )}
                            </Box>
                            <Box>{action}</Box>
                        </Stack>
                    ) : null}
                    <Box
                        sx={{
                            flexGrow: 1,
                            display: "flex",
                            flexDirection: "column",
                            overflowY: "auto",
                            overflowX: "auto",
                        }}
                    >
                        {children}
                    </Box>
                </CardContent>
            )}
            {middlecontent}
            {footer && <Box sx={{ mt: "auto" }}>{footer}</Box>}
        </Card>
    );
};

export default DashboardCard;
