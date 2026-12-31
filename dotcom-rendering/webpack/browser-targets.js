/**
 * This is a helper file for SWC to
 * 1) derive browser targets from @guardian/browserslist-config
 * 2) upgrade any unsupported browsers as described below.
 */
const getTargetsFromBrowsersList =
	require('@babel/helper-compilation-targets').default;
const browserslist = require('browserslist');

/**
 * Browserslist tries to resolve the stats file relative to the working directory.
 * https://github.com/browserslist/browserslist/blob/74dbf959874e3c05adec93adab98832db35cb66b/node.js#L197-L200
 * @guardian/browserslist-config is not hoisted so when webpack runs the working directory must be the local workspace
 */
const browsers = browserslist('extends @guardian/browserslist-config');

/**
 * Transform a list of browsers to targets
 */
const getBrowserTargets = () => getTargetsFromBrowsersList({ browsers });

module.exports = {
	getBrowserTargets,
};
