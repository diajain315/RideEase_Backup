import React, { createContext, useMemo } from "react";

/**
 * Provides static rental platform configuration across UI components without interfering with Redux state.
 */
export const AppConfigContext = createContext({
  brandName: "RideEase Rentals",
  supportEmail: "bikerent29@gmail.com",
  city: "Udaipur, Rajasthan, India",
  currencySymbol: "₹",
});

export const AppConfigProvider = ({ children }) => {
  const value = useMemo(
    () => ({
      brandName: "RideEase Rentals",
      supportEmail: "bikerent29@gmail.com",
      city: "Udaipur, Rajasthan, India",
      currencySymbol: "₹",
    }),
    []
  );

  return (
    <AppConfigContext.Provider value={value}>
      {children}
    </AppConfigContext.Provider>
  );
};
