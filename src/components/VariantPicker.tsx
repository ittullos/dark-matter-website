import type { StoreVariant } from "../types";

const VariantPicker = ({
  variants,
  ...props
}: {
  variants: StoreVariant[];
  value: string;
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  disabled?: boolean;
}) => {
  if (variants.length <= 1) return null;

  return (
    <select
      {...props}
      className="form-select appearance-none w-full relative mb-3 sm:mb-0 flex-grow sm:mr-3 pl-3 py-2 bg-white border border-gray-300 focus:border-gray-500 shadow-sm text-gray-500 text-sm focus:outline-none focus:text-gray-900 rounded ring-0 focus:ring-0"
    >
      {variants.map(({ id, name, available }) => (
        <option key={id} value={id}>
          {available ? name : `${name} (sold out)`}
        </option>
      ))}
    </select>
  );
};

export default VariantPicker;
