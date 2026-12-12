import { WordCounterPage } from "@/features/word-counter/word-counter-page";
import { defineToolRoute } from "../define-tool-route";

const route = defineToolRoute("word-counter", WordCounterPage);

export const generateMetadata = route.generateMetadata;

export default route.Page;
