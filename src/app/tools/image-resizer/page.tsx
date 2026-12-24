import { ImageResizerPage } from "@/features/image-resizer/image-resizer-page";
import { defineToolRoute } from "../define-tool-route";
const route = defineToolRoute("image-resizer", ImageResizerPage);
export const generateMetadata = route.generateMetadata;
export default route.Page;
