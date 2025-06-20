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
    Tooltip,
    Box,
    Popover,
} from "@mui/material";
import Link from "next/link";
import {
    IconPoint,
    IconChevronDown,
    IconChevronUp,
    IconChevronRight,
} from "@tabler/icons-react";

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

const NavItem = ({
    item,
    level = 1,
    pathDirect,
    onClick,
    hideMenu = false,
}: ItemType) => {
    const [open, setOpen] = useState(false);
    const [popoverAnchor, setPopoverAnchor] = useState<HTMLElement | null>(
        null,
    );
    const hasPages = Boolean(item.pages && item.pages.length > 0);
    const hasHref = Boolean(item.href);

    const ListItemStyled = styled(ListItem)<{ selected?: boolean }>(
        ({ theme }) => ({
            padding: 0,
            ".MuiButtonBase-root": {
                whiteSpace: "nowrap",
                marginBottom: "2px",
                padding: "8px 10px",
                borderRadius: "8px",
                color: theme.palette.primary.main,
                display: "flex",
                alignItems: "center",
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
        if (hideMenu && hasPages) {
            const rect = event.currentTarget.getBoundingClientRect();

            const virtualElement = {
                getBoundingClientRect: () => ({
                    width: 0,
                    height: 0,
                    top: rect.top,
                    bottom: rect.bottom,
                    left: rect.left,
                    right: rect.right,
                    x: rect.right,
                    y: rect.top,
                    toJSON: () => {},
                }),
                nodeType: 1,
            };

            setPopoverAnchor(virtualElement as unknown as HTMLElement);
        } else if (hasPages) {
            setOpen(!open);
        } else if (onClick) {
            onClick(event);
        }
    };

    const IconComponent = item.icon || IconPoint;
    const iconElement = <IconComponent size={24} />;

    const renderButtonContent = (
        <>
            <ListItemIcon
                sx={{
                    minWidth: hideMenu ? "auto" : "36px",
                    color: "inherit",
                    justifyContent: "center",
                    display: "flex",
                    alignItems: "center",
                    height: 40,
                    width: hideMenu ? "24px" : "auto",
                }}
            >
                {iconElement}
            </ListItemIcon>

            {!hideMenu && (
                <ListItemText
                    primaryTypographyProps={{
                        fontWeight: 600,
                        fontSize: "0.95rem",
                    }}
                >
                    {item.title}
                </ListItemText>
            )}

            {hasPages && !hideMenu && (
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
            )}

            {hasPages && hideMenu && (
                <Box
                    sx={{
                        ml: "auto",
                        pr: 0,
                        display: "flex",
                        alignItems: "flex-start",
                        pt: "2px",
                    }}
                >
                    <IconChevronRight size={16} />
                </Box>
            )}
        </>
    );

    const listItemButton = (
        <ListItemButton
            component={hasHref && !hasPages ? Link : "div"}
            href={hasHref && !hasPages ? item.href! : undefined}
            disabled={item.disabled}
            selected={pathDirect === item.href && !hasPages}
            target={item.external ? "_blank" : undefined}
            onClick={handleClick}
            sx={{
                justifyContent: hideMenu ? "center" : "flex-start",
                px: hideMenu ? 1 : 2,
                minHeight: 48,
                display: "flex",
                alignItems: "center",
            }}
        >
            {renderButtonContent}
        </ListItemButton>
    );

    return (
        <>
            <List component="div" disablePadding key={item.id}>
                <ListItemStyled>
                    {hideMenu ? (
                        <Tooltip title={item.title} placement="right" arrow>
                            <Box>{listItemButton}</Box>
                        </Tooltip>
                    ) : (
                        listItemButton
                    )}
                </ListItemStyled>
            </List>

            {!hideMenu && hasPages && (
                <Collapse in={open} timeout="auto" unmountOnExit>
                    <List component="div" disablePadding>
                        {item.pages!.map((page, index) => (
                            <NavItem
                                key={page.id || index}
                                item={page}
                                level={level + 1}
                                pathDirect={pathDirect}
                                onClick={onClick}
                                hideMenu={hideMenu}
                            />
                        ))}
                    </List>
                </Collapse>
            )}

            {/* Popover for icon-only mode */}
            {hideMenu && hasPages && (
                <Popover
                    open={Boolean(popoverAnchor)}
                    anchorEl={popoverAnchor}
                    onClose={() => setPopoverAnchor(null)}
                    anchorOrigin={{
                        vertical: "top",
                        horizontal: "right",
                    }}
                    transformOrigin={{
                        vertical: "top",
                        horizontal: "left",
                    }}
                    PaperProps={{
                        sx: {
                            borderRadius: 2,
                            minWidth: 160,
                            maxHeight: "60vh",
                            overflowY: "auto",
                            boxShadow: 3,
                            ml: 7,
                        },
                    }}
                    disablePortal
                >
                    <List disablePadding>
                        {item.pages?.map((subItem) => (
                            <ListItemButton
                                key={subItem.id}
                                component={Link}
                                href={subItem.href ?? "#"}
                                sx={{ px: 2, py: 1 }}
                                onClick={(e) => {
                                    if (subItem.onClick) subItem.onClick(e);
                                    setPopoverAnchor(null);
                                }}
                            >
                                <ListItemText
                                    primary={subItem.title}
                                    primaryTypographyProps={{
                                        fontSize: "0.9rem",
                                    }}
                                />
                            </ListItemButton>
                        ))}
                    </List>
                </Popover>
            )}
        </>
    );
};

export default NavItem;
