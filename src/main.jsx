import React, { useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ShoppingCart, BookOpen, ReceiptText, Package, Sparkles,
  Camera, Plus, Send, Check, Clock, Euro, Store, ChefHat
} from "lucide-react";
import "./styles.css";

const seed = {
  shopping: [
    { id: 1, name: "Leche", category: "Lacteos", qty: 2, unit: "L", price: 1.1, store: "Mercadona", checked: false, reason: "Stock bajo" },
    { id: 2, name: "Tomate", category: "Verduras", qty: 1, unit: "kg", price: 2.2, store: "Lidl", checked: false, reason: "Para recetas" },
    { id: 3, name: "Detergente", category: "Limpieza", qty: 1, unit: "ud", price: 4.9, store: "Carrefour", checked: false, reason: "Manual" }
  ],
  pantry: [
    { id: 1, name: "Huevos", category: "Lacteos", qty: 6, unit: "ud", expiry: "2026-07-03", price: 2.4, store: "Mercadona" },
    { id: 2, name: "Arroz", category: "Despensa", qty: 1, unit: "kg", expiry: "2027-02-20", price: 1.3, store: "Lidl" },
    { id: 3, name: "Pollo", category: "Carnes", qty: 0.8, unit: "kg", expiry: "2026-07-02", price: 5.8, store: "Mercadona" },
    { id: 4, name: "Yogur", category: "Lacteos", qty: 4, unit: "ud", expiry: "2026-07-04", price: 1.7, store: "Carrefour" },
    { id: 5, name: "Cebolla", category: "Verduras", qty: 3, unit: "ud", expiry: "2026-07-09", price: 0.9, store: "Lidl" },
    { id: 6, name: "Pasta", category: "Despensa", qty: 500, unit: "g", expiry: "2027-01-15", price: 1.1, store: "Mercadona" },
    { id: 7, name: "Atun", category: "Conservas", qty: 3, unit: "latas", expiry: "2028-03-10", price: 3.2, store: "Carrefour" },
    { id: 8, name: "Queso", category: "Lacteos", qty: 200, unit: "g", expiry: "2026-07-05", price: 2.9, store: "Mercadona" },
    { id: 9, name: "Manzanas", category: "Frutas", qty: 5, unit: "ud", expiry: "2026-07-06", price: 2.1, store: "Lidl" },
    { id: 10, name: "Aceite", category: "Despensa", qty: 1, unit: "L", expiry: "2027-09-01", price: 7.5, store: "Carrefour" }
  ],
  recipes: [
    { id: 1, name: "Arroz con pollo", tags: ["casera"], minutes: 35, cost: 6.8, ingredients: ["Arroz", "Pollo", "Cebolla"], steps: ["Sofrie la cebolla", "Dora el pollo", "Anade arroz y caldo", "Cuece 18 minutos"] },
    { id: 2, name: "Tortilla rapida", tags: ["rapida"], minutes: 20, cost: 3.4, ingredients: ["Huevos", "Cebolla"], steps: ["Bate huevos", "Pocha cebolla", "Cuaja por ambos lados"] },
    { id: 3, name: "Pasta con atun", tags: ["barata"], minutes: 15, cost: 4.2, ingredients: ["Pasta", "Atun", "Queso"], steps: ["Cuece pasta", "Mezcla atun", "Termina con queso"] }
  ],
  receipts: [
    { id: 1, store: "Mercadona", date: "2026-06-24", total: 38.45, discount: 3.2, items: ["Huevos", "Pollo", "Queso"] },
    { id: 2, store: "Lidl", date: "2026-06-27", total: 22.1, discount: 1.5, items: ["Arroz", "Cebolla", "Manzanas"] }
  ],
  discounts: [
    { id: 1, description: "2x1 en lacteos", value: 3.2, expiry: "2026-07-02" },
    { id: 2, description: "Cupon verduras", value: 1.5, expiry: "2026-07-06" }
  ]
};

function useLocalData() {
  const [data, setData] = useState(() => JSON.parse(localStorage.getItem("mi-cocina") || "null") || seed);
  const save = next => { setData(next); localStorage.setItem("mi-cocina", JSON.stringify(next)); };
  return [data, save];
}

function daysUntil(date) {
  return Math.ceil((new Date(date) - new Date("2026-06-30")) / 86400000);
}

function Card({ children, className = "" }) {
  return <div className={`card ${className}`}>{children}</div>;
}

function Header({ title, subtitle }) {
  return <header className="header"><h1>{title}</h1><p>{subtitle}</p></header>;
}

function Shopping({ data, save }) {
  const [name, setName] = useState("");
  const grouped = data.shopping.reduce((acc, item) => {
    (acc[item.category] ||= []).push(item);
    return acc;
  }, {});
  const add = () => {
    if (!name.trim()) return;
    save({ ...data, shopping: [...data.shopping, { id: Date.now(), name, category: "Otros", qty: 1, unit: "ud", price: 0, store: "Sin tienda", checked: false, reason: "Manual" }] });
    setName("");
  };
  const toggle = item => {
    const shopping = data.shopping.map(x => x.id === item.id ? { ...x, checked: !x.checked } : x);
    const pantry = item.checked ? data.pantry : [...data.pantry, { id: Date.now(), name: item.name, category: item.category, qty: item.qty, unit: item.unit, expiry: "2026-07-10", price: item.price, store: item.store }];
    save({ ...data, shopping, pantry });
  };
  const share = () => navigator.share?.({ text: data.shopping.filter(x => !x.checked).map(x => `- ${x.qty} ${x.unit} ${x.name} (${x.store})`).join("\n") });
  return <main><Header title="Lista" subtitle="Compra agrupada por categoria y tienda." />
    <section className="inputRow"><input value={name} onChange={e=>setName(e.target.value)} placeholder="Anadir producto" /><button onClick={add}><Plus size={18}/></button></section>
    {Object.entries(grouped).map(([cat, items]) => <Card key={cat}><h2>{cat}</h2>{items.map(item => <button className="line" key={item.id} onClick={()=>toggle(item)}><span><b className={item.checked ? "done" : ""}>{item.name}</b><small>{item.qty} {item.unit} · {item.store} · {item.reason}</small></span><Check size={18}/></button>)}</Card>)}
    <button className="primary" onClick={share}>Exportar para WhatsApp</button>
  </main>;
}

function Pantry({ data, save }) {
  const soon = data.pantry.filter(x => daysUntil(x.expiry) < 5).sort((a,b)=>daysUntil(a.expiry)-daysUntil(b.expiry));
  const adjust = (id, delta) => save({ ...data, pantry: data.pantry.map(x => x.id === id ? { ...x, qty: Math.max(0, Number(x.qty) + delta) } : x) });
  return <main><Header title="Despensa" subtitle="Stock local con alertas de caducidad." />
    <Card className="urgent"><h2>Caducando pronto</h2>{soon.map(x => <p key={x.id}>{x.name}: {daysUntil(x.expiry)} dias</p>)}</Card>
    {data.pantry.map(item => <Card key={item.id} className={`expiry d${Math.max(-1, Math.min(8, daysUntil(item.expiry)))}`}><div className="split"><div><h2>{item.name}</h2><p>{item.qty} {item.unit} · {item.category}</p><small>{item.store} · caduca {item.expiry}</small></div><div className="stepper"><button onClick={()=>adjust(item.id,-1)}>-</button><button onClick={()=>adjust(item.id,1)}>+</button></div></div></Card>)}
  </main>;
}

function Tickets({ data, save }) {
  const total = data.receipts.reduce((s,r)=>s+r.total,0);
  const [review, setReview] = useState(null);
  const fakeOcr = () => setReview({ store: "Ticket nuevo", date: "2026-06-30", total: 18.7, discount: 0.8, items: ["Leche", "Pan", "Tomate"] });
  const saveTicket = () => { save({ ...data, receipts: [{ id: Date.now(), ...review }, ...data.receipts] }); setReview(null); };
  return <main><Header title="Tickets" subtitle="Captura, revision y gasto mensual." />
    <button className="primary" onClick={fakeOcr}><Camera size={18}/> Capturar ticket</button>
    {review && <Card><h2>Revision editable</h2><input value={review.store} onChange={e=>setReview({...review,store:e.target.value})}/><input value={review.total} onChange={e=>setReview({...review,total:Number(e.target.value)})}/><button className="primary" onClick={saveTicket}>Guardar ticket</button></Card>}
    <Card><h2>Gasto mensual</h2><p className="big">{total.toFixed(2)} €</p></Card>
    <Card><h2>Descuentos activos</h2>{data.discounts.map(d => <p key={d.id}>{d.description}: {d.value} € · {daysUntil(d.expiry)} dias</p>)}</Card>
    {data.receipts.map(r => <Card key={r.id}><h2>{r.store}</h2><p>{r.date} · {r.total.toFixed(2)} €</p><small>{r.items.join(", ")}</small></Card>)}
  </main>;
}

function Recipes({ data, save }) {
  const [idea, setIdea] = useState("");
  const pantryNames = data.pantry.map(x => x.name.toLowerCase());
  const generate = () => {
    if (!idea.trim()) return;
    save({ ...data, recipes: [{ id: Date.now(), name: idea, tags: ["claude"], minutes: 25, cost: 5, ingredients: ["Huevos", "Queso"], steps: ["Receta generada cuando conectes Claude"] }, ...data.recipes] });
    setIdea("");
  };
  return <main><Header title="Recetas" subtitle="Ideas segun lo que hay en casa." />
    <section className="inputRow"><input value={idea} onChange={e=>setIdea(e.target.value)} placeholder="Describe un plato" /><button onClick={generate}><Sparkles size={18}/></button></section>
    {data.recipes.map(r => <Card key={r.id}><h2>{r.name}</h2><p><Clock size={14}/> {r.minutes} min · <Euro size={14}/> {r.cost} €</p><div className="chips">{r.ingredients.map(i => <span className={pantryNames.includes(i.toLowerCase()) ? "ok" : "missing"} key={i}>{i}</span>)}</div><ol>{r.steps.map(s => <li key={s}>{s}</li>)}</ol></Card>)}
  </main>;
}

function Intelligence({ data }) {
  const [q, setQ] = useState("");
  const spent = data.receipts.reduce((s,r)=>s+r.total,0);
  const answer = q ? `Con tu despensa, miraria recetas con ${data.pantry.slice(0,3).map(x=>x.name).join(", ")}. Para activar Claude, anade VITE_ANTHROPIC_API_KEY.` : "";
  return <main><Header title="Inteligencia" subtitle="Resumen, precios y asistente local." />
    <Card><h2>Resumen semanal</h2><p>Esta semana gastaste {spent.toFixed(2)} €, un 8% menos que la semana pasada.</p></Card>
    <Card><h2>Tienda mas barata</h2><p><Store size={14}/> Lacteos: Mercadona · Verduras: Lidl · Despensa: Carrefour</p></Card>
    <Card><h2>Asistente Claude</h2><section className="inputRow"><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Que puedo cenar hoy?" /><button><Send size={18}/></button></section>{answer && <p>{answer}</p>}</Card>
  </main>;
}

function App() {
  const [tab, setTab] = useState("shopping");
  const [data, save] = useLocalData();
  const tabs = [
    ["shopping", "Lista", ShoppingCart],
    ["recipes", "Recetas", BookOpen],
    ["tickets", "Tickets", ReceiptText],
    ["pantry", "Despensa", Package],
    ["ai", "IA", Sparkles]
  ];
  const Screen = { shopping: Shopping, recipes: Recipes, tickets: Tickets, pantry: Pantry, ai: Intelligence }[tab];
  return <div className="app"><div className="brand"><ChefHat/> Mi Cocina</div><Screen data={data} save={save}/><nav>{tabs.map(([id,label,Icon]) => <button className={tab===id ? "active" : ""} onClick={()=>setTab(id)} key={id}><Icon size={20}/><span>{label}</span></button>)}</nav></div>;
}

createRoot(document.getElementById("root")).render(<App />);
