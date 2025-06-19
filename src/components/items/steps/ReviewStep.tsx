"use client";

import React from "react";
import {
    Box,
    Typography,
    Card,
    CardContent,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Chip,
    Alert,
} from "@mui/material";
import {
    CheckCircle,
    Cancel,
    Inventory,
    AttachMoney,
    Category,
    Assignment,
} from "@mui/icons-material";
import { Rights } from "@/types/rights";
import { ItemFormData, ItemType } from "../AddItemModal";

interface ReviewStepProps {
    formData: ItemFormData;
    rights: Set<Rights>;
}

const ReviewStep: React.FC<ReviewStepProps> = ({ formData, rights }) => {
    // Helper function to get item type name
    const getItemTypeName = (itemTypeId: number | null): string => {
        switch (itemTypeId) {
            case ItemType.TradeItem:
                return "Trade Item";
            case ItemType.FinishedGood:
                return "Finished Good";
            case ItemType.RawMaterial:
                return "Raw Material";
            case ItemType.Service:
                return "Service";
            case ItemType.RecurringService:
                return "Monthly Package";
            default:
                return "Unknown";
        }
    };

    // Helper function to format currency
    const formatCurrency = (amount: number | null): string => {
        if (amount === null || amount === 0) return "—";
        return `$${amount.toFixed(2)}`;
    };

    // Check if form is complete
    const isFormComplete = (): boolean => {
        if (!formData.itemName.trim()) return false;
        if (rights.has(Rights.ChangeItemType) && !formData.itemTypeId)
            return false;

        // Check pricing requirements based on item type
        if (formData.itemTypeId === ItemType.TradeItem) {
            return !!(formData.price && formData.purchasePrice);
        } else if (
            [
                ItemType.FinishedGood,
                ItemType.Service,
                ItemType.RecurringService,
            ].includes(formData.itemTypeId!)
        ) {
            return !!formData.price;
        } else if (formData.itemTypeId === ItemType.RawMaterial) {
            return !!formData.purchasePrice;
        }

        return true;
    };

    return (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
            {/* Completion Status */}
            <Alert
                severity={isFormComplete() ? "success" : "warning"}
                icon={isFormComplete() ? <CheckCircle /> : <Cancel />}
            >
                {isFormComplete()
                    ? "Item is ready to be created. Review the information below and click 'Create Item' to proceed."
                    : "Some required information is missing. Please go back and complete all required fields."}
            </Alert>

            {/* Basic Information */}
            <Card>
                <CardContent>
                    <Box
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 1,
                            mb: 2,
                        }}
                    >
                        <Category color="primary" />
                        <Typography variant="h6">Basic Information</Typography>
                    </Box>

                    <Box
                        sx={{
                            display: "grid",
                            gridTemplateColumns: "1fr 1fr",
                            gap: 2,
                        }}
                    >
                        <Box>
                            <Typography variant="body2">Item Name</Typography>
                            <Typography variant="body1" fontWeight="medium">
                                {formData.itemName || "—"}
                            </Typography>
                        </Box>

                        <Box>
                            <Typography variant="body2">Item Type</Typography>
                            <Typography variant="body1" fontWeight="medium">
                                {getItemTypeName(formData.itemTypeId)}
                            </Typography>
                        </Box>

                        <Box>
                            <Typography variant="body2">
                                Default Item
                            </Typography>
                            <Chip
                                label={formData.isDefault ? "Yes" : "No"}
                                color={
                                    formData.isDefault ? "success" : "default"
                                }
                                size="small"
                            />
                        </Box>
                    </Box>
                </CardContent>
            </Card>

            {/* Pricing Information */}
            <Card>
                <CardContent>
                    <Box
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 1,
                            mb: 2,
                        }}
                    >
                        <AttachMoney color="primary" />
                        <Typography variant="h6">Pricing & Tax</Typography>
                    </Box>

                    <Box
                        sx={{
                            display: "grid",
                            gridTemplateColumns: "1fr 1fr",
                            gap: 2,
                        }}
                    >
                        <Box>
                            <Typography variant="body2">Sale Price</Typography>
                            <Typography variant="body1" fontWeight="medium">
                                {formatCurrency(formData.price)}
                            </Typography>
                        </Box>

                        <Box>
                            <Typography variant="body2">
                                Purchase Price
                            </Typography>
                            <Typography variant="body1" fontWeight="medium">
                                {formatCurrency(formData.purchasePrice)}
                            </Typography>
                        </Box>

                        {rights.has(Rights.SetItemGST) && (
                            <>
                                <Box>
                                    <Typography variant="body2">
                                        Tax Percentage
                                    </Typography>
                                    <Typography
                                        variant="body1"
                                        fontWeight="medium"
                                    >
                                        {formData.gstPercentage
                                            ? `${formData.gstPercentage}%`
                                            : "—"}
                                    </Typography>
                                </Box>

                                <Box>
                                    <Typography variant="body2">
                                        Price Includes Tax
                                    </Typography>
                                    <Chip
                                        label={
                                            formData.priceIncludesGST
                                                ? "Yes"
                                                : "No"
                                        }
                                        color={
                                            formData.priceIncludesGST
                                                ? "success"
                                                : "default"
                                        }
                                        size="small"
                                    />
                                </Box>
                            </>
                        )}

                        {/* {rights.has(Rights.SetItemDiscount) && (
                            <Box>
                                <Typography variant="body2">
                                    Discount Percentage
                                </Typography>
                                <Typography variant="body1" fontWeight="medium">
                                    {formData.discountPercentage
                                        ? `${formData.discountPercentage}%`
                                        : "—"}
                                </Typography>
                            </Box>
                        )} */}
                    </Box>
                </CardContent>
            </Card>

            {/* Inventory Information */}
            {(rights.has(Rights.ManageItemOpeningStock) ||
                rights.has(Rights.AddBarcodeNoInItem)) && (
                <Card>
                    <CardContent>
                        <Box
                            sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 1,
                                mb: 2,
                            }}
                        >
                            <Inventory color="primary" />
                            <Typography variant="h6">
                                Inventory & Details
                            </Typography>
                        </Box>

                        <Box
                            sx={{
                                display: "grid",
                                gridTemplateColumns: "1fr 1fr",
                                gap: 2,
                            }}
                        >
                            {rights.has(Rights.ManageItemOpeningStock) && (
                                <>
                                    <Box>
                                        <Typography variant="body2">
                                            Opening Stock
                                        </Typography>
                                        <Typography
                                            variant="body1"
                                            fontWeight="medium"
                                        >
                                            {formData.openingStock
                                                ? `${formData.openingStock} units`
                                                : "—"}
                                        </Typography>
                                    </Box>

                                    <Box>
                                        <Typography variant="body2">
                                            Opening Stock Purchase Price
                                        </Typography>
                                        <Typography
                                            variant="body1"
                                            fontWeight="medium"
                                        >
                                            {formatCurrency(
                                                formData.openingPurchasePrice,
                                            )}
                                        </Typography>
                                    </Box>
                                </>
                            )}

                            {rights.has(Rights.AddBarcodeNoInItem) && (
                                <Box>
                                    <Typography variant="body2">
                                        Barcode Number
                                    </Typography>
                                    <Typography
                                        variant="body1"
                                        fontWeight="medium"
                                    >
                                        {formData.barcodeNo || "—"}
                                    </Typography>
                                </Box>
                            )}
                        </Box>
                    </CardContent>
                </Card>
            )}

            {/* Item Composition */}
            {rights.has(Rights.AddItemDetail) && (
                <Card>
                    <CardContent>
                        <Box
                            sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 1,
                                mb: 2,
                            }}
                        >
                            <Assignment color="primary" />
                            <Typography variant="h6">
                                Item Composition
                            </Typography>
                        </Box>

                        {formData.itemDetails.length > 0 ? (
                            <TableContainer
                                component={Paper}
                                variant="outlined"
                            >
                                <Table size="small">
                                    <TableHead>
                                        <TableRow>
                                            <TableCell>Item Name</TableCell>
                                            <TableCell>Quantity</TableCell>
                                            {rights.has(
                                                Rights.AddNonDisposableItem,
                                            ) && (
                                                <TableCell>
                                                    Non-Disposable
                                                </TableCell>
                                            )}
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {formData.itemDetails.map((detail) => (
                                            <TableRow
                                                key={detail.containedItemId}
                                            >
                                                <TableCell>
                                                    {detail.containedItemName}
                                                </TableCell>
                                                <TableCell>
                                                    {detail.quantity}
                                                </TableCell>
                                                {rights.has(
                                                    Rights.AddNonDisposableItem,
                                                ) && (
                                                    <TableCell>
                                                        <Chip
                                                            label={
                                                                detail.nonDisposable
                                                                    ? "Yes"
                                                                    : "No"
                                                            }
                                                            color={
                                                                detail.nonDisposable
                                                                    ? "success"
                                                                    : "default"
                                                            }
                                                            size="small"
                                                        />
                                                    </TableCell>
                                                )}
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        ) : (
                            <Typography variant="body2">
                                No items added to composition.
                            </Typography>
                        )}
                    </CardContent>
                </Card>
            )}
        </Box>
    );
};

export default ReviewStep;
