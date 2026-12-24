import { ImageCropperPage } from "@/features/image-cropper/image-cropper-page";
import { defineToolRoute } from "../define-tool-route";

const route = defineToolRoute("image-cropper", ImageCropperPage);

export const generateMetadata = route.generateMetadata;

export default route.Page;

