export type AssetClass = "Equity" | "Fixed Income" | "Money Market" | "Alternative" | "Property";

export interface Portfolio {
  id: string;
  clientId: string;
  clientName?: string;
  name: string;
  fundCode: string;
  fundName: string;
  units: number;
  nav: number; // NAV per unit
  marketValue: number;
  costValue: number;
  gainLoss: number;
  gainLossPercent: number;
  assetClass: AssetClass;
  lastUpdated: string;
}

export interface PortfolioListItem extends Portfolio {
  // Additional fields for list view if needed
}

export interface PortfolioListParams {
  clientId?: string;
  assetClass?: AssetClass;
  search?: string;
  page?: number;
  limit?: number;
}
