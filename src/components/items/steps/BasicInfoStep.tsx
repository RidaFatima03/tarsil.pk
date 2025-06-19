"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
    Box,
    TextField,
    FormControl,
    InputLabel,
    Select,
    SelectChangeEvent,
    MenuItem,
    FormControlLabel,
    Switch,
    Typography,
    Alert,
    CircularProgress,
} from "@mui/material";
import { Rights } from "@/types/rights";
import { ItemFormData, ItemType } from "../AddItemModal";

interface ItemTypeOption {
    itemTypeId: number;
    itemTypeName: string;
}

interface BasicInfoStepProps {
    formData: ItemFormData;
    onUpdate: (updates: Partial<ItemFormData>) => void;
    rights: Set<Rights>;
    errors?: Record<string, string>;
}

const BasicInfoStep: React.FC<BasicInfoStepProps> = ({
    formData,
    onUpdate,
    rights,
    errors = {},
}) => {
    const [itemTypes, setItemTypes] = useState<ItemTypeOption[]>([]);
    const [loadingItemTypes, setLoadingItemTypes] = useState(false);

    // Check if user can change item type
    const canChangeItemType = rights.has(Rights.ChangeItemType);

    const loadItemTypes = useCallback(async () => {
        setLoadingItemTypes(true);
        try {
            // TODO: Replace with actual API call
            // const response = await apiService.get('/item/getitemtypes');

            // Mock data for now
            const mockItemTypes: ItemTypeOption[] = [
                { itemTypeId: ItemType.TradeItem, itemTypeName: "Trade Item" },
                {
                    itemTypeId: ItemType.FinishedGood,
                    itemTypeName: "Finished Good",
                },
                {
                    itemTypeId: ItemType.RawMaterial,
                    itemTypeName: "Raw Material",
                },
                { itemTypeId: ItemType.Service, itemTypeName: "Service" },
                {
                    itemTypeId: ItemType.RecurringService,
                    itemTypeName: "Monthly Package",
                },
            ];

            // Filter item types based on user rights
            const availableItemTypes = mockItemTypes.filter((itemType) => {
                switch (itemType.itemTypeId) {
                    case ItemType.FinishedGood:
                        return rights.has(Rights.AddFinishedGoodItem);
                    case ItemType.RawMaterial:
                        return rights.has(Rights.AddRawMaterialItem);
                    case ItemType.Service:
                        return rights.has(Rights.AddServiceItem);
                    case ItemType.RecurringService:
                        return rights.has(Rights.AddRecurringServiceItem);
                    case ItemType.TradeItem:
                    default:
                        return true; // Trade items are always available
                }
            });

            setItemTypes(availableItemTypes);
        } catch (error) {
            console.error("Error loading item types:", error);
        } finally {
            setLoadingItemTypes(false);
        }
    }, [rights]);

    // Load item types if user has the right
    useEffect(() => {
        if (canChangeItemType) {
            loadItemTypes();
        } else {
            // Default to Trade Item if user can't change type
            onUpdate({ itemTypeId: ItemType.TradeItem });
        }
    }, [canChangeItemType, loadItemTypes, onUpdate]);

    const handleItemNameChange = (
        event: React.ChangeEvent<HTMLInputElement>,
    ) => {
        onUpdate({ itemName: event.target.value });
    };

    const handleItemTypeChange = (event: SelectChangeEvent<number>) => {
        const itemTypeId =
            typeof event.target.value === "string"
                ? parseInt(event.target.value)
                : event.target.value;
        onUpdate({ itemTypeId });
    };

    const handleDefaultChange = (
        event: React.ChangeEvent<HTMLInputElement>,
    ) => {
        onUpdate({ isDefault: event.target.checked });
    };

    const handleMakeChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        onUpdate({ make: event.target.value });
    };

    const handleModelChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        onUpdate({ model: event.target.value });
    };

    const getItemNameLabel = (): string => {
        switch (formData.itemTypeId) {
            case ItemType.Service:
                return "Service Name";
            case ItemType.RecurringService:
                return "Package Name";
            default:
                return "Item Name";
        }
    };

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
            <Box
                sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 2,
                    justifyContent: "space-between",
                }}
            >
                <FormControlLabel
                    control={
                        <Switch
                            checked={formData.isDefault}
                            onChange={handleDefaultChange}
                            color="primary"
                        />
                    }
                    label="Default Item"
                />
                <Typography variant="body2" color="text.primary">
                    Mark this item as default for quick selection
                </Typography>
            </Box>

            {canChangeItemType ? (
                <FormControl fullWidth error={!!errors.itemTypeId}>
                    <InputLabel>Item Type</InputLabel>
                    <Select
                        value={formData.itemTypeId || ""}
                        label="Item Type"
                        onChange={handleItemTypeChange}
                        disabled={loadingItemTypes}
                    >
                        <MenuItem value="">
                            <em>--Select Item Type--</em>
                        </MenuItem>
                        {itemTypes.map((itemType) => (
                            <MenuItem
                                key={itemType.itemTypeId}
                                value={itemType.itemTypeId}
                            >
                                {itemType.itemTypeName}
                            </MenuItem>
                        ))}
                    </Select>
                    {loadingItemTypes && (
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
                    {errors.itemTypeId && (
                        <Typography
                            variant="caption"
                            color="error"
                            sx={{ mt: 1 }}
                        >
                            {errors.itemTypeId}
                        </Typography>
                    )}
                </FormControl>
            ) : (
                <Alert severity="info">
                    Item type is set to &ldquo;Trade Item&rdquo; (you don&apos;t
                    have permission to change item types)
                </Alert>
            )}

            <TextField
                fullWidth
                label={getItemNameLabel()}
                value={formData.itemName}
                onChange={handleItemNameChange}
                error={!!errors.itemName}
                helperText={errors.itemName}
                required
                variant="outlined"
            />

            {rights.has(Rights.SetItemMakeModel) && (
                <>
                    <TextField
                        fullWidth
                        label="Make"
                        value={formData.make}
                        onChange={handleMakeChange}
                        error={!!errors.make}
                        helperText={errors.make || "Manufacturer or brand name"}
                        variant="outlined"
                        FormHelperTextProps={{
                            sx: { color: "text.primary" },
                        }}
                    />

                    <TextField
                        fullWidth
                        label="Model"
                        value={formData.model}
                        onChange={handleModelChange}
                        error={!!errors.model}
                        helperText={errors.model || "Product model or variant"}
                        variant="outlined"
                        FormHelperTextProps={{
                            sx: { color: "text.primary" },
                        }}
                    />
                </>
            )}
        </Box>
    );
};

export default BasicInfoStep;
