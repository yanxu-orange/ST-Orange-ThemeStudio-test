import { installNavigation } from './navigation-runtime.mjs';
import { installExtensionDrawer } from './extension-drawer.mjs';
import { installPcWorkbench } from './pc-workbench.mjs';
import { installFeatureGuide } from './feature-guide.mjs';
import { usePluginFontLinks } from './font-library.mjs';

usePluginFontLinks();
installExtensionDrawer(document);
installPcWorkbench(document);
installFeatureGuide(document);

let navigation;
export function enableNavigation() {
  navigation ??= installNavigation(document);
}
export function disableNavigation() {
  navigation?.destroy();
  navigation = undefined;
}
enableNavigation();
