import { getDataSource } from "@/lib/backend";
import { HomeHero } from "./HomeHero";

export const revalidate = 3600;

/** Server-rendered for SEO: trending destinations are in the initial HTML. */
export default async function Home() {
  const destinations = await getDataSource().listDestinations();
  return <HomeHero destinations={destinations} />;
}
