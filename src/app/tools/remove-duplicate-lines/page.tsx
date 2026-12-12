import { DuplicateLinesPage } from "@/features/duplicate-lines/duplicate-lines-page";
import { defineToolRoute } from "../define-tool-route";

const route = defineToolRoute("remove-duplicate-lines", DuplicateLinesPage);

export const generateMetadata = route.generateMetadata;

export default route.Page;
