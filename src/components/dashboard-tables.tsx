"use client";
import { useEffect,useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import type { WedService,WedBooking,ApiUser } from "@/lib/types";
import { money,shortDate } from "@/lib/utils";

function Empty({text}:{text:string}){return <div className="rounded-2xl border border-dashed border-[#d9cdc4] p-10 text-center text-sm text-[#877976]">{text}</div>}
function Status({value}:{value:string}){return <Badge className={value==='approved'||value==='accepted'?'bg-[#e6eee7] text-[#426b53]':value==='rejected'||value==='cancelled'?'bg-[#f5e7e5] text-[#98545a]':'bg-[#f4eee2] text-[#8b7142]'}>{value}</Badge>}
export function VendorServicesTable(){const [rows,setRows]=useState<WedService[]>([]);const [loading,setLoading]=useState(true);async function load(){try{const r=await apiRequest<{data:WedService[]}>('/vendor/services');setRows(r.data||[]);}catch(e){toast.error(e instanceof Error?e.message:'Unable to load services.');}finally{setLoading(false);}}useEffect(()=>{load();},[]);async function remove(id:string){if(!window.confirm('Delete this service listing?'))return;try{await apiRequest(`/services/${id}`,{method:'DELETE'});toast.success('Service deleted.');setRows(x=>x.filter(v=>v._id!==id));}catch(e){toast.error(e instanceof Error?e.message:'Delete failed.');}} async function toggle(s:WedService){try{await apiRequest(`/services/${s._id}/availability`,{method:'PATCH',body:JSON.stringify({isActive:!s.isActive})});toast.success(s.isActive?'Service paused.':'Service made available.');load();}catch(e){toast.error(e instanceof Error?e.message:'Could not change availability.');}}
 return <div className="grid gap-4">{loading?<p className="text-sm text-[#827472]">Loading your services…</p>:rows.length?rows.map(s=><Card key={s._id} className="flex flex-wrap items-center gap-4 p-4"><img src={s.images?.[0]||'https://images.unsplash.com/photo-1519741497674-611481863552?w=300'} alt="" className="h-20 w-24 rounded-xl object-cover"/><div className="min-w-[180px] flex-1"><h3 className="font-editorial text-xl text-[#49353a]">{s.serviceName}</h3><p className="mt-1 text-xs text-[#827472]">{s.category} · {s.location} · {money(s.price)}</p><div className="mt-2"><Status value={s.status}/></div></div><div className="flex flex-wrap gap-2"><Link href={`/dashboard/vendor/services/${s._id}/edit`}><Button variant="outline" size="sm">Edit</Button></Link><Button variant="outline" size="sm" disabled={s.status!=='approved'} onClick={()=>toggle(s)}>{s.isActive?'Pause':'Activate'}</Button><Button variant="outline" size="sm" onClick={()=>remove(s._id)}>Delete</Button></div></Card>):<Empty text="You haven’t added a service yet. Your first listing can start here."/>}</div>;
}
export function VendorBookingsTable(){const [rows,setRows]=useState<WedBooking[]>([]);const [loading,setLoading]=useState(true);async function load(){try{const r=await apiRequest<{data:WedBooking[]}>('/bookings/requests');setRows(r.data||[]);}catch(e){toast.error(e instanceof Error?e.message:'Unable to load booking requests.');}finally{setLoading(false);}}useEffect(()=>{load();},[]);async function decide(id:string,status:'accepted'|'rejected'){try{await apiRequest(`/bookings/${id}/decision`,{method:'PATCH',body:JSON.stringify({status})});toast.success(`Request ${status}.`);load();}catch(e){toast.error(e instanceof Error?e.message:'Could not update request.');}}
 return <div className="grid gap-4">{loading?<p className="text-sm text-[#827472]">Loading booking requests…</p>:rows.length?rows.map(b=><Card key={b._id} className="p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="font-editorial text-xl text-[#49353a]">{b.service?.serviceName||'Service request'}</h3><p className="mt-1 text-xs text-[#827472]">From {b.customer?.name||'Customer'} · {b.customer?.email}</p></div><Status value={b.status}/></div><div className="mt-4 grid gap-2 text-xs text-[#6f6260] sm:grid-cols-2"><p>Event date: <strong>{shortDate(b.eventDate)}</strong></p><p>Location: <strong>{b.eventLocation}</strong></p><p>Received: {shortDate(b.createdAt)}</p></div>{b.message&&<p className="mt-3 rounded-xl bg-[#f8f4f0] p-3 text-sm leading-6 text-[#766967]">“{b.message}”</p>}{b.status==='pending'&&<div className="mt-4 flex gap-2"><Button size="sm" onClick={()=>decide(b._id,'accepted')}>Accept request</Button><Button size="sm" variant="outline" onClick={()=>decide(b._id,'rejected')}>Decline</Button></div>}</Card>):<Empty text="No booking requests yet. When a couple contacts you, the details will appear here."/>}</div>;
}
export function CustomerBookingsTable(){const [rows,setRows]=useState<WedBooking[]>([]);const [loading,setLoading]=useState(true);async function load(){try{const r=await apiRequest<{data:WedBooking[]}>('/bookings/mine');setRows(r.data||[]);}catch(e){toast.error(e instanceof Error?e.message:'Unable to load bookings.');}finally{setLoading(false);}}useEffect(()=>{load();},[]);async function cancel(id:string){try{await apiRequest(`/bookings/${id}/cancel`,{method:'PATCH'});toast.success('Booking request cancelled.');load();}catch(e){toast.error(e instanceof Error?e.message:'Could not cancel request.');}}
 return <div className="grid gap-4">{loading?<p className="text-sm text-[#827472]">Loading your bookings…</p>:rows.length?rows.map(b=><Card key={b._id} className="flex flex-wrap items-center gap-4 p-4"><img src={b.service?.images?.[0]||'https://images.unsplash.com/photo-1519741497674-611481863552?w=300'} alt="" className="h-20 w-24 rounded-xl object-cover"/><div className="min-w-[180px] flex-1"><h3 className="font-editorial text-xl text-[#49353a]">{b.service?.serviceName||'Wedding service'}</h3><p className="mt-1 text-xs text-[#827472]">{b.vendor?.businessName||b.vendor?.name||'Vendor'} · {shortDate(b.eventDate)} · {b.eventLocation}</p><div className="mt-2"><Status value={b.status}/></div></div>{b.status==='pending'&&<Button variant="outline" size="sm" onClick={()=>cancel(b._id)}>Cancel request</Button>}</Card>):<Empty text="No booking requests yet. Find a service you love and ask about your date."/>}</div>;
}
export function AddServiceForm(){const [name,setName]=useState('');const [category,setCategory]=useState('Photography & Videography');const [description,setDescription]=useState('');const [price,setPrice]=useState('');const [location,setLocation]=useState('');const [file,setFile]=useState<File|null>(null);const [saving,setSaving]=useState(false);async function submit(e:React.FormEvent){e.preventDefault();if(!file){toast.error('Choose a service image.');return;}setSaving(true);try{const form=new FormData();form.append('image',file);const uploaded=await apiRequest<{data:{url:string}}>('/uploads',{method:'POST',body:form});await apiRequest('/services',{method:'POST',body:JSON.stringify({serviceName:name,category,description,price:Number(price),location,images:[uploaded.data.url]})});toast.success('Service submitted for admin review.');setName('');setDescription('');setPrice('');setLocation('');setFile(null);}catch(e){toast.error(e instanceof Error?e.message:'Unable to submit service.');}finally{setSaving(false);}}
 return <Card className="p-6 md:p-8"><form onSubmit={submit} className="grid gap-5 md:grid-cols-2"><label className="grid gap-2 text-xs font-medium text-[#5f5351] md:col-span-2">Service name<Input value={name} onChange={e=>setName(e.target.value)} placeholder="e.g. Garden wedding photography" required minLength={3}/></label><label className="grid gap-2 text-xs font-medium text-[#5f5351]">Category<select className="rounded-xl border border-[#e1d8d1] bg-white px-4 py-3 text-sm" value={category} onChange={e=>setCategory(e.target.value)}>{['Photography & Videography','Wedding Venues','Decoration & Florist','Catering Services','Makeup & Styling','Wedding Fashion','Music & Entertainment'].map(c=><option key={c}>{c}</option>)}</select></label><label className="grid gap-2 text-xs font-medium text-[#5f5351]">Starting price (USD)<Input type="number" min="1" step="1" value={price} onChange={e=>setPrice(e.target.value)} placeholder="1200" required/></label><label className="grid gap-2 text-xs font-medium text-[#5f5351] md:col-span-2">Location<Input value={location} onChange={e=>setLocation(e.target.value)} placeholder="City, state, or service area" required/></label><label className="grid gap-2 text-xs font-medium text-[#5f5351] md:col-span-2">Description<textarea className="min-h-36 rounded-xl border border-[#e1d8d1] px-4 py-3 text-sm outline-none focus:border-[#9c6270]" value={description} onChange={e=>setDescription(e.target.value)} placeholder="Describe your service, experience, packages, and what couples can expect…" required minLength={30}/></label><label className="grid gap-2 text-xs font-medium text-[#5f5351] md:col-span-2">Service image (JPG, PNG or WebP)<Input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>setFile(e.target.files?.[0]||null)} required/></label><div className="md:col-span-2"><p className="mb-4 text-xs leading-6 text-[#8b7e7a]">New services start as Pending and become public only after an admin approves them. Free vendors can submit up to 3 active listings; Premium vendors have no service limit.</p><Button type="submit" disabled={saving}>{saving?'Uploading and submitting…':'Submit for review'}</Button></div></form></Card>;
}
export function EditServiceForm({serviceId}:{serviceId:string}){
 const [service,setService]=useState<WedService|null>(null);const [loading,setLoading]=useState(true);const [saving,setSaving]=useState(false);const [file,setFile]=useState<File|null>(null);
 useEffect(()=>{apiRequest<{data:WedService[]}>("/vendor/services").then(r=>{const found=(r.data||[]).find(s=>s._id===serviceId);if(!found)throw new Error("Service not found in your vendor account.");setService(found);}).catch(e=>toast.error(e.message)).finally(()=>setLoading(false));},[serviceId]);
 async function submit(e:React.FormEvent){e.preventDefault();if(!service)return;setSaving(true);try{let images=service.images||[];if(file){const form=new FormData();form.append("image",file);const uploaded=await apiRequest<{data:{url:string}}>("/uploads",{method:"POST",body:form});images=[uploaded.data.url,...images.slice(1)];}await apiRequest(`/services/${serviceId}`,{method:"PATCH",body:JSON.stringify({serviceName:service.serviceName,category:service.category,description:service.description,price:Number(service.price),location:service.location,images})});toast.success("Changes saved and sent for admin review.");}catch(e){toast.error(e instanceof Error?e.message:"Unable to update service.");}finally{setSaving(false);}}
 if(loading)return <p className="text-sm text-[#827472]">Loading service details…</p>;if(!service)return <Empty text="This service is not available in your account."/>;
 return <Card className="max-w-3xl p-6 md:p-8"><form onSubmit={submit} className="grid gap-5 md:grid-cols-2"><label className="grid gap-2 text-xs font-medium text-[#5f5351] md:col-span-2">Service name<Input value={service.serviceName} onChange={e=>setService({...service,serviceName:e.target.value})} minLength={3} required/></label><label className="grid gap-2 text-xs font-medium text-[#5f5351]">Category<select className="rounded-xl border border-[#e1d8d1] bg-white px-4 py-3 text-sm" value={service.category} onChange={e=>setService({...service,category:e.target.value})}>{["Photography & Videography","Wedding Venues","Decoration & Florist","Catering Services","Makeup & Styling","Wedding Fashion","Music & Entertainment"].map(c=><option key={c}>{c}</option>)}</select></label><label className="grid gap-2 text-xs font-medium text-[#5f5351]">Price (USD)<Input type="number" min="1" value={service.price} onChange={e=>setService({...service,price:Number(e.target.value)})} required/></label><label className="grid gap-2 text-xs font-medium text-[#5f5351] md:col-span-2">Location<Input value={service.location} onChange={e=>setService({...service,location:e.target.value})} required/></label><label className="grid gap-2 text-xs font-medium text-[#5f5351] md:col-span-2">Description<textarea className="min-h-36 rounded-xl border border-[#e1d8d1] px-4 py-3 text-sm outline-none focus:border-[#9c6270]" value={service.description} onChange={e=>setService({...service,description:e.target.value})} minLength={30} required/></label><div className="md:col-span-2"><p className="mb-2 text-xs text-[#817471]">Current image</p><img src={service.images?.[0]} alt="Current service" className="mb-3 h-28 w-40 rounded-xl object-cover"/><label className="grid gap-2 text-xs font-medium text-[#5f5351]">Replace image (optional)<Input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>setFile(e.target.files?.[0]||null)}/></label></div><div className="md:col-span-2"><p className="mb-4 text-xs leading-6 text-[#8b7e7a]">Saving edits resets the listing to Pending so an admin can review the updated information.</p><Button disabled={saving}>{saving?"Saving changes…":"Save changes"}</Button></div></form></Card>;
}

export function AdminUsersTable(){const [rows,setRows]=useState<ApiUser[]>([]);const [search,setSearch]=useState('');const [role,setRole]=useState('all');const [loading,setLoading]=useState(true);async function load(){try{const params=new URLSearchParams({search,role});const r=await apiRequest<{data:ApiUser[]}>(`/admin/users?${params}`);setRows(r.data||[]);}catch(e){toast.error(e instanceof Error?e.message:'Unable to load users.');}finally{setLoading(false);}}useEffect(()=>{const t=setTimeout(load,250);return()=>clearTimeout(t);},[search,role]);async function block(u:ApiUser){try{await apiRequest(`/admin/users/${u.id}/block`,{method:'PATCH',body:JSON.stringify({isBlocked:!u.isBlocked})});toast.success(u.isBlocked?'User unblocked.':'User blocked.');load();}catch(e){toast.error(e instanceof Error?e.message:'Unable to update user.');}}
 return <div><div className="mb-5 grid gap-3 sm:grid-cols-[1fr_180px]"><Input placeholder="Search by name or email" value={search} onChange={e=>setSearch(e.target.value)}/><select className="rounded-xl border border-[#e1d8d1] bg-white px-4 py-3 text-sm" value={role} onChange={e=>setRole(e.target.value)}><option value="all">All roles</option><option value="customer">Customers</option><option value="vendor">Vendors</option><option value="admin">Admins</option></select></div><div className="grid gap-3">{loading?<p className="text-sm text-[#827472]">Loading users…</p>:rows.length?rows.map(u=><Card key={u.id} className="flex flex-wrap items-center gap-3 p-4"><img src={u.image||`https://ui-avatars.com/api/?name=${encodeURIComponent(u.name)}`} alt="" className="h-10 w-10 rounded-full object-cover"/><div className="min-w-[180px] flex-1"><p className="text-sm font-semibold text-[#49353a]">{u.name}</p><p className="text-xs text-[#827472]">{u.email} · {u.role}</p></div><Badge className={u.isBlocked?'bg-[#f5e7e5] text-[#98545a]':'bg-[#e6eee7] text-[#426b53]'}>{u.isBlocked?'Blocked':'Active'}</Badge>{u.role!=='admin'&&<Button size="sm" variant="outline" onClick={()=>block(u)}>{u.isBlocked?'Unblock':'Block'}</Button>}</Card>):<Empty text="No users match these filters."/>}</div></div>;
}
export function AdminServicesTable(){const [rows,setRows]=useState<WedService[]>([]);const [status,setStatus]=useState('pending');const [loading,setLoading]=useState(true);async function load(){try{const r=await apiRequest<{data:WedService[]}>(`/admin/services?status=${status}`);setRows(r.data||[]);}catch(e){toast.error(e instanceof Error?e.message:'Unable to load services.');}finally{setLoading(false);}}useEffect(()=>{setLoading(true);load();},[status]);async function review(id:string,next:'approved'|'rejected'){try{await apiRequest(`/admin/services/${id}/review`,{method:'PATCH',body:JSON.stringify({status:next})});toast.success(`Service ${next}.`);load();}catch(e){toast.error(e instanceof Error?e.message:'Could not update service.');}} async function remove(id:string){if(!window.confirm('Permanently delete this service?'))return;try{await apiRequest(`/admin/services/${id}`,{method:'DELETE'});toast.success('Service deleted.');load();}catch(e){toast.error(e instanceof Error?e.message:'Delete failed.');}}
 return <div><div className="mb-5 flex flex-wrap gap-2">{['pending','approved','rejected','all'].map(s=><Button key={s} size="sm" variant={status===s?'primary':'outline'} onClick={()=>setStatus(s)} className="capitalize">{s}</Button>)}</div><div className="grid gap-3">{loading?<p className="text-sm text-[#827472]">Loading services…</p>:rows.length?rows.map(s=><Card key={s._id} className="flex flex-wrap items-center gap-4 p-4"><img src={s.images?.[0]||'https://images.unsplash.com/photo-1519741497674-611481863552?w=300'} alt="" className="h-20 w-24 rounded-xl object-cover"/><div className="min-w-[180px] flex-1"><h3 className="font-editorial text-xl text-[#49353a]">{s.serviceName}</h3><p className="mt-1 text-xs text-[#827472]">{s.vendor?.businessName||s.vendor?.name} · {s.category} · {money(s.price)}</p><div className="mt-2"><Status value={s.status}/></div></div><div className="flex gap-2">{s.status==='pending'&&<><Button size="sm" onClick={()=>review(s._id,'approved')}>Approve</Button><Button size="sm" variant="outline" onClick={()=>review(s._id,'rejected')}>Reject</Button></>}<Button size="sm" variant="outline" onClick={()=>remove(s._id)}>Delete</Button></div></Card>):<Empty text="There are no services in this status."/>}</div></div>;
}
export function AdminTransactionsTable(){
 const [rows,setRows]=useState<Array<Record<string,unknown>>>([]);
 const [loading,setLoading]=useState(true);
 useEffect(()=>{apiRequest<{data:Array<Record<string,unknown>>}>("/admin/transactions").then(r=>setRows(r.data||[])).catch(e=>toast.error(e.message)).finally(()=>setLoading(false));},[]);
 return <div className="grid gap-3">{loading?<p className="text-sm text-[#827472]">Loading transactions…</p>:rows.length?rows.map((r,i)=><Card key={String(r._id||i)} className="flex flex-wrap items-center justify-between gap-3 p-5"><div><p className="text-sm font-semibold text-[#49353a]">{String(r.vendorName||r.vendorId||'Vendor')}</p><p className="mt-1 text-xs text-[#827472]">{String(r.plan||'Premium')} · {shortDate(String(r.createdAt))}</p><p className="mt-1 text-[10px] text-[#a0918b]">Reference: {String(r.stripeSessionId||r.stripeInvoiceId||'—')}</p><p className="mt-1 text-[10px] text-[#a0918b]">Subscription: {String(r.stripeSubscriptionId||'—')}</p></div><div className="text-right"><p className="font-semibold text-[#6e3246]">{money(Number(r.amount||0)/100)}</p><Status value={String(r.status||'unknown')}/></div></Card>):<Empty text="No Stripe transactions have been recorded yet."/>}</div>;
}

export function VendorSubscription(){
 const [plan,setPlan]=useState("free");
 const [expires,setExpires]=useState<string|undefined>();
 const [subscriptionStatus,setSubscriptionStatus]=useState<string|undefined>();
 const [loading,setLoading]=useState(true);
 const [refreshing,setRefreshing]=useState(false);
 const [busy,setBusy]=useState(false);

 async function loadSubscription(){
  setLoading(true);
  try{
   const response=await apiRequest<{data:{subscriptionPlan:string;subscriptionExpiresAt?:string|null;subscriptionStatus?:string|null}}>('/billing/me');
   setPlan(response.data.subscriptionPlan||'free');
   setExpires(response.data.subscriptionExpiresAt||undefined);
   setSubscriptionStatus(response.data.subscriptionStatus||undefined);
  }catch(error){
   toast.error(error instanceof Error?error.message:'Unable to load your subscription.');
  }finally{
   setLoading(false);
  }
 }

 async function reconcileOnMount(){
  try{
   await apiRequest<{success:boolean;data:{matched?:boolean;subscriptionPlan?:string}}>('/billing/reconcile',{method:'POST'});
  }catch(error){
   // A missing or temporarily unavailable Stripe configuration must not hide
   // the current MongoDB subscription information from the vendor.
   console.warn('WedPlan subscription reconciliation was not completed:',error);
  }
  await loadSubscription();
 }

 useEffect(()=>{void reconcileOnMount();},[]);

 async function refresh(){
  setRefreshing(true);
  try{
   const result=await apiRequest<{success:boolean;data:{matched?:boolean;subscriptionPlan?:string}}>('/billing/reconcile',{method:'POST'});
   await loadSubscription();
   if(result.data.matched){
    toast.success('Stripe confirmed your Premium subscription and MongoDB has been synchronized.');
   }else{
    toast.info('No active WedPlan Premium subscription was found for this vendor.');
   }
  }catch(error){
   toast.error(error instanceof Error?error.message:'Unable to reconcile your subscription.');
  }finally{
   setRefreshing(false);
  }
 }

 async function upgrade(){
  setBusy(true);
  try{
   const response=await apiRequest<{success:boolean;url:string}>('/billing/checkout',{method:'POST'});
   if(!response.url||!response.url.startsWith('https://checkout.stripe.com/')){
    throw new Error('Stripe did not return a valid hosted Checkout URL.');
   }
   window.location.assign(response.url);
  }catch(error){
   toast.error(error instanceof Error?error.message:'Unable to start Stripe Checkout.');
   setBusy(false);
  }
 }

 return <div className="grid gap-5 lg:grid-cols-2">
  <Card className="p-6">
   <div className="flex items-center justify-between gap-3">
    <p className="text-[10px] uppercase tracking-[0.2em] text-[#9a6870]">Current plan</p>
    <Button size="sm" variant="outline" disabled={refreshing||loading} onClick={refresh}>{refreshing?'Checking…':'Refresh status'}</Button>
   </div>
   <h2 className="font-editorial mt-3 text-3xl capitalize text-[#49353a]">{loading?'Loading…':plan}</h2>
   <p className="mt-3 text-sm leading-7 text-[#827472]">{plan==='premium'?'Your Premium benefits are active. Your service listings can grow without a plan limit.':'You are on the Free plan. Upgrade when you are ready to publish more services.'}</p>
   {subscriptionStatus&&<p className="mt-3 text-xs text-[#827472]">Stripe subscription status: <strong>{subscriptionStatus}</strong></p>}
   {expires&&<p className="mt-3 text-xs text-[#827472]">Renewal / expiry: {shortDate(expires)}</p>}
  </Card>
  <Card className="border-[#d9c8bd] bg-[#f5f0e9] p-6">
   <Badge>For growing businesses</Badge>
   <h2 className="font-editorial mt-4 text-3xl text-[#49353a]">Premium</h2>
   <p className="mt-1 text-lg font-semibold text-[#71354a]">{process.env.NEXT_PUBLIC_PREMIUM_PRICE_LABEL||'Recurring plan'}</p>
   <p className="mt-2 text-sm leading-7 text-[#827472]">Unlimited active services, a Premium vendor badge, and every feature in the Free plan.</p>
   <ul className="mt-5 grid gap-3 text-sm text-[#655957]"><li>✓ Unlimited active services</li><li>✓ Premium vendor badge</li><li>✓ Booking request management</li><li>✓ Vendor dashboard</li></ul>
   <Button className="mt-7 w-full" disabled={busy||loading||plan==='premium'} onClick={upgrade}>{busy?'Opening secure checkout…':plan==='premium'?'Premium is active':'Upgrade to Premium'}</Button>
   <p className="mt-3 text-center text-[10px] leading-5 text-[#978987]">Secure checkout powered by Stripe. Premium activates only after payment verification.</p>
  </Card>
 </div>;
}
