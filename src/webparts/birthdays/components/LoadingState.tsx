import * as React from "react";
import { Shimmer, ShimmerElementType, Stack } from "@fluentui/react";

const shimmerElements = [
  { type: ShimmerElementType.circle, height: 48, width: 48 },
  { type: ShimmerElementType.gap, width: 12 },
  { type: ShimmerElementType.line, height: 14, width: "60%" },
];

export const LoadingState: React.FC = () => (
  <Stack tokens={{ childrenGap: 16 }}>
    {[1, 2, 3, 4, 5].map(i => (
      <Shimmer key={i} shimmerElements={shimmerElements} />
    ))}
  </Stack>
);
