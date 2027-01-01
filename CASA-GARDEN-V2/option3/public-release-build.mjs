import { build } from "esbuild";
import { readFileSync } from "node:fs";
const layout = JSON.parse(readFileSync("public/layout.json"));
const map = JSON.parse(readFileSync("option3/map.json"));
if (map.plots.length !== 129 || map.plots.some((p,i)=>p.id!==layout.plots[i].n||p.points!==layout.plots[i].p.join(" "))) throw Error("Master plan geometry differs");
await build({entryPoints:["option3/PublicApp.jsx"],bundle:true,minify:true,loader:{".css":"text",".png":"dataurl"},outfile:"../casa-garden-public/option3.js"});
