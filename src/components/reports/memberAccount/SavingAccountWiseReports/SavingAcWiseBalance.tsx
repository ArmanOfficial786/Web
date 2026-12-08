// "use client";
// import Box from "@mui/material/Box";
// import Divider from "@mui/material/Divider";
// import Grid from "@mui/material/Grid";
// import Paper from "@mui/material/Paper";
// import Typography from "@mui/material/Typography";
// import React, { lazy, useRef } from "react";
// import type {
//   Control,
//   SubmitHandler,
//   UseFormHandleSubmit,
//   UseFormSetValue,
// } from "react-hook-form";

// import { type SavingAcWiseBalanceResponseExtended } from "@/app/(home)/(sidebar)/MemberAc/SavingAcWiseReport/SavingAcWiseBalanceReport/page";
// import Preloader from "@/components/PreLoader/preloader";
// import ClearFormButton from "@/components/reportForm/Common/ClearFormButton";
// import CollectionCenterField from "@/components/reportForm/Common/CollectionCenter";
// import DateFields from "@/components/reportForm/Common/DateFiels";
// import OfficeNameField from "@/components/reportForm/Common/OfficeNameField";
// import OrderByField from "@/components/reportForm/Common/OrderByFields";
// import ReportIframe from "@/components/reportForm/Common/ReportIframe";
// import ReportNavigation, {
//   type ReportFormat,
// } from "@/components/reportForm/Common/ReportNavigation";
// import SelectGroupField from "@/components/reportForm/Common/SelectGroupField";
// import ViewReportButton from "@/components/reportForm/Common/ViewReportButton";
// import AccountStatus from "@/components/reportForm/MemberAccount/AccountStatus";
// import Collector from "@/components/reportForm/MemberAccount/Collector";
// import DepositType from "@/components/reportForm/MemberAccount/DepositType";
// import { type SavingAcWiseBalanceRequest } from "types/api/api";

// export type { ReportFormat };

// interface SavingAcWiseBalanceProps {
//   control: Control<SavingAcWiseBalanceRequest>;
//   handleSubmit: UseFormHandleSubmit<SavingAcWiseBalanceRequest>;
//   onSubmit: SubmitHandler<SavingAcWiseBalanceRequest>;
//   setValue: UseFormSetValue<SavingAcWiseBalanceRequest>;
//   reportState: SavingAcWiseBalanceResponseExtended;
//   reportKey: number;
//   onPageChange: (page: number) => void;
//   onDownload: (format: ReportFormat) => void | Promise<void>;
// }

// function SavingAcWiseBalance({
//   control,
//   handleSubmit,
//   onSubmit,
//   setValue,
//   reportState,
//   reportKey,
//   onPageChange,
//   onDownload,
// }: SavingAcWiseBalanceProps) {
//   const { isLoading, pdfData, pagination } = reportState;
//   const showReport = Boolean(pdfData);

//   const reportRef = useRef<HTMLDivElement>(null);
//   const scrollToReport = () =>
//     reportRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });

//   const userID = 160;

//   return (
//     <>
//       {isLoading && (
//         <Box
//           sx={{
//             position: "fixed",
//             inset: 0,
//             zIndex: 9999,
//             display: "flex",
//             alignItems: "center",
//             justifyContent: "center",
//             backgroundColor: "rgba(255,255,255,0.7)",
//             backdropFilter: "blur(2px)",
//           }}
//         >
//           <Preloader />
//         </Box>
//       )}

//       <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
//         {/* ── FORM ─────────────────────────────────────────────────────── */}
//         <Paper variant="outlined" sx={{ p: 0.3 }}>
//           <Typography
//             variant="h6"
//             sx={{ color: "primary.main", fontWeight: 600, fontSize: 16, mb: 1 }}
//           >
//             Saving A/C Wise Balance
//           </Typography>
//           <Divider />

//           <Box
//             sx={{
//               display: "grid",
//               gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
//               gap: 2,
//             }}
//           >
//             <DateFields
//               control={control}
//               showFromDate={false}
//               toDateLabel="Till Date"
//               toDateName="tillDate"
//             />
//             <DepositType control={control} depositTypeFieldName="depositId" />
//           </Box>
//           <Divider sx={{ mb: 0.5 }} />

//           <Box
//             sx={{
//               display: "grid",
//               gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
//               gap: 2,
//             }}
//           >
//             <AccountStatus control={control} name="status" />
//             <Collector
//               control={control}
//               collectorFieldName="collectorId"
//               userId={userID}
//             />
//           </Box>
//           <Divider sx={{ mb: 0.5 }} />

//           <Box
//             sx={{
//               display: "grid",
//               gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
//               gap: 2,
//             }}
//           >
//             <OfficeNameField<SavingAcWiseBalanceRequest>
//               control={control}
//               branchFieldName="branchSelected"
//               multiple={false}
//             />
//             <CollectionCenterField<SavingAcWiseBalanceRequest>
//               control={control}
//               setValue={setValue}
//               branchFieldName="branchSelected"
//               collectionCenterFieldName="collectionCenterId"
//             />
//           </Box>
//           <Divider sx={{ mb: 0.5 }} />

//           <Box
//             sx={{
//               display: "grid",
//               gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
//               gap: 2,
//             }}
//           >
//             <SelectGroupField<SavingAcWiseBalanceRequest>
//               control={control}
//               setValue={setValue}
//               branchFieldName="branchSelected"
//               collectionCenterFieldName="collectionCenterId"
//               groupFieldName="memberGroupId"
//             />
//             <OrderByField<SavingAcWiseBalanceRequest>
//               control={control}
//               name="orderBy"
//               reportKey="saving-wise-balance-report"
//             />
//           </Box>
//           <Divider sx={{ mb: 0.5 }} />

//           <Grid container spacing={1} alignItems="center">
//             <Grid size={{ xs: 12, md: 6 }}>
//               <Box
//                 display="flex"
//                 justifyContent="center"
//                 alignItems="center"
//                 gap={5}
//                 width="100%"
//               >
//                 <ViewReportButton<SavingAcWiseBalanceRequest>
//                   control={control}
//                   handleSubmit={handleSubmit}
//                   onSubmit={onSubmit}
//                   setValue={setValue}
//                   loading={isLoading}
//                   onBeforeSubmit={scrollToReport}
//                 />
//                 <ClearFormButton setValue={setValue} clearFields={[]} />
//               </Box>
//             </Grid>
//           </Grid>
//         </Paper>

//         {/* ── REPORT VIEWER ─────────────────────────────────────────────── */}
//         {showReport && (
//           <>
//             <ReportNavigation
//               pdfData={pdfData ?? ""}
//               currentPage={currentPage}
//               totalPages={totalPages}
//               onPageChange={onPageChange}
//               onDownload={onDownload}
//             />

//             <Box ref={reportRef}>
//               <ReportIframe
//                 src={pdfData!}
//                 page={currentPage}
//                 totalPages={totalPages}
//                 onPageChange={onPageChange}
//               />
//             </Box>
//           </>
//         )}
//       </Box>
//     </>
//   );
// }

// export default React.memo(SavingAcWiseBalance);

// src/components/reports/memberAccount/SavingAccountWiseReports/SavingAcWiseBalance.tsx
"use client";

import type { SavingAcWiseBalanceResponseExtended } from "@/app/(home)/(sidebar)/MemberAc/SavingAcWiseReport/SavingAcWiseBalanceReport/page";
import Preloader from "@/components/PreLoader/preloader";
import CheckboxInput from "@/components/form/CheckboxInput";
import ClearFormButton from "@/components/reportForm/Common/ClearFormButton";
import CollectionCenterField from "@/components/reportForm/Common/CollectionCenter";
import DateFields from "@/components/reportForm/Common/DateFiels";
import OfficeNameField from "@/components/reportForm/Common/OfficeNameField";
import OrderByField from "@/components/reportForm/Common/OrderByFields";
import ReportIframe from "@/components/reportForm/Common/ReportIframe";
import ReportNavigation, {
  type ReportFormat,
} from "@/components/reportForm/Common/ReportNavigation";
import SelectGroupField from "@/components/reportForm/Common/SelectGroupField";
import ViewReportButton from "@/components/reportForm/Common/ViewReportButton";
import { VisualReportSwitch } from "@/components/reportForm/Common/VisualReportSwitch";
import AccountStatus from "@/components/reportForm/MemberAccount/AccountStatus";
import Collector from "@/components/reportForm/MemberAccount/Collector";
import DepositType from "@/components/reportForm/MemberAccount/DepositType";
import {
  Box,
  Divider,
  Grid,
  LinearProgress,
  Paper,
  Typography,
} from "@mui/material";
import React, { useEffect, useRef } from "react";
import type {
  Control,
  SubmitHandler,
  UseFormHandleSubmit,
  UseFormSetValue,
} from "react-hook-form";
import type { SavingAcWiseBalanceRequest } from "types/api/api";

export type { ReportFormat };

// every swagger field becomes optional and non-null, like the form values (yup gives undefined, never null)
type WithoutNull<T> = { [K in keyof T]?: Exclude<T[K], null> };

export type SavingAcWiseBalanceFormValues = WithoutNull<
  Omit<SavingAcWiseBalanceRequest, "branchSelected">
> & {
  branchId?: number[];
  branchSelected?: string;
};

interface SavingAcWiseBalanceProps {
  control: Control<SavingAcWiseBalanceFormValues>;
  handleSubmit: UseFormHandleSubmit<SavingAcWiseBalanceFormValues>;
  onSubmit: SubmitHandler<SavingAcWiseBalanceFormValues>;
  onSortChange: (orderBy: string) => void | Promise<void>;
  setValue: UseFormSetValue<SavingAcWiseBalanceFormValues>;
  reportState: SavingAcWiseBalanceResponseExtended;
  onPageChange: (page: number) => void;
  onDownload: (format: ReportFormat) => void | Promise<void>;
}

function SavingAcWiseBalance({
  control,
  handleSubmit,
  onSubmit,
  onSortChange,
  setValue,
  reportState,
  onPageChange,
  onDownload,
}: SavingAcWiseBalanceProps) {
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
            Saving A/C Wise Balance
          </Typography>
          <Divider sx={{ mb: 1 }} />

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
              gap: 2,
            }}
          >
            <DateFields<SavingAcWiseBalanceFormValues>
              control={control}
              showFromDate={false}
              toDateLabel="Till Date"
              toDateName="tillDate"
              mode="BS"
            />
            <DepositType<SavingAcWiseBalanceFormValues>
              control={control}
              depositTypeFieldName="depositId"
            />
          </Box>
          <Divider sx={{ mb: 0.5 }} />

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
              gap: 2,
            }}
          >
            <AccountStatus<SavingAcWiseBalanceFormValues>
              control={control}
              name="status"
            />
            <Collector<SavingAcWiseBalanceFormValues>
              control={control}
              collectorFieldName="collectorId"
            />
          </Box>
          <Divider sx={{ mb: 0.5 }} />

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
              gap: 2,
            }}
          >
            <OfficeNameField<SavingAcWiseBalanceFormValues>
              control={control}
              branchFieldName="branchId"
              multiple={true}
            />
            <CollectionCenterField<SavingAcWiseBalanceFormValues>
              control={control}
              setValue={setValue}
              branchFieldName="branchId"
              collectionCenterFieldName="collectionCenterId"
            />
          </Box>
          <Divider sx={{ mb: 0.5 }} />

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
              gap: 2,
            }}
          >
            <SelectGroupField<SavingAcWiseBalanceFormValues>
              control={control}
              setValue={setValue}
              branchFieldName="branchId"
              collectionCenterFieldName="collectionCenterId"
              groupFieldName="memberGroupId"
            />
            <OrderByField<SavingAcWiseBalanceFormValues>
              control={control}
              name="orderBy"
              reportKey="saving-wise-balance-report"
              disabled={isLoading || isSorting}
              onSelectionChange={(value) => void onSortChange(value)}
            />
          </Box>
          <Divider sx={{ mb: 0.5 }} />

          <Box
            sx={{
              display: "flex",
              justifyContent: "space-around",
              alignItems: "center",
              gap: 2,
            }}
          >
            <CheckboxInput
              name="sameCompanyName"
              control={control}
              label="Same Company"
              size="small"
              color="primary"
              labelPlacement="end"
            />
            <CheckboxInput
              name="enableCollectionCenter"
              control={control}
              label="Enable Collection Center"
              size="small"
              color="primary"
              labelPlacement="end"
            />
            <CheckboxInput
              name="enableGroup"
              control={control}
              label="Enable Group"
              size="small"
              color="primary"
              labelPlacement="end"
            />
          </Box>
          <Divider sx={{ mb: 0.5 }} />

          <VisualReportSwitch<SavingAcWiseBalanceFormValues>
            control={control}
            name="visualReport"
          />
          <Divider sx={{ mb: 0.5 }} />

          <Grid container spacing={1} sx={{ alignItems: "center" }}>
            <Grid size={{ xs: 12, md: 6 }}>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  gap: 5,
                  width: "100%",
                }}
              >
                <ViewReportButton<SavingAcWiseBalanceFormValues>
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
                    "depositId",
                    "status",
                    "collectorId",
                    "branchId",
                    "collectionCenterId",
                    "memberGroupId",
                    "orderBy",
                    "visualReport",
                    "sameCompanyName",
                    "enableCollectionCenter",
                    "enableGroup",
                  ]}
                />
              </Box>
            </Grid>
          </Grid>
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

export default React.memo(SavingAcWiseBalance);
