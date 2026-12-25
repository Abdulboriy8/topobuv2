import VideoCard from '../components/VideoCard.jsx';
import { tx } from '../i18n/extra.js';

export default function Videos({ settings, lang }) {
  const videos = settings?.videos || [];
  return (
    <div className="page-wrap">
      <div className="page-head-x">
        <div className="eyebrow">{tx(lang, 'nav_videos')}</div>
        <h1>{tx(lang, 'vid_title')}</h1>
        <p>{tx(lang, 'vid_sub')}</p>
      </div>
      {videos.length ? (
        <div className="video-grid">{videos.map((v, i) => <VideoCard key={i} v={v} />)}</div>
      ) : (
        <p className="muted" style={{ textAlign: 'center' }}>{tx(lang, 'vid_empty')}</p>
      )}
    </div>
  );
}
