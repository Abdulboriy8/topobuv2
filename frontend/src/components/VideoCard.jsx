// YouTube, oddiy .mp4 yoki boshqa havola (Instagram, TikTok) uchun video kartasi.
export function youtubeId(url) {
  const m = String(url || '').match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/|embed\/))([\w-]{11})/);
  return m ? m[1] : null;
}

export default function VideoCard({ v }) {
  const yt = youtubeId(v.url);
  const ig = String(v.url || '').match(/instagram\.com\/(?:[\w.]+\/)?(?:reels?|p|tv)\/([\w-]+)/)?.[1];
  return (
    <div className="video-card reveal">
      <div className="video-frame">
        {yt ? (
          <iframe src={`https://www.youtube-nocookie.com/embed/${yt}`} title={v.title || 'Video'} loading="lazy" allow="accelerometer; encrypted-media; picture-in-picture" allowFullScreen />
        ) : ig ? (
          <iframe src={`https://www.instagram.com/reel/${ig}/embed`} title={v.title || 'Video'} loading="lazy" allow="encrypted-media; picture-in-picture" allowFullScreen />
        ) : /\.(mp4|webm|mov)(\?|$)/i.test(v.url) ? (
          <video src={v.url} controls preload="metadata" playsInline />
        ) : (
          <a className="video-link" href={v.url} target="_blank" rel="noopener noreferrer">▶</a>
        )}
      </div>
      {v.title && <div className="video-title">{v.title}</div>}
    </div>
  );
}
