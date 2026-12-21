import { JpgToPdfPage } from "@/features/jpg-to-pdf/page";
import { defineToolRoute } from "../define-tool-route";

const route = defineToolRoute("jpg-to-pdf", JpgToPdfPage);
export const generateMetadata = route.generateMetadata;
export default route.Page;
