import { ReactNode } from "react";
import Link from "./link";
interface CheckAccountProps {
  children: ReactNode;
  href: string;
  linkText: string;
}

export default function CheckAccount({ children, href, linkText }: CheckAccountProps) {
  return (
    <p className="text-slate-600 text-sm mt-6 text-center">
      {children}
      <Link href={href}>{linkText}</Link>
    </p>
  );
}