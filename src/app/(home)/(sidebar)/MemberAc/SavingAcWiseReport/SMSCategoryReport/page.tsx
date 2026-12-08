"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useForm, type SubmitHandler } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import type { SMSCategoryRequest, Pagination } from "types/api/api";
import SMSCategoryForm, {
  type ReportFormat,
} from "@/components/reports/memberAccount/SavingAccountWiseReports/SMSCategoryForm";
import { responseToBlob } from "@/utilis/Constants/blobConverter";
import { extractFilenameFromResponse } from "@/utilis/Constants/extractFilenameFromResponse";
import { useReportFormContext } from "@/contexts/ReportFormContext";
import memberAccountService from "@/services/memberAccount/memberAccountService";
import { DefaultPagination } from "@/utilis/Constants/reportConstants";

export interface SMSCategoryFormValues extends Omit<
  SMSCategoryRequest,
  "branchId"
> {
  branchId?: number[];
}

export interface SMSCategoryResponseExtended {
  pdfData?: string;
  isLoading: boolean;
  isSorting?: boolean;
  shouldScroll?: boolean;
  pagination?: Pagination;
}

const schema: yup.ObjectSchema<SMSCategoryFormValues> = yup
  .object({
    branchId: yup.array().of(yup.number().required()).optional().default([]),
    branchName: yup.string().nullable().optional().default("All"),
    smsCategoryId: yup.string().nullable().optional().default(""),
    orderBy: yup.string().nullable().optional().default(""),
    sameCompanyName: yup.boolean().optional().default(true),
    visualReport: yup.boolean().optional().default(false),
  })
  .required();

export default function SMSCategoryPage() {
  const [reportState, setReportState] = useState<SMSCategoryResponseExtended>({
    isLoading: false,
  });
  const [lastRequest, setLastRequest] = useState<SMSCategoryRequest | null>(
    null,
  );
  const { branchOptions } = useReportFormContext();

  const { control, handleSubmit, setValue, reset } =
    useForm<SMSCategoryFormValues>({
      resolver: yupResolver(schema),
      defaultValues: schema.getDefault(),
    });

  const toRequest = useCallback(
    (form: SMSCategoryFormValues): SMSCategoryRequest => {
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
        branchId: resolvedIds.join(","),
        branchName,
        smsCategoryId: form.smsCategoryId || "",
        orderBy: form.orderBy || "",
        visualReport: form.visualReport ?? false,
      };
    },
    [branchOptions],
  );

  const callApi = useCallback(
    (request: SMSCategoryRequest, format: string, silentSuccess = false) =>
      memberAccountService.api.smsCategoryCreate(
        request,
        { format },
        { silentSuccess },
      ),
    [],
  );

  const fetchReport = useCallback(
    async (
      request: SMSCategoryRequest,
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
      link.download = extractFilenameFromResponse(res, format, "SMSCategory");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    },
    [callApi, lastRequest],
  );

  const onSubmit: SubmitHandler<SMSCategoryFormValues> = useCallback(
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
    <SMSCategoryForm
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
