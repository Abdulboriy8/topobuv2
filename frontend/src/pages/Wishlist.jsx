import ProductCard from '../components/ProductCard.jsx';
import { Icon } from '../icons.jsx';
export default function Wishlist({products,wish,onToggleWish,onAddToCart,onOpenDetail,navigate,lang}){
 const items=products.filter(p=>wish.has(p.id));
 return <section className="wishlist-page"><div className="container"><div className="wishlist-hero"><div><div className="eyebrow">SIZ UCHUN SAQLANGAN</div><h1>Sevimlilar</h1><p>Yoqtirgan mahsulotlaringiz shu yerda.</p></div><div className="wishlist-count">{wish.size}<span>mahsulot</span></div></div>{items.length?<div className="grid-products">{items.map(p=><ProductCard key={p.id} p={p} wished onToggleWish={onToggleWish} onAddToCart={onAddToCart} onOpenDetail={onOpenDetail} lang={lang}/>)}</div>:<div className="empty-wishlist"><div className="empty-icon">{Icon.heart({width:32,height:32})}</div><h2>Hali sevimli mahsulot yo‘q</h2><p>Mahsulot kartasidagi yurakni bosib, ularni shu yerga saqlang.</p><button className="btn btn-primary" onClick={()=>navigate('products')}>Mahsulotlarni ko‘rish</button></div>}</div></section>
}
