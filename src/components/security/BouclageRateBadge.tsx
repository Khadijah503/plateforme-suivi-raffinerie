
import React from "react";
import { Badge } from "@/components/ui/badge";

interface BouclageRateBadgeProps {
  boucleCount: number;
  totalCount: number;
}

export function BouclageRateBadge({ boucleCount, totalCount }: BouclageRateBadgeProps) {
  const rate = totalCount > 0 ? boucleCount / totalCount : 0;
  const percent = Math.round(rate * 100);
  let colorClass = "bg-green-500 text-white";
  if (percent < 80) colorClass = "bg-red-400 text-white";

  return (
    <div className="flex items-center gap-2 pt-2 pb-2">
      <span className="font-medium">Taux de bouclage&nbsp;:</span>
      <Badge className={colorClass} style={{ minWidth: 60 }}>
        {totalCount > 0 ? `${percent}% (${boucleCount}/${totalCount})` : "N/A"}
      </Badge>
    </div>
  );
}
