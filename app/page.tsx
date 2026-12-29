"use client";

import { useState, useCallback } from "react";
import Stage from "@/components/Stage";
import CaseOverlay from "@/components/CaseOverlay";
import { caseStudies } from "@/data";

export default function Home() {
  const [openId, setOpenId] = useState<string | null>(null);

  const index = openId ? caseStudies.findIndex((c) => c.id === openId) : -1;

  const handleNavigate = useCallback(
    (direction: 1 | -1) => {
      const next = index + direction;
      if (next >= 0 && next < caseStudies.length) {
        setOpenId(caseStudies[next].id);
      }
    },
    [index]
  );

  return (
    <>
      <Stage onOpenCase={setOpenId} paused={!!openId} />
      {openId && index !== -1 && (
        <CaseOverlay
          key={caseStudies[index].id}
          caseStudy={caseStudies[index]}
          index={index}
          total={caseStudies.length}
          nextCase={index < caseStudies.length - 1 ? caseStudies[index + 1] : null}
          onClose={() => setOpenId(null)}
          onNavigate={handleNavigate}
        />
      )}
    </>
  );
}
