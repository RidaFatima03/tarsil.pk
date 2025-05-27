"use client";

import React, { useState } from "react";
import { ListItemIcon, ListItem, List, styled, ListItemText, useTheme, ListItemButton, Collapse } from "@mui/material";
import Link from "next/link";
import { IconChevronDown, IconChevronUp } from "@tabler/icons-react";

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

    const theme = useTheme();

    const hasPages = Boolean(item.pages);

    const ListItemStyled = styled(ListItem)(() => ({
        padding: 0,
        ".MuiButtonBase-root": {
            whiteSpace: "nowrap",
            marginBotton: "2px",
            padding: "8px 10px",
            borderRadius: "8px",
            backgroundColor: level > 1 ? "transparent !important" : "inherit",
            color: theme.palette.text.primary,
            paddingLeft: "10px",
            "&:hover": {
                backgroundColor: theme.palette.primary.light,
                color: theme.palette.primary.main
            },
            "&.Mui-selected": {
                color: "white",
                backgroundColor: theme.palette.primary.main,
                "&:hover":  {
                    backgroundColor: theme.palette.primary.main,
                    color: "white",
                },
            },
        },
    }));

    const handleClick = (event: React.MouseEvent<HTMLElement>) => {
        if (hasPages) {
            setOpen(!open);
        }
        else {
            if (onClick) {
                onClick(event);
            }
        }
    }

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
                    <ListItemText>
                        <>{item.title}</>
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
                            { open ? <IconChevronUp/> : <IconChevronDown/> }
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