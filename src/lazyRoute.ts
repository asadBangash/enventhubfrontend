import type { ComponentType } from 'react';
import type { RouteObject } from 'react-router';

type DefaultExportModule = { default: ComponentType };

export function lazyPage(importFn: () => Promise<DefaultExportModule>): Pick<RouteObject, 'lazy'> {
  return {
    lazy: async () => {
      const { default: Component } = await importFn();
      return { Component };
    },
  };
}