import { filterUserRights } from "./rights";
import {
    menuConfig,
    menuGroups,
    type MenuItemConfig,
} from "./menu-config";
import { Rights } from "@/types/rights";

export interface MenuItem {
    navlabel?: boolean;
    id: string;
    title: string;
    href?: string;
    pages?: MenuItem[];
    icon?: string;
    external?: boolean;
}

function hasAnyRight(
    userRights: Set<Rights>,
    requiredRights: Rights[],
): boolean {
    if (requiredRights.length === 0) return true;
    return requiredRights.some((right) => userRights.has(right));
}

function getAllNeededRights(): Rights[] {
    const rights = new Set<Rights>();

    function collectRights(items: MenuItemConfig[]) {
        items.forEach((item) => {
            item.requiredRights.forEach((right) => rights.add(right));
            if (item.subItems) {
                collectRights(item.subItems);
            }
        });
    }

    collectRights(menuConfig);
    return Array.from(rights);
}

function shouldShowMenuItem(
    item: MenuItemConfig,
    userRights: Set<Rights>,
): boolean {
    if (item.subItems && item.subItems.length > 0) {
        return item.subItems.some((subItem) =>
            hasAnyRight(userRights, subItem.requiredRights),
        );
    }
    return hasAnyRight(userRights, item.requiredRights);
}

function buildMenuItem(
    item: MenuItemConfig,
    userRights: Set<Rights>,
): MenuItem {
    const menuItem: MenuItem = {
        id: item.id,
        title: item.title,
        icon: item.icon,
        href: item.href,
        external: item.external,
    };

    if (item.subItems && item.subItems.length > 0) {
        const visibleSubItems = item.subItems
            .filter((subItem) =>
                hasAnyRight(userRights, subItem.requiredRights),
            )
            .map((subItem) => ({
                id: subItem.id,
                title: subItem.title,
                href: subItem.href,
                icon: undefined,
                external: subItem.external,
            }));
        if (visibleSubItems.length > 0) {
            menuItem.pages = visibleSubItems;
        }
    }

    return menuItem;
}

function buildMenuFromConfig(userRights: Set<Rights>): MenuItem[] {
    const menuItems: MenuItem[] = [];
    const groupsWithItems = new Set<string>();

    menuConfig.forEach((item) => {
        if (shouldShowMenuItem(item, userRights) && item.group) {
            groupsWithItems.add(item.group);
        }
    });

    menuGroups.forEach((group) => {
        if (groupsWithItems.has(group.id)) {
            menuItems.push({
                navlabel: true,
                id: `group-${group.id}`,
                title: group.title,
            });
            menuConfig.forEach((item) => {
                if (
                    item.group === group.id &&
                    shouldShowMenuItem(item, userRights)
                ) {
                    menuItems.push(buildMenuItem(item, userRights));
                }
            });
        }
    });

    return menuItems;
}

export async function buildMenu(sessionId: string): Promise<MenuItem[]> {
    if (!sessionId) return [];

    const allNeededRights = getAllNeededRights();

    const userRights = await filterUserRights(sessionId, allNeededRights);

    return buildMenuFromConfig(userRights);
}
