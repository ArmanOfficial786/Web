"use client";

import { yupResolver } from "@hookform/resolvers/yup";
import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import type { CashReceiptPrintRequest, Pagination } from "types/api/api";
import * as yup from "yup";

import CashReceiptPrintForm from "@/components/reports/memberAccount/SavingAccountWiseReports/CashReceiptPrintForm";
import { useReportFormContext } from "@/contexts/ReportFormContext";
import memberAccountService from "@/services/memberAccount/memberAccountService";
import { responseToBlob } from "@/utilis/Constants/blobConverter";
import { extractFilenameFromResponse } from "@/utilis/Constants/extractFilenameFromResponse";
import {
  DefaultPagination,
  ReportFormat,
} from "@/utilis/Constants/reportConstants";

export interface CashReceiptPrintFormValues extends Omit<
  CashReceiptPrintRequest,
  "billId" | "viewType"
> {
  billId?: number | null;
  viewType: "Single" | "Double";
  branchIds?: number[];
  entryBy?: number | null;
}

export interface CashReceiptPrintResponseExtended {
  pdfData?: string;
  isLoading: boolean;
  pagination?: Pagination;
}

const DATE_REQUIRED_MESSAGE = "Please select date";

const schema: yup.ObjectSchema<CashReceiptPrintFormValues> = yup
  .object({
    fromDate: yup
      .string()
      .nullable()
      .optional()
      .required(DATE_REQUIRED_MESSAGE),
    toDate: yup
      .string()
      .nullable()
      .optional()
      .required(DATE_REQUIRED_MESSAGE)
      .test(
        "date-order",
        "To Date cannot be before From Date",
        function (value) {
          const { fromDate } = this.parent as { fromDate?: string | null };
          if (!fromDate || !value) return true;
          return value >= fromDate;
        },
      ),
    billId: yup
      .number()
      .nullable()
      .required("Please select Bill No")
      .moreThan(0, "Please select Bill No")
      .default(-1),
    billNo: yup.string().nullable().optional(),
    viewType: yup
      .mixed<"Single" | "Double">()
      .oneOf(["Single", "Double"])
      .required()
      .default("Single"),
    language: yup.string().nullable().optional(),
    printType: yup.string().nullable().optional(),
    printOnPos: yup.boolean().optional().default(false),
    showBalance: yup.boolean().optional().default(false),
    detailNarration: yup.boolean().optional().default(true),
    branchIds: yup.array().of(yup.number().required()).optional().default([-1]),
    entryBy: yup.number().nullable().optional().default(-1),
  })
  .required();

function normalizeBsDate(value?: string | null): string | undefined {
  return value?.replace(/-/g, "/") || undefined;
}

export default function CashReceiptPrintPage() {
  const [reportState, setReportState] =
    useState<CashReceiptPrintResponseExtended>({ isLoading: false });
  const [lastRequest, setLastRequest] =
    useState<CashReceiptPrintRequest | null>(null);
  const [lastAction, setLastAction] = useState<"bill" | "detail">("bill");
  const { billNoOptions } = useReportFormContext();

  const { control, handleSubmit, setValue } =
    useForm<CashReceiptPrintFormValues>({
      resolver: yupResolver(schema),
      defaultValues: schema.getDefault(),
    });

  const toRequest = useCallback(
    (form: CashReceiptPrintFormValues): CashReceiptPrintRequest => {
      const selectedBillId = Number(form.billId);
      const selectedBill = billNoOptions.find(
        (option) => Number(option.id) === selectedBillId,
      );

      return {
        fromDate: normalizeBsDate(form.fromDate),
        toDate: normalizeBsDate(form.toDate),
        billId:
          Number.isFinite(selectedBillId) && selectedBillId > 0
            ? selectedBillId
            : undefined,
        billNo: selectedBill?.name || form.billNo || undefined,
        viewType: form.viewType,
        printOnPos: form.printOnPos ?? false,
        showBalance: form.showBalance ?? false,
        detailNarration: form.detailNarration ?? false,
      };
    },
    [billNoOptions],
  );

  const callApi = useCallback(
    (
      request: CashReceiptPrintRequest,
      format: string,
      action: "bill" | "detail",
    ) =>
      memberAccountService.api.cashReceiptPrintCreate(request, {
        format,
        action,
      }),
    [],
  );

  const fetchReport = useCallback(
    async (
      request: CashReceiptPrintRequest,
      action: "bill" | "detail",
    ): Promise<void> => {
      setReportState({ isLoading: true });

      try {
        const response = await callApi(request, "VIEW", action);
        const raw =
          (response.headers as Record<string, string>)["x-pagination"] ?? "";
        const pagination: Pagination = (() => {
          try {
            return raw ? (JSON.parse(raw) as Pagination) : DefaultPagination;
          } catch {
            return DefaultPagination;
          }
        })();
        const pdfData = URL.createObjectURL(
          responseToBlob(response.data, "PDF"),
        );

        setLastRequest(request);
        setLastAction(action);
        setReportState({ isLoading: false, pdfData, pagination });
      } catch (error) {
        console.error("Cash receipt report failed:", error);
        setReportState({ isLoading: false });
        toast.error("Failed to load cash receipt report.");
      }
    },
    [callApi],
  );

  const handlePageChange = useCallback((page: number) => {
    setReportState((previous) => {
      const totalPages = previous.pagination?.totalPages ?? 1;
      return {
        ...previous,
        pagination: {
          ...(previous.pagination ?? DefaultPagination),
          currentPage: Math.max(1, Math.min(page, totalPages)),
        },
      };
    });
  }, []);

  const handleDownload = useCallback(
    async (format: ReportFormat): Promise<void> => {
      if (!lastRequest) {
        toast.warning("Please view the report before exporting.");
        return;
      }

      try {
        const response = await callApi(lastRequest, format, lastAction);
        const blob = responseToBlob(response.data, format);
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = extractFilenameFromResponse(
          response,
          format,
          "CashReceiptPrint",
        );
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      } catch (error) {
        console.error("Cash receipt report download failed:", error);
        toast.error("Failed to download cash receipt report.");
      }
    },
    [callApi, lastAction, lastRequest],
  );

  const onSubmit = useCallback(
    (form: CashReceiptPrintFormValues, action: "bill" | "detail") =>
      fetchReport(toRequest(form), action),
    [fetchReport, toRequest],
  );

  useEffect(() => {
    const pdfData = reportState.pdfData;
    return () => {
      if (pdfData) URL.revokeObjectURL(pdfData);
    };
  }, [reportState.pdfData]);

  return (
    <CashReceiptPrintForm
      control={control}
      handleSubmit={handleSubmit}
      onSubmit={onSubmit}
      setValue={setValue}
      reportState={reportState}
      onPageChange={handlePageChange}
      onDownload={handleDownload}
    />
  );
}
