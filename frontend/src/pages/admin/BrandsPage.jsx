import { Icon } from '../../icons.jsx';

export default function BrandsPage() {
  return (
    <>
      <div className="admin-page-head">
        <h1>Brendlar</h1>
      </div>
      <div className="admin-panel" style={{ textAlign: 'center', padding: '60px 20px' }}>
        <div style={{ color: 'var(--gold-dim)', display: 'flex', justifyContent: 'center', marginBottom: 16 }}>
          {Icon.star({ width: 40, height: 40 })}
        </div>
        <h3 style={{ fontSize: 16, marginBottom: 8 }}>Brendlar bo'limi hali ishlab chiqilmagan</h3>
        <p style={{ color: 'var(--text-mute)', fontSize: 13, maxWidth: 420, margin: '0 auto' }}>
          Hozircha tizimda brend ma'lumotlari saqlanmaydi. Kerak bo'lsa, buni ham backend'ga
          (mahsulotlar va buyurtmalar kabi) ulab, haqiqiy brend qo'shish/tahrirlash imkoniyatini
          qo'shishim mumkin — shunchaki so'rang.
        </p>
      </div>
    </>
  );
}
