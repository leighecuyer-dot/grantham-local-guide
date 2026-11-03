import { createContext, useContext, ReactNode } from "react";
import { useParams } from "react-router-dom";
import { TOWNS, type Town } from "@/config/site";

export { TOWNS };
export type { Town };

interface TownContextType {
  town: Town;
  townSlug: string;
}

const TownContext = createContext<TownContextType | null>(null);

export const TownProvider = ({ children }: { children: ReactNode }) => {
  const { town: townSlug } = useParams<{ town: string }>();
  const town = TOWNS.find((t) => t.slug === townSlug) || TOWNS[0];

  return (
    <TownContext.Provider value={{ town, townSlug: town.slug }}>
      {children}
    </TownContext.Provider>
  );
};

export const useTown = () => {
  const context = useContext(TownContext);
  if (!context) {
    return { town: TOWNS[0], townSlug: TOWNS[0].slug };
  }
  return context;
};

export const getTownPath = (townSlug: string, path: string = "") => `/${townSlug}${path}`;
