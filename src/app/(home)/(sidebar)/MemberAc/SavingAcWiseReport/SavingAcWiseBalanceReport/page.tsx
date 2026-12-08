// "use client";

// import SavingAcWiseBalance from "@/components/reports/memberAccount/SavingAccountWiseReports/SavingAcWiseBalance";
// import memberAccountService from "@/services/memberAccount/memberAccountService";
// import { responseToBlob } from "@/utilis/Constants/blobConverter";
// import { extractFilenameFromResponse } from "@/utilis/Constants/extractFilenameFromResponse";
// import {
//   DefaultPagination,
//   type ReportFormat,
// } from "@/utilis/Constants/reportConstants";
// import { yupResolver } from "@hookform/resolvers/yup";
// import React, { useCallback, useEffect, useMemo, useState } from "react";
// import { type SubmitHandler, useForm } from "react-hook-form";
// import { toast } from "react-toastify";
// import {
//   type Pagination,
//   type SavingAcWiseBalanceRequest,
// } from "types/api/api";
// import type { ReportResponseDtos } from "types/reportTypes";
// import * as yup from "yup";

// export interface SavingAcWiseBalanceResponseExtended extends ReportResponseDtos {
//   isLoading: boolean;
//   pagination?: Pagination;
// }

// const schema: yup.ObjectSchema<SavingAcWiseBalanceRequest> = yup.object({
//   tillDate: yup.string().nullable(),
//   branchName: yup.string().nullable().optional(),
//   depositId: yup.number().optional().default(-1),
//   branchSelected: yup.string().nullable().optional().default(""),
//   status: yup.string().nullable().optional().default("0"),
//   collectorId: yup.number().optional().default(-1),
//   memberGroupId: yup.number().optional().default(-1),
//   collectionCenterId: yup.number().optional().default(-1),
//   sameCompanyName: yup.boolean().optional().default(true),
//   enableCollectionCenter: yup.boolean().optional().default(true),
//   enableGroup: yup.boolean().optional().default(true),
//   orderBy: yup.string().nullable().optional().default(""),
//   visualReport: yup.boolean().optional().default(false),
// });

// const toRequest = (
//   v: SavingAcWiseBalanceRequest,
// ): SavingAcWiseBalanceRequest => ({
//   tillDate: v.tillDate || null,
//   depositId: v.depositId,
//   branchSelected: v.branchSelected,
//   branchName: v.branchName,
//   status: v.status || null,
//   collectorId: v.collectorId,
//   memberGroupId: v.memberGroupId,
//   collectionCenterId: v.collectionCenterId,
//   sameCompanyName: v.sameCompanyName,
//   enableCollectionCenter: v.enableCollectionCenter,
//   enableGroup: v.enableGroup,
//   orderBy: v.orderBy || "",
//   visualReport: v.visualReport ?? false,
// });

// const parsePaginationHeader = (raw: string): Pagination => {
//   try {
//     return raw ? (JSON.parse(raw) as Pagination) : DefaultPagination;
//   } catch {
//     return DefaultPagination;
//   }
// };

// function Page(): React.ReactElement {
//   const [reportState, setReportState] =
//     useState<SavingAcWiseBalanceResponseExtended>({ isLoading: false });
//   const [lastRequest, setLastRequest] =
//     useState<SavingAcWiseBalanceRequest | null>(null);
//   const [reportKey, setReportKey] = useState(0);

//   const { control, handleSubmit, setValue } =
//     useForm<SavingAcWiseBalanceRequest>({
//       resolver: yupResolver(schema),
//       defaultValues: useMemo(() => schema.getDefault(), []),
//     });

//   const callApi = useCallback(
//     (request: SavingAcWiseBalanceRequest, format: string) =>
//       memberAccountService.api.savingAcWiseBalanceReportCreate(request, {
//         format,
//       }),
//     [],
//   );

//   const fetchReport = useCallback(
//     async (request: SavingAcWiseBalanceRequest): Promise<void> => {
//       setReportState((prev) => {
//         if (prev.pdfData) URL.revokeObjectURL(prev.pdfData);
//         return { isLoading: true };
//       });

//       try {
//         const res = await callApi(request, "VIEW");
//         const raw =
//           (res.headers as Record<string, string>)["x-pagination"] ?? "";
//         const pagination = parsePaginationHeader(raw);
//         const blob = responseToBlob(res.data, "PDF");
//         const pdfData = URL.createObjectURL(blob);

//         setLastRequest(request);
//         setReportKey((key) => key + 1);
//         setReportState({ isLoading: false, pdfData, pagination });
//       } catch {
//         setReportState((prev) => ({ ...prev, isLoading: false }));
//       }
//     },
//     [callApi],
//   );

//   const handleDownload = useCallback(
//     async (format: ReportFormat): Promise<void> => {
//       if (!lastRequest) {
//         toast.warning("Please view the report before exporting.");
//         return;
//       }

//       try {
//         const res = await callApi(lastRequest, format);
//         const blob = responseToBlob(res.data, format);
//         const url = URL.createObjectURL(blob);
//         const link = document.createElement("a");
//         link.href = url;
//         link.download = extractFilenameFromResponse(
//           res,
//           format,
//           "SavingAcWiseBalance",
//         );
//         document.body.appendChild(link);
//         link.click();
//         document.body.removeChild(link);
//         URL.revokeObjectURL(url);
//       } catch {
//         toast.error("Failed to download file.");
//       }
//     },
//     [callApi, lastRequest],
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

//   const onSubmit: SubmitHandler<SavingAcWiseBalanceRequest> = useCallback(
//     (formData) => fetchReport(toRequest(formData)),
//     [fetchReport],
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
//     <SavingAcWiseBalance
//       control={control}
//       handleSubmit={handleSubmit}
//       onSubmit={onSubmit}
//       setValue={setValue}
//       reportState={reportState}
//       reportKey={reportKey}
//       onPageChange={handlePageChange}
//       onDownload={handleDownload}
//     />
//   );
// }

// export default Page;

// src/app/(home)/(sidebar)/MemberAc/SavingAcWiseReport/SavingAcWiseBalanceReport/page.tsx
"use client";

import { yupResolver } from "@hookform/resolvers/yup";
import React, { useCallback, useEffect, useState } from "react";
import { useForm, type SubmitHandler } from "react-hook-form";
import { toast } from "react-toastify";
import type { Pagination, SavingAcWiseBalanceRequest } from "types/api/api";
import * as yup from "yup";

import SavingAcWiseBalance, {
  type SavingAcWiseBalanceFormValues,
} from "@/components/reports/memberAccount/SavingAccountWiseReports/SavingAcWiseBalance";
import { useReportFormContext } from "@/contexts/ReportFormContext";
import memberAccountService from "@/services/memberAccount/memberAccountService";
import { responseToBlob } from "@/utilis/Constants/blobConverter";
import { extractFilenameFromResponse } from "@/utilis/Constants/extractFilenameFromResponse";
import {
  DefaultPagination,
  ReportFormat,
} from "@/utilis/Constants/reportConstants";

export interface SavingAcWiseBalanceResponseExtended {
  pdfData?: string;
  isLoading: boolean;
  isSorting?: boolean;
  shouldScroll?: boolean;
  pagination?: Pagination;
}

const schema: yup.ObjectSchema<SavingAcWiseBalanceFormValues> = yup
  .object({
    tillDate: yup.string().optional().default(""),
    depositId: yup.number().optional().default(-1),
    branchId: yup.array().of(yup.number().required()).optional().default([2]),
    branchSelected: yup.string().optional().default(""),
    branchName: yup.string().optional().default("All"),
    status: yup.string().optional().default("0"),
    collectorId: yup.number().optional().default(-1),
    memberGroupId: yup.number().optional().default(-1),
    collectionCenterId: yup.number().optional().default(-1),
    sameCompanyName: yup.boolean().optional().default(true),
    enableCollectionCenter: yup.boolean().optional().default(false),
    enableGroup: yup.boolean().optional().default(false),
    orderBy: yup.string().optional().default(""),
    visualReport: yup.boolean().optional().default(false),
  })
  .required();

function SavingAcWiseBalancePage(): React.ReactElement {
  const { branchOptions } = useReportFormContext();

  const [reportState, setReportState] =
    useState<SavingAcWiseBalanceResponseExtended>({ isLoading: false });
  const [lastRequest, setLastRequest] =
    useState<SavingAcWiseBalanceRequest | null>(null);

  const { control, handleSubmit, setValue } =
    useForm<SavingAcWiseBalanceFormValues>({
      resolver: yupResolver(schema),
      defaultValues: schema.getDefault(),
    });

  const toRequest = useCallback(
    (v: SavingAcWiseBalanceFormValues): SavingAcWiseBalanceRequest => {
      const selectedIds = (v.branchId ?? []).map(Number).filter((id) => id > 0);
      const allIds = branchOptions
        .map((option) => Number(option.id))
        .filter((id) => id > 0);
      const resolvedIds = selectedIds.length === 0 ? allIds : selectedIds;
      const branchName =
        branchOptions
          .filter((option) => resolvedIds.includes(Number(option.id)))
          .map((option) => option.name)
          .join(", ") ||
        v.branchName ||
        "All";

      return {
        tillDate: v.tillDate || null,
        depositId: v.depositId,
        branchSelected: selectedIds.length === 0 ? "-1" : resolvedIds.join(","),
        branchName: branchName || undefined,
        status: v.status || null,
        orderBy: v.orderBy || "",
        collectorId: v.collectorId,
        memberGroupId: v.memberGroupId,
        collectionCenterId: v.collectionCenterId,
        enableCollectionCenter: v.enableCollectionCenter ?? false,
        enableGroup: v.enableGroup ?? false,
        sameCompanyName: v.sameCompanyName ?? false,
        visualReport: v.visualReport ?? false,
      };
    },
    [branchOptions],
  );

  const callApi = useCallback(
    (
      request: SavingAcWiseBalanceRequest,
      format: string,
      silentSuccess = false,
    ) =>
      memberAccountService.api.savingAcWiseBalanceReportCreate(
        request,
        { format },
        { silentSuccess },
      ),
    [],
  );

  const fetchReport = useCallback(
    async (
      request: SavingAcWiseBalanceRequest,
      options?: { quiet?: boolean },
    ): Promise<void> => {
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
            return raw ? (JSON.parse(raw) as Pagination) : DefaultPagination;
          } catch {
            return DefaultPagination;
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
      } catch {
        setReportState((prev) => ({
          ...prev,
          isLoading: false,
          isSorting: false,
        }));
      }
    },
    [callApi],
  );

  const handleDownload = useCallback(
    async (format: ReportFormat): Promise<void> => {
      if (!lastRequest) {
        toast.warning("Please view the report before exporting.");
        return;
      }
      try {
        const res = await callApi(lastRequest, format);
        const blob = responseToBlob(res.data, format);
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = extractFilenameFromResponse(
          res,
          format,
          "SavingAcWiseBalance",
        );
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      } catch {
        toast.error("Failed to download file.");
      }
    },
    [callApi, lastRequest],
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

  const onSubmit: SubmitHandler<SavingAcWiseBalanceFormValues> = useCallback(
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
    <SavingAcWiseBalance
      control={control}
      handleSubmit={handleSubmit}
      onSubmit={onSubmit}
      onSortChange={handleSortChange}
      setValue={setValue}
      reportState={reportState}
      onPageChange={handlePageChange}
      onDownload={handleDownload}
    />
  );
}

export default SavingAcWiseBalancePage;
