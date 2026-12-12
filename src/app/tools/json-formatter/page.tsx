import { JsonFormatterPage } from "@/features/json-formatter/json-formatter-page";
import { defineToolRoute } from "../define-tool-route";

const route = defineToolRoute("json-formatter", JsonFormatterPage);

export const generateMetadata = route.generateMetadata;

export default route.Page;
