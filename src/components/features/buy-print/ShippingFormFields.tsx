import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface Field {
  key: string;
  label: string;
  type: string;
}

const fields: Field[] = [
  { key: "name", label: "Name", type: "text" },
  { key: "phone", label: "Phone", type: "tel" },
  { key: "email", label: "Email", type: "email" },
  { key: "address", label: "Address", type: "text" },
  { key: "city", label: "City", type: "text" },
  { key: "pincode", label: "Pincode (6-digit)", type: "text" },
];

interface ShippingFormFieldsProps {
  formData: Record<string, string>;
  fieldErrors: Record<string, string>;
  disabled: boolean;
  onChange: (field: string, value: string) => void;
}

export function ShippingFormFields({
  formData,
  fieldErrors,
  disabled,
  onChange,
}: ShippingFormFieldsProps) {
  return (
    <>
      {fields.map((field) => (
        <div key={field.key} className="space-y-1">
          <Label htmlFor={`print-${field.key}`}>{field.label}</Label>
          <Input
            id={`print-${field.key}`}
            type={field.type}
            value={formData[field.key] ?? ""}
            onChange={(e) => onChange(field.key, e.target.value)}
            disabled={disabled}
          />
          {fieldErrors[field.key] && (
            <p className="text-xs text-red-500">{fieldErrors[field.key]}</p>
          )}
        </div>
      ))}
    </>
  );
}
