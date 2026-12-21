import { useState, useEffect, useCallback } from 'react';
import { storage } from '../lib/storage';
import { MyListItem } from '../types';

// Shared module-level store so 100+ MediaCard instances share ONE event listener and O(1) Set lookup
let _sharedList: MyListItem[] = [];
let _sharedIds = new Set<string>();
let _initialized = false;
const _subscribers = new Set<() => void>();

function syncSharedList() {
  const next = storage.getMyList();
  _sharedList = next;
  _sharedIds = new Set(next.map((item) => item.id));
  _subscribers.forEach((cb) => cb());
}

function ensureGlobalListener() {
  if (_initialized || typeof window === 'undefined') return;
  _initialized = true;
  _sharedList = storage.getMyList();
  _sharedIds = new Set(_sharedList.map((item) => item.id));

  const handleUpdate = () => syncSharedList();
  window.addEventListener('storage', handleUpdate);
  window.addEventListener('zhafx_auth_change', handleUpdate);
  window.addEventListener('zhafx_storage_change', handleUpdate);
}

export function useMyList() {
  const [, forceUpdate] = useState(0);

  useEffect(() => {
    ensureGlobalListener();
    const cb = () => forceUpdate((n) => n + 1);
    _subscribers.add(cb);
    return () => {
      _subscribers.delete(cb);
    };
  }, []);

  const refresh = useCallback(() => {
    syncSharedList();
  }, []);

  const toggle = useCallback((item: Omit<MyListItem, 'addedAt'>) => {
    const isAdded = storage.toggleMyList(item);
    syncSharedList();
    return isAdded;
  }, []);

  const remove = useCallback((id: string) => {
    storage.removeMyListItem(id);
    syncSharedList();
  }, []);

  const isSaved = useCallback((id: string) => _sharedIds.has(id), []);

  const clear = useCallback(() => {
    storage.clearMyList();
    syncSharedList();
  }, []);

  return {
    myList: _sharedList,
    toggle,
    remove,
    isSaved,
    clear,
    refresh,
  };
}
