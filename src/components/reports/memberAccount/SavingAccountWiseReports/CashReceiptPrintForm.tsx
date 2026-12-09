"use client";

import { Box, Divider, Paper, Typography } from "@mui/material";
import { useEffect, useMemo, useRef } from "react";
import type {
  Control,
  UseFormHandleSubmit,
  UseFormSetValue,
} from "react-hook-form";

import type {
  CashReceiptPrintFormValues,
  CashReceiptPrintResponseExtended,
} from "@/app/(home)/(sidebar)/MemberAc/SavingAcWiseReport/CashReceiptPrintReport/page";
import CheckboxInput from "@/components/form/CheckboxInput";
import RadioInput from "@/components/form/RadioInput";
import Preloader from "@/components/PreLoader/preloader";
import ClearFormButton from "@/components/reportForm/Common/ClearFormButton";
import DateFields from "@/components/reportForm/Common/DateFiels";
import OfficeNameField from "@/components/reportForm/Common/OfficeNameField";
import ReportIframe from "@/components/reportForm/Common/ReportIframe";
import ReportNavigation, {
  type ReportFormat,
} from "@/components/reportForm/Common/ReportNavigation";
import UserLookupField from "@/components/reportForm/Common/UserLookUpField";
import ViewReportButton from "@/components/reportForm/Common/ViewReportButton";
import BillNoField from "@/components/reportForm/MemberAccount/BillNoField";
import type { SelectOption } from "@/contexts/ReportFormContext";
import userLookupService from "@/services/Common/UserLookUpService";
import FieldRow from "@/utilis/FieldRow";

const viewTypeOptions = [
  { value: "Single", label: "Single" },
  { value: "Double", label: "Double" },
];

interface CashReceiptPrintFormProps {
  control: Control<CashReceiptPrintFormValues>;
  handleSubmit: UseFormHandleSubmit<CashReceiptPrintFormValues>;
  onSubmit: (
    form: CashReceiptPrintFormValues,
    action: "bill" | "detail",
  ) => void | Promise<void>;
  setValue: UseFormSetValue<CashReceiptPrintFormValues>;
  reportState: CashReceiptPrintResponseExtended;
  onPageChange: (page: number) => void;
  onDownload: (format: ReportFormat) => void | Promise<void>;
}

export default function CashReceiptPrintForm({
  control,
  handleSubmit,
  onSubmit,
  setValue,
  reportState,
  onPageChange,
  onDownload,
}: CashReceiptPrintFormProps) {
  const { isLoading, pdfData, pagination } = reportState;
  const showReport = Boolean(pdfData);
  const reportRef = useRef<HTMLDivElement>(null);

  const fetchEntryBy = useMemo(
    () => async (): Promise<SelectOption[]> => {
      const users = await userLookupService.getAll();
      return users
        .filter((user) => user.id != null)
        .map((user) => ({
          id: user.id as number,
          name: user.fullName ?? "",
        }));
    },
    [],
  );

  useEffect(() => {
    if (showReport && !isLoading) {
      reportRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [pdfData, showReport, isLoading]);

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
            Cash Receipt Print
          </Typography>
          <Divider sx={{ mb: 0.5 }} />

          <Box sx={{ mb: 0.5 }}>
            <DateFields<CashReceiptPrintFormValues>
              control={control}
              mode="BS"
            />
          </Box>
          <Divider sx={{ mb: 0.5 }} />

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
              gap: 2,
              mb: 0.5,
            }}
          >
            <OfficeNameField<CashReceiptPrintFormValues>
              control={control}
              branchFieldName="branchIds"
            />
            <UserLookupField<CashReceiptPrintFormValues>
              control={control}
              name="entryBy"
              label="Entry By"
              lookupKey="cash-receipt-entry-by"
              fetcher={fetchEntryBy}
            />
          </Box>
          <Divider sx={{ mb: 0.5 }} />

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
              gap: 2,
              alignItems: "center",
            }}
          >
            <BillNoField<CashReceiptPrintFormValues>
              control={control}
              billNoFieldName="billId"
            />
            <FieldRow label="View Type">
              <RadioInput
                name="viewType"
                control={control}
                radioOptions={viewTypeOptions}
                row
              />
            </FieldRow>
          </Box>
          <Divider sx={{ mb: 0.5 }} />

          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "space-around",
              alignItems: "center",
              gap: 1,
              mb: 0.5,
            }}
          >
            <CheckboxInput
              name="showBalance"
              control={control}
              label="Show Balance"
              size="small"
              color="primary"
              labelPlacement="end"
            />
            <CheckboxInput
              name="detailNarration"
              control={control}
              label="Detail Narration"
              size="small"
              color="primary"
              labelPlacement="end"
            />
            <CheckboxInput
              name="printOnPos"
              control={control}
              label="Print Bill on POS"
              size="small"
              color="primary"
              labelPlacement="end"
            />
          </Box>
          <Divider sx={{ mb: 0.5 }} />

          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              gap: 5,
              width: "100%",
            }}
          >
            <ViewReportButton<CashReceiptPrintFormValues>
              control={control}
              handleSubmit={handleSubmit}
              onSubmit={(data) => onSubmit(data, "bill")}
              setValue={setValue}
              loading={isLoading}
              label="View Bill"
            />
            <ViewReportButton<CashReceiptPrintFormValues>
              control={control}
              handleSubmit={handleSubmit}
              onSubmit={(data) => onSubmit(data, "detail")}
              setValue={setValue}
              loading={isLoading}
              label="View Details"
            />

            <ClearFormButton
              setValue={setValue}
              clearFields={[
                "billId",
                "viewType",
                "showBalance",
                "detailNarration",
                "printOnPos",
                "entryBy",
              ]}
            />
          </Box>
        </Paper>

        {showReport && (
          <>
            <ReportNavigation
              pdfData={pdfData ?? ""}
              currentPage={pagination?.currentPage ?? 1}
              totalPages={pagination?.totalPages ?? 1}
              onPageChange={onPageChange}
              onDownload={onDownload}
            />
            <Box ref={reportRef}>
              <ReportIframe
                src={pdfData!}
                page={pagination?.currentPage ?? 1}
                totalPages={pagination?.totalPages ?? 1}
                onPageChange={onPageChange}
              />
            </Box>
          </>
        )}
      </Box>
    </>
  );
}
