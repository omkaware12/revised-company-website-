import { useEffect, useRef, useState } from "react";
import { services } from "../content";
function brief(form) {
  return Array.from(new FormData(form).entries()).filter(([key]) => key !== "companyWebsite").map(([, value]) => value).join("\n\n");
}
export default function ProjectDialog({ panel, close }) {
  const dialog = useRef(null), form = useRef(null);
  const [details, setDetails] = useState(null), [message, setMessage] = useState(""), [sending, setSending] = useState(false), [sent, setSent] = useState(false);
  useEffect(() => {
    if (!panel) { if (dialog.current?.open) dialog.current.close(); return; }
    setDetails(panel.service); setMessage(""); setSent(false); setSending(false);
    if (panel.service) form.current.elements.service.value = panel.service[0];
    if (panel.industry) { const field=form.current.elements.brief; const intro="I’m interested in a "+panel.industry.toLowerCase()+" workflow. "; if(!field.value||field.value===field.dataset.suggestion)field.value=intro; field.dataset.suggestion=intro; }
    dialog.current.showModal(); dialog.current.scrollTop=0;
  }, [panel]);
  async function send(event) {
    event.preventDefault(); if(!form.current.reportValidity()||sending)return;
    setSending(true);setMessage("");
    try {
      const response=await fetch("/api/send-enquiry",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(Object.fromEntries(new FormData(form.current).entries()))});
      const result=await response.json().catch(()=>({}));
      if(!response.ok)throw new Error(result.message||"Unable to send your enquiry.");
      setMessage(result.message||"Your enquiry has been sent.");setSent(true);form.current.reset();
    } catch(error) {setMessage(error.message||"Something went wrong. Please try again.");}
    finally {setSending(false);}
  }
  function save() {
    if(!form.current.reportValidity())return;
    const link=document.createElement("a");link.href=URL.createObjectURL(new Blob([brief(form.current)],{type:"text/plain"}));link.download="VirtuVision-project-brief.txt";link.click();setTimeout(()=>URL.revokeObjectURL(link.href),5000);
  }
  return <dialog ref={dialog} aria-labelledby="title" onCancel={close}>
    <button className="close" aria-label="Close" onClick={close}>×</button>
    <div className="eyebrow">VirtuVision Infotech</div><h2 id="title">{details?details[0]:"Start a project"}</h2>
    {details&&<div><p>{details[1]}</p><ul>{details[3].split("|").map(item=><li key={item}>{item}</li>)}</ul><button className="primary contact" onClick={()=>{setDetails(null);dialog.current.querySelector(".close").focus();}}>Discuss this service</button></div>}
    <form ref={form} hidden={!!details} onSubmit={send}>
      <label>Your name<input name="person" autoComplete="name" required maxLength={90}/></label>
      <label>Email address<input type="email" name="email" autoComplete="email" required maxLength={254}/></label>
      <label>Service<select name="service" required><option>Help me decide</option>{services.map(([title])=><option key={title}>{title}</option>)}</select></label>
      <label>Tell us about your project<textarea name="brief" required maxLength={1400} rows={4}/></label>
      <div aria-hidden="true" style={{position:"absolute",left:"-10000px",width:1,height:1,overflow:"hidden"}}><label>Leave this field empty<input name="companyWebsite" tabIndex={-1} autoComplete="off"/></label></div>
      <small>Your enquiry will be sent securely to the VirtuVision team.</small>
      <div className="actions"><button className="primary" disabled={sending||sent}>{sending?"Sending...":sent?"Enquiry Sent":"Send Enquiry"}</button><button className="outline" type="button" onClick={save} disabled={sending}>Save Brief</button></div>
      <output aria-live="polite">{message}</output>
    </form>
  </dialog>;
}