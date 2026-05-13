let usernameinput = document.querySelector('.js-username-input');
let passwordinput = document.querySelector('.js-password-input');
let usernameparent = document.querySelector('.js-username-parent');
let passwordparent = document.querySelector('.js-password-parent');

let submitButt = document.querySelector('.js-submit-button');

let usernameWrongText = usernameinput.querySelector('.wrong-msg');
let passwordWrongText = usernameinput.querySelector('.wrong-msg');

let username;
let password;

console.log(usernameparent);


usernameinput.addEventListener('input',(e)=>{
  username = e.target.value;
  usernameparent.classList.remove('wrong')
  passwordparent.classList.remove('wrong');
})
passwordinput.addEventListener('input',(e)=>{
  password = e.target.value;
  usernameparent.classList.remove('wrong');
  passwordparent.classList.remove('wrong');
})

submitButt.addEventListener('click',(e)=>{
  submit();
})


async function submit() {

  let body = {username:username,password:password};

  const response = await fetch(`/register`,{
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(body)
  });

  const data = await response.json();
  console.log(data);
  if(data.error){
    usernameparent.classList.add('wrong');
    passwordparent.classList.add('wrong');
  }
  if(data.success){
    window.location.href = "/dashboard";
  }
}