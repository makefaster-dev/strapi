/* eslint-disable check-file/filename-naming-convention */
import type * as React from 'react';

import { createContext, type FieldContentSourceMap } from '@strapi/admin/strapi-admin';

import type { UseDocument } from '../../hooks/useDocument';
import type { EditLayout } from '../../hooks/useDocumentLayout';
import type { Schema } from '@strapi/types';

/**
 * The preview context lives in its own module (rather than in the preview
 * page) so hooks consuming it can be imported without dragging the whole
 * preview page tree into the importer's bundle.
 */

interface PopoverField extends FieldContentSourceMap {
  position: DOMRect;
  attribute: Schema.Attribute.AnyAttribute;
}

interface PreviewContextValue {
  url: string;
  title: string;
  document: NonNullable<ReturnType<UseDocument>['document']>;
  meta: NonNullable<ReturnType<UseDocument>['meta']>;
  schema: NonNullable<ReturnType<UseDocument>['schema']>;
  components: NonNullable<ReturnType<UseDocument>['components']>;
  layout: EditLayout;
  onPreview: () => void;
  iframeRef: React.RefObject<HTMLIFrameElement>;
  popoverField: PopoverField | null;
  setPopoverField: (value: PopoverField | null) => void;
}

const [PreviewProvider, usePreviewContext] = createContext<PreviewContextValue>('PreviewPage');

export { PreviewProvider, usePreviewContext };
export type { PopoverField, PreviewContextValue };
