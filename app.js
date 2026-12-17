// Set this to your deployed Netlify Function URL only if using a custom site domain.
// Normally leave it blank; the function is available at /.netlify/functions/assessment.
const API = "/.netlify/functions/assessment";
const questions = window.ASSESSMENT_QUESTIONS;
const LIMIT = 60;
let current = 0, answers = [], selected = null, seconds = LIMIT, ticker = null, startedAt = null, sessionToken = null, learner = null;

const $ = id => document.getElementById(id);
function show(section){["intro","quiz","result","error"].forEach(x=>$(x).classList.toggle("hidden",x!==section));}
function fail(message){clearInterval(ticker);$("errorMessage").textContent=message;show("error");}
async function api(action,payload={}){
  const response=await fetch(API,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action,...payload})});
  let data; try{data=await response.json()}catch(e){throw new Error("The server returned an unreadable response. Please contact the assessment administrator.");}
  if(!response.ok||!data.ok)throw new Error(data.message||"Request failed.");
  return data;
}
$("startBtn").addEventListener("click",async()=>{
  const name=$("name").value.trim(), email=$("email").value.trim().toLowerCase();
  if(!name||!email||! /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){alert("Please enter your full name and a valid email address.");return;}
  $("startBtn").disabled=true;
  try{
    const data=await api("start",{name,email});
    learner={name,email};sessionToken=data.token;startedAt=Date.now();current=0;answers=[];
    show("quiz");renderQuestion();
  }catch(e){$("startBtn").disabled=false;alert(e.message);}
});
function renderQuestion(){
  clearInterval(ticker);selected=null;seconds=LIMIT;
  $("progress").textContent=`Question ${current+1} of ${questions.length}`;
  $("progressBar").style.width=`${(current+1)/questions.length*100}%`;
  $("topic").textContent=questions[current].topic;
  $("question").textContent=questions[current].q;
  $("options").innerHTML="";
  questions[current].o.forEach((option,i)=>{
    const label=document.createElement("label");label.className="option";
    const radio=document.createElement("input");radio.type="radio";radio.name="answer";radio.value=i;
    radio.addEventListener("change",()=>{selected=i;$("nextBtn").disabled=false;});
    const span=document.createElement("span");span.textContent=option;
    label.append(radio,span);$("options").append(label);
  });
  $("nextBtn").disabled=true;$("nextBtn").textContent=current===questions.length-1?"Submit assessment":"Next question";
  updateTimer();
  ticker=setInterval(()=>{seconds--;updateTimer();if(seconds<=0)advance(true);},1000);
}
function updateTimer(){$("timer").textContent=`${seconds}s`;$("timer").classList.toggle("danger",seconds<=10);}
$("nextBtn").addEventListener("click",()=>advance(false));
async function advance(expired){
  if(ticker===null)return;
  clearInterval(ticker);ticker=null;
  answers.push({questionId:questions[current].id,answer:selected===null?null:selected,timeTaken:LIMIT-seconds,expired});
  if(current<questions.length-1){current++;renderQuestion();return;}
  $("nextBtn").disabled=true;
  try{
    const data=await api("submit",{name:learner.name,email:learner.email,token:sessionToken,answers,totalTime:Math.round((Date.now()-startedAt)/1000)});
    $("score").textContent=`${data.score} / 10`;
    $("resultMessage").textContent=`You scored ${data.percentage}%. Your response has been saved successfully.`;
    show("result");
  }catch(e){fail(e.message);}
}
window.addEventListener("beforeunload",e=>{if(sessionToken&&$("quiz")&&!$("quiz").classList.contains("hidden")){e.preventDefault();e.returnValue="Your assessment is in progress.";}});