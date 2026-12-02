import type { byXMLviewer as initialize } from "./index.mjs";

declare global {
  var byXMLviewer: typeof initialize;
}
