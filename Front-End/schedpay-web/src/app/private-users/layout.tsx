import React from "react";

export default function PagesLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="private-user-layout">
      {children}
    </div>
  );
}
