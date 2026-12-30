import { installNavigation } from './navigation-runtime.mjs';
import { installExtensionDrawer } from './extension-drawer.mjs';
import { installPcWorkbench } from './pc-workbench.mjs';
import { installFeatureGuide } from './feature-guide.mjs';
import { usePluginFontLinks } from './font-library.mjs';
import { installThemeBatchDelete } from './theme-batch-delete.mjs';

usePluginFontLinks();
installExtensionDrawer(document);
installPcWorkbench(document);
installFeatureGuide(document);
installThemeBatchDelete(document);

let navigation;
export function enableNavigation() {
  navigation ??= installNavigation(document);
}
export function disableNavigation() {
  navigation?.destroy();
  navigation = undefined;
}
enableNavigation();
