const sales = document.querySelector('.sales');



const overlay = document.querySelector('.overlay');
const salesParent = document.querySelector('.js-sales-overlay');
const removeButt = document.querySelector('.js-remove-butt');
const submitButt = document.querySelector('.js-submit-butt');


let data;
let currentInput = '';
let currentFileImage = '';
let currentBlobImage = '';
let currentField = '';

let input = document.querySelector('.js-input-field');
let images = document.querySelectorAll('.js-image-holder');


sales.addEventListener('click',(e)=>{
  // console.log(e.target.getAttribute('data-number'));
  if(e.target.hasAttribute('data-number')){
    openOverlay(e.target.getAttribute('data-number'),e.target.getAttribute('data-type'),e.target);
  }
})
overlay.addEventListener('click',()=>{
  closeOverlay();
})
removeButt.addEventListener('click',()=>{
  closeOverlay();
})


const dropArea = document.querySelector('.js-drop-area');
const fileInput = document.querySelector('.js-image-upload');
const dropValue = document.querySelector('.drop-value');

function handleFiles(files) {
  if (!files.length) return;

  console.log(files);


  currentFileImage = files[0];
  const blobUrl = URL.createObjectURL(currentFileImage);
  currentBlobImage = blobUrl;
  // Example: display selected file names
  // dropValue.querySelector('.placeholder').innerHTML = [...files].map(file => file.name).join('<br>');

  images.forEach(image=>{
    image.src = currentBlobImage;
    image.style.backgroundImage = `url('${currentBlobImage}')`;
  })
}

dropArea.addEventListener('click', () => {
  fileInput.click();
});
fileInput.addEventListener('change', (e) => {
  handleFiles(e.target.files);
});
['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
  dropArea.addEventListener(eventName, e => {
    e.preventDefault();
    e.stopPropagation();
  });
});
dropArea.addEventListener('drop', (e) => {
  const files = e.dataTransfer.files;

  // Optional validation
  const allowedTypes = [
    'image/jpeg',
    'image/png',
    'application/pdf'
  ];

  const validFiles = [...files].filter(file =>
    allowedTypes.includes(file.type)
  );

  handleFiles(validFiles);
});






function updateImages(files){
  // console.log(this.variants[this.currentVariant.index]);
  if(files.length == 0) return;
  const file = files[0];
  // return;
  console.log(file);
  
  // this.variants[this.currentVariant.index].images[this.currentImage.index].url = file;

  // const url = URL.createObjectURL(file);
  // this.imageURLPlaceholder[this.currentVariant.index][this.currentImage.index] = url;
  
  // this.currentImage.ele.querySelector('img').src = url;
  // this.imageOverlay.querySelector('.img').src = url;
}

input.addEventListener('input',(e)=>{
  currentInput = e.target.value;

  console.log(currentInput);
})









submitButt.addEventListener('click',async ()=>{
  try{
    console.log('submiting');
  
    const formData = new FormData();


    formData.append('field', currentField);
    formData.append('text', currentInput);

    if(currentFileImage){
      formData.append('image', currentFileImage);
    }else{
      return;
    }
    
    submitButt.classList.add('waiting')

    const response = await fetch('/sales-data', {
      method: 'PUT',
      body: formData
    });

    const dataRes = await response.json();

    if (!response.ok) {
      throw new Error(dataRes.message || 'Update failed');
    }else{
      //handle ok upload 
      console.log('updated the database');

      data = await getData();
      handleData();
    }
    closeOverlay();

    return data;

  } catch (error) {
    console.error('Update error:', error);
    throw error;
  }
})













function openOverlay (number,type,ele) {
  overlay.classList.add('open');
  salesParent.classList.add('open');

  updateContent(number,type,ele)
}

function closeOverlay () {
  overlay.classList.remove('open');
  salesParent.classList.remove('open');

  submitButt.classList.remove('waiting');

  currentInput = '';
  currentFileImage = '';
  currentBlobImage = '';
  
  input.value = '';
  images.forEach(image=>{
    image.src = '';
  })
}

function updateContent(number,type,ele){
  salesParent.dataset.number = type;

  currentField = number;

  console.log(data);
  if(data == null) return;

  switch (number) {
    case '1':
      console.log('1');
      if(data.image1 == null || data.text1 == null) break;
      input.value = data.text1;
      currentInput = data.text1
      images.forEach(image=>{
        image.style.backgroundImage = `url('${data.image1}')`;
      })
      break;
    case '2':
      console.log('2');
      
      if(data.image2 == null || data.text2 == null) break;
      input.value = data.text2;
      currentInput = data.text2
      images.forEach(image=>{
        image.style.backgroundImage = `url('${data.image2}')`;
      })
      break;
    case '3':
      console.log('3');
      
      if(data.image3 == null || data.text3 == null) break;
      input.value = data.text3;
      currentInput = data.text3
      images.forEach(image=>{
        image.style.backgroundImage = `url('${data.image3}')`;
      })
      break;
    case '4':
      console.log(data.image4);
      if(data.image4 == null || data.text4 == null) break;
      input.value = data.text4;
      currentInput = data.text4
      images.forEach(image=>{
        image.style.backgroundImage = `url('${data.image4}')`;
      })
      break;
    default:
      break;
  }
  
}

async function getData() {
  const response = await fetch(`/sales-data`);
  const data = await response.json();
  console.log(data);
  return data;
}

function handleData(){
  if(data == null) return;

  const elements = document.querySelectorAll('.js-cards');
  elements.forEach(element=>{
    console.log(element.getAttribute('data-number'));
    let key = element.getAttribute('data-number');
    switch (key) {
      case '1':
        console.log('1');
        if(data.image1 == null || data.text1 == null) break;
        element.querySelector('.image-container').style.backgroundImage = `url('${data.image1}')`;
        element.querySelector('h3').innerHTML = `${data.text1}`;
        break;
      case '2':
        console.log('2');
        
        if(data.image2 == null || data.text2 == null) break;
        element.querySelector('.image-container').style.backgroundImage = `url('${data.image2}')`;
        element.querySelector('.discount-text').innerHTML = `${data.text2}<span>%</span> Ulje`;
        break;
      case '3':
        console.log('3');
        
        if(data.image3 == null || data.text3 == null) break;
        element.querySelector('.image-container').style.backgroundImage = `url('${data.image3}')`;
        element.querySelector('h3').innerHTML = `${data.text3}`;
        break;
      case '4':
        console.log(data.image4);

        if(data.image4 == null || data.text4 == null) break;
        element.querySelector('.image-container').style.backgroundImage = `url('${data.image4}')`;
        element.querySelector('p').innerHTML = `${data.text4}`;
        break;
      default:
        break;
    }
  })



}


async function getAuthUser () {
  const res = await fetch('/user');
  const data = await res.json();
  if(data.success){
    console.log(data.username);
    document.querySelector('.js-user').innerHTML = `Pershendetje: ${data.username}`;
  }else{
    console.log(data.message);
  }
}

(async () => {
  data = await getData();

  handleData();

  getAuthUser();
})();


let logout = document.querySelector('.logout-button');

// window.addEventListener('pageshow', (event) => {
//   if (event.persisted) {
//     window.location.reload();
//   }
// });

logout.addEventListener('click',async (e)=>{
  const response = await fetch(`/logout`);
  const data = await response.json();

  if(data.success){
    window.location.href = "/login";
  }
})