"use client";

import MemberSummaryForm, {
  type ReportFormat,
} from "@/components/reports/memberAccount/SavingAccountWiseReports/MemberSummaryForm";
import { useReportFormContext } from "@/contexts/ReportFormContext";
import memberAccountService from "@/services/memberAccount/memberAccountService";
import { responseToBlob } from "@/utilis/Constants/blobConverter";
import { extractFilenameFromResponse } from "@/utilis/Constants/extractFilenameFromResponse";
import { DefaultPagination } from "@/utilis/Constants/reportConstants";
import { yupResolver } from "@hookform/resolvers/yup";
import { useCallback, useEffect, useState } from "react";
import { useForm, type SubmitHandler } from "react-hook-form";
import type { MemberSummaryRequest, Pagination } from "types/api/api";
import * as yup from "yup";

export interface MemberSummaryFormValues extends Omit<
  MemberSummaryRequest,
  "branchIds"
> {
  branchId?: number[];
}

export interface MemberSummaryResponseExtended {
  pdfData?: string;
  isLoading: boolean;
  isSorting?: boolean;
  shouldScroll?: boolean;
  pagination?: Pagination;
}

function normalizeBsDate(value?: string | null): string | undefined {
  if (!value) return undefined;
  return value.replace(/-/g, "/");
}

const schema: yup.ObjectSchema<MemberSummaryFormValues> = yup
  .object({
    tillDate: yup
      .string()
      .required("Till Date is required")
      .nullable()
      .optional()
      .typeError("Till Date must be a valid date")
      .default(""),
    branchId: yup.array().of(yup.number().required()).optional().default([2]),
    branchName: yup.string().nullable().optional().default("All"),
    collectionCenterId: yup.string().nullable().optional().default("-1"),
    memberGroupId: yup.string().nullable().optional().default("-1"),
    enableCollectionCenterGroup: yup.boolean().optional().default(false),
    enableMemberGroupGroup: yup.boolean().optional().default(false),
    sameCompanyName: yup.boolean().optional().default(true),
    orderBy: yup.string().nullable().optional().default(""),
    visualReport: yup.boolean().optional().default(false),
  })
  .required();

export default function MemberSummaryPage() {
  const [reportState, setReportState] = useState<MemberSummaryResponseExtended>(
    { isLoading: false },
  );
  const [lastRequest, setLastRequest] = useState<MemberSummaryRequest | null>(
    null,
  );
  const { branchOptions } = useReportFormContext();

  const { control, handleSubmit, setValue, reset } =
    useForm<MemberSummaryFormValues>({
      resolver: yupResolver(schema),
      defaultValues: schema.getDefault(),
    });

  const toRequest = useCallback(
    (form: MemberSummaryFormValues): MemberSummaryRequest => {
      const selectedIds = (form.branchId ?? [])
        .map(Number)
        .filter((id) => id > 0);
      const allIds = branchOptions
        .map((o) => Number(o.id))
        .filter((id) => id > 0);
      const isAll = selectedIds.length === 0;
      const resolvedIds = isAll ? allIds : selectedIds;

      const branchName =
        branchOptions
          .filter((o) => resolvedIds.includes(Number(o.id)))
          .map((o) => o.name)
          .join(", ") || "All";

      return {
        tillDate: normalizeBsDate(form.tillDate),
        branchIds: resolvedIds.join(","),
        branchName,
        collectionCenterId: form.collectionCenterId || undefined,
        memberGroupId: form.memberGroupId || undefined,
        enableCollectionCenterGroup: form.enableCollectionCenterGroup ?? false,
        enableMemberGroupGroup: form.enableMemberGroupGroup ?? false,
        sameCompanyName: form.sameCompanyName ?? true,
        orderBy: form.orderBy || "",
        visualReport: form.visualReport ?? false,
      };
    },
    [branchOptions],
  );

  const callApi = useCallback(
    (
      request: MemberSummaryRequest,
      format: string,
      silentSuccess = false,
    ) =>
      memberAccountService.api.memberSummaryCreate(
        request,
        { format },
        { silentSuccess },
      ),
    [],
  );

  const fetchReport = useCallback(
    async (
      request: MemberSummaryRequest,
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
      link.download = extractFilenameFromResponse(res, format, "MemberSummary");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    },
    [callApi, lastRequest],
  );

  const onSubmit: SubmitHandler<MemberSummaryFormValues> = useCallback(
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
    <MemberSummaryForm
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
