"use client";

import MemberAccountDetailNoForm, {
  type ReportFormat,
} from "@/components/reports/memberAccount/SavingAccountWiseReports/MemberAccountDetailNoForm";
import { useReportFormContext } from "@/contexts/ReportFormContext";
import memberAccountService from "@/services/memberAccount/memberAccountService";
import { responseToBlob } from "@/utilis/Constants/blobConverter";
import { extractFilenameFromResponse } from "@/utilis/Constants/extractFilenameFromResponse";
import { DefaultPagination } from "@/utilis/Constants/reportConstants";
import { yupResolver } from "@hookform/resolvers/yup";
import { useCallback, useEffect, useState } from "react";
import { useForm, type SubmitHandler } from "react-hook-form";
import type { MemberAccountDetailNoRequest, Pagination } from "types/api/api";
import * as yup from "yup";

export interface MemberAccountDetailNoFormValues extends Omit<
  MemberAccountDetailNoRequest,
  "branchIds" | "memberType" | "savingTypeId" | "shareTypeId" | "loanTypeId"
> {
  branchId?: number[];
  memberType?: "Active" | "Inactive";
  transactionType?: "S" | "L";
  savingTypeId?: number;
  shareTypeId?: number;
  loanTypeId?: number;
}

export interface MemberAccountDetailNoResponseExtended {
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

const schema: yup.ObjectSchema<MemberAccountDetailNoFormValues> = yup
  .object({
    tillDate: yup
      .string()
      .required("Till Date is required")
      .nullable()
      .optional()
      .typeError("Till Date must be a valid date")
      .default(""),
    branchId: yup.array().of(yup.number().required()).optional().default([]),
    branchName: yup.string().nullable().optional().default("All"),
    memberType: yup
      .mixed<"Active" | "Inactive">()
      .oneOf(["Active", "Inactive"])
      .optional()
      .default("Active"),
    transactionType: yup
      .mixed<"S" | "L">()
      .oneOf(["S", "L"])
      .required()
      .default("S"),
    includeSaving: yup.boolean().optional().default(true),
    includeShare: yup.boolean().optional().default(false),
    includeLoan: yup.boolean().optional().default(false),
    savingTypeId: yup.number().optional().default(-1),
    shareTypeId: yup.number().optional().default(-1),
    loanTypeId: yup.number().optional().default(-1),
    orderBy: yup.string().nullable().optional().default(""),
    sameCompanyName: yup.boolean().optional().default(true),
    visualReport: yup.boolean().optional().default(false),
  })
  .required();

export default function MemberAccountDetailNoPage() {
  const [reportState, setReportState] =
    useState<MemberAccountDetailNoResponseExtended>({ isLoading: false });
  const [lastRequest, setLastRequest] =
    useState<MemberAccountDetailNoRequest | null>(null);
  const { branchOptions } = useReportFormContext();

  const { control, handleSubmit, setValue, reset } =
    useForm<MemberAccountDetailNoFormValues>({
      resolver: yupResolver(schema),
      defaultValues: schema.getDefault(),
    });

  const toRequest = useCallback(
    (form: MemberAccountDetailNoFormValues): MemberAccountDetailNoRequest => {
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
        memberType: form.memberType === "Active" ? 1 : 0,
        includeSaving: form.transactionType === "S",
        includeShare: false,
        includeLoan: form.transactionType === "L",
        savingTypeId:
          form.includeSaving && form.savingTypeId
            ? String(form.savingTypeId)
            : undefined,
        shareTypeId:
          form.includeShare && form.shareTypeId
            ? String(form.shareTypeId)
            : undefined,
        loanTypeId:
          form.includeLoan && form.loanTypeId
            ? String(form.loanTypeId)
            : undefined,
        orderBy: form.orderBy || "",
        sameCompanyName: form.sameCompanyName ?? true,
        visualReport: form.visualReport ?? false,
      };
    },
    [branchOptions],
  );

  const callApi = useCallback(
    (
      request: MemberAccountDetailNoRequest,
      format: string,
      silentSuccess = false,
    ) =>
      memberAccountService.api.memberAccountDetailNoCreate(request, {
        format,
      }, { silentSuccess }),
    [],
  );

  const fetchReport = useCallback(
    async (
      request: MemberAccountDetailNoRequest,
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
      link.download = extractFilenameFromResponse(
        res,
        format,
        "MemberAccountDetailNo",
      );
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    },
    [callApi, lastRequest],
  );

  const onSubmit: SubmitHandler<MemberAccountDetailNoFormValues> = useCallback(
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
    <MemberAccountDetailNoForm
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
