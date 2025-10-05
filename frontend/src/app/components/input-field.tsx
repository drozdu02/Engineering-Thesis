// import React from "react"
// interface InputFieldProps{
//     label : string,
//     name : string,
//     type? : string,
//     placeholder? : string,
//     onChange?: (event: React.ChangeEvent<HTMLInputElement>) => void;

// }

// export default function InputField({label, name, type="text", placeholder = "", onChange} : InputFieldProps){
//     return(
//         <div>
//             <label htmlFor="{name}" className="text-slate-900 text-sm font-medium mb-2 block">
//                 {label}
//             </label>
//             <input
//             id={name}
//             name={name}
//             type={type}
//             placeholder={placeholder}
//             onChange={onChange}
//             required
//             className="text-slate-900 bg-white border border-gray-300 w-full text-sm px-4 py-3 rounded-md outline-blue-500"
//             ></input>
//         </div>
//     )
// }
import React from "react"

interface InputFieldProps {
  label: string;
  name: string;
  type?: string;
  placeholder?: string;
  onChange?: (event: React.ChangeEvent<HTMLInputElement>) => void;
}

export default function InputField({ label, name, type = "text", placeholder = "", onChange }: InputFieldProps) {
  return (
    <div>
      <label htmlFor={name} className="text-slate-900 text-sm font-medium mb-2 block">
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        placeholder={placeholder}
        onChange={onChange}
        required
        className="text-slate-900 bg-white border border-gray-300 w-full text-sm px-4 py-3 rounded-md outline-blue-500"
      />
    </div>
  )
}
