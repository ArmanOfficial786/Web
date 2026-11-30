// "use client";

// import DropDown from "@/components/form/DropDown";
// import DropDownMultiple from "@/components/form/DropDownMultiple";
// import { useReportFormContext } from "@/contexts/ReportFormContext";
// import FieldRow from "@/utilis/FieldRow";
// import Box from "@mui/system/Box";
// import { useEffect } from "react";
// import { Control, FieldValues, Path } from "react-hook-form";

// interface OfficeNameFieldProps<T extends FieldValues> {
//   control: Control<T>;
//   branchFieldName: Path<T>;
//   multiple?: boolean;
// }

// export default function OfficeNameField<T extends FieldValues>({
//   control,
//   branchFieldName,
//   multiple = true,
// }: OfficeNameFieldProps<T>) {
//   const { fetchCollectionBranches, branchOptions } = useReportFormContext();

//   useEffect(() => {
//     fetchCollectionBranches();
//   }, [fetchCollectionBranches]);

//   const realBranches = branchOptions.filter((o) => Number(o.id) > 0);

//   return (
//     <FieldRow label="Office Name">
//       <Box sx={{ width: "100%" }}>
//         {multiple ? (
//           <DropDownMultiple
//             name={branchFieldName}
//             control={control}
//             label=""
//             options={realBranches}
//             fullWidth
//             showSelectAll
//             defaultSelectAll
//             onOpen={fetchCollectionBranches}
//           />
//         ) : (
//           <DropDown
//             name={branchFieldName}
//             control={control}
//             label=""
//             options={realBranches}
//             fullWidth
//             onOpen={fetchCollectionBranches}
//           />
//         )}
//       </Box>
//     </FieldRow>
//   );
// }

"use client";

import DropDown from "@/components/form/DropDown";
import DropDownMultiple from "@/components/form/DropDownMultiple";
import { useReportFormContext } from "@/contexts/ReportFormContext";
import FieldRow from "@/utilis/FieldRow";
import Box from "@mui/system/Box";
import { useEffect, useMemo } from "react";
import { Control, FieldValues, Path, useController } from "react-hook-form";

interface OfficeNameFieldProps<T extends FieldValues> {
  control: Control<T>;
  branchFieldName: Path<T>;
  multiple?: boolean;
}

export default function OfficeNameField<T extends FieldValues>({
  control,
  branchFieldName,
  multiple = true,
}: OfficeNameFieldProps<T>) {
  const {
    fetchCollectionBranches,
    collectionBranchOptions,
    collectionBranchLoading,
  } = useReportFormContext();

  const {
    field: { value, onChange },
  } = useController({ name: branchFieldName, control });

  useEffect(() => {
    fetchCollectionBranches();
  }, [fetchCollectionBranches]);

  const realBranches = useMemo(
    () => collectionBranchOptions.filter((o) => Number(o.id) > 0),
    [collectionBranchOptions],
  );

  const hasBranches = realBranches.length > 0;

  useEffect(() => {
    if (collectionBranchLoading) return;

    const selected: unknown[] = Array.isArray(value) ? value : [value];
    const hasPlaceholder = selected.some((v) => Number(v) === -1);

    // No branches: send -1
    if (!hasBranches) {
      if (!hasPlaceholder) onChange(multiple ? [-1] : -1);
      return;
    }

    // Branches available: replace -1 with real branch value(s)
    if (hasPlaceholder) {
      onChange(multiple ? realBranches.map((o) => o.id) : realBranches[0].id);
    }
  }, [
    collectionBranchLoading,
    hasBranches,
    realBranches,
    value,
    multiple,
    onChange,
  ]);

  // "-- Select --" is shown only when there are no branches
  const options = hasBranches ? realBranches : collectionBranchOptions;

  return (
    <FieldRow label="Office Name">
      <Box sx={{ width: "100%" }}>
        {multiple ? (
          <DropDownMultiple
            name={branchFieldName}
            control={control}
            label=""
            options={options}
            fullWidth
            showSelectAll
            defaultSelectAll
            onOpen={fetchCollectionBranches}
          />
        ) : (
          <DropDown
            name={branchFieldName}
            control={control}
            label=""
            options={options}
            fullWidth
            onOpen={fetchCollectionBranches}
          />
        )}
      </Box>
    </FieldRow>
  );
}
