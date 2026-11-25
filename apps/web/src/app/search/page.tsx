import { Suspense } from "react";
import { Results } from "./Results";

export const metadata = { title: "Hotels" };

export default function SearchPage() {
  return <Suspense><Results /></Suspense>;
}
