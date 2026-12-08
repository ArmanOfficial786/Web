"use client";

import type { RegularSavingDueInstallmentResponseExtended } from "@/app/(home)/(sidebar)/MemberAc/SavingAcWiseReport/RegularSavingDueInstallmentReport/page";
import Preloader from "@/components/PreLoader/preloader";
import CheckboxInput from "@/components/form/CheckboxInput";
import ClearFormButton from "@/components/reportForm/Common/ClearFormButton";
import DateFields from "@/components/reportForm/Common/DateFiels";
import OfficeNameField from "@/components/reportForm/Common/OfficeNameField";
import OrderByField from "@/components/reportForm/Common/OrderByFields";
import ReportIframe from "@/components/reportForm/Common/ReportIframe";
import ReportNavigation, {
  type ReportFormat,
} from "@/components/reportForm/Common/ReportNavigation";
import ViewReportButton from "@/components/reportForm/Common/ViewReportButton";
import Collector from "@/components/reportForm/MemberAccount/Collector";
import DepositMethodType from "@/components/reportForm/MemberAccount/DepositMethodType";
import DepositType from "@/components/reportForm/MemberAccount/DepositType";
import FieldRow from "@/utilis/FieldRow";
import {
  Box,
  Divider,
  LinearProgress,
  Paper,
  TextField,
  Typography,
} from "@mui/material";
import React, { useEffect, useRef } from "react";
import {
  Controller,
  type Control,
  type SubmitHandler,
  type UseFormHandleSubmit,
  type UseFormSetValue,
} from "react-hook-form";
import type { RegularSavingDueInstallmentRequest } from "types/api/api";

export type { ReportFormat };

// every swagger field becomes optional and non-null, like the form values (yup gives undefined, never null)
type WithoutNull<T> = { [K in keyof T]?: Exclude<T[K], null> };

export type RegularSavingDueInstallmentFormValues = WithoutNull<
  Omit<RegularSavingDueInstallmentRequest, "branchSelected">
> & {
  branchId?: number[];
  branchSelected?: string;
};

interface RegularSavingDueInstallmentProps {
  control: Control<RegularSavingDueInstallmentFormValues>;
  handleSubmit: UseFormHandleSubmit<RegularSavingDueInstallmentFormValues>;
  onSubmit: SubmitHandler<RegularSavingDueInstallmentFormValues>;
  onSortChange: (orderBy: string) => void | Promise<void>;
  setValue: UseFormSetValue<RegularSavingDueInstallmentFormValues>;
  reportState: RegularSavingDueInstallmentResponseExtended;
  onPageChange: (page: number) => void;
  onDownload: (format: ReportFormat) => void | Promise<void>;
}

// webform: the box only accepts digits and '.'; a second '.' is dropped
const sanitizeAmount = (value: string): string => {
  const cleaned = value.replace(/[^0-9.]/g, "");
  const firstDot = cleaned.indexOf(".");
  if (firstDot === -1) return cleaned;
  return (
    cleaned.slice(0, firstDot + 1) +
    cleaned.slice(firstDot + 1).replace(/\./g, "")
  );
};

function RegularSavingDueInstallment({
  control,
  handleSubmit,
  onSubmit,
  onSortChange,
  setValue,
  reportState,
  onPageChange,
  onDownload,
}: RegularSavingDueInstallmentProps) {
  const { isLoading, isSorting, shouldScroll, pdfData, pagination } =
    reportState;
  const showReport = Boolean(pdfData);
  const reportRef = useRef<HTMLDivElement>(null);

  const currentPage = pagination?.currentPage ?? 1;
  const totalPages = pagination?.totalPages ?? 1;

  useEffect(() => {
    if (showReport && !isLoading && shouldScroll) {
      reportRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [pdfData, showReport, isLoading, shouldScroll]);

  return (
    <>
      {isLoading && (
        <Box
          sx={{
            position: "fixed",
            inset: 0,
            zIndex: 9999,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "rgba(255,255,255,0.7)",
            backdropFilter: "blur(2px)",
          }}
        >
          <Preloader />
        </Box>
      )}

      <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
        <Paper variant="outlined" sx={{ px: 2, py: 1 }}>
          <Typography
            variant="h6"
            sx={{ color: "primary.main", fontWeight: 600, fontSize: 16 }}
          >
            Regular/Term Deposit Due Installment Report
          </Typography>
          <Divider sx={{ mb: 1 }} />

          {/* Office Name (full width, webform: Select All + branch list) */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "1fr",
              gap: 2,
            }}
          >
            <OfficeNameField<RegularSavingDueInstallmentFormValues>
              control={control}
              branchFieldName="branchId"
              multiple={true}
            />
          </Box>
          <Divider sx={{ mb: 0.5 }} />

          {/* Till Date | Deposit Type */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
              gap: 2,
            }}
          >
            <DateFields<RegularSavingDueInstallmentFormValues>
              control={control}
              showFromDate={false}
              toDateLabel="Till Date"
              toDateName="tillDate"
              mode="BS"
            />
            <DepositType<RegularSavingDueInstallmentFormValues>
              control={control}
              depositTypeFieldName="depositTypeId"
            />
          </Box>
          <Divider sx={{ mb: 0.5 }} />

          {/* Deposit Method Type | Installment Amount */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
              gap: 2,
            }}
          >
            <DepositMethodType<RegularSavingDueInstallmentFormValues>
              control={control}
              depositMethodTypeFieldName="depositMethodTypeId"
            />
            <FieldRow label="Installment Amount">
              <Controller
                name="installmentAmount"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    value={field.value ?? ""}
                    onChange={(event) =>
                      field.onChange(sanitizeAmount(event.target.value))
                    }
                    size="small"
                    fullWidth
                    slotProps={{ htmlInput: { inputMode: "decimal" } }}
                  />
                )}
              />
            </FieldRow>
          </Box>
          <Divider sx={{ mb: 0.5 }} />

          {/* Collector | Order By */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
              gap: 2,
            }}
          >
            <Collector<RegularSavingDueInstallmentFormValues>
              control={control}
              collectorFieldName="collectorId"
            />
            <OrderByField<RegularSavingDueInstallmentFormValues>
              control={control}
              name="orderBy"
              reportKey="regular-saving-due-installment-report"
              disabled={isLoading || isSorting}
              onSelectionChange={(value) => void onSortChange(value)}
            />
          </Box>
          <Divider sx={{ mb: 0.5 }} />

          {/* With including interest amount | View Report */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
              gap: 2,
              alignItems: "center",
            }}
          >
            <CheckboxInput
              name="includeInterest"
              control={control}
              label="With including interest amount"
              size="small"
              color="primary"
              labelPlacement="end"
            />
            <Box
              sx={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                gap: 5,
                width: "100%",
              }}
            >
              <ViewReportButton<RegularSavingDueInstallmentFormValues>
                control={control}
                handleSubmit={handleSubmit}
                onSubmit={onSubmit}
                setValue={setValue}
                loading={isLoading}
              />
              <ClearFormButton
                setValue={setValue}
                clearFields={[
                  "tillDate",
                  "branchId",
                  "depositTypeId",
                  "depositMethodTypeId",
                  "installmentAmount",
                  "collectorId",
                  "orderBy",
                  "includeInterest",
                ]}
              />
            </Box>
          </Box>
        </Paper>

        {showReport && (
          <>
            {isSorting && <LinearProgress />}
            <ReportNavigation
              pdfData={pdfData ?? ""}
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={onPageChange}
              onDownload={onDownload}
            />

            <Box ref={reportRef}>
              <ReportIframe
                src={pdfData!}
                page={currentPage}
                totalPages={totalPages}
                onPageChange={onPageChange}
                autoScroll={shouldScroll}
              />
            </Box>
          </>
        )}
      </Box>
    </>
  );
}

export default React.memo(RegularSavingDueInstallment);
