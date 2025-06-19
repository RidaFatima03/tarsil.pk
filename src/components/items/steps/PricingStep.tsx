// components/items/steps/PricingStep.tsx
"use client";

import React from "react";
import {
    Box,
    TextField,
    Checkbox,
    Typography,
    Alert,
    InputAdornment,
} from "@mui/material";
import { Rights } from "@/types/rights";
import { ItemFormData, ItemType } from "../AddItemModal";

interface PricingStepProps {
    formData: ItemFormData;
    onUpdate: (updates: Partial<ItemFormData>) => void;
    rights: Set<Rights>;
    errors?: Record<string, string>;
}

const PricingStep: React.FC<PricingStepProps> = ({
    formData,
    onUpdate,
    rights,
    errors = {},
}) => {
    const handlePriceChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const value = event.target.value;
        onUpdate({ price: value ? parseFloat(value) : null });
    };

    const handlePurchasePriceChange = (
        event: React.ChangeEvent<HTMLInputElement>,
    ) => {
        const value = event.target.value;
        onUpdate({ purchasePrice: value ? parseFloat(value) : null });
    };

    const handleGSTPercentageChange = (
        event: React.ChangeEvent<HTMLInputElement>,
    ) => {
        const value = event.target.value;
        onUpdate({ gstPercentage: value ? parseFloat(value) : null });
    };

    const handlePriceIncludesGSTChange = (
        event: React.ChangeEvent<HTMLInputElement>,
    ) => {
        onUpdate({ priceIncludesGST: event.target.checked });
    };

    // const handleDiscountPercentageChange = (
    //     event: React.ChangeEvent<HTMLInputElement>,
    // ) => {
    //     const value = event.target.value;
    //     onUpdate({ discountPercentage: value ? parseFloat(value) : null });
    // };

    // Determine which fields to show based on item type
    const shouldShowSalePrice = (): boolean => {
        const itemType = formData.itemTypeId;
        return (
            itemType === ItemType.TradeItem ||
            itemType === ItemType.FinishedGood ||
            itemType === ItemType.Service ||
            itemType === ItemType.RecurringService
        );
    };

    const shouldShowPurchasePrice = (): boolean => {
        const itemType = formData.itemTypeId;
        return (
            itemType === ItemType.TradeItem || itemType === ItemType.RawMaterial
        );
    };

    const canSetGST = rights.has(Rights.SetItemGST);
    // const canSetDiscount = rights.has(Rights.SetItemDiscount);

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
            {/* Info about what fields are shown for this item type */}
            {formData.itemTypeId && (
                <Alert severity="info">
                    {formData.itemTypeId === ItemType.TradeItem &&
                        "Trade items require both sale and purchase prices."}
                    {formData.itemTypeId === ItemType.FinishedGood &&
                        "Finished goods only require a sale price."}
                    {formData.itemTypeId === ItemType.RawMaterial &&
                        "Raw materials only require a purchase price."}
                    {formData.itemTypeId === ItemType.Service &&
                        "Services only require a sale price."}
                    {formData.itemTypeId === ItemType.RecurringService &&
                        "Recurring services only require a sale price."}
                </Alert>
            )}

            {/* Sale Price */}
            {shouldShowSalePrice() && (
                <TextField
                    fullWidth
                    label="Sale Price"
                    type="number"
                    value={formData.price || ""}
                    onChange={handlePriceChange}
                    error={!!errors.price}
                    helperText={errors.price}
                    required
                    variant="outlined"
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">$</InputAdornment>
                        ),
                        inputProps: { min: 0, step: 0.01 },
                    }}
                />
            )}

            {/* Purchase Price */}
            {shouldShowPurchasePrice() && (
                <TextField
                    fullWidth
                    label="Purchase Price"
                    type="number"
                    value={formData.purchasePrice || ""}
                    onChange={handlePurchasePriceChange}
                    error={!!errors.purchasePrice}
                    helperText={errors.purchasePrice}
                    required
                    variant="outlined"
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">$</InputAdornment>
                        ),
                        inputProps: { min: 0, step: 0.01 },
                    }}
                />
            )}

            {/* Tax/GST Section */}
            {canSetGST && (
                <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                    <TextField
                        fullWidth
                        label="Tax Percentage"
                        type="number"
                        value={formData.gstPercentage || ""}
                        onChange={handleGSTPercentageChange}
                        error={!!errors.gstPercentage}
                        variant="outlined"
                        InputProps={{
                            endAdornment: (
                                <InputAdornment position="end">
                                    %
                                </InputAdornment>
                            ),
                            inputProps: { min: 0, max: 100, step: 0.01 },
                        }}
                    />

                    <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                        <Checkbox
                            checked={formData.priceIncludesGST}
                            onChange={handlePriceIncludesGSTChange}
                            color="primary"
                            sx={{
                                color: "text.primary",
                                "&.Mui-checked": {
                                    color: "primary.main",
                                },
                            }}
                        />
                        <Box
                            sx={{
                                width: "100%",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                            }}
                        >
                            <Typography>Price Includes Tax</Typography>
                            <Typography variant="caption">
                                Check if the sale price already includes tax
                            </Typography>
                        </Box>
                    </Box>
                </Box>
            )}

            {/* Discount Section
            {canSetDiscount && (
                <TextField
                    fullWidth
                    label="Discount Percentage"
                    type="number"
                    value={formData.discountPercentage || ""}
                    onChange={handleDiscountPercentageChange}
                    error={!!errors.discountPercentage}
                    helperText={
                        errors.discountPercentage ||
                        "Optional: Set a default discount for this item"
                    }
                    variant="outlined"
                    InputProps={{
                        endAdornment: (
                            <InputAdornment position="end">%</InputAdornment>
                        ),
                        inputProps: { min: 0, max: 100, step: 0.01 },
                    }}
                />
            )} */}
        </Box>
    );
};

export default PricingStep;
