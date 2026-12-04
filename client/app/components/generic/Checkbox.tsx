import { type ChangeEvent } from "react";

type CheckboxProps = {
  ref?: React.RefObject<HTMLInputElement | null>,
  name: string,
  value: string,
  onToggle?: (event: ChangeEvent<HTMLInputElement>) => unknown,
  checked: boolean,
  setChecked: React.Dispatch<React.SetStateAction<boolean>>
}

export function Checkbox({ ref, name, value, onToggle, checked, setChecked }: CheckboxProps) {

  function _onToggle (event: ChangeEvent<HTMLInputElement>) {
    setChecked(prev => !prev);
    if(!onToggle) return;
    onToggle(event);
  }

  return <div className="inline-flex items-center">
    <label className="flex items-center cursor-pointer relative">
      <input ref={ref} 
      type="checkbox"
      name={name}
      value={value}
      className="peer h-5 w-5 cursor-pointer transition-all appearance-none rounded shadow hover:shadow-md border border-slate-300 checked:bg-sky-600 checked:border-sky-600" 
      onChange={_onToggle}
      checked={checked}
      />
      <span className="absolute text-white opacity-0 peer-checked:opacity-100 top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
        <svg className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor" stroke="currentColor" stroke-width="1">
          <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"></path>
        </svg>
      </span>
    </label>
  </div>
}