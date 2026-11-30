import { useLocalSearchParams } from "expo-router";
import { SearchSheet } from "@/features/search/SearchSheet";
import { SearchExit, SearchStep } from "@/features/search/useStaySearch";

const STEPS = [SearchStep.Where, SearchStep.When, SearchStep.Travellers];
const EXITS = [SearchExit.Results, SearchExit.Back];

export default function Search() {
  const params = useLocalSearchParams<{ step?: string; exit?: string }>();
  const step = STEPS.find((s) => String(s) === params.step) ?? SearchStep.Where;
  const exit = EXITS.find((e) => e === params.exit) ?? SearchExit.Results;
  return <SearchSheet initialStep={step} exit={exit} />;
}
