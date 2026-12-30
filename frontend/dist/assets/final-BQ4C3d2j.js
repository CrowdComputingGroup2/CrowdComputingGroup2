import{t as e}from"./rolldown-runtime-K-lb0aDH.js";import{_ as t,a as n,g as r,i,l as a,n as o,p as s,r as c,s as l,t as u,v as d}from"./storage-BkrzmguK.js";import{a as f,i as p}from"./data-C6LTnoYC.js";import{l as m,n as h,r as g}from"./utils-CCM20g6g.js";e((async()=>{a(),p(),d(),u(),g(),n();var e=await f(l.token),_={pid:l.pid,study:l.study,session:l.session,condition:l.cond,language:r,ai_pledge:l.aiPledge,order:l.order,shown_info:Object.fromEntries(l.order.map(e=>[e,m(e)])),comprehension:{first_try:l.check.firstTry,attempts:l.check.attempts,first_try_correct:l.check.firstTry?e.questions.filter(e=>l.check.firstTry[e.id]===e.answer).length:null,of:e.questions.length},marks:l.marks,time_ms:l.times,finished:l.finished};_.flags={fast_items:l.order.filter(e=>(l.times[e]??0)<t),items_without_marks:l.order.filter(e=>!(l.marks[e]||[]).length),left_page:l.leaves,comprehension_failed_first_try:_.comprehension.first_try_correct!==null&&_.comprehension.first_try_correct<e.questions.length},document.getElementById(`finalCard`).innerHTML=`
  <h1>Thank you!</h1>
  <p>You checked all ${l.n_samples} descriptions and marked ${l.totalMarks} mistake${l.totalMarks===1?``:`s`}.</p>
  <p><span id="saveStat"></span></p>
  <p>Your completion code: <b>COMPLETION-CODE-HERE</b></p>
  <p><button class="primary" id="back">Back to Prolific</button>
    <span class="muted" style="font-size:14px">&nbsp;Sends you back with the code filled in (not wired up in the mockup).</span></p>
  <div ${s?`style="display:none"`:``}>
    <h2>Test only: quality-control flags</h2>
    <p class="muted" style="font-size:14px">
      Items under ${t/1e3} s: ${_.flags.fast_items.join(`, `)||`none`} ·
      Items with no marks: ${_.flags.items_without_marks.join(`, `)||`none`} ·
      Practice first try: ${_.comprehension.first_try_correct??`–`}/${_.comprehension.of} ·
      Left the page: ${Object.values(l.leaves).reduce((e,t)=>e+t,0)} time(s)
    </p>
    <h2>Test only: the data this session would save</h2>
    <pre>${h(JSON.stringify(_,null,2))}</pre>
    <button class="ghost" id="download">Download JSON</button>
    <button class="ghost" id="again">Restart</button>
  </div>
`,document.getElementById(`download`)?.addEventListener(`click`,()=>{let e=document.createElement(`a`);e.href=URL.createObjectURL(new Blob([JSON.stringify(_,null,2)],{type:`application/json`})),e.download=`mockup_${l.pid}_${l.cond}.json`,e.click(),URL.revokeObjectURL(e.href)}),document.getElementById(`again`)?.addEventListener(`click`,()=>{i(),location.href=`index.html?cond=`+l.cond}),c(),o()}))();