export async function onRequestPost({request, env}) {
  const body = await request.json();
  const url = "https://api.minepi.com/v2/payments/" + encodeURIComponent(body.paymentId) + "/complete";
  const r = await fetch(url, {method:"POST", headers:{"Authorization":"Key "+env.PI_API_KEY,"Content-Type":"application/json"}, body: JSON.stringify({txid: body.txid})});
  return new Response(await r.text(), {status:r.status});
}
