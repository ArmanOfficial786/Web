"use client";

import { yupResolver } from "@hookform/resolvers/yup";
import React, { useCallback, useEffect, useState } from "react";
import { useForm, type SubmitHandler } from "react-hook-form";
import { toast } from "react-toastify";
import type {
  Pagination,
  RegularSavingDueInstallmentRequest,
} from "types/api/api";
import * as yup from "yup";

import RegularSavingDueInstallment, {
  type RegularSavingDueInstallmentFormValues,
} from "@/components/reports/memberAccount/SavingAccountWiseReports/RegularSavingDueInstallment";
import { useReportFormContext } from "@/contexts/ReportFormContext";
import memberAccountService from "@/services/memberAccount/memberAccountService";
import { responseToBlob } from "@/utilis/Constants/blobConverter";
import { extractFilenameFromResponse } from "@/utilis/Constants/extractFilenameFromResponse";
import {
  DefaultPagination,
  ReportFormat,
} from "@/utilis/Constants/reportConstants";

export interface RegularSavingDueInstallmentResponseExtended {
  pdfData?: string;
  isLoading: boolean;
  isSorting?: boolean;
  shouldScroll?: boolean;
  pagination?: Pagination;
}

const schema: yup.ObjectSchema<RegularSavingDueInstallmentFormValues> = yup
  .object({
    tillDate: yup.string().optional().default(""),
    branchId: yup.array().of(yup.number().required()).optional().default([]),
    branchSelected: yup.string().optional().default(""),
    branchName: yup.string().optional().default("All"),
    depositTypeId: yup.number().optional().default(-1),
    depositMethodTypeId: yup.number().optional().default(-1),
    installmentAmount: yup.string().optional().default(""),
    collectorId: yup.number().optional().default(-1),
    orderBy: yup.string().optional().default(""),
    includeInterest: yup.boolean().optional().default(true),
    visualReport: yup.boolean().optional().default(false),
  })
  .required();

function RegularSavingDueInstallmentPage(): React.ReactElement {
  const { branchOptions } = useReportFormContext();

  const [reportState, setReportState] =
    useState<RegularSavingDueInstallmentResponseExtended>({
      isLoading: false,
    });
  const [lastRequest, setLastRequest] =
    useState<RegularSavingDueInstallmentRequest | null>(null);

  const { control, handleSubmit, setValue } =
    useForm<RegularSavingDueInstallmentFormValues>({
      resolver: yupResolver(schema),
      defaultValues: schema.getDefault(),
    });

  const toRequest = useCallback(
    (
      v: RegularSavingDueInstallmentFormValues,
    ): RegularSavingDueInstallmentRequest | null => {
      const selectedIds = (v.branchId ?? []).map(Number).filter((id) => id > 0);
      const allIds = branchOptions
        .map((option) => Number(option.id))
        .filter((id) => id > 0);

      // nothing ticked = all branches (webform default is "Select All"); the SP always needs the explicit list
      const resolvedIds = selectedIds.length === 0 ? allIds : selectedIds;
      if (resolvedIds.length === 0) {
        toast.warning("Please select Branch Name");
        return null;
      }

      const branchName =
        branchOptions
          .filter((option) => resolvedIds.includes(Number(option.id)))
          .map((option) => option.name)
          .join(", ") || "All";

      return {
        tillDate: v.tillDate || null,
        branchSelected: resolvedIds.join(","),
        branchName,
        depositTypeId: v.depositTypeId,
        depositMethodTypeId: v.depositMethodTypeId,
        installmentAmount: (v.installmentAmount ?? "").trim() || null,
        collectorId: v.collectorId,
        orderBy: v.orderBy || "",
        includeInterest: v.includeInterest ?? true,
        visualReport: v.visualReport ?? false,
      };
    },
    [branchOptions],
  );

  const callApi = useCallback(
    (
      request: RegularSavingDueInstallmentRequest,
      format: string,
      silentSuccess = false,
    ) =>
      memberAccountService.api.regularSavingDueInstallmentCreate(
        request,
        { format },
        { silentSuccess },
      ),
    [],
  );

  const fetchReport = useCallback(
    async (
      request: RegularSavingDueInstallmentRequest,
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

  const handleSortChange = useCallback(
    async (orderBy: string): Promise<void> => {
      if (!lastRequest) return;
      await fetchReport({ ...lastRequest, orderBy }, { quiet: true });
    },
    [lastRequest, fetchReport],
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
          "RegularSavingDueInstallment",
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

  const onSubmit: SubmitHandler<RegularSavingDueInstallmentFormValues> =
    useCallback(
      async (formData) => {
        const request = toRequest(formData);
        if (!request) return;
        await fetchReport(request);
      },
      [fetchReport, toRequest],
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
    <RegularSavingDueInstallment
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

export default RegularSavingDueInstallmentPage;
