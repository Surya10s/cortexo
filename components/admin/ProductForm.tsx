"use client";
import Link from "next/link";
import { saveProduct } from "@/app/admin/actions";
import ImageInput from "./ImageInput";
import GalleryInput from "./GalleryInput";
import ActionForm, { FieldError, SubmitButton } from "./form";
import { Card, Field } from "./ui";
import { btnGhost, btnPrimary, inputCls } from "./styles";
import { SKILLS } from "@/lib/taxonomy";

type P = {
  id: string; name: string; slug: string; description: string; shortDescription: string | null; specs: string | null;
  brand: string | null; sku: string | null; price: number; mrp: number | null; image: string; stock: number;
  isActive: boolean; isFeatured: boolean; categoryId: string | null; images: { url: string; alt: string | null }[];
  ageMinMonths: number | null; ageMaxMonths: number | null; skills: string[]; benefits: string | null; howToPlay: string | null;
  playIdeas: string | null; inTheBox: string | null; safetyInfo: string | null; materials: string | null; dimensions: string | null;
  videoUrl: string | null; faqs: string | null; imageAlt: string | null; seoTitle: string | null; seoDescription: string | null;
};
const yrs = (m: number | null | undefined) => (m == null ? "" : String(Math.round((m / 12) * 100) / 100));

export default function ProductForm({ product, categories }: { product?: P; categories: { id: string; name: string }[] }) {
  const galleryExtra = product ? product.images.filter((i) => i.url !== product.image) : [];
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


        <Card title="Age & skills" description="Powers Shop by age, Shop by skill, filters, search and the age badge on every card.">
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Age from (years)" hint="0.5 = 6 months, 1.5 = 18 months." name="ageFrom"><input name="ageFrom" type="number" step="0.5" min="0" max="18" defaultValue={yrs(product?.ageMinMonths)} className={inputCls} /></Field>
              <Field label="Age to (years)" hint="Leave empty if there is no upper limit." name="ageTo"><input name="ageTo" type="number" step="0.5" min="0" max="18" defaultValue={yrs(product?.ageMaxMonths)} className={inputCls} /></Field>
            </div>
            <fieldset>
              <legend className="mb-2 text-sm font-medium">Skills this toy genuinely supports</legend>
              <div className="grid gap-2 sm:grid-cols-2">
                {SKILLS.map((s) => (
                  <label key={s.slug} className="flex items-center gap-2 text-sm"><input type="checkbox" name="skills" value={s.slug} defaultChecked={product?.skills.includes(s.slug)} />{s.emoji} {s.label}</label>
                ))}
              </div>
              <p className="mt-2 text-xs text-muted">Tick only what is truly relevant. Avoid medical or guaranteed-outcome claims.</p>
            </fieldset>
          </div>
        </Card>

        <Card title="Learning content" description="Shown on the product page. Empty sections are hidden automatically.">
          <div className="space-y-4">
            <Field label="Child development benefits" hint={'One per line: "Skill: how this toy helps". e.g. Problem solving: Children test which piece fits and learn from trying again.'} name="benefits">
              <textarea name="benefits" rows={5} maxLength={3000} defaultValue={product?.benefits ?? ""} className={inputCls} /></Field>
            <Field label="How to play (steps)" hint="One step per line, in order." name="howToPlay">
              <textarea name="howToPlay" rows={5} maxLength={3000} defaultValue={product?.howToPlay ?? ""} className={inputCls} /></Field>
            <Field label="Ways to play" hint={'One per line: "Beginner: …", "Advanced: …", "With a parent: …", "Challenge: …".'} name="playIdeas">
              <textarea name="playIdeas" rows={5} maxLength={3000} defaultValue={product?.playIdeas ?? ""} className={inputCls} /></Field>
          </div>
        </Card>

        <Card title="Box, safety & FAQs">
          <div className="space-y-4">
            <Field label="What's in the box" hint="One item per line, e.g. 24 wooden blocks" name="inTheBox"><textarea name="inTheBox" rows={4} maxLength={1500} defaultValue={product?.inTheBox ?? ""} className={inputCls} /></Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Materials" name="materials"><input name="materials" maxLength={200} defaultValue={product?.materials ?? ""} placeholder="e.g. Beechwood, water-based paint" className={inputCls} /></Field>
              <Field label="Dimensions" name="dimensions"><input name="dimensions" maxLength={200} defaultValue={product?.dimensions ?? ""} placeholder="e.g. 30 × 20 × 5 cm" className={inputCls} /></Field>
            </div>
            <Field label="Safety information" hint="Small parts, batteries, supervision, standards the product meets (only what is true)." name="safetyInfo"><textarea name="safetyInfo" rows={3} maxLength={1500} defaultValue={product?.safetyInfo ?? ""} className={inputCls} /></Field>
            <Field label="Product video (optional)" hint="A YouTube link, or an https .mp4/.webm file." name="videoUrl"><input name="videoUrl" maxLength={300} defaultValue={product?.videoUrl ?? ""} placeholder="https://www.youtube.com/watch?v=…" className={inputCls} /></Field>
            <Field label="FAQs" hint={'One per line: "Question | Answer". These also appear in Google as rich results.'} name="faqs"><textarea name="faqs" rows={5} maxLength={4000} defaultValue={product?.faqs ?? ""} className={inputCls} /></Field>
          </div>
        </Card>

        <Card title="Search & SEO" description="Leave empty to generate sensible defaults from the name and description.">
          <div className="space-y-4">
            <Field label="SEO title" hint="Up to 70 characters. Shown as the blue link in Google." name="seoTitle"><input name="seoTitle" maxLength={70} defaultValue={product?.seoTitle ?? ""} className={inputCls} /></Field>
            <Field label="Meta description" hint="Up to 170 characters. A clear, honest summary that makes a parent want to click." name="seoDescription"><textarea name="seoDescription" rows={2} maxLength={170} defaultValue={product?.seoDescription ?? ""} className={inputCls} /></Field>
            <Field label="Main image alt text" hint="Describe the photo for screen readers and image search, e.g. “Child stacking colourful wooden rings on a pole”." name="imageAlt"><input name="imageAlt" maxLength={160} defaultValue={product?.imageAlt ?? ""} className={inputCls} /></Field>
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
              <span><b className="font-medium">Active</b><span className="block text-xs text-muted">Visible in the shop. Untick to hide.</span></span></label>
            <label className="flex items-start gap-2"><input type="checkbox" name="isFeatured" defaultChecked={product?.isFeatured ?? false} className="mt-0.5" />
              <span><b className="font-medium">Featured</b><span className="block text-xs text-muted">Shown on the homepage.</span></span></label>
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
