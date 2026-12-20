"use client";
import Link from "next/link";
import { saveArticle } from "@/app/admin/actions";
import ImageInput from "./ImageInput";
import ActionForm, { FieldError, SubmitButton } from "./form";
import { Card, Field } from "./ui";
import { btnGhost, btnPrimary, inputCls } from "./styles";
import { AGE_GROUPS, SKILLS } from "@/lib/taxonomy";

type A = { id: string; title: string; slug: string; excerpt: string; body: string; topic: string | null; ageGroup: string | null; skill: string | null; productSlugs: string[]; coverImage: string | null; coverAlt: string | null; seoTitle: string | null; seoDescription: string | null; isPublished: boolean };

export default function ArticleForm({ article }: { article?: A }) {
  return (
    <ActionForm action={saveArticle} className="grid gap-6 lg:grid-cols-3">
      {article && <input type="hidden" name="id" value={article.id} />}
      <div className="space-y-6 lg:col-span-2">
        <Card title="Article">
          <div className="space-y-4">
            <Field label="Title" name="title"><input name="title" required maxLength={110} defaultValue={article?.title} className={inputCls} /></Field>
            <Field label="Summary" name="excerpt" hint="Shown on cards and as the intro. 20 to 300 characters."><textarea name="excerpt" required rows={3} maxLength={300} defaultValue={article?.excerpt} className={inputCls} /></Field>
            <Field label="Body" name="body" hint="## Heading, ### Subheading, - bullets, 1. numbered, > note, **bold**, *italic*, [text](/age/2-4-years). Links must start with / or https://."><textarea name="body" required rows={22} maxLength={60000} defaultValue={article?.body} className={`${inputCls} font-mono text-[13px]`} /></Field>
          </div>
        </Card>
        <Card title="Search & SEO">
          <div className="space-y-4">
            <Field label="URL slug" name="slug" hint="Leave empty to create it from the title."><input name="slug" maxLength={100} defaultValue={article?.slug ?? ""} placeholder="auto" className={inputCls} /></Field>
            <Field label="SEO title" name="seoTitle"><input name="seoTitle" maxLength={70} defaultValue={article?.seoTitle ?? ""} className={inputCls} /></Field>
            <Field label="Meta description" name="seoDescription"><textarea name="seoDescription" rows={2} maxLength={170} defaultValue={article?.seoDescription ?? ""} className={inputCls} /></Field>
          </div>
        </Card>
      </div>
      <div className="space-y-6">
        <Card title="Publishing"><label className="flex items-start gap-2 text-sm"><input type="checkbox" name="isPublished" defaultChecked={article?.isPublished ?? false} className="mt-0.5" /><span><b className="font-medium">Published</b><span className="block text-xs text-muted">Untick to keep it as a draft.</span></span></label></Card>
        <Card title="Connect to products" description="Matching toys are shown under the article automatically.">
          <div className="space-y-4">
            <Field label="Label" name="topic"><input name="topic" maxLength={40} defaultValue={article?.topic ?? ""} placeholder="e.g. Buying guide" className={inputCls} /></Field>
            <Field label="Age group" name="ageGroup"><select name="ageGroup" defaultValue={article?.ageGroup ?? ""} className={inputCls}><option value="">None</option>{AGE_GROUPS.map((a) => <option key={a.slug} value={a.slug}>{a.label}</option>)}</select></Field>
            <Field label="Skill" name="skill"><select name="skill" defaultValue={article?.skill ?? ""} className={inputCls}><option value="">None</option>{SKILLS.map((s) => <option key={s.slug} value={s.slug}>{s.label}</option>)}</select></Field>
            <Field label="Specific products" name="productSlugs" hint="Product URL slugs, separated by commas or new lines."><textarea name="productSlugs" rows={3} defaultValue={article?.productSlugs.join("\n") ?? ""} className={inputCls} /></Field>
          </div>
        </Card>
        <Card title="Cover image (optional)"><ImageInput name="coverImage" defaultValue={article?.coverImage ?? ""} folder="articles" /><FieldError name="coverImage" />
          <div className="mt-3"><Field label="Alt text" name="coverAlt"><input name="coverAlt" maxLength={160} defaultValue={article?.coverAlt ?? ""} className={inputCls} /></Field></div></Card>
        <div className="flex gap-2"><SubmitButton className={`${btnPrimary} flex-1`} pendingText="Saving...">{article ? "Save changes" : "Create article"}</SubmitButton><Link href="/admin/articles" className={btnGhost}>Cancel</Link></div>
      </div>
    </ActionForm>
  );
}
