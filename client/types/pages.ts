import type { GetGroupData } from "./api";

export type MessagePageLoaderProps = {
  message: string | null;
  group: GetGroupData | null;
};
