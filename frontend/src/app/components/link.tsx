import { ReactNode } from "react"

interface LinkProps{
    href : string,
    children : ReactNode,
}
export default function Link({href, children} : LinkProps){
    return (
        <a href={href} className="text-blue-600 font-medium hover:underline ml-1">{children}</a>

    )
}