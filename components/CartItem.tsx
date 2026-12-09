"use client";
import { formatINR, MAX_QTY_PER_ITEM } from "@/lib/constants";
import { optimizeImage } from "@/lib/image";

export type CartProduct = { id: string; slug: string; name: string; price: number; image: string; stock: number };

export default function CartItem({ product, quantity, onQty, onRemove }: {
  product: CartProduct; quantity: number; onQty: (q: number) => void; onRemove: () => void;
}) {
  const max = Math.max(1, Math.min(product.stock, MAX_QTY_PER_ITEM));
  return (
    <li className="flex gap-4 py-4">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={optimizeImage(product.image, 200)} alt={product.name} className="h-20 w-20 rounded-md bg-stone-100 object-cover" />
      <div className="flex-1">
        <p className="font-medium">{product.name}</p>
        <p className="text-sm text-stone-600">{formatINR(product.price)}</p>
        <div className="mt-2 flex items-center gap-3">
          <label className="text-sm">
            <span className="sr-only">Quantity for {product.name}</span>
            <select value={Math.min(quantity, max)} onChange={(e) => onQty(Number(e.target.value))} className="rounded border px-2 py-1 text-sm">
              {Array.from({ length: max }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </label>
          <button onClick={onRemove} className="text-sm text-red-600 hover:underline">Remove</button>
        </div>
      </div>
      <p className="font-medium">{formatINR(product.price * quantity)}</p>
    </li>
  );
}
