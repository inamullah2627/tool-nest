import { HtmlFormatterPage } from "@/features/html-formatter/html-formatter-page";
import { defineToolRoute } from "../define-tool-route";

const route = defineToolRoute("html-formatter", HtmlFormatterPage);

export const generateMetadata = route.generateMetadata;

export default route.Page;
