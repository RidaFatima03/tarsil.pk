"use client";

import React, { useState } from "react";
import {
    ListItemIcon,
    ListItem,
    List,
    styled,
    ListItemText,
    ListItemButton,
    Collapse,
} from "@mui/material";
import Link from "next/link";
import {
    IconLayoutDashboard,
    IconMap2,
    IconBulb,
    IconReportAnalytics,
    IconReceipt2,
    IconAdjustments,
    IconPoint,
    IconChevronDown,
    IconChevronUp,
    IconSettings,
    IconFileText,
} from "@tabler/icons-react";

const iconMap: Record<string, React.ElementType> = {
    Dashboard: IconLayoutDashboard,
    Trackboard: IconMap2,
    Adjustment: IconAdjustments,
    Administration: IconSettings,
    Operations: IconFileText,
    Finances: IconReceipt2,
    Reports: IconReportAnalytics,
    "Training Videos": IconBulb,
};

type NavItem = {
    id?: string;
    navlabel?: boolean;
    subheader?: string;
    title?: string;
    icon?: React.ElementType;
    href?: string;
    onClick?: (event: React.MouseEvent<HTMLElement>) => void;
    pages?: NavItem[];
    disabled?: boolean;
    external?: boolean;
};

interface ItemType {
    item: NavItem;
    onClick: (event: React.MouseEvent<HTMLElement>) => void;
    hideMenu?: boolean;
    level?: number;
    pathDirect: string;
}

const NavItem = ({ item, level = 1, pathDirect, onClick }: ItemType) => {
    const [open, setOpen] = useState<boolean>(false);

    const hasPages = Boolean(item.pages);

    const ListItemStyled = styled(ListItem)<{ selected?: boolean }>(
        ({ theme }) => ({
            padding: 0,
            ".MuiButtonBase-root": {
                whiteSpace: "nowrap",
                marginBottom: "2px",
                padding: "8px 10px",
                borderRadius: "8px",
                paddingLeft: "10px",
                color: theme.palette.primary.main,
                "& svg": {
                    color: theme.palette.primary.main,
                },
                "&:hover": {
                    backgroundColor: theme.palette.primary.light,
                    color: theme.palette.primary.main,
                    "& svg": {
                        color: theme.palette.primary.main,
                    },
                },
                "&.Mui-selected": {
                    color: "#ffffff",
                    backgroundColor: theme.palette.primary.main,
                    "& svg": {
                        color: "#ffffff",
                    },
                    "&:hover": {
                        backgroundColor: theme.palette.primary.main,
                        color: "#ffffff",
                        "& svg": {
                            color: "#ffffff",
                        },
                    },
                },
            },
        }),
    );

    const handleClick = (event: React.MouseEvent<HTMLElement>) => {
        if (hasPages) {
            setOpen(!open);
        } else {
            if (onClick) {
                onClick(event);
            }
        }
    };

    return (
        <>
            <List component="div" disablePadding key={item.id}>
                <ListItemStyled>
                    <ListItemButton
                        component={hasPages ? "div" : Link}
                        href={!hasPages ? item.href : undefined}
                        disabled={item.disabled}
                        selected={pathDirect === item.href && !hasPages}
                        target={item.external ? "_blank" : ""}
                        onClick={handleClick}
                    >
                        <ListItemIcon
                            sx={{ minWidth: "36px", color: "inherit" }}
                        >
                            {React.createElement(
                                level > 1
                                    ? IconPoint
                                    : iconMap[item.title || ""] || IconPoint,
                                { size: 25 },
                            )}
                        </ListItemIcon>
                        <ListItemText
                            primaryTypographyProps={{
                                fontWeight: 600,
                                fontSize: "0.95rem",
                            }}
                        >
                            {item.title}
                        </ListItemText>
                        {hasPages ? (
                            <ListItemIcon
                                sx={{
                                    minWidth: "36px",
                                    p: "3px 0",
                                    color: "inherit",
                                    display: "flex",
                                    justifyContent: "flex-end",
                                }}
                            >
                                {open ? <IconChevronUp /> : <IconChevronDown />}
                            </ListItemIcon>
                        ) : null}
                    </ListItemButton>
                </ListItemStyled>
            </List>

            {item.pages && (
                <Collapse in={open} timeout="auto" unmountOnExit>
                    <List component="div" disablePadding>
                        {item.pages.map((page: NavItem, index: number) => (
                            <NavItem
                                key={index}
                                item={page}
                                level={level + 1}
                                pathDirect={pathDirect}
                                onClick={onClick}
                            />
                        ))}
                    </List>
                </Collapse>
            )}
        </>
    );
};

export default NavItem;
