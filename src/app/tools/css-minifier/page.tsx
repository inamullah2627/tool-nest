import { CssMinifierPage } from "@/features/css-minifier/css-minifier-page";
import { defineToolRoute } from "../define-tool-route";

const route = defineToolRoute("css-minifier", CssMinifierPage);

export const generateMetadata = route.generateMetadata;

export default route.Page;
