import { MatrixDensityCalculatorPage } from "@/features/matrix-density-calculator/matrix-density-page";
import { defineToolRoute } from "../define-tool-route";
const route = defineToolRoute("matrix-density-calculator", MatrixDensityCalculatorPage);
export const generateMetadata = route.generateMetadata;
export default route.Page;
