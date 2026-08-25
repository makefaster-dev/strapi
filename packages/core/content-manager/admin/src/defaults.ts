import { DEFAULT_ACTIONS } from './pages/EditView/components/DocumentActions';
import { defaultBlocksStore } from './pages/EditView/components/FormInputs/BlocksInput/DefaultBlocksStore';
import { DEFAULT_HEADER_ACTIONS } from './pages/EditView/components/Header';
import { ActionsPanel } from './pages/EditView/components/Panels';
import { DEFAULT_BULK_ACTIONS } from './pages/ListView/components/BulkActions/Actions';
import { DEFAULT_TABLE_ROW_ACTIONS } from './pages/ListView/components/TableActions';

/**
 * The plugin's default actions, panels and rich-text blocks reference the edit
 * & list view component trees, so this module must only ever be imported
 * lazily (alongside the layout) to keep those trees out of the admin entry
 * bundle. See `ContentManagerPlugin.initializeDefaults`.
 */
const getContentManagerDefaults = () => ({
  richTextBlocksStore: defaultBlocksStore,
  bulkActions: [...DEFAULT_BULK_ACTIONS],
  documentActions: [...DEFAULT_ACTIONS, ...DEFAULT_TABLE_ROW_ACTIONS, ...DEFAULT_HEADER_ACTIONS],
  editViewSidePanels: [ActionsPanel],
});

export { getContentManagerDefaults };
