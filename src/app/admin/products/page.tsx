import { createSupabaseServerClient } from "@/lib/supabase/server";
import { requirePermission } from "@/lib/auth/permissions";
import { AdminCard, Field, SubmitBtn, StatusPill, EmptyNote, Th, Td, TableWrap, inputCls } from "@/components/admin/ui";

import { saveProductAction, saveProductPriceAction, saveRetailerPriceAction, uploadProductImageAction } from "../actions";
type Row={id:string;[k:string]:unknown}; const s=(v:unknown)=>v==null?"—":String(v);
export default async function Page(){
 await requirePermission("products:view");
 const supabase=await createSupabaseServerClient();
 const cats= supabase?(await supabase.from("categories").select("id,name")).data??[]:[];
 const brands= supabase?(await supabase.from("brands").select("id,name")).data??[]:[];
 const products= supabase?(await supabase.from("products").select("*").order("created_at",{ascending:false}).limit(100)).data??[]:[];
 const prices= supabase?(await supabase.from("product_prices").select("*").limit(100)).data??[]:[];
 const retailers= supabase?(await supabase.from("retailer_profiles").select("id,business_name").eq("status","approved")).data??[]:[];
 return <div className="space-y-6"><div><h1 className="font-display text-2xl font-extrabold">Products &amp; Pricing</h1><p className="text-sm text-ink-500">Ex-GST wholesale price, slab &amp; retailer-specific pricing, MOQ, GST rate, HSN.</p></div>
  <AdminCard title="Create product"><form action={saveProductAction} className="grid gap-3 sm:grid-cols-3">
   <Field label="Product name"><input name="name" required className={inputCls}/></Field>
   <Field label="SKU"><input name="sku" required className={inputCls}/></Field>
   <Field label="Category"><select name="category_id" className={inputCls}><option value="">—</option>{(cats as Row[]).map(c=><option key={c.id} value={c.id}>{s(c.name)}</option>)}</select></Field>
   <Field label="Brand"><select name="brand_id" className={inputCls}><option value="">—</option>{(brands as Row[]).map(c=><option key={c.id} value={c.id}>{s(c.name)}</option>)}</select></Field>
   <Field label="Wholesale price (ex-GST ₹)"><input name="wholesale_price" type="number" step="0.01" required className={inputCls}/></Field>
   <Field label="MRP ₹"><input name="mrp" type="number" step="0.01" className={inputCls}/></Field>
   <Field label="GST rate %"><input name="gst_rate" type="number" step="0.01" defaultValue={0} className={inputCls}/></Field>
   <Field label="HSN"><input name="hsn_code" className={inputCls}/></Field>
   <Field label="Unit"><input name="unit" defaultValue="pcs" className={inputCls}/></Field>
   <Field label="Pack size"><input name="pack_size" placeholder="e.g. 500g × 12" className={inputCls}/></Field>
   <Field label="MOQ"><input name="moq" type="number" defaultValue={1} min={1} className={inputCls}/></Field>
   <Field label="Max qty"><input name="max_order_qty" type="number" className={inputCls}/></Field>
   <Field label="Status"><select name="status" className={inputCls}><option value="draft">Draft</option><option value="published">Published</option><option value="unpublished">Unpublished</option></select></Field>
   <Field label="Image URL (or upload below)"><input name="image_url" className={inputCls}/></Field>
   <Field label="Description"><input name="description" className={inputCls}/></Field>
   <label className="flex items-center gap-2 text-sm pt-6"><input type="checkbox" name="is_featured"/> Featured</label>
   <div className="pt-6"><SubmitBtn>Create product</SubmitBtn></div></form></AdminCard>
  <div className="grid gap-6 lg:grid-cols-2">
   <AdminCard title="Quantity slab price"><form action={saveProductPriceAction} className="grid gap-3 sm:grid-cols-2">
    <Field label="Product"><select name="product_id" required className={inputCls}>{(products as Row[]).map(p=><option key={p.id} value={p.id}>{s(p.name)}</option>)}</select></Field>
    <Field label="Unit price ₹"><input name="unit_price" type="number" step="0.01" required className={inputCls}/></Field>
    <Field label="Min qty"><input name="min_qty" type="number" defaultValue={1} required className={inputCls}/></Field>
    <Field label="Max qty (blank=open)"><input name="max_qty" type="number" className={inputCls}/></Field>
    <div><SubmitBtn>Save slab</SubmitBtn></div></form></AdminCard>
   <AdminCard title="Retailer-specific price"><form action={saveRetailerPriceAction} className="grid gap-3 sm:grid-cols-2">
    <Field label="Approved retailer"><select name="retailer_id" required className={inputCls}>{(retailers as Row[]).map(r=><option key={r.id} value={r.id}>{s(r.business_name)}</option>)}</select></Field>
    <Field label="Product"><select name="product_id" required className={inputCls}>{(products as Row[]).map(p=><option key={p.id} value={p.id}>{s(p.name)}</option>)}</select></Field>
    <Field label="Unit price ₹"><input name="unit_price" type="number" step="0.01" required className={inputCls}/></Field>
    <div className="pt-6"><SubmitBtn>Save retailer price</SubmitBtn></div></form></AdminCard>
  </div>
  <AdminCard title="Upload product image (Storage: product-images)"><form action={uploadProductImageAction} className="flex flex-wrap items-end gap-3">
   <Field label="Product"><select name="product_id" required className={inputCls}>{(products as Row[]).map(p=><option key={p.id} value={p.id}>{s(p.name)}</option>)}</select></Field>
   <Field label="Image file"><input name="file" type="file" accept="image/*" required className={inputCls}/></Field>
   <SubmitBtn>Upload image</SubmitBtn></form></AdminCard>
  {(products as Row[]).length===0?<EmptyNote>No products yet. Create a real product above — nothing is preloaded.</EmptyNote>:
  <TableWrap><thead><tr><Th>Product</Th><Th>SKU</Th><Th>Price (ex-GST)</Th><Th>MRP</Th><Th>GST%</Th><Th>MOQ</Th><Th>Status</Th></tr></thead><tbody>
  {(products as Row[]).map(p=><tr key={p.id} className="border-t border-ink-100"><Td>{s(p.name)}<div className="text-xs text-ink-400">{s(p.pack_size)}</div></Td><Td>{s(p.sku)}</Td><Td>₹{s(p.wholesale_price)}</Td><Td>{p.mrp?`₹${s(p.mrp)}`:"—"}</Td><Td>{s(p.gst_rate)}%</Td><Td>{s(p.moq)}</Td><Td><StatusPill value={s(p.status)}/></Td></tr>)}
  </tbody></TableWrap>}
  <p className="text-xs text-ink-400">{(prices as Row[]).length} slab price row(s) configured.</p>
 </div>;
}
