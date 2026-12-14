import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { NORMAL_DAY_CONFIG } from '@core/config';
import { I18nProvider } from '@core/i18n';
import { ThemeProvider } from '@core/theme';
import { LayoutSection } from '@shared/types';
import { SectionRenderer } from '../components/sections/SectionRenderer';

const fakeScrollY = {
  value: 0,
  get: () => 0,
  set: jest.fn(),
  addListener: jest.fn(),
  removeListener: jest.fn(),
  modify: jest.fn(),
} as unknown as import('react-native-reanimated').SharedValue<number>;

async function renderWithProviders(ui: React.ReactElement) {
  return render(
    <ThemeProvider config={NORMAL_DAY_CONFIG} colorScheme="light">
      <I18nProvider locale="en">{ui}</I18nProvider>
    </ThemeProvider>
  );
}

describe('<SectionRenderer />', () => {
  it('renders null without crashing for an unknown section type', async () => {
    const unknownSection: LayoutSection = {
      id: 'sec-unknown',
      type: 'experimental_ar_scan',
      background: { kind: 'color', value: '#FFFFFF' },
      items: [],
    };

    const { toJSON } = await renderWithProviders(
      <SectionRenderer
        section={unknownSection}
        isVisible={true}
        scrollY={fakeScrollY}
        selectedCategory="all"
        onSelectCategory={jest.fn()}
        onNavigateTab={jest.fn()}
        onBookDoctor={jest.fn()}
        onBookService={jest.fn()}
      />
    );

    expect(toJSON()).toBeNull();
  });

  it('renders service_grid cards with ₹ prices and invokes onBookService on tap', async () => {
    const onBookService = jest.fn();
    const serviceSection: LayoutSection = {
      id: 'sec-services',
      type: 'service_grid',
      title: 'Clinic Services',
      background: { kind: 'color', value: '#FFFFFF' },
      items: [
        {
          id: 'srv-1',
          name: 'Fever & Infection Panel',
          subtitle: 'CBC + Malaria + Typhoid',
          priceInr: 599,
          imageUrl: 'https://example.com/fever.jpg',
          badge: 'Same Day',
          doctorId: 'doc-1',
          category: 'labs',
        },
      ],
    };

    const { getByText } = await renderWithProviders(
      <SectionRenderer
        section={serviceSection}
        isVisible={true}
        scrollY={fakeScrollY}
        selectedCategory="all"
        onSelectCategory={jest.fn()}
        onNavigateTab={jest.fn()}
        onBookDoctor={jest.fn()}
        onBookService={onBookService}
      />
    );

    expect(getByText('Clinic Services')).toBeTruthy();
    expect(getByText('Fever & Infection Panel')).toBeTruthy();
    expect(getByText('₹599')).toBeTruthy();
    expect(getByText('Same Day')).toBeTruthy();

    await fireEvent.press(getByText('Fever & Infection Panel'));
    expect(onBookService).toHaveBeenCalledTimes(1);
    expect(onBookService).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'srv-1', doctorId: 'doc-1' })
    );
  });

  it('shows empty state notice when selectedCategory filters out all services', async () => {
    const serviceSection: LayoutSection = {
      id: 'sec-services',
      type: 'service_grid',
      title: 'Clinic Services',
      background: { kind: 'color', value: '#FFFFFF' },
      items: [
        {
          id: 'srv-1',
          name: 'Fever Panel',
          priceInr: 599,
          imageUrl: 'https://example.com/fever.jpg',
          doctorId: 'doc-1',
          category: 'labs',
        },
      ],
    };

    const { getByText } = await renderWithProviders(
      <SectionRenderer
        section={serviceSection}
        isVisible={true}
        scrollY={fakeScrollY}
        selectedCategory="vaccines"
        onSelectCategory={jest.fn()}
        onNavigateTab={jest.fn()}
        onBookDoctor={jest.fn()}
        onBookService={jest.fn()}
      />
    );

    expect(getByText('Nothing here right now')).toBeTruthy();
  });
});
