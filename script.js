const video = document.getElementById("video");
const result = document.getElementById("result");
const historyList = document.getElementById("history");
let mode = "easy";

navigator.mediaDevices.getUserMedia({ video:true })
  .then(s => video.srcObject = s);

easyBtn.onclick = () => setMode("easy");
advBtn.onclick = () => setMode("advanced");

function setMode(m){
  mode=m;
  easyBtn.classList.toggle("active",m==="easy");
  advBtn.classList.toggle("active",m==="advanced");
}

capture.onclick = async () => {
  result.innerHTML="<h2>🔍 Identifying...</h2>";

  const canvas=document.createElement("canvas");
  canvas.width=video.videoWidth;
  canvas.height=video.videoHeight;
  canvas.getContext("2d").drawImage(video,0,0);
  const image=canvas.toDataURL("image/jpeg");

  const res=await fetch("/api/identify",{
    method:"POST",
    headers:{ "Content-Type":"application/json" },
    body:JSON.stringify({ image })
  });

  const data=await res.json();
  show(data);
  save(data);
  load();
};

function show(d){
  result.innerHTML = mode==="easy" ? `
    <h2>🌿 ${d.name}</h2>
    <p>${d.easy}</p>
    <p class="fun">🌟 ${d.funFact}</p>
  ` : `
    <h2>🌿 ${d.name}</h2>
    <p><b>Scientific:</b> ${d.scientific}</p>
    <p><b>Source:</b> ${d.source}</p>
    <p><b>Confidence:</b> ${d.confidence}</p>
    <p class="fun">🌟 ${d.funFact}</p>
  `;
}

function save(d){
  const h=JSON.parse(localStorage.getItem("history"))||[];
  h.unshift({name:d.name,time:new Date().toLocaleString()});
  localStorage.setItem("history",JSON.stringify(h.slice(0,10)));
}

function load(){
  const h=JSON.parse(localStorage.getItem("history"))||[];
  historyList.innerHTML=h.map(
    x=>`<li>${x.name} — ${x.time}</li>`
  ).join("");
}
load();
