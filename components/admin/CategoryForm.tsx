"use client";
import Link from "next/link";
import { saveCategory } from "@/app/admin/actions";
import ImageInput from "./ImageInput";
import ActionForm, { FieldError, SubmitButton } from "./form";
import { Card, Field } from "./ui";
import { btnGhost, btnPrimary, inputCls } from "./styles";

type C = { id: string; name: string; slug: string; description: string | null; image: string | null; sortOrder: number; isActive: boolean };

export default function CategoryForm({ category }: { category?: C }) {
  return (
    <ActionForm action={saveCategory} className="max-w-2xl space-y-6">
      {category && <input type="hidden" name="id" value={category.id} />}
      <Card>
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Name" name="name"><input name="name" required maxLength={80} defaultValue={category?.name} className={inputCls} /></Field>
            <Field label="URL slug" name="slug" hint="Leave empty to create it from the name."><input name="slug" maxLength={80} defaultValue={category?.slug ?? ""} placeholder="auto" className={inputCls} /></Field>
          </div>
          <Field label="Description" name="description" hint="Optional. Shown on the category tile and page."><input name="description" maxLength={200} defaultValue={category?.description ?? ""} className={inputCls} /></Field>
          <div>
            <p className="mb-2 text-sm font-medium">Image (optional)</p>
            <ImageInput name="image" defaultValue={category?.image ?? ""} folder="categories" />
            <FieldError name="image" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Sort order" name="sortOrder" hint="Lower numbers come first."><input name="sortOrder" type="number" min="0" defaultValue={category?.sortOrder ?? 0} className={inputCls} /></Field>
            <label className="flex items-center gap-2 pt-6 text-sm"><input type="checkbox" name="isActive" defaultChecked={category?.isActive ?? true} /> Active (visible in the shop)</label>
          </div>
        </div>
      </Card>
      <div className="flex gap-2">
        <SubmitButton className={btnPrimary} pendingText="Saving...">{category ? "Save changes" : "Create category"}</SubmitButton>
        <Link href="/admin/categories" className={btnGhost}>Cancel</Link>
      </div>
    </ActionForm>
  );
}
