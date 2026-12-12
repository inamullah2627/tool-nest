import { DateDifferenceCalculatorPage } from "@/features/date-difference-calculator/date-difference-page";
import { defineToolRoute } from "../define-tool-route";

const route = defineToolRoute("date-difference-calculator", DateDifferenceCalculatorPage);

export const generateMetadata = route.generateMetadata;

export default route.Page;
