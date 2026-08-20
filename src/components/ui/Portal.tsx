'use client';

import React from 'react';
import { useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';

interface PortalProps {
  children: React.ReactNode;
}

const emptySubscribe = () => () => {};

export default function Portal({ children }: PortalProps) {
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);

  if (!mounted) return null;

  return createPortal(children, document.body);
}
