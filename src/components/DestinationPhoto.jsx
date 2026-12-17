import React, {useState} from 'react';
import photos from '../data/destination-photos.json';

const sizes = {
  card: '(max-width: 710px) 100vw, (max-width: 1050px) 50vw, 25vw',
  detail: '(max-width: 780px) 100vw, 780px',
  thumbnail: '72px',
};

function findPhoto(id) {
  return typeof id === 'string' && Object.hasOwn(photos, id) ? photos[id] : null;
}

export function DestinationPhoto({id, name, variant = 'card', fallback = null}) {
  const photo = findPhoto(id);
  const [failedSource, setFailedSource] = useState(null);
  const decorative = variant === 'thumbnail';
  const available = photo && failedSource !== photo.large.src;
  return <span className={`destinationPhoto destinationPhoto--${variant}`} aria-hidden={decorative || undefined}>
    {available ? <img
      src={photo.large.src}
      srcSet={`${photo.small.src} ${photo.small.width}w, ${photo.large.src} ${photo.large.width}w`}
      sizes={sizes[variant] || sizes.card}
      width={photo.large.width}
      height={photo.large.height}
      alt={decorative ? '' : photo.alt}
      loading={variant === 'detail' ? 'eager' : 'lazy'}
      decoding="async"
      fetchPriority={variant === 'detail' ? 'high' : 'auto'}
      style={{objectPosition: photo.position}}
      onError={() => setFailedSource(photo.large.src)}
    /> : <span className="photoFallback" role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : `Fotografía de ${name} no disponible`}>
      {fallback || <span className="photoFallbackIcon" aria-hidden="true">⌖</span>}
      <span className="photoFallbackLabel">Fotografía no disponible</span>
    </span>}
  </span>;
}

export function PhotoCredit({id}) {
  const photo = findPhoto(id);
  if (!photo) return null;
  return <a className="photoCredit" href={`/creditos-fotografias#${encodeURIComponent(id)}`}
    target="_blank" rel="noreferrer" aria-label={`Crédito fotográfico de ${photo.destination}: ${photo.author}, ${photo.license}`}>
    Foto: {photo.author} <span aria-hidden="true">·</span> {photo.license} ↗
  </a>;
}
