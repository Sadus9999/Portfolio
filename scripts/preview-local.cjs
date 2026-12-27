const { spawnSync } = require("node:child_process")

const host = "127.0.0.1"
const port = "3000"
console.log("DEMIGOD local preview with bundled content")
console.log(`http://${host}:${port}/preview/home`)
const result = spawnSync(process.execPath, [
  require.resolve("next/dist/bin/next"), "dev", "--hostname", host, "--port", port,
], {
  env: { ...process.env, DEMIGOD_LOCAL_PREVIEW: "1" },
  stdio: "inherit",
})
if (result.error) throw result.error
process.exitCode = result.status ?? 1
