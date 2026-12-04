import iconSuffix from './icon-suffix.mjs';
import canonicalCssVarUtilities from './canonical-css-var-utilities.mjs';
import noDefaultExportCommon from './no-default-export-common.mjs';
import noRemovedTypography from './no-removed-typography.mjs';

const plugin = {
  meta: {
    name: 'site',
    version: '1.0.0',
  },
  rules: {
    'icon-suffix': iconSuffix,
    'canonical-css-var-utilities': canonicalCssVarUtilities,
    'no-default-export-common': noDefaultExportCommon,
    'no-removed-typography': noRemovedTypography,
  },
};

export default plugin;
