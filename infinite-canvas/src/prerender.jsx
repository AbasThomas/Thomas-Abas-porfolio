import { renderToStaticMarkup } from "react-dom/server";
import List from "./parts/List";

export const html = () => renderToStaticMarkup(<div className="list is-static"><List /></div>);
