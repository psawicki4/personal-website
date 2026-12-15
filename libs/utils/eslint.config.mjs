import baseConfig, { selectorPrefix } from '../../eslint.config.mjs';

export default [...baseConfig, selectorPrefix('lib')];
