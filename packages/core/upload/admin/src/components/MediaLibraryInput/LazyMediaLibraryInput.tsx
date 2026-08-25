import * as React from 'react';

import type { CarouselAssetsProps } from './Carousel/CarouselAssets';
import type { MediaLibraryInputProps } from './MediaLibraryInput';

/**
 * The media field input pulls in the asset carousel, dialogs and their media
 * playback dependencies, which are heavy. Loading it lazily keeps them out of
 * the admin entry bundle so they are only fetched when a media field renders.
 */
const MediaLibraryInputComponent = React.lazy(() =>
  import('./MediaLibraryInput').then((mod) => ({ default: mod.MediaLibraryInput }))
);

const LazyMediaLibraryInput = React.forwardRef<CarouselAssetsProps, MediaLibraryInputProps>(
  (props, forwardedRef) => {
    return (
      <React.Suspense fallback={null}>
        <MediaLibraryInputComponent {...props} ref={forwardedRef} />
      </React.Suspense>
    );
  }
);

export { LazyMediaLibraryInput };
export type { MediaLibraryInputProps };
