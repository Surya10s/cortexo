"use client";
import Link from "next/link";
import { saveProduct } from "@/app/admin/actions";
import ImageInput from "./ImageInput";
import GalleryInput from "./GalleryInput";
import ActionForm, { FieldError, SubmitButton } from "./form";
import { Card, Field } from "./ui";
import { btnGhost, btnPrimary, inputCls } from "./styles";

type P = {
  id: string; name: string; slug: string; description: string; shortDescription: string | null; specs: string | null;
  brand: string | null; sku: string | null; price: number; mrp: number | null; image: string; stock: number;
  isActive: boolean; isFeatured: boolean; categoryId: string | null; images: { url: string }[];
};

export default function ProductForm({ product, categories }: { product?: P; categories: { id: string; name: string }[] }) {
  const galleryExtra = product ? product.images.map((i) => i.url).filter((u) => u !== product.image) : [];
  return (
    <ActionForm action={saveProduct} className="grid gap-6 lg:grid-cols-3">
      {product && <input type="hidden" name="id" value={product.id} />}
      {product && <input type="hidden" name="stockLoaded" value={product.stock} />}

      <div className="space-y-6 lg:col-span-2">
        <Card title="Basic information">
          <div className="space-y-4">
            <Field label="Product name" name="name"><input name="name" required maxLength={120} defaultValue={product?.name} className={inputCls} /></Field>
            <Field label="Short description" hint="One line shown under the title and in search results." name="shortDescription">
              <input name="shortDescription" maxLength={200} defaultValue={product?.shortDescription ?? ""} className={inputCls} /></Field>
            <Field label="Full description" name="description">
              <textarea name="description" required rows={6} maxLength={5000} defaultValue={product?.description} className={inputCls} /></Field>
            <Field label="Specifications" hint={'One "Label: value" per line, e.g. Material: Cotton'} name="specs">
              <textarea name="specs" rows={4} maxLength={2000} defaultValue={product?.specs ?? ""} className={inputCls} /></Field>
          </div>
        </Card>

        <Card title="Images" description="Upload from your computer (stored on Cloudinary) or paste a URL.">
          <div className="space-y-6">
            <div>
              <p className="mb-2 text-sm font-medium">Main image</p>
              <ImageInput name="image" defaultValue={product?.image ?? ""} folder="products" required />
              <FieldError name="image" />
            </div>
            <div>
              <p className="mb-2 text-sm font-medium">Gallery</p>
              <GalleryInput name="gallery" defaultValue={galleryExtra} folder="products" />
              <FieldError name="gallery" />
            </div>
          </div>
        </Card>

        <Card title="Pricing and stock">
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Selling price (Rs.)" name="price"><input name="price" type="number" step="0.01" min="1" required defaultValue={product ? product.price / 100 : ""} className={inputCls} /></Field>
            <Field label="MRP (Rs.)" hint="Optional. Shown struck through." name="mrp">
              <input name="mrp" type="number" step="0.01" min="0" defaultValue={product?.mrp ? product.mrp / 100 : ""} className={inputCls} /></Field>
            <Field label="Stock" name="stock"><input name="stock" type="number" min="0" step="1" required defaultValue={product?.stock ?? 0} className={inputCls} /></Field>
          </div>
        </Card>
      </div>

      <div className="space-y-6">
        <Card title="Visibility">
          <div className="space-y-3 text-sm">
            <label className="flex items-start gap-2"><input type="checkbox" name="isActive" defaultChecked={product?.isActive ?? true} className="mt-0.5" />
              <span><b className="font-medium">Active</b><span className="block text-xs text-stone-500">Visible in the shop. Untick to hide.</span></span></label>
            <label className="flex items-start gap-2"><input type="checkbox" name="isFeatured" defaultChecked={product?.isFeatured ?? false} className="mt-0.5" />
              <span><b className="font-medium">Featured</b><span className="block text-xs text-stone-500">Shown on the homepage.</span></span></label>
          </div>
        </Card>

        <Card title="Organisation">
          <div className="space-y-4">
            <Field label="Category" name="categoryId">
              <select name="categoryId" defaultValue={product?.categoryId ?? ""} className={inputCls}>
                <option value="">No category</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select></Field>
            <Field label="Brand" name="brand"><input name="brand" maxLength={80} defaultValue={product?.brand ?? ""} className={inputCls} /></Field>
            <Field label="SKU" hint="Optional, must be unique." name="sku"><input name="sku" maxLength={60} defaultValue={product?.sku ?? ""} className={inputCls} /></Field>
            <Field label="URL slug" hint="Leave empty to create it from the name." name="slug">
              <input name="slug" maxLength={100} defaultValue={product?.slug ?? ""} placeholder="auto" className={inputCls} /></Field>
          </div>
        </Card>

        <div className="flex gap-2">
          <SubmitButton className={`${btnPrimary} flex-1`} pendingText="Saving...">{product ? "Save changes" : "Create product"}</SubmitButton>
          <Link href="/admin/products" className={btnGhost}>Cancel</Link>
        </div>
      </div>
    </ActionForm>
  );
}
