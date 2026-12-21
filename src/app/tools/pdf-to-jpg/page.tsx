import { PdfToJpgPage } from "@/features/pdf-to-jpg/page";
import { defineToolRoute } from "../define-tool-route";

const route = defineToolRoute("pdf-to-jpg", PdfToJpgPage);
export const generateMetadata = route.generateMetadata;
export default route.Page;
