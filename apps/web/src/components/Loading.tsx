import { Box, Skeleton } from "@mui/material";
import { visuallyHidden } from "@mui/utils";

export const Loading = ({ label, height }: { label: string; height: number }) => (
  <Box role="status">
    <Skeleton variant="rounded" height={height} />
    <Box component="span" sx={visuallyHidden}>{label}</Box>
  </Box>
);
