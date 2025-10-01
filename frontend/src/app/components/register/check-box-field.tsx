import { ReactNode } from "react";

interface CheckboxFieldProps {
  id: string;
  name: string;
  children: ReactNode;
}

export default function CheckboxField({ id, name, children }: CheckboxFieldProps) {
  return (
    <div className="flex items-center">
      <input
        id={id}
        name={name}
        type="checkbox"
        required
        className="h-4 w-4 shrink-0 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
      />
      <label htmlFor={id} className="ml-2 text-sm text-slate-900">
        {children}
      </label>
    </div>
  );
}