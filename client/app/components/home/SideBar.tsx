import { useState } from "react";


export default function Sidebar({ children }: { children: React.ReactNode }) {
  return <aside className="bg-mist-800 h-full w-1/4 shadow-md text-mist-100 px-8 py-8">
    {children}
  </aside>
}
