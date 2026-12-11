import { PdfMergerPage } from "@/features/pdf-merger/pdf-merger-page";
import { defineToolRoute } from "../define-tool-route";

const route = defineToolRoute("pdf-merger", PdfMergerPage);

export const generateMetadata = route.generateMetadata;

export default route.Page;
