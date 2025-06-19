// components/items/steps/InventoryStep.tsx
"use client";

import React from "react";
import { Box, TextField, Alert, InputAdornment } from "@mui/material";
import { Rights } from "@/types/rights";
import { ItemFormData, ItemType } from "../AddItemModal";

interface InventoryStepProps {
    formData: ItemFormData;
    onUpdate: (updates: Partial<ItemFormData>) => void;
    rights: Set<Rights>;
    errors?: Record<string, string>;
}

const InventoryStep: React.FC<InventoryStepProps> = ({
    formData,
    onUpdate,
    rights,
    errors = {},
}) => {
    const handleOpeningStockChange = (
        event: React.ChangeEvent<HTMLInputElement>,
    ) => {
        const value = event.target.value;
        onUpdate({ openingStock: value ? parseFloat(value) : null });
    };

    const handleOpeningPurchasePriceChange = (
        event: React.ChangeEvent<HTMLInputElement>,
    ) => {
        const value = event.target.value;
        onUpdate({ openingPurchasePrice: value ? parseFloat(value) : null });
    };

    const handleBarcodeChange = (
        event: React.ChangeEvent<HTMLInputElement>,
    ) => {
        onUpdate({ barcodeNo: event.target.value });
    };

    // Check user rights
    const canManageOpeningStock = rights.has(Rights.ManageItemOpeningStock);
    const canAddBarcode = rights.has(Rights.AddBarcodeNoInItem);

    // Check if this is a service item (services don't have inventory)
    const isServiceItem =
        formData.itemTypeId === ItemType.Service ||
        formData.itemTypeId === ItemType.RecurringService;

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
            {/* Info for service items */}
            {isServiceItem && (
                <Alert severity="info">
                    Service items don&apos;t require inventory tracking. Only
                    barcode field is available.
                </Alert>
            )}

            {/* Opening Stock Quantity */}
            {canManageOpeningStock && !isServiceItem && (
                <TextField
                    fullWidth
                    label="Opening Stock (Quantity)"
                    type="number"
                    value={formData.openingStock || ""}
                    onChange={handleOpeningStockChange}
                    error={!!errors.openingStock}
                    helperText={
                        errors.openingStock ||
                        "Initial quantity of this item in inventory"
                    }
                    variant="outlined"
                    InputProps={{
                        inputProps: { min: 0, step: 1 },
                    }}
                    FormHelperTextProps={{
                        sx: { color: "text.primary" },
                    }}
                />
            )}

            {/* Opening Stock Purchase Price */}
            {canManageOpeningStock && !isServiceItem && (
                <TextField
                    fullWidth
                    label="Opening Stock Purchase Price (Per Unit)"
                    type="number"
                    value={formData.openingPurchasePrice || ""}
                    onChange={handleOpeningPurchasePriceChange}
                    error={!!errors.openingPurchasePrice}
                    helperText={
                        errors.openingPurchasePrice ||
                        "Purchase price per unit for opening stock"
                    }
                    variant="outlined"
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">$</InputAdornment>
                        ),
                        inputProps: { min: 0, step: 0.01 },
                    }}
                    FormHelperTextProps={{
                        sx: { color: "text.primary" },
                    }}
                />
            )}

            {/* Barcode */}
            {canAddBarcode && !isServiceItem && (
                <TextField
                    fullWidth
                    label="Barcode Number"
                    value={formData.barcodeNo || ""}
                    onChange={handleBarcodeChange}
                    error={!!errors.barcodeNo}
                    helperText={
                        errors.barcodeNo ||
                        "Unique barcode for inventory tracking"
                    }
                    variant="outlined"
                    FormHelperTextProps={{
                        sx: { color: "text.primary" },
                    }}
                />
            )}
        </Box>
    );
};

export default InventoryStep;
