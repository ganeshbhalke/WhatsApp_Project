const STORAGE_KEY = "chat_messages";

const baseURL = "https://whatsapp-webapp-b627d-default-rtdb.firebaseio.com/messages";

let messages = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];

function fetchMessages(){

fetch(`${baseURL}.json`)
.then(res=>res.json())
.then(data=>{

messages=[];

for(let key in data){

messages.push({
id:key,
sender:data[key].sender,
text:data[key].text,
time:data[key].time
})

}

localStorage.setItem(STORAGE_KEY,JSON.stringify(messages))

renderChat()

})

}

function sendMessage(person){

const input=document.getElementById(`msg${person}`)
const text=input.value.trim()

if(text==="") return

const message={
sender:person,
text:text,
time:Date.now()
}

fetch(`${baseURL}.json`,{
method:"POST",
body:JSON.stringify(message)
})
.then(()=>{

messages.push(message)

localStorage.setItem(STORAGE_KEY,JSON.stringify(messages))

input.value=""

fetchMessages()

})

}

function renderChat(){

const chat1=document.getElementById("chat1")
const chat2=document.getElementById("chat2")

chat1.innerHTML=""
chat2.innerHTML=""

messages.forEach((msg,index)=>{

const safeText=msg.text||""

const bubble1=createBubble(msg.sender===1?"right":"left",safeText,index)
chat1.appendChild(bubble1)

const bubble2=createBubble(msg.sender===2?"right":"left",safeText,index)
chat2.appendChild(bubble2)

})

scrollToBottom()

}
function createBubble(position,text,index){

const div=document.createElement("div")

div.className=`message ${position}`

div.innerHTML=`
<div class="msg-text">${text}</div>

<div class="msg-actions">
<button onclick="editMsg(${index})">
<i class="fa-solid fa-pen-to-square text-success"></i>
</button>

<button onclick="deleteMsg(${index})">
<i class="fa-solid fa-trash text-danger"></i></button>
</div>
`

return div
}

function deleteMsg(index){

Swal.fire({
title:"Delete message?",
text:"Delete for everyone?",
icon:"warning",
showCancelButton:true,
confirmButtonColor:"#d33",
confirmButtonText:"Yes delete"
}).then((result)=>{

if(result.isConfirmed){

let id=messages[index].id

fetch(`${baseURL}/${id}.json`,{
method:"DELETE"
})
.then(()=>{

messages.splice(index,1)

localStorage.setItem(STORAGE_KEY,JSON.stringify(messages))

renderChat()

})

}

})

}

function editMsg(index){

const newText=prompt(" message",messages[index].text)

if(newText && newText.trim()!==""){

let id=messages[index].id

fetch(`${baseURL}/${id}.json`,{
method:"PATCH",
body:JSON.stringify({text:newText})
})
.then(()=>{

messages[index].text=newText

localStorage.setItem(STORAGE_KEY,JSON.stringify(messages))

renderChat()

})

}

}

function scrollToBottom(){

document.getElementById("chat1").scrollTop=9999
document.getElementById("chat2").scrollTop=9999

}

document.addEventListener("keypress",(e)=>{

if(e.key==="Enter"){

if(document.activeElement.id==="msg1"){
sendMessage(1)
}

if(document.activeElement.id==="msg2"){
sendMessage(2)
}

}

})

fetchMessages()