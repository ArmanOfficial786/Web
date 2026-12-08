"use client";

import Box from "@mui/material/Box";
import Divider from "@mui/material/Divider";
import LinearProgress from "@mui/material/LinearProgress";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import React, { useEffect, useRef } from "react";
import {
  useWatch,
  type Control,
  type SubmitHandler,
  type UseFormHandleSubmit,
  type UseFormReset,
  type UseFormSetValue,
} from "react-hook-form";

import type {
  MemberAccountDetailNoFormValues,
  MemberAccountDetailNoResponseExtended,
} from "@/app/(home)/(sidebar)/MemberAc/SavingAcWiseReport/MemberAccountDetailNoReport/page";
import CheckboxInput from "@/components/form/CheckboxInput";
import DateInput from "@/components/form/DateInput";
import DropDown from "@/components/form/DropDown";
import RadioInput from "@/components/form/RadioInput";
import Preloader from "@/components/PreLoader/preloader";
import ClearFormButton from "@/components/reportForm/Common/ClearFormButton";
import OfficeNameField from "@/components/reportForm/Common/OfficeNameField";
import OrderByField from "@/components/reportForm/Common/OrderByFields";
import ReportIframe from "@/components/reportForm/Common/ReportIframe";
import ReportNavigation, {
  type ReportFormat,
} from "@/components/reportForm/Common/ReportNavigation";
import ViewReportButton from "@/components/reportForm/Common/ViewReportButton";
import { useReportFormContext } from "@/contexts/ReportFormContext";
import FieldRow from "@/utilis/FieldRow";

export type { ReportFormat };

const memberTypeOptions = [
  { value: "0", label: "All" },
  { value: "1", label: "Active" },
  { value: "2", label: "Inactive" },
];

interface MemberAccountDetailNoFormProps {
  control: Control<MemberAccountDetailNoFormValues>;
  handleSubmit: UseFormHandleSubmit<MemberAccountDetailNoFormValues>;
  onSubmit: SubmitHandler<MemberAccountDetailNoFormValues>;
  onSortChange: (orderBy: string) => void | Promise<void>;
  setValue: UseFormSetValue<MemberAccountDetailNoFormValues>;
  reset: UseFormReset<MemberAccountDetailNoFormValues>;
  reportState: MemberAccountDetailNoResponseExtended;
  onPageChange: (page: number) => void;
  onDownload: (format: ReportFormat) => void | Promise<void>;
}

function MemberAccountDetailNoForm({
  control,
  handleSubmit,
  onSubmit,
  onSortChange,
  setValue,
  reportState,
  onPageChange,
  onDownload,
}: MemberAccountDetailNoFormProps) {
  const { pdfData, isLoading, isSorting, shouldScroll, pagination } =
    reportState;
  const showReport = Boolean(pdfData);
  const reportRef = useRef<HTMLDivElement>(null);

  const memberType = useWatch({ control, name: "memberType" });
  const transactionTypeLocked = !memberType || memberType === "0";

  const {
    depositTypeOptions,
    fetchDepositTypes,
    loanMasterListOptions,
    fetchLoanMasterList,
    shareTypeOptions,
    fetchShareType,
  } = useReportFormContext();

  useEffect(() => {
    fetchDepositTypes();
    fetchShareType();
    fetchLoanMasterList();
  }, [fetchDepositTypes, fetchShareType, fetchLoanMasterList]);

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
            backdropFilter: "blur(3px)",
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
            Active/Inactive Member List Report
          </Typography>
          <Divider sx={{ mb: 0.5 }} />

          <Box
            sx={{
              mb: 0.5,
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
              gap: 2,
            }}
          >
            <FieldRow label="Till Date">
              <Box sx={{ width: "100%" }}>
                <DateInput name="tillDate" control={control} dateType="BS" />
              </Box>
            </FieldRow>

            <FieldRow label="Member Type">
              <RadioInput
                name="memberType"
                control={control}
                radioOptions={memberTypeOptions}
                row
              />
            </FieldRow>
          </Box>
          <Divider sx={{ mb: 0.5 }} />

          <Box sx={{ mb: 0.5 }}>
            <OfficeNameField<MemberAccountDetailNoFormValues>
              control={control}
              branchFieldName="branchId"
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
            <FieldRow label="Saving Type">
              <Box sx={{ width: "100%" }}>
                <DropDown
                  name="savingTypeId"
                  control={control}
                  label="Saving Type"
                  options={depositTypeOptions}
                  fullWidth
                />
              </Box>
            </FieldRow>

            <FieldRow label="Transaction Type">
              <Box
                sx={{
                  display: "flex",
                  gap: 2,
                  opacity: transactionTypeLocked ? 0.5 : 1,
                  pointerEvents: transactionTypeLocked ? "none" : "auto",
                }}
              >
                <CheckboxInput
                  name="includeShare"
                  control={control}
                  label="Share"
                  size="small"
                  color="primary"
                  labelPlacement="end"
                />
                <CheckboxInput
                  name="includeSaving"
                  control={control}
                  label="Saving"
                  size="small"
                  color="primary"
                  labelPlacement="end"
                />
                <CheckboxInput
                  name="includeLoan"
                  control={control}
                  label="Loan"
                  size="small"
                  color="primary"
                  labelPlacement="end"
                />
              </Box>
            </FieldRow>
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
            <FieldRow label="Share Type">
              <Box sx={{ width: "100%" }}>
                <DropDown
                  name="shareTypeId"
                  control={control}
                  label="Share Type"
                  options={shareTypeOptions}
                  fullWidth
                />
              </Box>
            </FieldRow>

            <FieldRow label="Loan Type">
              <Box sx={{ width: "100%" }}>
                <DropDown
                  name="loanTypeId"
                  control={control}
                  label="Loan Type"
                  options={loanMasterListOptions}
                  fullWidth
                />
              </Box>
            </FieldRow>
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
            <OrderByField<MemberAccountDetailNoFormValues>
              control={control}
              name="orderBy"
              reportKey="member-account-detail-no-report"
              disabled={isLoading || isSorting}
              onSelectionChange={(value) => void onSortChange(value)}
            />

            <Box
              display="flex"
              justifyContent="center"
              alignItems="center"
              gap={5}
              width="100%"
            >
              <ViewReportButton<MemberAccountDetailNoFormValues>
                control={control}
                handleSubmit={handleSubmit}
                onSubmit={onSubmit}
                setValue={setValue}
                loading={isLoading}
              />
              <ClearFormButton setValue={setValue} clearFields={[]} />
            </Box>
          </Box>
        </Paper>

        {showReport && (
          <>
            {isSorting && <LinearProgress />}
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
                autoScroll={shouldScroll}
              />
            </Box>
          </>
        )}
      </Box>
    </>
  );
}

export default React.memo(MemberAccountDetailNoForm);
