import { Script } from "scripting"

if (Script.env === "index") require("./runtime.js").runMain()
