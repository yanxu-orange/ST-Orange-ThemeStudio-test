import { installExtensionDrawer } from './extension-drawer.mjs';
import { installPcWorkbench } from './pc-workbench.mjs';
import { installFeatureGuide } from './feature-guide.mjs';
import { usePluginFontLinks } from './font-library.mjs';

usePluginFontLinks();
installExtensionDrawer(document);
installPcWorkbench(document);
installFeatureGuide(document);
