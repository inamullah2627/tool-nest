import { TextCleanerPage } from "@/features/text-cleaner/text-cleaner-page";
import { defineToolRoute } from "../define-tool-route";

const route = defineToolRoute("text-cleaner", TextCleanerPage);

export const generateMetadata = route.generateMetadata;

export default route.Page;
