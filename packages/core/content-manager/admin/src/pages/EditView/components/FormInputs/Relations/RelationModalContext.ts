/* eslint-disable check-file/filename-naming-convention */
import type * as React from 'react';

import { createContext } from '@strapi/admin/strapi-admin';

import type { RelationOpenMode } from '../../../../../../../shared/contracts/content-types';
import type { UseDocument } from '../../../../../hooks/useDocument';
import type { DocumentMeta } from '../../../../../hooks/useDocumentContext';
import type { AnyData } from '../../../utils/data';

/**
 * The relation modal context lives in its own module (rather than in the modal
 * component) so hooks consuming it can be imported without dragging the whole
 * edit view component tree into the importer's bundle.
 */

interface RelationModalState {
  documentHistory: DocumentMeta[];
  confirmDialogIntent:
    | null // No dialog
    | 'close' // Close the modal
    | 'back' // Go back one document in the modal's history
    | 'navigate' // Open the document in the edit view instead of in the modal
    | DocumentMeta; // Open a specific document in the modal
  isModalOpen: boolean;
  hasUnsavedChanges: boolean;
  fieldToConnect?: string;
  fieldToConnectUID?: string;
  getParentFormValues?: () => AnyData;
}

type RelationModalAction =
  | {
      type: 'GO_TO_RELATION';
      payload: {
        document: DocumentMeta;
        shouldBypassConfirmation: boolean;
        fieldToConnect?: string;
        fieldToConnectUID?: string;
        getParentFormValues?: () => AnyData;
      };
    }
  | {
      type: 'GO_BACK';
      payload: { shouldBypassConfirmation: boolean };
    }
  | {
      type: 'GO_FULL_PAGE';
    }
  | {
      type: 'GO_TO_CREATED_RELATION';
      payload: {
        document: DocumentMeta;
        shouldBypassConfirmation: boolean;
        fieldToConnect?: string;
        fieldToConnectUID?: string;
        getParentFormValues?: () => AnyData;
      };
    }
  | {
      type: 'CANCEL_CONFIRM_DIALOG';
    }
  | {
      type: 'CLOSE_MODAL';
      payload: { shouldBypassConfirmation: boolean };
    }
  | {
      type: 'SET_HAS_UNSAVED_CHANGES';
      payload: { hasUnsavedChanges: boolean };
    };

interface RelationModalContextValue {
  state: RelationModalState;
  dispatch: React.Dispatch<RelationModalAction>;
  rootDocumentMeta: DocumentMeta;
  currentDocumentMeta: DocumentMeta;
  currentDocument: ReturnType<UseDocument>;
  onPreview?: () => void;
  isCreating: boolean;
  relationOpenMode: RelationOpenMode;
}

const [RelationModalProvider, useRelationModal] =
  createContext<RelationModalContextValue>('RelationModal');

export { RelationModalProvider, useRelationModal };
export type { RelationModalState, RelationModalAction, RelationModalContextValue };
