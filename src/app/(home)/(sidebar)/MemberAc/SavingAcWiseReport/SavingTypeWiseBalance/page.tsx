// "use client";

// import SavingTypeWiseBalanceForm, {
//   type ReportFormat,
// } from "@/components/reports/memberAccount/SavingAccountWiseReports/savingTypeWiseBalanceForm";
// import memberAccountService from "@/services/memberAccount/memberAccountService";
// import { responseToBlob } from "@/utilis/Constants/blobConverter";
// import { extractFilenameFromResponse } from "@/utilis/Constants/extractFilenameFromResponse";
// import { yupResolver } from "@hookform/resolvers/yup";
// import { useCallback, useEffect, useState } from "react";
// import { useForm, type SubmitHandler } from "react-hook-form";
// import type { Pagination, SavingTypeWiseBalanceRequest } from "types/api/api";
// import * as yup from "yup";

// export interface SavingTypeWiseBalanceFormValues extends Omit<
//   SavingTypeWiseBalanceRequest,
//   "branchId"
// > {
//   branchId?: number;
// }

// export interface SavingTypeWiseBalanceResponseExtended {
//   pdfData?: string;
//   isLoading: boolean;
//   pagination?: Pagination;
// }

// const DEFAULT_PAGINATION: Pagination = {
//   currentPage: 1,
//   totalPages: 1,
//   totalRecord: 0,
//   pageSize: 1,
//   hasNextPage: false,
//   hasPreviousPage: false,
// };

// function normalizeBsDate(value?: string | null): string | undefined {
//   if (!value) return undefined;
//   return value.replace(/-/g, "/");
// }

// const schema: yup.ObjectSchema<SavingTypeWiseBalanceFormValues> = yup
//   .object({
//     fromDate: yup
//       .string()
//       .required("From Date is required")
//       .nullable()
//       .optional()
//       .typeError("From Date must be a valid date"),
//     toDate: yup
//       .string()
//       .required("To Date is required")
//       .nullable()
//       .optional()
//       .typeError("To Date must be a valid date")
//       .test("date-order", "To Date cannot be before From Date", function (val) {
//         const { fromDate } = this.parent as { fromDate: string | null };
//         if (!fromDate || !val) return true;
//         return String(val) >= String(fromDate);
//       }),
//     branchId: yup.number().optional().default(2),
//     branchName: yup.string().nullable().optional().default(""),
//     collectionCenterId: yup.string().nullable().optional().default(""),
//     memberGroupId: yup.string().nullable().optional().default("-1"),
//     collectorId: yup.string().nullable().optional().default("-1"),
//     orderBy: yup.string().nullable().optional().default(""),
//     isNepali: yup.boolean().optional().default(false),
//     openingBalance: yup.boolean().optional().default(false),
//     percentageBalance: yup.boolean().optional().default(false),
//     groupByBranch: yup.boolean().optional().default(false),
//     groupByCollectionCenter: yup.boolean().optional().default(false),
//     groupByMemberGroup: yup.boolean().optional().default(false),
//     viewCollector: yup.boolean().optional().default(false),
//     viewDetail: yup.boolean().optional().default(true),
//     sameCompanyName: yup.boolean().optional().default(true),
//     visualReport: yup.boolean().optional().default(false),

//   })
//   .required();

// export default function SavingTypeWiseBalancePage() {
//   const [reportState, setReportState] =
//     useState<SavingTypeWiseBalanceResponseExtended>({ isLoading: false });
//   const [lastRequest, setLastRequest] =
//     useState<SavingTypeWiseBalanceRequest | null>(null);

//   const { control, handleSubmit, setValue, reset } =
//     useForm<SavingTypeWiseBalanceFormValues>({
//       resolver: yupResolver(schema),
//       defaultValues: schema.getDefault(),
//     });

//   const toRequest = useCallback(
//     (form: SavingTypeWiseBalanceFormValues): SavingTypeWiseBalanceRequest => ({
//       fromDate: normalizeBsDate(form.fromDate),
//       toDate: normalizeBsDate(form.toDate),
//       branchId: form.branchId != null ? String(form.branchId) : undefined,
//       branchName: form.branchName || undefined,
//       collectionCenterId: form.collectionCenterId || undefined,
//       memberGroupId: form.memberGroupId || undefined,
//       collectorId: form.collectorId || undefined,
//       orderBy: form.orderBy || "",
//       isNepali: form.isNepali ?? false,
//       openingBalance: form.openingBalance ?? false,
//       percentageBalance: form.percentageBalance ?? false,
//       groupByBranch: form.groupByBranch ?? false,
//       groupByCollectionCenter: form.groupByCollectionCenter ?? false,
//       groupByMemberGroup: form.groupByMemberGroup ?? false,
//       viewCollector: form.viewCollector ?? false,
//       viewDetail: form.viewDetail ?? true,
//       sameCompanyName: form.sameCompanyName ?? true,
//       visualReport: form.visualReport ?? false,
//     }),
//     [],
//   );

//   const callApi = useCallback(
//     (request: SavingTypeWiseBalanceRequest, format: string) =>
//       memberAccountService.api.savingTypeWiseBalanceCreate(request, {
//         format,
//       }),
//     [],
//   );

//   const fetchReport = useCallback(
//     async (request: SavingTypeWiseBalanceRequest) => {
//       setReportState((prev) => {
//         if (prev.pdfData) URL.revokeObjectURL(prev.pdfData);
//         return { isLoading: true };
//       });

//       try {
//         const res = await callApi(request, "VIEW");

//         const raw =
//           (res.headers as Record<string, string>)["x-pagination"] ?? "";
//         const pagination: Pagination = (() => {
//           try {
//             return raw ? (JSON.parse(raw) as Pagination) : DEFAULT_PAGINATION;
//           } catch {
//             return DEFAULT_PAGINATION;
//           }
//         })();

//         const blob = responseToBlob(res.data, "PDF");
//         const pdfData = URL.createObjectURL(blob);

//         setLastRequest(request);
//         setReportState({ isLoading: false, pdfData, pagination });
//       } catch (err) {
//         setReportState({ isLoading: false });
//         throw err;
//       }
//     },
//     [callApi],
//   );

//   const handlePageChange = useCallback((newPage: number) => {
//     setReportState((prev) => {
//       const total = prev.pagination?.totalPages ?? 1;
//       const clamped = Math.max(1, Math.min(newPage, total));
//       return {
//         ...prev,
//         pagination: { ...prev.pagination, currentPage: clamped },
//       };
//     });
//   }, []);

//   const handleDownload = useCallback(
//     async (format: ReportFormat) => {
//       if (!lastRequest) return;

//       const res = await callApi(lastRequest, format);
//       const blob = responseToBlob(res.data, format);
//       const url = URL.createObjectURL(blob);
//       const link = document.createElement("a");
//       link.href = url;
//       link.download = extractFilenameFromResponse(
//         res,
//         format,
//         "SavingTypeWiseBalance",
//       );
//       document.body.appendChild(link);
//       link.click();
//       document.body.removeChild(link);
//       URL.revokeObjectURL(url);
//     },
//     [callApi, lastRequest],
//   );

//   const onSubmit: SubmitHandler<SavingTypeWiseBalanceFormValues> = useCallback(
//     (formData) => fetchReport(toRequest(formData)),
//     [fetchReport, toRequest],
//   );

//   useEffect(() => {
//     return () => {
//       setReportState((prev) => {
//         if (prev.pdfData) URL.revokeObjectURL(prev.pdfData);
//         return prev;
//       });
//     };
//   }, []);

//   return (
//     <SavingTypeWiseBalanceForm
//       control={control}
//       handleSubmit={handleSubmit}
//       onSubmit={onSubmit}
//       setValue={setValue}
//       reset={reset}
//       reportState={reportState}
//       onPageChange={handlePageChange}
//       onDownload={handleDownload}
//     />
//   );
// }

"use client";

import SavingTypeWiseBalanceForm from "@/components/reports/memberAccount/SavingAccountWiseReports/savingTypeWiseBalanceForm";
import memberAccountService from "@/services/memberAccount/memberAccountService";
import { responseToBlob } from "@/utilis/Constants/blobConverter";
import { extractFilenameFromResponse } from "@/utilis/Constants/extractFilenameFromResponse";
import { ReportFormat } from "@/utilis/Constants/reportConstants";
import { yupResolver } from "@hookform/resolvers/yup";
import { useCallback, useEffect, useState } from "react";
import { useForm, type SubmitHandler } from "react-hook-form";
import type { Pagination, SavingTypeWiseBalanceRequest } from "types/api/api";
import * as yup from "yup";

export interface SavingTypeWiseBalanceFormValues extends Omit<
  SavingTypeWiseBalanceRequest,
  "branchId"
> {
  branchId?: number;
}

export interface SavingTypeWiseBalanceResponseExtended {
  pdfData?: string;
  isLoading: boolean;
  isSorting?: boolean;
  shouldScroll?: boolean;
  pagination?: Pagination;
}

const DEFAULT_PAGINATION: Pagination = {
  currentPage: 1,
  totalPages: 1,
  totalRecord: 0,
  pageSize: 1,
  hasNextPage: false,
  hasPreviousPage: false,
};

function normalizeBsDate(value?: string | null): string | undefined {
  if (!value) return undefined;
  return value.replace(/-/g, "/");
}

const schema: yup.ObjectSchema<SavingTypeWiseBalanceFormValues> = yup
  .object({
    fromDate: yup
      .string()
      .required("From Date is required")
      .nullable()
      .optional()
      .typeError("From Date must be a valid date"),
    toDate: yup
      .string()
      .required("To Date is required")
      .nullable()
      .optional()
      .typeError("To Date must be a valid date")
      .test("date-order", "To Date cannot be before From Date", function (val) {
        const { fromDate } = this.parent as { fromDate: string | null };
        if (!fromDate || !val) return true;
        return String(val) >= String(fromDate);
      }),
    branchId: yup.number().optional().default(2),
    branchName: yup.string().nullable().optional().default(""),
    collectionCenterId: yup.string().nullable().optional().default(""),
    memberGroupId: yup.string().nullable().optional().default("-1"),
    collectorId: yup.string().nullable().optional().default("-1"),
    orderBy: yup.string().nullable().optional().default(""),
    language: yup.string().nullable().optional().default("English"),
    openingBalance: yup.boolean().optional().default(false),
    percentageBalance: yup.boolean().optional().default(false),
    groupByBranch: yup.boolean().optional().default(false),
    groupByCollectionCenter: yup.boolean().optional().default(false),
    groupByMemberGroup: yup.boolean().optional().default(false),
    viewCollector: yup.boolean().optional().default(false),
    viewDetail: yup.boolean().optional().default(true),
    sameCompanyName: yup.boolean().optional().default(true),
    visualReport: yup.boolean().optional().default(false),
  })
  .required();

export default function SavingTypeWiseBalancePage() {
  const [reportState, setReportState] =
    useState<SavingTypeWiseBalanceResponseExtended>({ isLoading: false });
  const [lastRequest, setLastRequest] =
    useState<SavingTypeWiseBalanceRequest | null>(null);

  const { control, handleSubmit, setValue, reset } =
    useForm<SavingTypeWiseBalanceFormValues>({
      resolver: yupResolver(schema),
      defaultValues: schema.getDefault(),
    });

  const toRequest = useCallback(
    (form: SavingTypeWiseBalanceFormValues): SavingTypeWiseBalanceRequest => ({
      fromDate: normalizeBsDate(form.fromDate),
      toDate: normalizeBsDate(form.toDate),
      branchId: form.branchId != null ? String(form.branchId) : undefined,
      branchName: form.branchName || undefined,
      collectionCenterId: form.collectionCenterId || undefined,
      memberGroupId: form.memberGroupId || undefined,
      collectorId: form.collectorId || undefined,
      orderBy: form.orderBy || "",
      language: form.language || "English",
      openingBalance: form.openingBalance ?? false,
      percentageBalance: form.percentageBalance ?? false,
      groupByBranch: form.groupByBranch ?? false,
      groupByCollectionCenter: form.groupByCollectionCenter ?? false,
      groupByMemberGroup: form.groupByMemberGroup ?? false,
      viewCollector: form.viewCollector ?? false,
      viewDetail: form.viewDetail ?? true,
      sameCompanyName: form.sameCompanyName ?? true,
      visualReport: form.visualReport ?? false,
    }),
    [],
  );

  const callApi = useCallback(
    (
      request: SavingTypeWiseBalanceRequest,
      format: string,
      silentSuccess = false,
    ) =>
      memberAccountService.api.savingTypeWiseBalanceCreate(
        request,
        { format },
        { silentSuccess },
      ),
    [],
  );

  const fetchReport = useCallback(
    async (
      request: SavingTypeWiseBalanceRequest,
      options?: { quiet?: boolean },
    ) => {
      const quiet = options?.quiet ?? false;
      setReportState((prev) => {
        if (quiet) return { ...prev, isSorting: true };
        if (prev.pdfData) URL.revokeObjectURL(prev.pdfData);
        return { isLoading: true, shouldScroll: false };
      });

      try {
        const res = await callApi(request, "VIEW", quiet);

        const raw =
          (res.headers as Record<string, string>)["x-pagination"] ?? "";
        const pagination: Pagination = (() => {
          try {
            return raw ? (JSON.parse(raw) as Pagination) : DEFAULT_PAGINATION;
          } catch {
            return DEFAULT_PAGINATION;
          }
        })();

        const blob = responseToBlob(res.data, "PDF");
        const pdfData = URL.createObjectURL(blob);

        setLastRequest(request);
        setReportState((prev) => {
          if (quiet && prev.pdfData) URL.revokeObjectURL(prev.pdfData);
          return {
            isLoading: false,
            isSorting: false,
            pdfData,
            pagination,
            shouldScroll: !quiet,
          };
        });
      } catch (err) {
        setReportState((prev) =>
          quiet
            ? { ...prev, isLoading: false, isSorting: false }
            : { isLoading: false },
        );
        throw err;
      }
    },
    [callApi],
  );

  const handlePageChange = useCallback((newPage: number) => {
    setReportState((prev) => {
      const total = prev.pagination?.totalPages ?? 1;
      const clamped = Math.max(1, Math.min(newPage, total));
      return {
        ...prev,
        pagination: { ...prev.pagination, currentPage: clamped },
      };
    });
  }, []);

  const handleDownload = useCallback(
    async (format: ReportFormat) => {
      if (!lastRequest) return;

      const res = await callApi(lastRequest, format);
      const blob = responseToBlob(res.data, format);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = extractFilenameFromResponse(
        res,
        format,
        "SavingTypeWiseBalance",
      );
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    },
    [callApi, lastRequest],
  );

  const onSubmit: SubmitHandler<SavingTypeWiseBalanceFormValues> = useCallback(
    (formData) => fetchReport(toRequest(formData)),
    [fetchReport, toRequest],
  );

  const handleSortChange = useCallback(
    async (orderBy: string) => {
      if (!lastRequest) return;
      await fetchReport({ ...lastRequest, orderBy }, { quiet: true });
    },
    [lastRequest, fetchReport],
  );

  useEffect(() => {
    return () => {
      setReportState((prev) => {
        if (prev.pdfData) URL.revokeObjectURL(prev.pdfData);
        return prev;
      });
    };
  }, []);

  return (
    <SavingTypeWiseBalanceForm
      control={control}
      handleSubmit={handleSubmit}
      onSubmit={onSubmit}
      onSortChange={handleSortChange}
      setValue={setValue}
      reset={reset}
      reportState={reportState}
      onPageChange={handlePageChange}
      onDownload={handleDownload}
    />
  );
}
