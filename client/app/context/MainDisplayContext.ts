import { createContext } from "react";

export const MainDisplayContext = createContext<{ mainDisplay: React.ReactNode, setMainDisplay: React.Dispatch<React.ReactNode>}>({
  mainDisplay: true,
  setMainDisplay: () => { },
});
