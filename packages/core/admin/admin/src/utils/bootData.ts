/**
 * The server inlines the boot-critical public payloads (see the admin panel
 * serving middleware) into the HTML shell so the client does not have to wait
 * on those round trips before first render. Each value is consumed at most
 * once: later refetches (e.g. after a cache invalidation) must hit the network
 * to observe fresh data.
 */
const consumeBootData = <TData>(key: string): TData | undefined => {
  const bootData = (window as Window & { __STRAPI_BOOT_DATA__?: Record<string, unknown> })
    .__STRAPI_BOOT_DATA__;

  if (bootData && key in bootData) {
    const value = bootData[key] as TData;
    delete bootData[key];
    return value;
  }

  return undefined;
};

export { consumeBootData };
