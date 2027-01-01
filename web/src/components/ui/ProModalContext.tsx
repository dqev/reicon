import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import ProUpgradeModal from './ProUpgradeModal';

export interface ProModalOptions {
  variant?: string;
  iconName?: string;
  source?: string;
}

interface ProModalContextValue {
  isOpen: boolean;
  options: ProModalOptions;
  openProModal: (options?: ProModalOptions) => void;
  closeProModal: () => void;
}

const noop = () => {};

const ProModalContext = createContext<ProModalContextValue>({
  isOpen: false,
  options: {},
  openProModal: noop,
  closeProModal: noop,
});

export function ProModalProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [options, setOptions] = useState<ProModalOptions>({});

  const openProModal = useCallback((nextOptions: ProModalOptions = {}) => {
    setOptions(nextOptions);
    setIsOpen(true);
  }, []);

  const closeProModal = useCallback(() => {
    setIsOpen(false);
  }, []);

  const value = useMemo(
    () => ({ isOpen, options, openProModal, closeProModal }),
    [isOpen, options, openProModal, closeProModal]
  );

  return (
    <ProModalContext.Provider value={value}>
      {children}
      <ProUpgradeModal
        isOpen={isOpen}
        options={options}
        onClose={closeProModal}
      />
    </ProModalContext.Provider>
  );
}

export function useProModal() {
  return useContext(ProModalContext);
}
