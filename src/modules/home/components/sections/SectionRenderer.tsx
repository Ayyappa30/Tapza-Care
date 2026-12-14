import React from 'react';
import { SharedValue } from 'react-native-reanimated';
import { LayoutSection, ServiceGridItem, TabScreen } from '@shared/types';
import { SectionBand } from '../SectionBand';
import { CategoryChipsSection } from './CategoryChipsSection';
import { DoctorCarouselSection } from './DoctorCarouselSection';
import { HeroBannerSection } from './HeroBannerSection';
import { OfferStripSection } from './OfferStripSection';
import { QuickActionsSection } from './QuickActionsSection';
import { ServiceGridSection } from './ServiceGridSection';

export const SUPPORTED_SECTION_TYPES = new Set([
  'hero_banner',
  'category_chips',
  'quick_actions',
  'service_grid',
  'doctor_carousel',
  'offer_strip',
]);

interface SectionRendererProps {
  section: LayoutSection;
  isVisible: boolean;
  scrollY: SharedValue<number>;
  selectedCategory: string;
  onSelectCategory: (filterKey: string) => void;
  onNavigateTab: (screen: TabScreen) => void;
  onBookDoctor: (doctorId: string) => void;
  onBookService: (item: ServiceGridItem) => void;
}

export function SectionRenderer({
  section,
  isVisible,
  scrollY,
  selectedCategory,
  onSelectCategory,
  onNavigateTab,
  onBookDoctor,
  onBookService,
}: SectionRendererProps) {
  if (!SUPPORTED_SECTION_TYPES.has(section.type)) {
    return null;
  }

  return (
    <SectionBand background={section.background} isVisible={isVisible}>
      {(textColor) => {
        switch (section.type) {
          case 'hero_banner':
            return (
              <HeroBannerSection
                items={section.items}
                textColor={textColor}
                scrollY={scrollY}
                onBookDoctor={onBookDoctor}
              />
            );
          case 'category_chips':
            return (
              <CategoryChipsSection
                title={section.title}
                items={section.items}
                textColor={textColor}
                selectedCategory={selectedCategory}
                onSelectCategory={onSelectCategory}
              />
            );
          case 'quick_actions':
            return (
              <QuickActionsSection
                title={section.title}
                items={section.items}
                textColor={textColor}
                onNavigateTab={onNavigateTab}
                onBookDoctor={onBookDoctor}
              />
            );
          case 'service_grid':
            return (
              <ServiceGridSection
                title={section.title}
                items={section.items}
                textColor={textColor}
                selectedCategory={selectedCategory}
                onBookService={onBookService}
              />
            );
          case 'doctor_carousel':
            return (
              <DoctorCarouselSection
                title={section.title}
                items={section.items}
                textColor={textColor}
                onSelectDoctor={onBookDoctor}
              />
            );
          case 'offer_strip':
            return (
              <OfferStripSection
                items={section.items}
                textColor={textColor}
                onPressOffer={onBookDoctor}
              />
            );
          default:
            return null;
        }
      }}
    </SectionBand>
  );
}
