"use client";

import React, { useState } from "react";
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Stepper,
    Step,
    StepLabel,
    Button,
    Box,
    Typography,
    IconButton,
    Paper,
    Divider,
} from "@mui/material";
import { Close as CloseIcon } from "@mui/icons-material";
import { Rights } from "@/types/rights";
import BasicInfoStep from "./steps/BasicInfoStep";
import PricingStep from "./steps/PricingStep";
import InventoryStep from "./steps/InventoryStep";
import CompositionStep from "./steps/CompositionStep";
import ReviewStep from "./steps/ReviewStep";

export interface ItemFormData {
    itemName: string;
    itemTypeId: number | null;
    isDefault: boolean;

    price: number | null;
    purchasePrice: number | null;
    gstPercentage: number | null;
    priceIncludesGST: boolean;
    discountPercentage: number | null;

    openingStock: number | null;
    openingPurchasePrice: number | null;
    make: string;
    model: string;
    barcodeNo: string;

    itemDetails: ItemDetail[];
}

export interface ItemDetail {
    containedItemId: number;
    containedItemName: string;
    quantity: number;
    nonDisposable: boolean;
}

export enum ItemType {
    FinishedGood = 1,
    RawMaterial = 2,
    TradeItem = 3,
    Service = 4,
    RecurringService = 5,
}

export enum FormStep {
    BasicInfo = 0,
    Pricing = 1,
    Inventory = 2,
    Composition = 3,
    Review = 4,
}

interface AddItemModalProps {
    open: boolean;
    onClose: () => void;
    onSuccess: (item: ItemFormData) => void;
    rights: Set<Rights>;
}

interface ItemPayload {
    itemId: number;
    itemName: string;
    price: number;
    isDefault: number;
    itemTypeId: number;
    purchasePrice: number;
    barcodeNo?: string;
    openingStock?: number;
    openingPurchasePrice?: number;
    make?: string;
    model?: string;
    gstPercentage?: number;
    priceIncludesGST?: number;
    itemDetails: Array<{
        containedItemId: number;
        quantity: number;
        nonDisposable?: boolean;
    }>;
}

const buildItemPayload = (
    formData: ItemFormData,
    rights: Set<Rights>,
): ItemPayload => {
    const payload: ItemPayload = {
        itemId: 0,
        itemName: formData.itemName.trim(),
        price: formData.price || 0,
        isDefault: formData.isDefault ? 1 : 0,
        itemTypeId: formData.itemTypeId || ItemType.TradeItem,
        purchasePrice: formData.purchasePrice || 0,
        itemDetails: formData.itemDetails.map((detail) => ({
            containedItemId: detail.containedItemId,
            quantity: detail.quantity,
            ...(rights.has(Rights.AddNonDisposableItem) && {
                nonDisposable: detail.nonDisposable,
            }),
        })),
    };

    // Add optional fields based on rights
    if (rights.has(Rights.AddBarcodeNoInItem) && formData.barcodeNo) {
        payload.barcodeNo = formData.barcodeNo;
    }
    if (rights.has(Rights.ManageItemOpeningStock)) {
        payload.openingStock = formData.openingStock || 0;
        payload.openingPurchasePrice = formData.openingPurchasePrice || 0;
    }
    if (rights.has(Rights.SetItemMakeModel)) {
        payload.make = formData.make || "";
        payload.model = formData.model || "";
    }
    if (rights.has(Rights.SetItemGST)) {
        payload.gstPercentage = formData.gstPercentage || 0;
        payload.priceIncludesGST = formData.priceIncludesGST ? 1 : 0;
    }

    return payload;
};

const AddItemModal: React.FC<AddItemModalProps> = ({
    open,
    onClose,
    onSuccess,
    rights,
}) => {
    const [activeStep, setActiveStep] = useState(FormStep.BasicInfo);
    const [formData, setFormData] = useState<ItemFormData>({
        itemName: "",
        itemTypeId: null,
        isDefault: false,
        price: null,
        purchasePrice: null,
        gstPercentage: null,
        priceIncludesGST: false,
        discountPercentage: null,
        openingStock: null,
        openingPurchasePrice: null,
        make: "",
        model: "",
        barcodeNo: "",
        itemDetails: [],
    });
    const [validationErrors, setValidationErrors] = useState<
        Record<string, string>
    >({});

    const updateFormData = (updates: Partial<ItemFormData>) => {
        setFormData((prev) => ({ ...prev, ...updates }));
    };

    const validateCurrentStep = (): Record<string, string> => {
        const errors: Record<string, string> = {};

        switch (activeStep) {
            case FormStep.BasicInfo:
                if (!formData.itemName.trim()) {
                    errors.itemName = "Item name is required";
                }
                if (rights.has(Rights.ChangeItemType) && !formData.itemTypeId) {
                    errors.itemTypeId = "Please select an item type";
                }
                break;
            case FormStep.Pricing:
                if (formData.itemTypeId === ItemType.TradeItem) {
                    if (!formData.price)
                        errors.price = "Sale price is required";
                    if (!formData.purchasePrice)
                        errors.purchasePrice = "Purchase price is required";
                } else if (
                    formData.itemTypeId === ItemType.FinishedGood ||
                    formData.itemTypeId === ItemType.Service ||
                    formData.itemTypeId === ItemType.RecurringService
                ) {
                    if (!formData.price)
                        errors.price = "Sale price is required";
                } else if (formData.itemTypeId === ItemType.RawMaterial) {
                    if (!formData.purchasePrice)
                        errors.purchasePrice = "Purchase price is required";
                }
                break;
            case FormStep.Inventory:
                if (
                    rights.has(Rights.ManageItemOpeningStock) &&
                    formData.itemTypeId !== ItemType.Service &&
                    formData.itemTypeId !== ItemType.RecurringService
                ) {
                    if (
                        formData.openingStock &&
                        formData.openingStock > 0 &&
                        !formData.openingPurchasePrice
                    ) {
                        errors.openingPurchasePrice =
                            "Opening purchase price is required when opening stock is set";
                    }
                }
                break;
            case FormStep.Composition:
                break;
            case FormStep.Review:
                if (!formData.itemName.trim()) {
                    errors.itemName = "Item name is required";
                }
                if (rights.has(Rights.ChangeItemType) && !formData.itemTypeId) {
                    errors.itemTypeId = "Item type is required";
                }
                if (formData.itemTypeId === ItemType.TradeItem) {
                    if (!formData.price)
                        errors.price = "Sale price is required";
                    if (!formData.purchasePrice)
                        errors.purchasePrice = "Purchase price is required";
                } else if (
                    [
                        ItemType.FinishedGood,
                        ItemType.Service,
                        ItemType.RecurringService,
                    ].includes(formData.itemTypeId!)
                ) {
                    if (!formData.price)
                        errors.price = "Sale price is required";
                } else if (formData.itemTypeId === ItemType.RawMaterial) {
                    if (!formData.purchasePrice)
                        errors.purchasePrice = "Purchase price is required";
                }
                break;
        }

        return errors;
    };

    const getAvailableSteps = (): FormStep[] => {
        const steps = [FormStep.BasicInfo, FormStep.Pricing];

        if (
            rights.has(Rights.ManageItemOpeningStock) ||
            rights.has(Rights.SetItemMakeModel) ||
            rights.has(Rights.AddBarcodeNoInItem)
        ) {
            steps.push(FormStep.Inventory);
        }

        if (rights.has(Rights.AddItemDetail)) {
            steps.push(FormStep.Composition);
        }

        steps.push(FormStep.Review);
        return steps;
    };

    const availableSteps = getAvailableSteps();

    const getStepTitle = (step: FormStep): string => {
        switch (step) {
            case FormStep.BasicInfo:
                return "Basic Information";
            case FormStep.Pricing:
                return "Pricing & Tax";
            case FormStep.Inventory:
                return "Inventory & Details";
            case FormStep.Composition:
                return "Item Composition";
            case FormStep.Review:
                return "Review & Submit";
            default:
                return "";
        }
    };

    // Navigation functions
    const handleNext = () => {
        const errors = validateCurrentStep();
        if (Object.keys(errors).length > 0) {
            setValidationErrors(errors);
            return; // Don't proceed
        }
        setValidationErrors({});

        const currentIndex = availableSteps.indexOf(activeStep);
        if (currentIndex < availableSteps.length - 1) {
            setActiveStep(availableSteps[currentIndex + 1]);
        }
    };

    const handleBack = () => {
        setValidationErrors({}); // Clear errors when going back
        const currentIndex = availableSteps.indexOf(activeStep);
        if (currentIndex > 0) {
            setActiveStep(availableSteps[currentIndex - 1]);
        }
    };

    const handleSubmit = async () => {
        const errors = validateCurrentStep();
        if (Object.keys(errors).length > 0) {
            setValidationErrors(errors);
            return;
        }
        try {
            const payload = buildItemPayload(formData, rights);

            const response = await fetch("/api/items/add", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(payload),
            });

            const result = await response.json();

            if (result.status === "Success") {
                onSuccess(formData);
                handleClose();
            } else {
                console.error("Failed to create item:", result);
                setValidationErrors({
                    submit: "Failed to create item. Please try again.",
                });
            }
        } catch (error) {
            console.error("Error creating item:", error);
            setValidationErrors({
                submit: "An error occurred while creating the item.",
            });
        }
    };

    const handleClose = () => {
        setActiveStep(FormStep.BasicInfo);
        setFormData({
            itemName: "",
            itemTypeId: null,
            isDefault: false,
            price: null,
            purchasePrice: null,
            gstPercentage: null,
            priceIncludesGST: false,
            discountPercentage: null,
            openingStock: null,
            openingPurchasePrice: null,
            make: "",
            model: "",
            barcodeNo: "",
            itemDetails: [],
        });
        onClose();
    };

    const currentStepIndex = availableSteps.indexOf(activeStep);
    const isFirstStep = currentStepIndex === 0;
    const isLastStep = currentStepIndex === availableSteps.length - 1;

    return (
        <Dialog
            open={open}
            onClose={handleClose}
            maxWidth="md"
            fullWidth
            PaperProps={{
                sx: { minHeight: "600px" },
            }}
        >
            <DialogTitle sx={{ backgroundColor: "primary.main", p: 1 }}>
                <Box
                    display="flex"
                    alignItems="center"
                    justifyContent="between"
                    p={{ x: 2, y: 0 }}
                >
                    <Typography
                        variant="h6"
                        component="div"
                        sx={{ flexGrow: 1 }}
                        color="white"
                    >
                        Add New Item
                    </Typography>
                    <IconButton
                        aria-label="close"
                        onClick={handleClose}
                        sx={{ color: "white", p: 0 }}
                    >
                        <CloseIcon />
                    </IconButton>
                </Box>
            </DialogTitle>

            <Divider />

            <Box sx={{ px: 3, py: 2 }}>
                <Stepper activeStep={currentStepIndex} alternativeLabel>
                    {availableSteps.map((step) => (
                        <Step
                            key={step}
                            completed={
                                availableSteps.indexOf(step) < currentStepIndex
                            }
                        >
                            <StepLabel>
                                <Typography
                                    variant="body2"
                                    sx={{ color: "text.primary" }}
                                >
                                    {getStepTitle(step)}
                                </Typography>
                            </StepLabel>
                        </Step>
                    ))}
                </Stepper>
            </Box>

            <Divider />

            <DialogContent sx={{ minHeight: 400 }}>
                <Box sx={{ mt: 2 }}>
                    <Typography variant="h6" gutterBottom>
                        {getStepTitle(activeStep)}
                    </Typography>

                    <Paper
                        variant="outlined"
                        sx={{
                            p: 3,
                            mt: 2,
                            minHeight: 300,
                            bgcolor: "grey.50",
                            display: "flex",
                            flexDirection: "column",
                            gap: 2,
                        }}
                    >
                        {activeStep === FormStep.BasicInfo && (
                            <BasicInfoStep
                                formData={formData}
                                onUpdate={updateFormData}
                                rights={rights}
                                errors={validationErrors}
                            />
                        )}

                        {activeStep === FormStep.Pricing && (
                            <PricingStep
                                formData={formData}
                                onUpdate={updateFormData}
                                rights={rights}
                                errors={validationErrors}
                            />
                        )}

                        {activeStep === FormStep.Inventory && (
                            <InventoryStep
                                formData={formData}
                                onUpdate={updateFormData}
                                rights={rights}
                                errors={validationErrors}
                            />
                        )}

                        {activeStep === FormStep.Composition && (
                            <CompositionStep
                                formData={formData}
                                onUpdate={updateFormData}
                                rights={rights}
                                errors={validationErrors}
                            />
                        )}

                        {activeStep === FormStep.Review && (
                            <ReviewStep formData={formData} rights={rights} />
                        )}
                    </Paper>
                </Box>
            </DialogContent>

            <DialogActions sx={{ px: 3, py: 2, bgcolor: "grey.50" }}>
                <Button
                    onClick={handleBack}
                    disabled={isFirstStep}
                    variant="outlined"
                >
                    Back
                </Button>

                <Box sx={{ flexGrow: 1 }} />

                <Button onClick={handleClose} variant="outlined" color="error">
                    Cancel
                </Button>

                {isLastStep ? (
                    <Button
                        onClick={handleSubmit}
                        variant="contained"
                        color="primary"
                        disabled={Object.keys(validationErrors).length > 0}
                    >
                        Create Item
                    </Button>
                ) : (
                    <Button
                        onClick={handleNext}
                        variant="contained"
                        color="primary"
                    >
                        Next
                    </Button>
                )}
            </DialogActions>
        </Dialog>
    );
};

export default AddItemModal;
