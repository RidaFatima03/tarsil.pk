// components/items/steps/CompositionStep.tsx
"use client";

import React, { useState, useEffect } from "react";
import {
    Box,
    FormControl,
    InputLabel,
    Select,
    SelectChangeEvent,
    MenuItem,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    IconButton,
    TextField,
    Checkbox,
    Alert,
    CircularProgress,
} from "@mui/material";
import { Delete } from "@mui/icons-material";
import { Rights } from "@/types/rights";
import { ItemFormData, ItemDetail, ItemType } from "../AddItemModal";
import apiService from "@/lib/api-service";

interface AvailableItem {
    itemId: number;
    itemName: string;
    nonDisposable?: boolean;
}

interface CompositionStepProps {
    formData: ItemFormData;
    onUpdate: (updates: Partial<ItemFormData>) => void;
    rights: Set<Rights>;
    errors?: Record<string, string>;
}

interface StockableItemsData {
    itemId: number;
    itemName: string;
    nonDisposableItemName: string;
    nonDisposable: boolean;
    price: number | null;
    purchasePrice: number | null;
    itemCategoryId: null;
    itemTypeId: number;
    priceIncludesGST: boolean;
    discountPercentage: number;
    gstPercentage: number;
    nonDisposableReceived: boolean;
    isDefault: boolean;
    imageURL: string | null;
    isFeatured: boolean;
}

interface ApiResponse {
    status: string;
    statusCode: number;
    data: StockableItemsData[];
    message?: string;
}

const CompositionStep: React.FC<CompositionStepProps> = ({
    formData,
    onUpdate,
    rights,
}) => {
    const [availableItems, setAvailableItems] = useState<AvailableItem[]>([]);
    const [loadingItems, setLoadingItems] = useState(false);
    const [selectedItemId, setSelectedItemId] = useState<number | null>(null);

    // Check user rights
    const canAddNonDisposable = rights.has(Rights.AddNonDisposableItem);

    // Check if this is a service item (services don't have composition)
    const isServiceItem =
        formData.itemTypeId === ItemType.Service ||
        formData.itemTypeId === ItemType.RecurringService;

    // Load available items
    useEffect(() => {
        if (!isServiceItem) {
            loadAvailableItems();
        }
    }, [isServiceItem]);

    const loadAvailableItems = async () => {
        setLoadingItems(true);
        try {
            const response = await apiService.get<ApiResponse>(
                "/item/getstockableitems",
            );

            if (response.status === "Success") {
                const items: AvailableItem[] = response.data.map((item) => ({
                    itemId: item.itemId,
                    itemName: item.itemName,
                    nonDisposable: false,
                }));

                setAvailableItems(items);
            }
        } catch (error) {
            console.error("Error loading available items:", error);
        } finally {
            setLoadingItems(false);
        }
    };

    const handleItemSelect = (event: SelectChangeEvent<number>) => {
        const itemId =
            typeof event.target.value === "string"
                ? parseInt(event.target.value)
                : event.target.value;
        if (itemId && itemId > 0) {
            const selectedItem = availableItems.find(
                (item) => item.itemId === itemId,
            );
            if (selectedItem) {
                addItemToComposition(selectedItem);
            }
        }
        setSelectedItemId(null); // Reset selection
    };

    const addItemToComposition = (item: AvailableItem) => {
        // Check if item already exists
        const exists = formData.itemDetails.some(
            (detail) => detail.containedItemId === item.itemId,
        );

        if (!exists) {
            const newItemDetail: ItemDetail = {
                containedItemId: item.itemId,
                containedItemName: item.itemName,
                quantity: 1,
                nonDisposable: false,
            };

            onUpdate({
                itemDetails: [...formData.itemDetails, newItemDetail],
            });
        }
    };

    const removeItemFromComposition = (itemId: number) => {
        const updatedDetails = formData.itemDetails.filter(
            (detail) => detail.containedItemId !== itemId,
        );
        onUpdate({ itemDetails: updatedDetails });
    };

    const updateItemQuantity = (itemId: number, quantity: number) => {
        const updatedDetails = formData.itemDetails.map((detail) =>
            detail.containedItemId === itemId
                ? { ...detail, quantity }
                : detail,
        );
        onUpdate({ itemDetails: updatedDetails });
    };

    const updateItemNonDisposable = (
        itemId: number,
        nonDisposable: boolean,
    ) => {
        const updatedDetails = formData.itemDetails.map((detail) => {
            if (detail.containedItemId === itemId) {
                return { ...detail, nonDisposable };
            }
            // If setting this item as non-disposable, uncheck others
            if (nonDisposable) {
                return { ...detail, nonDisposable: false };
            }
            return detail;
        });
        onUpdate({ itemDetails: updatedDetails });
    };

    if (isServiceItem) {
        return (
            <Box
                sx={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 3,
                }}
            >
                <Alert severity="info">
                    Service items don&apos;t require item composition. Services
                    are standalone offerings.
                </Alert>
            </Box>
        );
    }

    return (
        <Box
            sx={{
                display: "flex",
                flexDirection: "column",
                gap: 3,
                "& .MuiInputLabel-root": {
                    color: "text.primary",
                },
                "& .MuiInputLabel-root.Mui-focused": {
                    color: "primary.main",
                },
            }}
        >
            <Alert severity="info">
                Add items that are contained within this item. This is useful
                for creating kits, bundles, or composite products.
            </Alert>

            {/* Item Selection */}
            <FormControl fullWidth>
                <InputLabel>Add Item to Composition</InputLabel>
                <Select
                    value={selectedItemId || ""}
                    label="Add Item to Composition"
                    onChange={handleItemSelect}
                    disabled={loadingItems}
                >
                    <MenuItem value="">
                        <em>--Select Item to Add--</em>
                    </MenuItem>
                    {availableItems
                        .filter(
                            (item) =>
                                !formData.itemDetails.some(
                                    (detail) =>
                                        detail.containedItemId === item.itemId,
                                ),
                        )
                        .map((item) => (
                            <MenuItem key={item.itemId} value={item.itemId}>
                                {item.itemName}
                            </MenuItem>
                        ))}
                </Select>
                {loadingItems && (
                    <Box
                        sx={{
                            display: "flex",
                            justifyContent: "center",
                            mt: 1,
                        }}
                    >
                        <CircularProgress size={20} />
                    </Box>
                )}
            </FormControl>

            {/* Composition Table */}
            {formData.itemDetails.length > 0 ? (
                <TableContainer component={Paper} variant="outlined">
                    <Table size="small">
                        <TableHead>
                            <TableRow>
                                <TableCell>Item</TableCell>
                                <TableCell>Quantity</TableCell>
                                {canAddNonDisposable && (
                                    <TableCell>Non-Disposable</TableCell>
                                )}
                                <TableCell>Delete</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {formData.itemDetails.map((detail) => (
                                <TableRow key={detail.containedItemId}>
                                    <TableCell>
                                        {detail.containedItemName}
                                    </TableCell>
                                    <TableCell>
                                        <TextField
                                            type="number"
                                            value={detail.quantity}
                                            onChange={(e) =>
                                                updateItemQuantity(
                                                    detail.containedItemId,
                                                    parseFloat(
                                                        e.target.value,
                                                    ) || 1,
                                                )
                                            }
                                            size="small"
                                            inputProps={{
                                                min: 0.01,
                                                step: 0.01,
                                            }}
                                            sx={{ width: 100 }}
                                        />
                                    </TableCell>
                                    {canAddNonDisposable && (
                                        <TableCell>
                                            <Checkbox
                                                checked={detail.nonDisposable}
                                                onChange={(e) =>
                                                    updateItemNonDisposable(
                                                        detail.containedItemId,
                                                        e.target.checked,
                                                    )
                                                }
                                                color="primary"
                                                sx={{
                                                    bgcolor: "white",
                                                    borderRadius: 1,
                                                    "&:hover": {
                                                        bgcolor: "grey.50",
                                                    },
                                                }}
                                            />
                                        </TableCell>
                                    )}
                                    <TableCell>
                                        <IconButton
                                            onClick={() =>
                                                removeItemFromComposition(
                                                    detail.containedItemId,
                                                )
                                            }
                                            color="error"
                                            size="small"
                                        >
                                            <Delete />
                                        </IconButton>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            ) : (
                <Alert severity="info">
                    No items added to composition yet. Select items from the
                    dropdown above to create a composite item.
                </Alert>
            )}

            {/* Non-disposable info */}
            {canAddNonDisposable && formData.itemDetails.length > 0 && (
                <Alert severity="info">
                    Only one item can be marked as non-disposable.
                    Non-disposable items are returned after use.
                </Alert>
            )}
        </Box>
    );
};

export default CompositionStep;
