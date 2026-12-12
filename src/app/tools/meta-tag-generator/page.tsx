import { MetaTagGeneratorPage } from "@/features/meta-tag-generator/meta-tag-generator-page";
import { defineToolRoute } from "../define-tool-route";

const route = defineToolRoute("meta-tag-generator", MetaTagGeneratorPage);

export const generateMetadata = route.generateMetadata;

export default route.Page;
