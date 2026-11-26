import { track } from "@vercel/analytics";

export enum AnalyticsEvent {
  SearchOpened = "search_opened",
  SearchSubmitted = "search_submitted",
  DestinationClicked = "destination_clicked",
  DealClicked = "deal_clicked",
}

export type Tracked = { event: AnalyticsEvent; id: string };

export const trackEvent = (event: AnalyticsEvent, props?: Record<string, string | number>) => track(event, props);
