import * as React from 'react';

import type { MediaLibraryDialogProps } from './MediaLibraryDialog';

/**
 * The media library dialog pulls in the asset previews and their media
 * playback dependencies, which are heavy. Loading it lazily keeps them out of
 * the admin entry bundle so they are only fetched when the dialog opens.
 */
const MediaLibraryDialogComponent = React.lazy(() =>
  import('./MediaLibraryDialog').then((mod) => ({ default: mod.MediaLibraryDialog }))
);

const LazyMediaLibraryDialog = (props: MediaLibraryDialogProps) => {
  return (
    <React.Suspense fallback={null}>
      <MediaLibraryDialogComponent {...props} />
    </React.Suspense>
  );
};

export { LazyMediaLibraryDialog };
export type { MediaLibraryDialogProps };
