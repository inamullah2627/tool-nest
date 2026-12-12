import { CaseConverterPage } from "@/features/case-converter/case-converter-page";
import { defineToolRoute } from "../define-tool-route";

const route = defineToolRoute("case-converter", CaseConverterPage);

export const generateMetadata = route.generateMetadata;

export default route.Page;
