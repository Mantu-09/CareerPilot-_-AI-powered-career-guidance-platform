import React, { ComponentType, ComponentProps } from 'react';
import PageLoader from '../components/PageLoader';

const preloadedRegistry = new Map<string, ComponentType<any>>();

export function registerPreloaded(key: string, component: ComponentType<any>) {
  preloadedRegistry.set(key, component);
}

export function createPreloadable<T extends ComponentType<any>>(
  key: string,
  importer: () => Promise<{ default: T } | any>
): ComponentType<ComponentProps<T>> {
  return function PreloadableWrapper(props: ComponentProps<T>) {
    const Cached = preloadedRegistry.get(key);
    if (Cached) {
      return React.createElement(Cached, props);
    }

    const LazyComp = React.useMemo(() => {
      return React.lazy(async () => {
        const mod = await importer();
        const loaded = mod.default || mod;
        preloadedRegistry.set(key, loaded);
        return { default: loaded };
      });
    }, []);

    return React.createElement(
      React.Suspense,
      { fallback: React.createElement(PageLoader) },
      React.createElement(LazyComp, props)
    );
  };
}
