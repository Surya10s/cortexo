"use client";
import Link from "next/link";
import { saveCollection } from "@/app/admin/actions";
import ImageInput from "./ImageInput";
import ProductPicker from "./ProductPicker";
import ActionForm, { FieldError, SubmitButton } from "./form";
import { Card, Field } from "./ui";
import { btnGhost, btnPrimary, inputCls } from "./styles";

type C = { id: string; name: string; slug: string; tagline: string | null; description: string | null; image: string | null; imageAlt: string | null; seoTitle: string | null; seoDescription: string | null; sortOrder: number; showOnHome: boolean; isActive: boolean };

export default function CollectionForm({ collection, products, selected }: { collection?: C; products: { id: string; name: string; active: boolean }[]; selected: string[] }) {
  return (
    <ActionForm action={saveCollection} className="grid gap-6 lg:grid-cols-3">
      {collection && <input type="hidden" name="id" value={collection.id} />}
      <div className="space-y-6 lg:col-span-2">
        <Card title="Collection">
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Name" name="name"><input name="name" required maxLength={80} defaultValue={collection?.name} placeholder="e.g. Gifts for 3 year olds" className={inputCls} /></Field>
              <Field label="URL slug" name="slug" hint="Leave empty to create it from the name."><input name="slug" maxLength={100} defaultValue={collection?.slug ?? ""} placeholder="auto" className={inputCls} /></Field>
            </div>
            <Field label="Tagline" name="tagline" hint="One line under the name."><input name="tagline" maxLength={160} defaultValue={collection?.tagline ?? ""} className={inputCls} /></Field>
            <Field label="Intro text" name="description" hint="A short, genuinely useful introduction. Shown on the collection page (good for search)."><textarea name="description" rows={4} maxLength={2000} defaultValue={collection?.description ?? ""} className={inputCls} /></Field>
            <div><p className="mb-2 text-sm font-medium">Cover image</p><ImageInput name="image" defaultValue={collection?.image ?? ""} folder="collections" /><FieldError name="image" /></div>
            <Field label="Cover image alt text" name="imageAlt"><input name="imageAlt" maxLength={160} defaultValue={collection?.imageAlt ?? ""} className={inputCls} /></Field>
          </div>
        </Card>
        <Card title="Products in this collection"><ProductPicker products={products} selected={selected} /></Card>
        <Card title="Search & SEO">
          <div className="space-y-4">
            <Field label="SEO title" name="seoTitle"><input name="seoTitle" maxLength={70} defaultValue={collection?.seoTitle ?? ""} className={inputCls} /></Field>
            <Field label="Meta description" name="seoDescription"><textarea name="seoDescription" rows={2} maxLength={170} defaultValue={collection?.seoDescription ?? ""} className={inputCls} /></Field>
          </div>
        </Card>
      </div>
      <div className="space-y-6">
        <Card title="Visibility">
          <div className="space-y-3 text-sm">
            <label className="flex items-start gap-2"><input type="checkbox" name="isActive" defaultChecked={collection?.isActive ?? true} className="mt-0.5" /><span><b className="font-medium">Active</b><span className="block text-xs text-muted">Visible in the shop.</span></span></label>
            <label className="flex items-start gap-2"><input type="checkbox" name="showOnHome" defaultChecked={collection?.showOnHome ?? false} className="mt-0.5" /><span><b className="font-medium">Show on homepage</b><span className="block text-xs text-muted">Up to 4 collections appear on the home page.</span></span></label>
            <Field label="Sort order" name="sortOrder" hint="Lower numbers come first."><input name="sortOrder" type="number" min="0" defaultValue={collection?.sortOrder ?? 0} className={inputCls} /></Field>
          </div>
        </Card>
        <div className="flex gap-2"><SubmitButton className={`${btnPrimary} flex-1`} pendingText="Saving...">{collection ? "Save changes" : "Create collection"}</SubmitButton><Link href="/admin/collections" className={btnGhost}>Cancel</Link></div>
      </div>
    </ActionForm>
  );
}
