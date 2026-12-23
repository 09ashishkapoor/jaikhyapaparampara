// Build-time view of the analytics dashboard.
//
// For local preview only. `npm run analytics:fetch` or `npm run analytics:fixtures`
// writes the gitignored .analytics/dashboard.json; the build commands never fetch
// it, because /stats/ is public. Without the file /stats/ renders setup
// instructions.
const fs = require("fs");
const path = require("path");

const DASHBOARD_FILE = path.join(__dirname, "..", ".analytics", "dashboard.json");
const SCHEMA_VERSION = 1;

function loadDashboard() {
	try {
		const dashboard = JSON.parse(fs.readFileSync(DASHBOARD_FILE, "utf8"));
		if (!dashboard || dashboard.schemaVersion !== SCHEMA_VERSION) return null;
		if (!dashboard.window || !Array.isArray(dashboard.daily)) return null;
		return dashboard;
	} catch {
		return null;
	}
}

// Export the function, not its result: `eleventy --serve` crashes on a null export.
module.exports = loadDashboard;
