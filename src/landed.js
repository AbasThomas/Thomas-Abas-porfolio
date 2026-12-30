import { createContext, useContext } from "react";

/** True while the sheet a component is written on lies flat and readable. */
export const Landed = createContext(true);
export const useLanded = () => useContext(Landed);
