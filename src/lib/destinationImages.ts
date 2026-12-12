import type { Destination } from '../types';

export interface DestinationVisual {
  url: string;
  caption: string;
}

const IMAGE_DATA_URL_CACHE = new Map<string, string>();

export function getDestinationVisual(name: string, stateOrArea = '', region = ''): DestinationVisual {
  const n = `${name} ${stateOrArea} ${region}`.toLowerCase();

  if (
    n.includes('tiger hill') ||
    n.includes('batasia') ||
    n.includes('ghoom') ||
    n.includes('pelling') ||
    n.includes('ravangla') ||
    n.includes('namchi')
  ) {
    return { url: '/images/destinations/tiger-hill.jpg', caption: `${name} • Himalayan Sunrise & Peaks` };
  }
  if (
    n.includes('shimla') ||
    n.includes('manali') ||
    n.includes('solang') ||
    n.includes('kullu') ||
    n.includes('mussoorie') ||
    n.includes('nainital') ||
    n.includes('dalhousie') ||
    n.includes('dharamshala') ||
    n.includes('auli') ||
    n.includes('kasol') ||
    n.includes('spiti') ||
    n.includes('kedarnath') ||
    n.includes('badrinath')
  ) {
    return { url: '/images/destinations/himachal.jpg', caption: `${name} • Western Himalayas` };
  }
  if (
    n.includes('darjeeling') ||
    n.includes('mirik') ||
    n.includes('rock garden') ||
    n.includes('peace pagoda') ||
    n.includes('kalimpong') ||
    n.includes('lamahatta') ||
    n.includes('tinchuley') ||
    n.includes('takdah') ||
    n.includes('munnar') ||
    n.includes('ooty') ||
    n.includes('kodaikanal') ||
    n.includes('coorg') ||
    n.includes('chikmagalur') ||
    n.includes('wayanad') ||
    n.includes('pachmarhi') ||
    n.includes('mount abu') ||
    n.includes('lonavala') ||
    n.includes('mahabaleshwar') ||
    n.includes('araku')
  ) {
    return { url: '/images/destinations/darjeeling.jpg', caption: `${name} • Hills & Tea Valleys` };
  }
  if (
    n.includes('shillong') ||
    n.includes('cherrapunji') ||
    n.includes('sohra') ||
    n.includes('dawki') ||
    n.includes('mawlynnong') ||
    n.includes('meghalaya') ||
    n.includes('chitrakote') ||
    n.includes('bastar') ||
    n.includes('ranchi') ||
    n.includes('netarhat')
  ) {
    return { url: '/images/destinations/meghalaya.jpg', caption: `${name} • Waterfalls & Plateaus` };
  }
  if (
    n.includes('tawang') ||
    n.includes('dirang') ||
    n.includes('bomdila') ||
    n.includes('ziro') ||
    n.includes('arunachal') ||
    n.includes('kohima') ||
    n.includes('dzukou') ||
    n.includes('imphal') ||
    n.includes('loktak') ||
    n.includes('agartala') ||
    n.includes('aizawl') ||
    n.includes('majuli')
  ) {
    return { url: '/images/destinations/arunachal.jpg', caption: `${name} • North-East Monasteries & Valleys` };
  }
  if (
    n.includes('kashmir') ||
    n.includes('srinagar') ||
    n.includes('dal lake') ||
    n.includes('pahalgam') ||
    n.includes('gulmarg') ||
    n.includes('sonamarg') ||
    n.includes('leh') ||
    n.includes('ladakh') ||
    n.includes('nubra') ||
    n.includes('pangong') ||
    n.includes('zanskar')
  ) {
    return { url: '/images/destinations/kashmir.jpg', caption: `${name} • Kashmir & Ladakh Alpine Peaks` };
  }
  if (
    n.includes('gangtok') ||
    n.includes('tsomgo') ||
    n.includes('changu') ||
    n.includes('baba mandir') ||
    n.includes('nathula') ||
    n.includes('zuluk') ||
    n.includes('lachen') ||
    n.includes('lachung') ||
    n.includes('yumthang') ||
    n.includes('gurudongmar') ||
    n.includes('bhutan') ||
    n.includes('paro') ||
    n.includes('thimphu') ||
    n.includes('punakha') ||
    n.includes('phuntsholing')
  ) {
    return { url: '/images/destinations/gangtok.jpg', caption: `${name} • High-Altitude & Monasteries` };
  }
  if (
    n.includes('andaman') ||
    n.includes('port blair') ||
    n.includes('havelock') ||
    n.includes('neil') ||
    n.includes('lakshadweep') ||
    n.includes('agatti') ||
    n.includes('bangaram') ||
    n.includes('islands')
  ) {
    return { url: '/images/destinations/andaman.jpg', caption: `${name} • Coral Islands & Lagoons` };
  }
  if (
    n.includes('goa') ||
    n.includes('kovalam') ||
    n.includes('puri') ||
    n.includes('digha') ||
    n.includes('mandarmani') ||
    n.includes('gokarna') ||
    n.includes('pondicherry') ||
    n.includes('puducherry') ||
    n.includes('rameswaram') ||
    n.includes('kanyakumari') ||
    n.includes('dwarka') ||
    n.includes('mumbai') ||
    n.includes('konkan') ||
    n.includes('chennai')
  ) {
    return { url: '/images/destinations/goa.jpg', caption: `${name} • Beaches & Coastal Escapes` };
  }
  if (
    n.includes('alleppey') ||
    n.includes('thekkady') ||
    n.includes('kochi') ||
    n.includes('kerala') ||
    n.includes('corbett') ||
    n.includes('kaziranga') ||
    n.includes('sundarban') ||
    n.includes('dooars') ||
    n.includes('ranthambore') ||
    n.includes('bandhavgarh') ||
    n.includes('kanha') ||
    n.includes('gir') ||
    n.includes('chilika') ||
    n.includes('rishikesh') ||
    n.includes('haridwar')
  ) {
    return { url: '/images/destinations/kerala.jpg', caption: `${name} • Backwaters, Rivers & Wildlife` };
  }
  if (
    n.includes('agra') ||
    n.includes('delhi') ||
    n.includes('varanasi') ||
    n.includes('ayodhya') ||
    n.includes('amritsar') ||
    n.includes('lucknow') ||
    n.includes('prayagraj')
  ) {
    return { url: '/images/destinations/heritage-taj.jpg', caption: `${name} • Heritage & Sacred Corridors` };
  }
  return { url: '/images/destinations/rajasthan.jpg', caption: `${name} • Royal Heritage & Culture` };
}

export function getUniqueTourVisuals(
  destinationNames: string[],
  catalog: Destination[],
  maxCount = 3
): DestinationVisual[] {
  const seenUrls = new Set<string>();
  const visuals: DestinationVisual[] = [];

  for (const name of destinationNames) {
    const match = catalog.find((d) => d.name.toLowerCase() === name.toLowerCase());
    const v = getDestinationVisual(name, match?.state_or_area || '', match?.region || '');
    if (!seenUrls.has(v.url)) {
      seenUrls.add(v.url);
      visuals.push(v);
    }
    if (visuals.length >= maxCount) break;
  }

  return visuals;
}

/**
 * Loads a same-origin static destination image (JPG/PNG/SVG) and compresses it into a crisp
 * 16:9 JPEG data URL for fast, compact jsPDF embedding without external CORS/network risk.
 */
export async function loadCompressedImageDataUrl(url: string): Promise<string | null> {
  if (IMAGE_DATA_URL_CACHE.has(url)) {
    return IMAGE_DATA_URL_CACHE.get(url) || null;
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const targetW = 480;
        const targetH = 270;
        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }
        const scale = Math.max(targetW / (img.width || targetW), targetH / (img.height || targetH));
        const drawW = (img.width || targetW) * scale;
        const drawH = (img.height || targetH) * scale;
        const dx = (targetW - drawW) / 2;
        const dy = (targetH - drawH) / 2;
        ctx.drawImage(img, dx, dy, drawW, drawH);

        const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
        IMAGE_DATA_URL_CACHE.set(url, dataUrl);
        resolve(dataUrl);
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = url;
  });
}
