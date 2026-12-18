import type { ImageSourcePropType } from 'react-native';
import type { ImageKey } from './data/types';

// Portraits exported from the Figma file.
export const images: Record<ImageKey, ImageSourcePropType> = {
  alex: require('../assets/images/alex.png'),
  sam: require('../assets/images/sam.png'),
  leo: require('../assets/images/leo.png'),
  leoWide: require('../assets/images/leo-wide.png'),
  cat: require('../assets/images/cat.png'),
  maya: require('../assets/images/maya.jpg'),
  luca: require('../assets/images/luca.jpg'),
  nina: require('../assets/images/nina.png'),
  jules: require('../assets/images/jules.png'),
  // Discovery card crops (faces kept in frame).
  samCard: require('../assets/images/sam-card.jpg'),
  samWide: require('../assets/images/sam-wide.jpg'),
  leoCard: require('../assets/images/leo-card.jpg'),
  adCancelco: require('../assets/images/ad-cancelco.png'),
  adGhostly: require('../assets/images/ad-ghostly.jpg'),
  adLoneli: require('../assets/images/ad-loneli.jpg'),
  adRebound: require('../assets/images/ad-rebound.jpg'),
  // Photos supplied by Anastasia (2026-12-18).
  sofiaCard: require('../assets/images/sofia-card.jpg'),
  elenaCard: require('../assets/images/elena-card.jpg'),
  jonasCard: require('../assets/images/jonas-card.jpg'),
};
