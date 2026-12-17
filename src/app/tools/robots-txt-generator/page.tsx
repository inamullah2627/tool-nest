import { RobotsGeneratorPage } from "@/features/robots-txt-generator/robots-txt-generator-page";
import { defineToolRoute } from "../define-tool-route";

const route = defineToolRoute("robots-txt-generator", RobotsGeneratorPage);

export const generateMetadata = route.generateMetadata;

export default route.Page;
