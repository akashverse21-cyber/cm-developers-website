export const contact = "919047774005";
export const todayIST = () => new Date().toLocaleDateString("sv-SE", {timeZone:"Asia/Kolkata"});
export const visitTimes = ["09:00","10:00","11:00","12:00","14:00","15:00","16:00","17:00"];
export function requestLink(input) {
  const b = Object.fromEntries(Object.entries(input).map(([k,v]) => [k,String(v??"").trim()]));
  if(!b.first_name || !b.last_name || !/^[6-9]\d{9}$/.test(b.mobile) || b.consent!=="yes")
    throw Error("Enter your name, a valid 10-digit mobile number and consent.");
  if(b.plot && (!/^\d+$/.test(b.plot) || +b.plot<1 || +b.plot>129)) throw Error("Choose a plot number from 1 to 129.");
  const visit = b.intent==="visit";
  if(visit){
    const stamp=b.preferred_date+"T"+b.preferred_time;
    const d=new Date(stamp+"Z");
    if(!/^\d{4}-\d\d-\d\d$/.test(b.preferred_date)||!visitTimes.includes(b.preferred_time)||!Number.isFinite(+d)||d.toISOString().slice(0,16)!==stamp||Date.parse(stamp+":00+05:30")<=Date.now())
      throw Error("Choose a valid future date and time in IST.");
  }
  const lines=["Casa Garden — "+(visit?"Site visit request":"Property enquiry"),
    "Name: "+b.first_name+" "+b.last_name,"Mobile: "+b.mobile,
    b.email&&"Email: "+b.email,b.plot&&"Plot: "+b.plot,
    visit&&"Preferred date: "+b.preferred_date,visit&&"Preferred time: "+b.preferred_time+" IST",
    b.budget&&"Budget: "+b.budget,b.remarks&&"Remarks: "+b.remarks,
    visit?"Please confirm the site visit with me.":"Please contact me about this enquiry."
  ].filter(Boolean);
  return "https://wa.me/"+contact+"?text="+encodeURIComponent(lines.join("\n"));
}
