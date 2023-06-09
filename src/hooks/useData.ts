import { useState, createContext } from "react";

export default function useData(initialState = { x: 1, y: 1 }) {
  const [state, setState] = useState(initialState);

  return [state, setState];
}

export const Context = createContext(null);
