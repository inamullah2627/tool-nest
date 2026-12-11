import { UrlSlugGeneratorPage } from "@/features/url-slug-generator/url-slug-generator-page";
import { defineToolRoute } from "../define-tool-route";

const route = defineToolRoute("url-slug-generator", UrlSlugGeneratorPage);

export const generateMetadata = route.generateMetadata;

export default route.Page;
