import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { ProModalProvider, useProModal } from '@/components/ui/ProModalContext';

function TriggerButton({ variant, iconName }: { variant?: string; iconName?: string }) {
  const { openProModal } = useProModal();
  return (
    <button
      type="button"
      onClick={() => openProModal({ variant, iconName, source: 'test' })}
    >
      Open Pro
    </button>
  );
}

describe('ProUpgradeModal', () => {
  it('opens with variant context, switches license plan, and closes on Escape', () => {
    render(
      <ProModalProvider>
        <TriggerButton variant="duotone" iconName="home" />
      </ProModalProvider>
    );

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Open Pro' }));

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('Duotone · PRO')).toBeInTheDocument();
    expect(screen.getByText(/Unlock Duotone for home/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Get Pro Lifetime · \$9/i })).toHaveAttribute(
      'href',
      'https://pro.reicon.dev/pricing'
    );
    expect(screen.getByRole('link', { name: 'I have a license' })).toHaveAttribute(
      'href',
      'https://pro.reicon.dev/login'
    );

    // Switch to Team license
    fireEvent.click(screen.getByRole('radio', { name: /Multiple seats/i }));
    expect(screen.getByRole('link', { name: /Contact for Team License/i })).toHaveAttribute(
      'href',
      expect.stringContaining('mailto:hello@reicon.dev')
    );

    // Close on Escape
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('closes when clicking the close button', () => {
    render(
      <ProModalProvider>
        <TriggerButton />
      </ProModalProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Open Pro' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Close Pro modal' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
