import { OpenGraphGeneratorPage } from "@/features/open-graph-generator/open-graph-generator-page";
import { defineToolRoute } from "../define-tool-route";

const route = defineToolRoute("open-graph-generator", OpenGraphGeneratorPage);

export const generateMetadata = route.generateMetadata;

export default route.Page;
