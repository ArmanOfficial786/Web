


import isObjEmpty from "@/utilis/isObjEmpty";
import FormControl from "@mui/material/FormControl";
import FormHelperText from "@mui/material/FormHelperText";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import { Controller } from "react-hook-form";

interface TextInputPropType {
  name: string;
  control: any;
  rules?: any;
  label: string;
  fullWidth?: boolean;
  disabled?: boolean;
  options: {
    id: number | string;
    name: string;
  }[];
  error?: boolean;
  helperText?: string;
  onOpen?: (() => void | Promise<void>) | null;
  onValueChange?: (value: string | number) => void;
}

export default function DropDown({
  name,
  control,
  rules,
  fullWidth = false,
  disabled = false,
  options,
  error,
  helperText,
  onOpen,
  onValueChange,
}: TextInputPropType) {
  if (isObjEmpty(control)) {
    return (
      <FormControl
        error={error}
        sx={{
          "& .MuiInputLabel-root": {
            mt: "-7px",
          },
          "& .MuiInputLabel-shrink": {
            mt: "0px",
          },
          display: "flex",
          minWidth: "7rem",
        }}
      >
        <Select
          variant="outlined"
          size="small"
          fullWidth={fullWidth}
          disabled={disabled}
          displayEmpty
          onOpen={onOpen ?? undefined}
        >
          {options.map((op) => (
            <MenuItem key={op.id} value={op.id}>
              {op.name}
            </MenuItem>
          ))}
        </Select>
        <FormHelperText>{helperText}</FormHelperText>
      </FormControl>
    );
  }
  return (
    <Controller
      name={name}
      control={control}
      rules={rules}
      render={({ field, fieldState }) => {
        const { value, ...restFieldOpts } = field;
        return (
          <FormControl
            className="w-full"
            error={!!fieldState.error}
            sx={{
              "& .MuiInputLabel-root": {
                mt: "-7px",
              },
              "& .MuiInputLabel-shrink": {
                mt: "0px",
              },
              display: "flex",
            }}
          >
            <Select
              variant="outlined"
              size="small"
              fullWidth={fullWidth}
              disabled={disabled}
              value={value ?? ""}
              displayEmpty
              onOpen={onOpen ?? undefined}
              {...restFieldOpts}
              onChange={(event) => {
                restFieldOpts.onChange(event);
                onValueChange?.(event.target.value as string | number);
              }}
            >
              {options.map((op) => (
                <MenuItem key={op.id} value={op.id}>
                  {op.name}
                </MenuItem>
              ))}
            </Select>
            <FormHelperText>{fieldState.error?.message}</FormHelperText>
          </FormControl>
        );
      }}
    />
  );
}
