import { ImageCompressorPage } from "@/features/image-compressor/image-compressor-page";
import { defineToolRoute } from "../define-tool-route";

const route = defineToolRoute("image-compressor", ImageCompressorPage);

export const generateMetadata = route.generateMetadata;

export default route.Page;
